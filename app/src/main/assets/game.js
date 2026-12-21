/* Süper Futbol 2.0 — 4v4 Fizik, Yayın Kamerası, Bağlamsal Kontroller, YZ ve Şampiyonlar Kupası */
(function (global) {
  'use strict';

  const WORLD = global.SuperFutbolWorld;
  const Renderer = global.SuperFutbolRenderer;
  const sound = global.SuperFutbolAudio;

  const MATCH_DURATION = 120; // 2 dakika gerçek maç süresi
  const STORAGE_KEY = 'super_futbol_career_v3';

  const DIFFICULTY = {
    easy:   { label: 'KOLAY',  aiSpeed: 0.72, gkSpeed: 0.78, aiShotPower: 0.48, tackleChance: 0.16, shotCooldown: 1.55 },
    normal: { label: 'NORMAL', aiSpeed: 0.85, gkSpeed: 0.92, aiShotPower: 0.62, tackleChance: 0.32, shotCooldown: 1.15 },
    legend: { label: 'EFSANE', aiSpeed: 0.98, gkSpeed: 1.08, aiShotPower: 0.78, tackleChance: 0.52, shotCooldown: 0.85 },
  };

  const TOURNAMENT_ROUNDS = [
    { stage: 'ÇEYREK FİNAL', opponentName: 'KIZIL KARTALLAR', boost: 0.94 },
    { stage: 'YARI FİNAL',   opponentName: 'ATEŞ YILDIZI',    boost: 1.00 },
    { stage: 'BÜYÜK FİNAL',  opponentName: 'KIRMIZI DEVLER',  boost: 1.06 },
  ];

  // 4v4 Kadro (Ekli karakter tasarım görseline sadık yıldızlar + savunma/orta saha desteği)
  const ROSTER = [
    {
      id: 'blue_10', team: 'blue', role: 'striker', roleLabel: 'FORVET #10', number: '10',
      homeX: WORLD.cx - 170, homeY: WORLD.cy - 48,
      skin: '#f3c29b', hair: '#7a4624', hairStyle: 'spiky_headband', bandColor: '#2aa7ff',
      jerseyPrimary: '#1c7ed6', jerseySecondary: '#4dabf7', striped: true,
      shorts: '#f4f7fc', socks: '#1c7ed6', gloves: null, armband: false, baseSpeed: 395,
    },
    {
      id: 'blue_7', team: 'blue', role: 'midfielder', roleLabel: 'ORTA SAHA #7', number: '7',
      homeX: WORLD.cx - 330, homeY: WORLD.cy + 180,
      skin: '#c78d60', hair: '#5b341e', hairStyle: 'ponytail', bandColor: '#1c7ed6',
      jerseyPrimary: '#1d74d2', jerseySecondary: '#ffffff', striped: false,
      shorts: '#f4f7fc', socks: '#1d74d2', gloves: null, armband: false, baseSpeed: 382,
    },
    {
      id: 'blue_3', team: 'blue', role: 'defender', roleLabel: 'DEFANS #3', number: '3',
      homeX: WORLD.left + 440, homeY: WORLD.cy - 130,
      skin: '#e5b18a', hair: '#3b281c', hairStyle: 'swept', bandColor: null,
      jerseyPrimary: '#1971c2', jerseySecondary: '#ffffff', striped: false,
      shorts: '#f4f7fc', socks: '#1971c2', gloves: null, armband: false, baseSpeed: 365,
    },
    {
      id: 'blue_1', team: 'blue', role: 'goalkeeper', roleLabel: 'KALECİ #1', number: '1',
      homeX: WORLD.left + 52, homeY: WORLD.cy,
      skin: '#f2c29b', hair: '#7d4e2d', hairStyle: 'swept', bandColor: null,
      jerseyPrimary: '#dce845', jerseySecondary: '#2fa8a8', striped: false,
      shorts: '#185e6b', socks: '#2fa8a8', gloves: '#ffe066', armband: false, baseSpeed: 355,
    },
    {
      id: 'red_9', team: 'red', role: 'striker', roleLabel: 'FORVET #9', number: '9',
      homeX: WORLD.cx + 195, homeY: WORLD.cy - 45,
      skin: '#f3c29b', hair: '#262428', hairStyle: 'spiky_dark', bandColor: null,
      jerseyPrimary: '#c92a2a', jerseySecondary: '#8f1419', striped: true,
      shorts: '#2b2d33', socks: '#c92a2a', gloves: null, armband: true, baseSpeed: 372,
    },
    {
      id: 'red_8', team: 'red', role: 'midfielder', roleLabel: 'ORTA SAHA #8', number: '8',
      homeX: WORLD.cx + 350, homeY: WORLD.cy + 175,
      skin: '#e5b18a', hair: '#4a2e1d', hairStyle: 'swept', bandColor: null,
      jerseyPrimary: '#c92a2a', jerseySecondary: '#ffffff', striped: false,
      shorts: '#2b2d33', socks: '#c92a2a', gloves: null, armband: false, baseSpeed: 360,
    },
    {
      id: 'red_4', team: 'red', role: 'defender', roleLabel: 'DEFANS #4', number: '4',
      homeX: WORLD.right - 430, homeY: WORLD.cy - 120,
      skin: '#8c583a', hair: '#261c18', hairStyle: 'cropped', bandColor: null,
      jerseyPrimary: '#c92a2a', jerseySecondary: '#ffffff', striped: false,
      shorts: '#2b2d33', socks: '#c92a2a', gloves: null, armband: false, baseSpeed: 352,
    },
    {
      id: 'red_1', team: 'red', role: 'goalkeeper', roleLabel: 'KALECİ #1', number: '1',
      homeX: WORLD.right - 52, homeY: WORLD.cy,
      skin: '#f2c29b', hair: '#6e4528', hairStyle: 'spiky_short', bandColor: null,
      jerseyPrimary: '#ff8c24', jerseySecondary: '#2b2d33', striped: false,
      shorts: '#2b2d33', socks: '#ff8c24', gloves: '#dfd6c8', armband: false, baseSpeed: 345,
    },
  ];

  // DOM referansları
  const canvas = document.getElementById('pitch-canvas');
  const ctx = canvas.getContext('2d');
  const broadcastEl = document.getElementById('broadcast-bar');
  const stageTagEl = document.getElementById('stage-tag');
  const redTeamLabelEl = document.getElementById('red-team-label');
  const scoreBlueEl = document.getElementById('score-blue');
  const scoreRedEl = document.getElementById('score-red');
  const timerEl = document.getElementById('match-timer');
  const commentaryEl = document.getElementById('commentary-bar');
  const apNumEl = document.getElementById('ap-num');
  const apNameEl = document.getElementById('ap-name');
  const staminaFillEl = document.getElementById('stamina-fill');
  const toastEl = document.getElementById('toast-banner');
  const goalBannerEl = document.getElementById('goal-banner');
  const goalCardEl = document.getElementById('goal-card');
  const goalTitleEl = document.getElementById('goal-title');
  const goalSubEl = document.getElementById('goal-sub');
  const goalPortraitCanvas = document.getElementById('goal-portrait');
  const startOverlay = document.getElementById('start-overlay');
  const pauseOverlay = document.getElementById('pause-overlay');
  const endOverlay = document.getElementById('end-overlay');
  const endRibbonEl = document.getElementById('end-ribbon');
  const finalScoreEl = document.getElementById('final-score');
  const mvpNameEl = document.getElementById('mvp-name');
  const mvpStatsEl = document.getElementById('mvp-stats');
  const mvpPortraitCanvas = document.getElementById('mvp-portrait');
  const endStatsEl = document.getElementById('end-stats');
  const recordStripEl = document.getElementById('record-strip');
  const btnSound = document.getElementById('btn-sound');
  const btnPause = document.getElementById('btn-pause');
  const btnReplay = document.getElementById('btn-replay');
  const btnNextRound = document.getElementById('btn-next-round');
  const btnPass = document.getElementById('btn-pass');
  const btnSkill = document.getElementById('btn-skill');
  const btnSprint = document.getElementById('btn-sprint');
  const btnShoot = document.getElementById('btn-shoot');
  const joyArea = document.getElementById('joystick-touch-area');
  const joyBase = document.getElementById('joystick-base');
  const joyKnob = document.getElementById('joystick-knob');

  let career = loadCareer();
  function loadCareer() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          wins: Number(p.wins) || 0,
          cups: Number(p.cups) || 0,
          goals: Number(p.goals) || 0,
          difficulty: DIFFICULTY[p.difficulty] ? p.difficulty : 'normal',
        };
      }
    } catch (_) {}
    return { wins: 0, cups: 0, goals: 0, difficulty: 'normal' };
  }
  function saveCareer() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(career)); } catch (_) {}
  }

  const state = {
    mode: 'quick', // 'quick' | 'tournament'
    tournamentRound: 0,
    opponentName: 'RAKİP',
    phase: 'start',
    phaseTimer: 0,
    kickoffLock: false,
    kickoffTeam: 'blue',
    timeLeft: MATCH_DURATION,
    isGoldenGoal: false,
    scoreBlue: 0,
    scoreRed: 0,
    shotsBlue: 0,
    shotsRed: 0,
    passesBlue: 0,
    savesBlue: 0,
    savesRed: 0,
    controlledId: 'blue_10',
    lastTouchedBy: null,
    players: [],
    ball: {
      x: WORLD.cx, y: WORLD.cy,
      vx: 0, vy: 0, z: 0, vz: 0,
      radius: 15, spin: 0,
      ownerId: null, pickupCooldown: 0,
      isFireShot: false, trail: [],
    },
    camera: { x: WORLD.cx, y: WORLD.cy, zoom: 1.0 },
    particles: [],
    confetti: [],
    screenFlash: 0,
    shakeTime: 0,
    shakeMag: 0,
    slowMoTimer: 0,
    netRippleLeft: 0,
    netRippleRight: 0,
    toastTimer: 0,
    commentaryTimer: 0,
    clock: 0,
  };

  const input = {
    joyX: 0,
    joyY: 0,
    joyPointerId: null,
    joyOriginX: 0,
    joyOriginY: 0,
    keys: Object.create(null),
    sprintTouch: false,
    pressTouch: false,
    shootHeld: false,
    shootCharge: 0,
    shootPointerId: null,
    sprintPointerId: null,
    skillPointerId: null,
  };

  function getDiff() {
    const base = DIFFICULTY[career.difficulty] || DIFFICULTY.normal;
    if (state.mode === 'tournament') {
      const round = TOURNAMENT_ROUNDS[state.tournamentRound] || TOURNAMENT_ROUNDS[0];
      return {
        label: base.label,
        aiSpeed: base.aiSpeed * round.boost,
        gkSpeed: base.gkSpeed * round.boost,
        aiShotPower: Math.min(0.95, base.aiShotPower * round.boost),
        tackleChance: Math.min(0.75, base.tackleChance * round.boost),
        shotCooldown: base.shotCooldown / round.boost,
      };
    }
    return base;
  }

  function updateRecordUI() {
    recordStripEl.textContent =
      'Kariyer: ' + career.wins + ' Galibiyet  •  ' + career.cups + ' Şampiyonluk Kupası  •  ' + career.goals + ' Gol';
    document.querySelectorAll('.diff-btn').forEach(function (btn) {
      btn.classList.toggle('selected', btn.dataset.diff === career.difficulty);
    });
  }

  function sayCommentary(text, duration) {
    commentaryEl.textContent = text;
    commentaryEl.classList.add('visible');
    state.commentaryTimer = duration || 2.9;
  }

  function addScreenShake(magnitude, duration) {
    state.shakeMag = Math.max(state.shakeMag, magnitude);
    state.shakeTime = Math.max(state.shakeTime, duration);
  }

  function showToast(text, duration) {
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    state.toastTimer = duration || 1.25;
  }

  function initPlayers() {
    state.players = ROSTER.map(function (spec) {
      return Object.assign({}, spec, {
        x: spec.homeX,
        y: spec.homeY,
        vx: 0,
        vy: 0,
        facing: spec.team === 'blue' ? 0 : Math.PI,
        radius: 26,
        stamina: 1.0,
        stride: 0,
        kickAnim: 0,
        tackleTimer: 0,
        tackleCooldown: 0,
        skillTimer: 0,
        skillCooldown: 0,
        diveTimer: 0,
        diveDir: 0,
        celebrate: false,
        goals: 0,
        saves: 0,
        touches: 0,
        aiThinkTimer: 0.4,
      });
    });
  }

  function resetPositions(kickoffTeam) {
    state.kickoffTeam = kickoffTeam || 'blue';
    state.kickoffLock = true;

    state.ball.x = WORLD.cx;
    state.ball.y = WORLD.cy;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.z = 0;
    state.ball.vz = 0;
    state.ball.ownerId = null;
    state.ball.pickupCooldown = 0;
    state.ball.isFireShot = false;
    state.ball.trail = [];

    state.players.forEach(function (p) {
      p.x = p.homeX;
      p.y = p.homeY;
      p.vx = 0;
      p.vy = 0;
      p.facing = p.team === 'blue' ? 0 : Math.PI;
      p.kickAnim = 0;
      p.tackleTimer = 0;
      p.skillTimer = 0;
      p.diveTimer = 0;
      p.celebrate = false;
      p.stamina = Math.max(p.stamina, 0.85);
    });

    // Santra yapacak forveti topun hemen yanına koy
    const kickerId = state.kickoffTeam === 'blue' ? 'blue_10' : 'red_9';
    const kicker = state.players.find(function (p) { return p.id === kickerId; });
    if (kicker) {
      kicker.x = WORLD.cx + (state.kickoffTeam === 'blue' ? -52 : 52);
      kicker.y = WORLD.cy;
    }
    state.controlledId = 'blue_10';
    state.camera.x = WORLD.cx;
    state.camera.y = WORLD.cy;
    state.camera.zoom = 1.02;
  }

  function startNewMatch(mode, roundIndex) {
    sound.unlock();
    state.mode = mode || 'quick';
    state.tournamentRound = roundIndex || 0;

    if (state.mode === 'tournament') {
      const r = TOURNAMENT_ROUNDS[state.tournamentRound] || TOURNAMENT_ROUNDS[0];
      state.opponentName = r.opponentName;
      stageTagEl.textContent = r.stage;
      stageTagEl.classList.remove('hidden');
      redTeamLabelEl.textContent = r.opponentName;
    } else {
      state.opponentName = 'RAKİP';
      stageTagEl.classList.add('hidden');
      redTeamLabelEl.textContent = 'RAKİP';
    }

    state.scoreBlue = 0;
    state.scoreRed = 0;
    state.shotsBlue = 0;
    state.shotsRed = 0;
    state.passesBlue = 0;
    state.savesBlue = 0;
    state.savesRed = 0;
    state.timeLeft = MATCH_DURATION;
    state.isGoldenGoal = false;
    state.lastTouchedBy = null;
    state.particles = [];
    state.confetti = [];
    state.slowMoTimer = 0;
    state.netRippleLeft = 0;
    state.netRippleRight = 0;
    broadcastEl.classList.remove('golden-goal');

    initPlayers();
    resetPositions('blue');
    updateHud();
    updateContextualButtons();

    startOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    goalBannerEl.classList.add('hidden');

    state.phase = 'kickoff';
    state.phaseTimer = 1.25;
    showToast(state.mode === 'tournament' ? stageTagEl.textContent + '!' : 'SANTRA!', 1.25);
    sayCommentary('Hakem düdüğü çaldı! Mavi Takım santra vuruşuyla maça başlıyor.');
    sound.playWhistle(false);
  }

  function togglePause() {
    if (state.phase === 'playing' || state.phase === 'kickoff') {
      state._prevPhase = state.phase;
      state.phase = 'paused';
      pauseOverlay.classList.remove('hidden');
    } else if (state.phase === 'paused') {
      state.phase = state._prevPhase || 'playing';
      pauseOverlay.classList.add('hidden');
    }
  }

  function updateHud() {
    scoreBlueEl.textContent = String(state.scoreBlue);
    scoreRedEl.textContent = String(state.scoreRed);
    if (state.isGoldenGoal) {
      timerEl.textContent = 'ALTIN GOL';
    } else {
      const sec = Math.max(0, Math.ceil(state.timeLeft));
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      timerEl.textContent = mm + ':' + ss;
    }
    const ctrl = getControlledPlayer();
    if (ctrl) {
      apNumEl.textContent = ctrl.number;
      apNameEl.textContent = ctrl.roleLabel;
      staminaFillEl.style.width = Math.round(ctrl.stamina * 100) + '%';
    }
  }

  function blueHasPossession() {
    const owner = state.players.find(function (p) { return p.id === state.ball.ownerId; });
    return Boolean(owner && owner.team === 'blue');
  }

  function updateContextualButtons() {
    const offense = blueHasPossession();
    btnPass.textContent = offense ? 'PAS' : 'DEĞİŞ';
    btnSkill.textContent = offense ? 'ÇALIM' : 'PRES';
    btnShoot.textContent = offense ? 'ŞUT' : 'KAY';
  }

  function getControlledPlayer() {
    return state.players.find(function (p) { return p.id === state.controlledId; }) || state.players[0];
  }

  function findBestPassTarget(fromPlayer) {
    const mates = state.players.filter(function (p) {
      return p.team === fromPlayer.team && p.id !== fromPlayer.id && p.role !== 'goalkeeper';
    });
    if (mates.length === 0) return null;
    let best = mates[0];
    let bestScore = -9999;
    for (let i = 0; i < mates.length; i++) {
      const m = mates[i];
      const dx = m.x - fromPlayer.x;
      const dy = m.y - fromPlayer.y;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const align = Math.cos(normalizeAngle(ang - fromPlayer.facing));
      const score = align * 1.8 - dist / 1400 + (m.x > fromPlayer.x ? 0.35 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = m;
      }
    }
    return best;
  }

  // ==================== KONTROLLER (KAYAR JOYSTICK + BAĞLAMSAL BUTONLAR + KLAVYE) ====================
  function updateJoystick(clientX, clientY) {
    const maxR = 48;
    let dx = clientX - input.joyOriginX;
    let dy = clientY - input.joyOriginY;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR && dist > 0) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    input.joyX = dx / maxR;
    input.joyY = dy / maxR;
    joyKnob.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
  }

  function resetJoystick() {
    input.joyPointerId = null;
    input.joyX = 0;
    input.joyY = 0;
    joyKnob.style.transform = 'translate(-50%, -50%)';
    joyBase.style.left = '';
    joyBase.style.top = '';
    joyBase.style.bottom = '';
  }

  joyArea.addEventListener('pointerdown', function (e) {
    sound.unlock();
    if (input.joyPointerId !== null) return;
    input.joyPointerId = e.pointerId;
    joyArea.setPointerCapture(e.pointerId);

    const rect = joyBase.getBoundingClientRect();
    input.joyOriginX = e.clientX;
    input.joyOriginY = e.clientY;
    // Dokunulan noktaya yumuşakça hizala
    joyBase.style.left = (e.clientX - rect.width / 2) + 'px';
    joyBase.style.top = (e.clientY - rect.height / 2) + 'px';
    joyBase.style.bottom = 'auto';
    updateJoystick(e.clientX, e.clientY);
  });

  joyArea.addEventListener('pointermove', function (e) {
    if (e.pointerId !== input.joyPointerId) return;
    updateJoystick(e.clientX, e.clientY);
  });
  joyArea.addEventListener('pointerup', function (e) {
    if (e.pointerId === input.joyPointerId) resetJoystick();
  });
  joyArea.addEventListener('pointercancel', function (e) {
    if (e.pointerId === input.joyPointerId) resetJoystick();
  });

  btnPass.addEventListener('pointerdown', function () {
    sound.unlock();
    btnPass.classList.add('active');
    performPassOrSwitch();
    setTimeout(function () { btnPass.classList.remove('active'); }, 110);
  });

  btnSkill.addEventListener('pointerdown', function (e) {
    sound.unlock();
    input.skillPointerId = e.pointerId;
    btnSkill.classList.add('active');
    btnSkill.setPointerCapture(e.pointerId);
    if (blueHasPossession()) {
      triggerSkillMove();
    } else {
      input.pressTouch = true;
    }
  });
  function releaseSkill(e) {
    if (e.pointerId === input.skillPointerId) {
      input.skillPointerId = null;
      input.pressTouch = false;
      btnSkill.classList.remove('active');
    }
  }
  btnSkill.addEventListener('pointerup', releaseSkill);
  btnSkill.addEventListener('pointercancel', releaseSkill);

  btnSprint.addEventListener('pointerdown', function (e) {
    sound.unlock();
    input.sprintPointerId = e.pointerId;
    input.sprintTouch = true;
    btnSprint.classList.add('active');
    btnSprint.setPointerCapture(e.pointerId);
  });
  function releaseSprint(e) {
    if (e.pointerId === input.sprintPointerId) {
      input.sprintPointerId = null;
      input.sprintTouch = false;
      btnSprint.classList.remove('active');
    }
  }
  btnSprint.addEventListener('pointerup', releaseSprint);
  btnSprint.addEventListener('pointercancel', releaseSprint);

  btnShoot.addEventListener('pointerdown', function (e) {
    sound.unlock();
    input.shootPointerId = e.pointerId;
    beginShootOrTackle();
    btnShoot.classList.add('active');
    btnShoot.setPointerCapture(e.pointerId);
  });
  function releaseShoot(e) {
    if (e.pointerId === input.shootPointerId) {
      input.shootPointerId = null;
      releaseShot();
      btnShoot.classList.remove('active');
    }
  }
  btnShoot.addEventListener('pointerup', releaseShoot);
  btnShoot.addEventListener('pointercancel', releaseShoot);

  window.addEventListener('keydown', function (e) {
    sound.unlock();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) !== -1) {
      e.preventDefault();
    }
    if (!input.keys[e.code]) {
      input.keys[e.code] = true;
      if (e.code === 'Space') {
        beginShootOrTackle();
        btnShoot.classList.add('active');
      } else if (e.code === 'KeyE' || e.code === 'KeyX') {
        performPassOrSwitch();
      } else if (e.code === 'KeyQ' || e.code === 'KeyC') {
        if (blueHasPossession()) triggerSkillMove();
        else input.pressTouch = true;
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        togglePause();
      } else if (e.code === 'KeyM') {
        sound.toggle(btnSound);
      }
    }
  });

  window.addEventListener('keyup', function (e) {
    input.keys[e.code] = false;
    if (e.code === 'Space') {
      releaseShot();
      btnShoot.classList.remove('active');
    } else if (e.code === 'KeyQ' || e.code === 'KeyC') {
      input.pressTouch = false;
    }
  });

  document.querySelectorAll('.diff-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      sound.unlock();
      sound.playClick();
      career.difficulty = btn.dataset.diff;
      saveCareer();
      updateRecordUI();
    });
  });

  document.getElementById('btn-quick-match').addEventListener('click', function () {
    startNewMatch('quick', 0);
  });
  document.getElementById('btn-tournament').addEventListener('click', function () {
    startNewMatch('tournament', 0);
  });
  btnReplay.addEventListener('click', function () {
    startNewMatch(state.mode, state.mode === 'tournament' ? 0 : 0);
  });
  btnNextRound.addEventListener('click', function () {
    startNewMatch('tournament', state.tournamentRound + 1);
  });
  document.getElementById('btn-resume').addEventListener('click', togglePause);
  document.getElementById('btn-menu-pause').addEventListener('click', function () {
    pauseOverlay.classList.add('hidden');
    state.phase = 'start';
    startOverlay.classList.remove('hidden');
  });
  document.getElementById('btn-menu-end').addEventListener('click', function () {
    endOverlay.classList.add('hidden');
    state.phase = 'start';
    startOverlay.classList.remove('hidden');
  });
  btnSound.addEventListener('click', function () { sound.toggle(btnSound); });
  btnPause.addEventListener('click', togglePause);

  // ==================== OYUNCU AKSİYONLARI ====================
  function performPassOrSwitch() {
    if (state.phase !== 'playing') return;
    const me = getControlledPlayer();

    if (state.ball.ownerId === me.id) {
      const target = findBestPassTarget(me);
      if (!target) return;
      const leadX = target.x + target.vx * 0.25;
      const leadY = target.y + target.vy * 0.25;
      const ang = Math.atan2(leadY - me.y, leadX - me.x);
      const dist = Math.hypot(leadX - me.x, leadY - me.y);
      const passSpeed = Math.min(1040, Math.max(660, dist * 1.9));

      state.kickoffLock = false;
      state.ball.ownerId = null;
      state.ball.pickupCooldown = 0.14;
      state.ball.isFireShot = false;
      state.ball.vx = Math.cos(ang) * passSpeed;
      state.ball.vy = Math.sin(ang) * passSpeed;
      state.ball.vz = 55;
      me.facing = ang;
      me.kickAnim = 0.2;
      state.lastTouchedBy = me.id;
      state.passesBlue++;
      state.controlledId = target.id;

      sound.playPass();
      spawnSpark(state.ball.x, state.ball.y, '#38d9a9', 9);
      sayCommentary(me.roleLabel + ' yerden nefis bir pasla ' + target.roleLabel + ' oyuncusunu gördü!');
      updateContextualButtons();
    } else {
      // Topa en yakın diğer mavi saha oyuncusuna geç
      const candidates = state.players
        .filter(function (p) { return p.team === 'blue' && p.role !== 'goalkeeper' && p.id !== me.id; })
        .sort(function (a, b) {
          return Math.hypot(a.x - state.ball.x, a.y - state.ball.y) - Math.hypot(b.x - state.ball.x, b.y - state.ball.y);
        });
      if (candidates.length > 0) {
        state.controlledId = candidates[0].id;
        sound.playClick();
      }
    }
  }

  function triggerSkillMove() {
    if (state.phase !== 'playing') return;
    const me = getControlledPlayer();
    if (!me || state.ball.ownerId !== me.id || me.skillCooldown > 0) return;

    state.kickoffLock = false;
    me.skillTimer = 0.36;
    me.skillCooldown = 1.65;
    me.stamina = Math.max(0, me.stamina - 0.18);
    me.vx = Math.cos(me.facing) * 680;
    me.vy = Math.sin(me.facing) * 680;

    sound.playSkillDash();
    spawnSpark(me.x, me.y + 12, '#4dabf7', 12);
    sayCommentary(me.roleLabel + ' harika bir ÇALIM ile rakibini geçti!');
  }

  function beginShootOrTackle() {
    if (state.phase !== 'playing') return;
    const me = getControlledPlayer();
    if (!me) return;

    if (state.ball.ownerId === me.id) {
      input.shootHeld = true;
      input.shootCharge = 0.22;
    } else if (me.tackleCooldown <= 0) {
      me.tackleTimer = 0.3;
      me.tackleCooldown = 0.78;
      const ang = Math.atan2(state.ball.y - me.y, state.ball.x - me.x);
      me.facing = ang;
      me.vx = Math.cos(ang) * 640;
      me.vy = Math.sin(ang) * 640;
      spawnDust(me.x, me.y + 16, 12);
      sound.playTackle();
    }
  }

  function releaseShot() {
    if (!input.shootHeld) return;
    input.shootHeld = false;
    const power = Math.min(1, Math.max(0.28, input.shootCharge));
    input.shootCharge = 0;

    if (state.phase !== 'playing') return;
    const me = getControlledPlayer();
    if (!me || state.ball.ownerId !== me.id) return;
    fireShotFromPlayer(me, power);
  }

  function fireShotFromPlayer(player, power) {
    const ball = state.ball;
    let aimAngle = player.facing;

    const targetGoalX = player.team === 'blue' ? WORLD.right : WORLD.left;
    const goalAngle = Math.atan2(WORLD.cy - player.y, targetGoalX - player.x);
    const diff = normalizeAngle(goalAngle - aimAngle);
    if (Math.abs(diff) < 0.72) {
      aimAngle = normalizeAngle(aimAngle + diff * 0.32);
    }

    const isSuper = power >= 0.85;
    const speed = 780 + power * 540 + (isSuper ? 160 : 0);

    state.kickoffLock = false;
    ball.ownerId = null;
    ball.pickupCooldown = 0.17;
    ball.isFireShot = isSuper;
    ball.vx = Math.cos(aimAngle) * speed;
    ball.vy = Math.sin(aimAngle) * speed;
    ball.vz = 150 + power * 210;
    player.kickAnim = 0.24;
    state.lastTouchedBy = player.id;

    if (player.team === 'blue') state.shotsBlue++;
    else state.shotsRed++;

    sound.playKick(power, isSuper);
    if (isSuper) {
      addScreenShake(9, 0.24);
      spawnSpark(ball.x, ball.y, '#ff6d00', 18);
      sayCommentary(player.roleLabel + ' ALEV SÜPER ŞUTU çıkardı!');
    } else {
      spawnSpark(ball.x, ball.y, player.team === 'blue' ? '#74c0fc' : '#ff8787', 11);
    }
    updateContextualButtons();
  }

  // ==================== FİZİK, YAPAY ZEKA VE DÖNGÜ ====================
  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function getMoveInputVector() {
    let kx = 0;
    let ky = 0;
    if (input.keys.KeyW || input.keys.ArrowUp) ky -= 1;
    if (input.keys.KeyS || input.keys.ArrowDown) ky += 1;
    if (input.keys.KeyA || input.keys.ArrowLeft) kx -= 1;
    if (input.keys.KeyD || input.keys.ArrowRight) kx += 1;
    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky);
      return { x: kx / len, y: ky / len };
    }
    return { x: input.joyX, y: input.joyY };
  }

  function isSprintActive() {
    return input.sprintTouch || Boolean(input.keys.ShiftLeft || input.keys.ShiftRight);
  }

  function spawnDust(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 95;
      state.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: 4 + Math.random() * 5, alpha: 0.7, color: '#d8f5a2',
        life: 0.34 + Math.random() * 0.2, maxLife: 0.54,
      });
    }
  }

  function spawnSpark(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 200;
      state.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: 3.5 + Math.random() * 3.8, alpha: 0.95, color,
        life: 0.26 + Math.random() * 0.22, maxLife: 0.48,
      });
    }
  }

  function spawnGoalConfetti(team) {
    const pal = team === 'blue'
      ? ['#4dabf7', '#ffd43b', '#ffffff', '#38d9a9']
      : ['#ff6b6b', '#ffd43b', '#ffffff', '#ffa94d'];
    for (let i = 0; i < 90; i++) {
      state.confetti.push({
        x: state.camera.x + (Math.random() - 0.5) * 1100,
        y: WORLD.top - 40 - Math.random() * 220,
        vx: (Math.random() - 0.5) * 180,
        vy: 160 + Math.random() * 260,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        w: 9 + Math.random() * 8,
        h: 5 + Math.random() * 5,
        color: pal[i % pal.length],
        life: 2.8 + Math.random() * 0.9,
      });
    }
  }

  function update(rawDt) {
    state.clock += rawDt;

    // Menüdeyken sahada hafif kamera gezintisi
    if (state.phase === 'start') {
      state.camera.x = WORLD.cx + Math.sin(state.clock * 0.3) * 160;
      state.camera.y = WORLD.cy + Math.cos(state.clock * 0.22) * 50;
      state.camera.zoom = 0.95;
      return;
    }

    if (state.phase === 'paused' || state.phase === 'ended') return;

    let dt = rawDt;
    if (state.slowMoTimer > 0) {
      state.slowMoTimer = Math.max(0, state.slowMoTimer - rawDt);
      dt = rawDt * 0.34;
    }

    if (state.toastTimer > 0) {
      state.toastTimer -= rawDt;
      if (state.toastTimer <= 0) toastEl.classList.add('hidden');
    }
    if (state.commentaryTimer > 0) {
      state.commentaryTimer -= rawDt;
      if (state.commentaryTimer <= 0) commentaryEl.classList.remove('visible');
    }
    if (state.screenFlash > 0) state.screenFlash = Math.max(0, state.screenFlash - rawDt * 2.3);
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - rawDt);
      if (state.shakeTime <= 0) state.shakeMag = 0;
    }
    if (state.netRippleLeft > 0) state.netRippleLeft = Math.max(0, state.netRippleLeft - rawDt * 2.0);
    if (state.netRippleRight > 0) state.netRippleRight = Math.max(0, state.netRippleRight - rawDt * 2.0);

    updateParticles(rawDt);
    updateCamera(rawDt);

    if (state.phase === 'kickoff') {
      state.phaseTimer -= rawDt;
      if (state.phaseTimer <= 0) state.phase = 'playing';
      return;
    }

    if (state.phase === 'goal') {
      state.phaseTimer -= rawDt;
      state.players.forEach(function (p) {
        if (p.celebrate) p.stride += rawDt * 12;
      });
      if (state.phaseTimer <= 0) {
        goalBannerEl.classList.add('hidden');
        if (state.isGoldenGoal) {
          finishMatch();
          return;
        }
        resetPositions(state._nextKickoffTeam || 'blue');
        state.phase = 'kickoff';
        state.phaseTimer = 1.15;
        showToast('SANTRA!', 1.1);
        sound.playWhistle(false);
      }
      return;
    }

    // Maç sayacı / Altın Gol
    if (!state.isGoldenGoal) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        if (state.scoreBlue === state.scoreRed) {
          state.isGoldenGoal = true;
          broadcastEl.classList.add('golden-goal');
          updateHud();
          showToast('ALTIN GOL!', 1.8);
          sayCommentary('90 dakika bitti, eşitlik bozulmadı! ALTIN GOL başladı — ilk golü atan kazanır!', 4.2);
          sound.playWhistle(true);
        } else {
          updateHud();
          finishMatch();
          return;
        }
      }
    }

    const controlled = getControlledPlayer();
    if (input.shootHeld) {
      if (state.ball.ownerId === controlled.id) {
        input.shootCharge = Math.min(1, input.shootCharge + rawDt * 1.32);
      } else {
        input.shootHeld = false;
        input.shootCharge = 0;
      }
    }

    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      if (p.kickAnim > 0) p.kickAnim = Math.max(0, p.kickAnim - dt);
      if (p.tackleCooldown > 0) p.tackleCooldown = Math.max(0, p.tackleCooldown - dt);
      if (p.skillTimer > 0) p.skillTimer = Math.max(0, p.skillTimer - dt);
      if (p.skillCooldown > 0) p.skillCooldown = Math.max(0, p.skillCooldown - dt);
      if (p.diveTimer > 0) p.diveTimer = Math.max(0, p.diveTimer - dt);

      if (p.id === state.controlledId) {
        updateControlledPlayer(p, dt);
      } else if (p.role === 'goalkeeper') {
        updateGoalkeeperAI(p, dt);
      } else if (p.team === 'blue') {
        updateBlueTeammateAI(p, dt);
      } else {
        updateRedOpponentAI(p, dt);
      }

      // Santra kilidi: santra takımı topa dokunmadan rakip orta çembere giremez!
      if (state.kickoffLock && p.team !== state.kickoffTeam) {
        const dCenter = Math.hypot(p.x - WORLD.cx, p.y - WORLD.cy);
        if (dCenter < 170) {
          const ang = Math.atan2(p.y - WORLD.cy, p.x - WORLD.cx);
          p.x = WORLD.cx + Math.cos(ang) * 170;
          p.y = WORLD.cy + Math.sin(ang) * 170;
        }
      }

      const pad = p.role === 'goalkeeper' ? 20 : 28;
      p.x = Math.max(WORLD.left + pad, Math.min(WORLD.right - pad, p.x));
      p.y = Math.max(WORLD.top + pad, Math.min(WORLD.bottom - pad, p.y));

      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 20) p.stride += dt * (spd * 0.036);
    }

    resolvePlayerCollisions();
    updateBall(dt);
    updateHud();
    updateContextualButtons();
  }

  function updateCamera(dt) {
    const ctrl = getControlledPlayer();
    const ball = state.ball;
    let targetX = ball.x * 0.68 + (ctrl ? ctrl.x : ball.x) * 0.32 + ball.vx * 0.14;
    let targetY = ball.y * 0.68 + (ctrl ? ctrl.y : ball.y) * 0.32 + ball.vy * 0.1;
    let targetZoom = 1.04;

    if (state.phase === 'goal') {
      targetX = ball.x;
      targetY = ball.y;
      targetZoom = 1.24;
    } else if (ball.isFireShot) {
      targetZoom = 1.12;
    }

    const lerp = Math.min(1, dt * 5.2);
    state.camera.x += (targetX - state.camera.x) * lerp;
    state.camera.y += (targetY - state.camera.y) * lerp;
    state.camera.zoom += (targetZoom - state.camera.zoom) * Math.min(1, dt * 3.5);
  }

  function updateControlledPlayer(p, dt) {
    if (p.tackleTimer > 0) {
      p.tackleTimer -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.08, dt);
      p.vy *= Math.pow(0.08, dt);
      if (Math.random() < dt * 22) spawnDust(p.x, p.y + 18, 1);
      return;
    }

    if (p.skillTimer > 0) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.28, dt);
      p.vy *= Math.pow(0.28, dt);
      return;
    }

    // Savunmada PRES basılıysa top taşıyıcıya akıllı yönel
    if (input.pressTouch && !blueHasPossession()) {
      steerPlayerToward(p, state.ball.x, state.ball.y, 1.08, dt);
      return;
    }

    const mv = getMoveInputVector();
    const mag = Math.min(1, Math.hypot(mv.x, mv.y));
    const sprinting = isSprintActive() && mag > 0.12 && p.stamina > 0.06;

    if (sprinting) {
      p.stamina = Math.max(0, p.stamina - dt * 0.3);
      if (Math.random() < dt * 12) spawnDust(p.x, p.y + 18, 1);
    } else {
      p.stamina = Math.min(1, p.stamina + dt * 0.25);
    }

    const speedBoost = sprinting ? 1.38 : 1.0;
    const dribbleFactor = state.ball.ownerId === p.id ? 0.94 : 1.0;
    const speed = p.baseSpeed * speedBoost * dribbleFactor;

    p.vx = mv.x * speed;
    p.vy = mv.y * speed;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (mag > 0.08) p.facing = Math.atan2(mv.y, mv.x);
  }

  function steerPlayerToward(p, tx, ty, speedFactor, dt) {
    const dx = tx - p.x;
    const dy = ty - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) {
      p.vx *= 0.6;
      p.vy *= 0.6;
      return;
    }
    const spd = p.baseSpeed * speedFactor;
    p.vx = (dx / dist) * spd;
    p.vy = (dy / dist) * spd;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.facing = Math.atan2(dy, dx);
  }

  function updateBlueTeammateAI(p, dt) {
    const ball = state.ball;
    if (ball.ownerId === p.id) {
      state.controlledId = p.id;
      return;
    }
    const owner = state.players.find(function (pl) { return pl.id === ball.ownerId; });

    if (p.role === 'defender') {
      // Mavi Defans #3: kendi yarı sahasını akıllıca korur!
      if (owner && owner.team === 'red' && ball.x < WORLD.cx + 120) {
        const interceptX = Math.max(WORLD.left + 210, ball.x - 45);
        steerPlayerToward(p, interceptX, ball.y, 0.92, dt);
      } else {
        const defX = Math.max(WORLD.left + 240, Math.min(WORLD.cx - 80, ball.x - 280));
        const defY = WORLD.cy + (ball.y - WORLD.cy) * 0.55;
        steerPlayerToward(p, defX, defY, 0.84, dt);
      }
      return;
    }

    // Orta Saha #7 veya serbest kalan Forvet #10
    if (owner && owner.team === 'blue') {
      const targetX = Math.min(WORLD.right - 220, Math.max(WORLD.cx - 60, ball.x + 210));
      const targetY = ball.y < WORLD.cy ? WORLD.cy + 215 : WORLD.cy - 215;
      steerPlayerToward(p, targetX, targetY, 0.92, dt);
    } else {
      const midX = Math.max(WORLD.left + 320, Math.min(WORLD.cx + 160, ball.x - 140));
      const midY = WORLD.cy + (ball.y - WORLD.cy) * 0.6;
      steerPlayerToward(p, midX, midY, 0.86, dt);
    }
  }

  function updateRedOpponentAI(p, dt) {
    const diff = getDiff();
    const ball = state.ball;
    const owner = state.players.find(function (pl) { return pl.id === ball.ownerId; });
    p.aiThinkTimer = Math.max(0, p.aiThinkTimer - dt);

    if (p.tackleTimer > 0) {
      p.tackleTimer -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.08, dt);
      p.vy *= Math.pow(0.08, dt);
      return;
    }

    if (ball.ownerId === p.id) {
      // Kırmızı oyuncu mavi kaleye saldırır veya boş takım arkadaşına pas verir
      const distGoal = Math.hypot(WORLD.left - p.x, WORLD.cy - p.y);

      if (p.role !== 'striker' && distGoal > 680 && p.aiThinkTimer <= 0) {
        const striker = state.players.find(function (pl) { return pl.id === 'red_9'; });
        if (striker && striker.x < p.x - 90) {
          const ang = Math.atan2(striker.y - p.y, striker.x - p.x);
          p.facing = ang;
          state.kickoffLock = false;
          ball.ownerId = null;
          ball.pickupCooldown = 0.2;
          ball.vx = Math.cos(ang) * 760;
          ball.vy = Math.sin(ang) * 760;
          ball.vz = 50;
          p.kickAnim = 0.2;
          p.aiThinkTimer = 0.9;
          sound.playPass();
          return;
        }
      }

      const aimY = WORLD.cy + (p.y < WORLD.cy ? 70 : -70);
      steerPlayerToward(p, WORLD.left + 40, aimY, diff.aiSpeed, dt);

      if (distGoal < 520 && p.aiThinkTimer <= 0) {
        p.facing = Math.atan2(aimY - p.y, WORLD.left - p.x);
        fireShotFromPlayer(p, diff.aiShotPower + Math.random() * 0.2);
        p.aiThinkTimer = diff.shotCooldown;
      }
      return;
    }

    // Savunma & pres organizasyonu (sadece topa en yakın 1 kırmızı oyuncu aktif pres yapar!)
    const redOutfield = state.players.filter(function (pl) { return pl.team === 'red' && pl.role !== 'goalkeeper'; });
    redOutfield.sort(function (a, b) {
      return Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y);
    });
    const isPresser = redOutfield[0] && redOutfield[0].id === p.id;

    if (isPresser && (!owner || owner.team === 'blue')) {
      const dBall = Math.hypot(ball.x - p.x, ball.y - p.y);
      if (
        p.role === 'defender' &&
        owner &&
        owner.team === 'blue' &&
        dBall < 135 &&
        dBall > 55 &&
        p.tackleCooldown <= 0 &&
        Math.random() < diff.tackleChance * dt * 2.5
      ) {
        p.tackleTimer = 0.27;
        p.tackleCooldown = 1.9;
        const ang = Math.atan2(ball.y - p.y, ball.x - p.x);
        p.facing = ang;
        p.vx = Math.cos(ang) * 560;
        p.vy = Math.sin(ang) * 560;
        spawnDust(p.x, p.y + 16, 8);
        sound.playTackle();
        return;
      }
      steerPlayerToward(p, ball.x + 18, ball.y, diff.aiSpeed * 0.94, dt);
    } else if (p.role === 'defender') {
      const defX = Math.min(WORLD.right - 240, Math.max(WORLD.cx + 120, ball.x + 250));
      const defY = WORLD.cy + (ball.y - WORLD.cy) * 0.55;
      steerPlayerToward(p, defX, defY, diff.aiSpeed * 0.85, dt);
    } else if (p.role === 'midfielder') {
      const midX = Math.min(WORLD.right - 360, Math.max(WORLD.cx - 120, ball.x + 110));
      const midY = WORLD.cy + (ball.y < WORLD.cy ? 190 : -190);
      steerPlayerToward(p, midX, midY, diff.aiSpeed * 0.86, dt);
    } else {
      const fwdX = Math.max(WORLD.left + 260, ball.x - 210);
      const fwdY = WORLD.cy + (ball.y < WORLD.cy ? 160 : -160);
      steerPlayerToward(p, fwdX, fwdY, diff.aiSpeed * 0.88, dt);
    }
  }

  function updateGoalkeeperAI(p, dt) {
    const diff = getDiff();
    const ball = state.ball;
    const isBlue = p.team === 'blue';
    const lineX = isBlue ? WORLD.left + 50 : WORLD.right - 50;

    if (ball.ownerId === p.id) {
      p.aiThinkTimer -= dt;
      p.vx = 0;
      p.vy = 0;
      p.facing = isBlue ? 0 : Math.PI;
      if (p.aiThinkTimer <= 0) {
        const mates = state.players.filter(function (pl) {
          return pl.team === p.team && pl.role !== 'goalkeeper';
        });
        const target = mates[Math.floor(Math.random() * mates.length)];
        const ang = target ? Math.atan2(target.y - p.y, target.x - p.x) : (isBlue ? 0 : Math.PI);
        p.facing = ang;
        ball.ownerId = null;
        ball.pickupCooldown = 0.24;
        ball.isFireShot = false;
        ball.vx = Math.cos(ang) * 860;
        ball.vy = Math.sin(ang) * 860;
        ball.vz = 180;
        p.kickAnim = 0.24;
        sound.playKick(0.65, false);
        if (isBlue && target) state.controlledId = target.id;
      }
      return;
    }

    const approaching = isBlue ? ball.vx < -240 : ball.vx > 240;
    const nearGoal = isBlue ? ball.x < WORLD.left + 480 : ball.x > WORLD.right - 480;
    let targetY = Math.max(WORLD.goalTop + 26, Math.min(WORLD.goalBottom - 26, ball.y));

    if (approaching && nearGoal) {
      const tReach = Math.abs((lineX - ball.x) / (ball.vx || 1));
      const predictedY = ball.y + ball.vy * Math.min(tReach, 0.72);
      targetY = Math.max(WORLD.goalTop + 20, Math.min(WORLD.goalBottom - 20, predictedY));
      if (Math.abs(targetY - p.y) > 30 && p.diveTimer <= 0) {
        p.diveTimer = 0.36;
        p.diveDir = Math.sign(targetY - p.y);
      }
    }

    // Mavi kaleci güçlü ve adil olsun ki kolay ucuz gol yenmesin!
    const gkMult = isBlue ? 1.08 : diff.gkSpeed;
    const speedMult = (p.diveTimer > 0 ? 1.42 : 1.02) * gkMult;
    steerPlayerToward(p, lineX, targetY, speedMult, dt);
    p.facing = isBlue ? 0 : Math.PI;
  }

  function resolvePlayerCollisions() {
    for (let i = 0; i < state.players.length; i++) {
      for (let j = i + 1; j < state.players.length; j++) {
        const a = state.players[i];
        const b = state.players[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius - 4;
        if (dist > 0 && dist < minDist) {
          const push = (minDist - dist) * 0.5;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }
  }

  function updateBall(dt) {
    const ball = state.ball;
    if (ball.pickupCooldown > 0) ball.pickupCooldown = Math.max(0, ball.pickupCooldown - dt);

    if (ball.ownerId) {
      const owner = state.players.find(function (p) { return p.id === ball.ownerId; });
      if (!owner) {
        ball.ownerId = null;
      } else {
        const offset = owner.radius + ball.radius - 1;
        ball.x = owner.x + Math.cos(owner.facing) * offset;
        ball.y = owner.y + Math.sin(owner.facing) * offset;
        ball.vx = owner.vx;
        ball.vy = owner.vy;
        ball.z = 0;
        ball.vz = 0;
        ball.isFireShot = false;
        ball.spin += Math.hypot(owner.vx, owner.vy) * dt * 0.05;

        // Çalım sırasında kısa süreliğine top kapılamaz!
        if (ball.pickupCooldown <= 0 && owner.skillTimer <= 0) {
          for (let i = 0; i < state.players.length; i++) {
            const other = state.players[i];
            if (other.team === owner.team) continue;
            const d = Math.hypot(other.x - ball.x, other.y - ball.y);
            const stealR = other.tackleTimer > 0 ? other.radius + 26 : other.radius + 10;
            if (d < stealR) {
              ball.ownerId = other.id;
              ball.pickupCooldown = 0.34;
              state.kickoffLock = false;
              state.lastTouchedBy = other.id;
              other.touches++;
              if (other.team === 'blue' && other.role !== 'goalkeeper') {
                state.controlledId = other.id;
              }
              if (other.role === 'goalkeeper') {
                other.aiThinkTimer = 0.45;
                recordSave(other);
              } else {
                if (other.tackleTimer > 0) {
                  addScreenShake(5, 0.16);
                  sayCommentary(other.roleLabel + ' kayarak tertemiz top kesti!');
                }
                sound.playKick(0.32, false);
              }
              spawnSpark(ball.x, ball.y, '#ffe066', 9);
              break;
            }
          }
        }
        return;
      }
    }

    // Serbest top fiziği
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.z > 0 || ball.vz !== 0) {
      ball.z += ball.vz * dt;
      ball.vz -= 760 * dt;
      if (ball.z <= 0) {
        ball.z = 0;
        if (Math.abs(ball.vz) > 80) ball.vz = -ball.vz * 0.46;
        else ball.vz = 0;
      }
    }

    const friction = Math.pow(0.26, dt);
    ball.vx *= friction;
    ball.vy *= friction;
    const speed = Math.hypot(ball.vx, ball.vy);
    ball.spin += speed * dt * 0.048;
    if (speed < 340) ball.isFireShot = false;

    if (speed > 380) {
      ball.trail.push({ x: ball.x, y: ball.y - ball.z * 0.6, fire: ball.isFireShot });
      if (ball.trail.length > (ball.isFireShot ? 16 : 10)) ball.trail.shift();
      if (ball.isFireShot && Math.random() < 0.72) {
        spawnSpark(ball.x, ball.y - ball.z * 0.6, '#ff922b', 1);
      }
    } else if (ball.trail.length > 0) {
      ball.trail.shift();
    }

    // Üst/alt çizgi sekmesi
    if (ball.y - ball.radius < WORLD.top) {
      ball.y = WORLD.top + ball.radius;
      ball.vy = Math.abs(ball.vy) * 0.78;
    } else if (ball.y + ball.radius > WORLD.bottom) {
      ball.y = WORLD.bottom - ball.radius;
      ball.vy = -Math.abs(ball.vy) * 0.78;
    }

    const inGoalMouthY = ball.y > WORLD.goalTop + 8 && ball.y < WORLD.goalBottom - 8;

    // Sol kale (Mavi kale -> Kırmızı gol)
    if (ball.x - ball.radius < WORLD.left) {
      if (inGoalMouthY) {
        if (ball.x < WORLD.left - 22) {
          state.netRippleLeft = 1.0;
          onGoalScored('red');
          return;
        }
      } else {
        if (Math.abs(ball.y - WORLD.goalTop) < 22 || Math.abs(ball.y - WORLD.goalBottom) < 22) {
          sound.playPostHit();
          addScreenShake(7, 0.22);
          spawnSpark(WORLD.left, ball.y, '#ffffff', 16);
          sayCommentary('DİREK! Top direkten döndü!');
        }
        ball.x = WORLD.left + ball.radius;
        ball.vx = Math.abs(ball.vx) * 0.76;
      }
    }

    // Sağ kale (Kırmızı kale -> Mavi gol)
    if (ball.x + ball.radius > WORLD.right) {
      if (inGoalMouthY) {
        if (ball.x > WORLD.right + 22) {
          state.netRippleRight = 1.0;
          onGoalScored('blue');
          return;
        }
      } else {
        if (Math.abs(ball.y - WORLD.goalTop) < 22 || Math.abs(ball.y - WORLD.goalBottom) < 22) {
          sound.playPostHit();
          addScreenShake(7, 0.22);
          spawnSpark(WORLD.right, ball.y, '#ffffff', 16);
          sayCommentary('TOP DİREĞİ YALADI! İnanılmaz şut!');
        }
        ball.x = WORLD.right - ball.radius;
        ball.vx = -Math.abs(ball.vx) * 0.76;
      }
    }

    // Serbest top kontrolü / kaleci kurtarışı
    if (ball.pickupCooldown <= 0) {
      for (let i = 0; i < state.players.length; i++) {
        const p = state.players[i];
        const d = Math.hypot(p.x - ball.x, p.y - ball.y);
        const reach = p.role === 'goalkeeper' ? p.radius + 26 : p.radius + 14;
        if (d < reach && ball.z < 46) {
          state.kickoffLock = false;
          if (p.role === 'goalkeeper' && speed > 320) {
            recordSave(p);
            if (speed > 920 || ball.isFireShot) {
              const deflect = (p.team === 'blue' ? 0 : Math.PI) + (Math.random() - 0.5) * 1.1;
              ball.vx = Math.cos(deflect) * 440;
              ball.vy = Math.sin(deflect) * 440;
              ball.isFireShot = false;
              ball.pickupCooldown = 0.24;
              addScreenShake(5, 0.16);
              spawnSpark(ball.x, ball.y, '#ffe066', 14);
              return;
            }
          }
          ball.ownerId = p.id;
          ball.isFireShot = false;
          ball.pickupCooldown = 0.18;
          state.lastTouchedBy = p.id;
          p.touches++;
          if (p.role === 'goalkeeper') {
            p.aiThinkTimer = 0.48;
          } else if (p.team === 'blue') {
            state.controlledId = p.id;
          }
          return;
        }
      }
    }
  }

  function recordSave(keeper) {
    keeper.saves++;
    if (keeper.team === 'blue') state.savesBlue++;
    else state.savesRed++;
    sound.playSave();
    showToast('KURTARIŞ!', 0.85);
    const side = keeper.team === 'blue' ? 'Mavi' : state.opponentName;
    sayCommentary(side + ' ' + keeper.roleLabel + ' müthiş uzanıp gole izin vermedi!');
  }

  function onGoalScored(scoringTeam) {
    if (scoringTeam === 'blue') {
      state.scoreBlue++;
      career.goals++;
      saveCareer();
    } else {
      state.scoreRed++;
    }
    updateHud();

    let scorer = state.players.find(function (p) {
      return p.id === state.lastTouchedBy && p.team === scoringTeam;
    });
    if (!scorer) {
      scorer = state.players.find(function (p) {
        return p.team === scoringTeam && p.role === 'striker';
      });
    }
    if (scorer) scorer.goals++;

    state.players.forEach(function (p) { p.celebrate = p.team === scoringTeam; });

    state.phase = 'goal';
    state.phaseTimer = 2.55;
    state.slowMoTimer = 0.45;
    state._nextKickoffTeam = scoringTeam === 'blue' ? 'red' : 'blue';
    state.screenFlash = 0.82;
    addScreenShake(12, 0.36);

    spawnGoalConfetti(scoringTeam);
    sound.playGoalFanfare(scoringTeam === 'blue');

    goalCardEl.className = scoringTeam === 'blue' ? 'goal-card' : 'goal-card red-goal';
    goalTitleEl.textContent = state.isGoldenGoal
      ? 'ALTIN GOL!'
      : scoringTeam === 'blue'
      ? 'GOL SEVİNCİ!'
      : 'RAKİP GOLÜ!';
    const teamText = scoringTeam === 'blue' ? 'MAVİ TAKIM (SEN)' : state.opponentName;
    goalSubEl.textContent = (scorer ? scorer.roleLabel : 'FORVET') + '  •  ' + teamText;
    Renderer.drawPortrait(goalPortraitCanvas, scorer, true);
    goalBannerEl.classList.remove('hidden');

    sayCommentary('GOOOOL! ' + (scorer ? scorer.roleLabel : 'FORVET') + ' ağları havalandırdı!', 3.2);
  }

  function finishMatch() {
    state.phase = 'ended';
    goalBannerEl.classList.add('hidden');
    toastEl.classList.add('hidden');
    sound.playWhistle(true);

    const blueWon = state.scoreBlue > state.scoreRed;
    const isTournament = state.mode === 'tournament';
    const isFinal = isTournament && state.tournamentRound >= TOURNAMENT_ROUNDS.length - 1;

    btnNextRound.classList.add('hidden');

    if (blueWon) {
      career.wins++;
      if (isTournament && isFinal) {
        career.cups++;
        endRibbonEl.textContent = '🏆 ŞAMPİYONLAR KUPASI SENİN!';
        spawnGoalConfetti('blue');
      } else if (isTournament) {
        endRibbonEl.textContent = 'TUR ATLADIN! SONRAKİ RAKİBE HAZIRLAN';
        btnNextRound.classList.remove('hidden');
      } else {
        endRibbonEl.textContent = state.isGoldenGoal ? 'ALTIN GOLLE ZAFER!' : 'ZAFER! MAVİ TAKIM KAZANDI';
      }
    } else {
      endRibbonEl.textContent = isTournament
        ? 'TURNUVADAN ELENDİN • TEKRAR DENE'
        : 'MAÇ SONU • ' + state.opponentName + ' KAZANDI';
    }
    saveCareer();
    updateRecordUI();

    finalScoreEl.textContent = 'MAVİ ' + state.scoreBlue + ' - ' + state.scoreRed + ' ' + state.opponentName;

    let mvp = state.players[0];
    let bestPts = -1;
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      const pts = p.goals * 5 + p.saves * 3 + p.touches * 0.2 + (p.team === 'blue' ? 0.1 : 0);
      if (pts > bestPts) {
        bestPts = pts;
        mvp = p;
      }
    }
    mvpNameEl.textContent = mvp.roleLabel;
    const mvpTeam = mvp.team === 'blue' ? 'Mavi Takım' : state.opponentName;
    mvpStatsEl.textContent =
      mvp.role === 'goalkeeper' ? mvp.saves + ' Kurtarış  •  ' + mvpTeam : mvp.goals + ' Gol  •  ' + mvpTeam;
    Renderer.drawPortrait(mvpPortraitCanvas, mvp, true);

    endStatsEl.innerHTML =
      '<span>Şut: <b>' + state.shotsBlue + '</b> - <b>' + state.shotsRed + '</b></span>' +
      '<span>Pas: <b>' + state.passesBlue + '</b></span>' +
      '<span>Kurtarış: <b>' + state.savesBlue + '</b> - <b>' + state.savesRed + '</b></span>';

    endOverlay.classList.remove('hidden');
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.confetti.length - 1; i >= 0; i--) {
      const c = state.confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      if (c.life <= 0) state.confetti.splice(i, 1);
    }
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Başlangıç kurulumu ve menü karakter portreleri
  updateRecordUI();
  initPlayers();
  resetPositions('blue');
  updateHud();
  Renderer.drawPortrait(document.getElementById('menu-blue-portrait'), state.players[0], false);
  Renderer.drawPortrait(document.getElementById('menu-red-portrait'), state.players[4], false);

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);

    const ctrl = getControlledPlayer();
    const passTarget =
      state.phase === 'playing' && ctrl && state.ball.ownerId === ctrl.id
        ? findBestPassTarget(ctrl)
        : null;

    Renderer.renderFrame(ctx, canvas, state, input, passTarget ? passTarget.id : null);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})(window);
