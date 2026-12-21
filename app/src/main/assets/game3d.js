/* Süper Futbol 3D — 5v5 Gerçek 3D Fizik, Yayın Kamerası, Futbol Kuralları (Taç/Korner/Aut) ve Turnuva */
(function (global) {
  'use strict';

  const PITCH = global.SuperFutbolPitch;
  const Stadium3D = global.SuperFutbolStadium3D;
  const Player3D = global.SuperFutbolPlayer3D;
  const sound = global.SuperFutbolAudio;

  const MATCH_DURATION = 120;
  const STORAGE_KEY = 'super_futbol_3d_career_v1';

  const DIFFICULTY = {
    easy:   { label: 'KOLAY',  aiSpeed: 0.72, gkSpeed: 0.80, aiShotPower: 0.48, tackleChance: 0.16, shotCooldown: 1.65 },
    normal: { label: 'NORMAL', aiSpeed: 0.85, gkSpeed: 0.94, aiShotPower: 0.62, tackleChance: 0.30, shotCooldown: 1.20 },
    legend: { label: 'EFSANE', aiSpeed: 0.98, gkSpeed: 1.08, aiShotPower: 0.78, tackleChance: 0.50, shotCooldown: 0.88 },
  };

  const TOURNAMENT_ROUNDS = [
    { stage: 'ÇEYREK FİNAL', opponentName: 'KIZIL KARTALLAR', boost: 0.94 },
    { stage: 'YARI FİNAL',   opponentName: 'ATEŞ YILDIZI',    boost: 1.00 },
    { stage: 'BÜYÜK FİNAL',  opponentName: 'KIRMIZI DEVLER',  boost: 1.06 },
  ];

  // 5v5 Gerçekçi Kadro (X: -46..+46, Z: -29..+29)
  const ROSTER = [
    {
      id: 'blue_10', team: 'blue', role: 'striker', roleLabel: 'FORVET #10', backName: 'FORVET', number: '10',
      homeX: -7.5, homeZ: -1.5,
      skin: '#f1c29b', hair: '#6b3e1f', hairStyle: 'spiky_headband', bandColor: '#2aa7ff',
      jerseyPrimary: '#1971c2', jerseySecondary: '#eef6ff', striped: true,
      shorts: '#f4f7fc', socks: '#1971c2', cleatColor: '#38d9a9', gloves: null, armband: false, baseSpeed: 13.8,
    },
    {
      id: 'blue_7', team: 'blue', role: 'midfielder', roleLabel: 'ORTA SAHA #7', backName: 'ORTA SAHA', number: '7',
      homeX: -14.5, homeZ: 9.5,
      skin: '#c78d60', hair: '#4a2b17', hairStyle: 'ponytail', bandColor: '#1c7ed6',
      jerseyPrimary: '#1971c2', jerseySecondary: '#eef6ff', striped: true,
      shorts: '#f4f7fc', socks: '#1971c2', cleatColor: '#339af0', gloves: null, armband: false, baseSpeed: 13.3,
    },
    {
      id: 'blue_5', team: 'blue', role: 'defender', roleLabel: 'DEFANS #5', backName: 'DEFANS', number: '5',
      homeX: -27, homeZ: -8.5,
      skin: '#e5b18a', hair: '#2c1e16', hairStyle: 'swept', bandColor: null,
      jerseyPrimary: '#1971c2', jerseySecondary: '#eef6ff', striped: true,
      shorts: '#f4f7fc', socks: '#1971c2', cleatColor: '#1c7ed6', gloves: null, armband: false, baseSpeed: 12.6,
    },
    {
      id: 'blue_3', team: 'blue', role: 'defender', roleLabel: 'DEFANS #3', backName: 'STOPER', number: '3',
      homeX: -27, homeZ: 8.5,
      skin: '#b87d52', hair: '#1f1916', hairStyle: 'cropped', bandColor: null,
      jerseyPrimary: '#1971c2', jerseySecondary: '#eef6ff', striped: true,
      shorts: '#f4f7fc', socks: '#1971c2', cleatColor: '#1c7ed6', gloves: null, armband: false, baseSpeed: 12.6,
    },
    {
      id: 'blue_1', team: 'blue', role: 'goalkeeper', roleLabel: 'KALECİ #1', backName: 'KALECİ', number: '1',
      homeX: -43.5, homeZ: 0,
      skin: '#f2c29b', hair: '#6b4226', hairStyle: 'swept', bandColor: null,
      jerseyPrimary: '#d8e63c', jerseySecondary: '#209696', striped: false,
      shorts: '#164e5a', socks: '#209696', cleatColor: '#ffd43b', gloves: '#ffe066', armband: false, baseSpeed: 12.5,
    },
    {
      id: 'red_9', team: 'red', role: 'striker', roleLabel: 'FORVET #9', backName: 'GOLCÜ', number: '9',
      homeX: 8.5, homeZ: -1.5,
      skin: '#f1c29b', hair: '#1d1c20', hairStyle: 'spiky_dark', bandColor: null,
      jerseyPrimary: '#c92a2a', jerseySecondary: '#861318', striped: true,
      shorts: '#252830', socks: '#c92a2a', cleatColor: '#ff5252', gloves: null, armband: true, baseSpeed: 13.0,
    },
    {
      id: 'red_8', team: 'red', role: 'midfielder', roleLabel: 'ORTA SAHA #8', backName: 'KAPTAN', number: '8',
      homeX: 15.5, homeZ: 9.5,
      skin: '#dfb089', hair: '#3b2416', hairStyle: 'swept', bandColor: null,
      jerseyPrimary: '#c92a2a', jerseySecondary: '#ffffff', striped: false,
      shorts: '#252830', socks: '#c92a2a', cleatColor: '#e03131', gloves: null, armband: false, baseSpeed: 12.5,
    },
    {
      id: 'red_4', team: 'red', role: 'defender', roleLabel: 'DEFANS #4', backName: 'DEFANS', number: '4',
      homeX: 27, homeZ: -8.5,
      skin: '#8c583a', hair: '#1c1512', hairStyle: 'cropped', bandColor: null,
      jerseyPrimary: '#c92a2a', jerseySecondary: '#ffffff', striped: false,
      shorts: '#252830', socks: '#c92a2a', cleatColor: '#e03131', gloves: null, armband: false, baseSpeed: 12.2,
    },
    {
      id: 'red_2', team: 'red', role: 'defender', roleLabel: 'DEFANS #2', backName: 'BEK', number: '2',
      homeX: 27, homeZ: 8.5,
      skin: '#e5b18a', hair: '#2a1f1b', hairStyle: 'swept', bandColor: null,
      jerseyPrimary: '#c92a2a', jerseySecondary: '#ffffff', striped: false,
      shorts: '#252830', socks: '#c92a2a', cleatColor: '#e03131', gloves: null, armband: false, baseSpeed: 12.2,
    },
    {
      id: 'red_1', team: 'red', role: 'goalkeeper', roleLabel: 'KALECİ #1', backName: 'KALECİ', number: '1',
      homeX: 43.5, homeZ: 0,
      skin: '#f2c29b', hair: '#5c3a22', hairStyle: 'swept', bandColor: null,
      jerseyPrimary: '#f76707', jerseySecondary: '#252830', striped: false,
      shorts: '#252830', socks: '#f76707', cleatColor: '#ff922b', gloves: '#f1f5f9', armband: false, baseSpeed: 12.2,
    },
  ];

  // DOM referansları
  const mountEl = document.getElementById('webgl-mount');
  const minimapCanvas = document.getElementById('minimap-canvas');
  const minimapCtx = minimapCanvas.getContext('2d');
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
  const startOverlay = document.getElementById('start-overlay');
  const pauseOverlay = document.getElementById('pause-overlay');
  const endOverlay = document.getElementById('end-overlay');
  const endRibbonEl = document.getElementById('end-ribbon');
  const finalScoreEl = document.getElementById('final-score');
  const mvpNameEl = document.getElementById('mvp-name');
  const mvpStatsEl = document.getElementById('mvp-stats');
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

  // ==================== THREE.JS 3D SAHNE KURULUMU ====================
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.5, 340);

  const stadium = Stadium3D.createStadium(scene);
  const ball3D = Player3D.createBall3D();
  scene.add(ball3D.mesh);

  // 3D Partikül havuzu (çim sıçraması, şut kıvılcımı, konfeti)
  const particleGroup = new THREE.Group();
  scene.add(particleGroup);
  const particleGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  const particles3D = [];

  function spawn3DParticles(x, y, z, colorHex, count, spread, upward) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(particleGeo, mat);
      m.position.set(x, y, z);
      particleGroup.add(m);
      particles3D.push({
        mesh: m,
        vx: (Math.random() - 0.5) * spread,
        vy: Math.random() * upward + 1.5,
        vz: (Math.random() - 0.5) * spread,
        life: 0.45 + Math.random() * 0.45,
        gravity: 16,
      });
    }
  }

  function spawnGoalConfetti3D(cx, cz, isBlue) {
    const colors = isBlue ? [0x339af0, 0xffd43b, 0xffffff, 0x38d9a9] : [0xff5252, 0xffd43b, 0xffffff, 0xff922b];
    for (let i = 0; i < 65; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.08, 0.22),
        new THREE.MeshBasicMaterial({ color: colors[i % colors.length] })
      );
      m.position.set(cx + (Math.random() - 0.5) * 18, 9 + Math.random() * 8, cz + (Math.random() - 0.5) * 14);
      particleGroup.add(m);
      particles3D.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 5,
        vy: -1.5 - Math.random() * 2.5,
        vz: (Math.random() - 0.5) * 5,
        life: 2.2 + Math.random() * 1.0,
        gravity: 2.2,
      });
    }
  }

  function updateParticles3D(dt) {
    for (let i = particles3D.length - 1; i >= 0; i--) {
      const pt = particles3D[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        particleGroup.remove(pt.mesh);
        particles3D.splice(i, 1);
        continue;
      }
      pt.vy -= pt.gravity * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y = Math.max(0.08, pt.mesh.position.y + pt.vy * dt);
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.rotation.x += dt * 7;
      pt.mesh.rotation.y += dt * 5;
    }
  }

  // ==================== OYUN DURUMU ====================
  const state = {
    mode: 'quick',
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
    lastTouchedTeam: 'blue',
    players: [],
    rigs: Object.create(null),
    ball: {
      x: 0, y: 0.42, z: 0,
      vx: 0, vy: 0, vz: 0,
      radius: 0.42,
      ownerId: null,
      pickupCooldown: 0,
      isFireShot: false,
      curveZ: 0,
    },
    camFocusX: 0,
    camFocusZ: 0,
    camHeight: 16.8,
    camBack: 24.5,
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
    state.commentaryTimer = duration || 3.0;
  }

  function showToast(text, duration) {
    toastEl.textContent = text;
    toastEl.classList.remove('hidden');
    state.toastTimer = duration || 1.2;
  }

  function addScreenShake(mag, dur) {
    state.shakeMag = Math.max(state.shakeMag, mag);
    state.shakeTime = Math.max(state.shakeTime, dur);
  }

  function initPlayers() {
    // Önceki rigleri temizle
    Object.keys(state.rigs).forEach(function (id) {
      scene.remove(state.rigs[id].root);
    });
    state.rigs = Object.create(null);

    state.players = ROSTER.map(function (spec) {
      const rig = Player3D.createPlayerMesh(spec);
      scene.add(rig.root);
      state.rigs[spec.id] = rig;

      return Object.assign({}, spec, {
        x: spec.homeX,
        z: spec.homeZ,
        vx: 0,
        vz: 0,
        facing: spec.team === 'blue' ? Math.PI / 2 : -Math.PI / 2,
        radius: 0.78,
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

    state.ball.x = 0;
    state.ball.y = 0.42;
    state.ball.z = 0;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.vz = 0;
    state.ball.ownerId = null;
    state.ball.pickupCooldown = 0;
    state.ball.isFireShot = false;
    state.ball.curveZ = 0;

    state.players.forEach(function (p) {
      p.x = p.homeX;
      p.z = p.homeZ;
      p.vx = 0;
      p.vz = 0;
      p.facing = p.team === 'blue' ? Math.PI / 2 : -Math.PI / 2;
      p.kickAnim = 0;
      p.tackleTimer = 0;
      p.skillTimer = 0;
      p.diveTimer = 0;
      p.celebrate = false;
      p.stamina = Math.max(p.stamina, 0.85);
    });

    const kicker = state.players.find(function (p) {
      return p.id === (state.kickoffTeam === 'blue' ? 'blue_10' : 'red_9');
    });
    if (kicker) {
      kicker.x = state.kickoffTeam === 'blue' ? -1.8 : 1.8;
      kicker.z = 0;
    }
    state.controlledId = 'blue_10';
    state.camFocusX = 0;
    state.camFocusZ = 0;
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
    state.lastTouchedTeam = 'blue';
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
    sayCommentary('3D Şampiyonlar Stadyumu\'nda maç başladı! Mavi Takım santrayı yapıyor.');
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

  function getControlledPlayer() {
    return state.players.find(function (p) { return p.id === state.controlledId; }) || state.players[0];
  }

  function blueHasPossession() {
    const owner = state.players.find(function (p) { return p.id === state.ball.ownerId; });
    return Boolean(owner && owner.team === 'blue');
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

  function updateContextualButtons() {
    const off = blueHasPossession();
    btnPass.textContent = off ? 'PAS' : 'DEĞİŞ';
    btnSkill.textContent = off ? 'ÇALIM' : 'PRES';
    btnShoot.textContent = off ? 'ŞUT' : 'KAY';
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function findBestPassTarget(fromPlayer) {
    const mates = state.players.filter(function (p) {
      return p.team === fromPlayer.team && p.id !== fromPlayer.id && p.role !== 'goalkeeper';
    });
    if (!mates.length) return null;
    let best = mates[0];
    let bestScore = -9999;
    for (let i = 0; i < mates.length; i++) {
      const m = mates[i];
      const dx = m.x - fromPlayer.x;
      const dz = m.z - fromPlayer.z;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, dz);
      const align = Math.cos(normalizeAngle(ang - fromPlayer.facing));
      const score = align * 1.9 - dist / 52 + (m.x > fromPlayer.x ? 0.35 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = m;
      }
    }
    return best;
  }

  // ==================== KONTROLLER ====================
  function updateJoystick(clientX, clientY) {
    const maxR = 46;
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
    joyBase.style.left = (e.clientX - rect.width / 2) + 'px';
    joyBase.style.top = (e.clientY - rect.height / 2) + 'px';
    joyBase.style.bottom = 'auto';
    updateJoystick(e.clientX, e.clientY);
  });
  joyArea.addEventListener('pointermove', function (e) {
    if (e.pointerId === input.joyPointerId) updateJoystick(e.clientX, e.clientY);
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
    if (blueHasPossession()) triggerSkillMove();
    else input.pressTouch = true;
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
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) !== -1) e.preventDefault();
    if (!input.keys[e.code]) {
      input.keys[e.code] = true;
      if (e.code === 'Space') { beginShootOrTackle(); btnShoot.classList.add('active'); }
      else if (e.code === 'KeyE' || e.code === 'KeyX') performPassOrSwitch();
      else if (e.code === 'KeyQ' || e.code === 'KeyC') {
        if (blueHasPossession()) triggerSkillMove();
        else input.pressTouch = true;
      } else if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
      else if (e.code === 'KeyM') sound.toggle(btnSound);
    }
  });
  window.addEventListener('keyup', function (e) {
    input.keys[e.code] = false;
    if (e.code === 'Space') { releaseShot(); btnShoot.classList.remove('active'); }
    else if (e.code === 'KeyQ' || e.code === 'KeyC') input.pressTouch = false;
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

  document.getElementById('btn-quick-match').addEventListener('click', function () { startNewMatch('quick', 0); });
  document.getElementById('btn-tournament').addEventListener('click', function () { startNewMatch('tournament', 0); });
  btnReplay.addEventListener('click', function () { startNewMatch(state.mode, 0); });
  btnNextRound.addEventListener('click', function () { startNewMatch('tournament', state.tournamentRound + 1); });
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

  // ==================== AKSİYONLAR ====================
  function performPassOrSwitch() {
    if (state.phase !== 'playing') return;
    const me = getControlledPlayer();

    if (state.ball.ownerId === me.id) {
      const target = findBestPassTarget(me);
      if (!target) return;
      const leadX = target.x + target.vx * 0.25;
      const leadZ = target.z + target.vz * 0.25;
      const dx = leadX - me.x;
      const dz = leadZ - me.z;
      const dist = Math.hypot(dx, dz) || 1;
      const passSpeed = Math.min(34, Math.max(21, dist * 1.45));

      state.kickoffLock = false;
      state.ball.ownerId = null;
      state.ball.pickupCooldown = 0.16;
      state.ball.isFireShot = false;
      state.ball.curveZ = 0;
      state.ball.vx = (dx / dist) * passSpeed;
      state.ball.vz = (dz / dist) * passSpeed;
      state.ball.vy = 2.6;
      me.facing = Math.atan2(dx, dz);
      me.kickAnim = 0.24;
      state.lastTouchedBy = me.id;
      state.lastTouchedTeam = me.team;
      state.passesBlue++;
      state.controlledId = target.id;

      sound.playPass();
      spawn3DParticles(state.ball.x, 0.4, state.ball.z, 0x38d9a9, 6, 4, 2);
      sayCommentary(me.roleLabel + ' yerden isabetli pasla ' + target.roleLabel + ' oyuncusunu gördü!');
      updateContextualButtons();
    } else {
      const candidates = state.players
        .filter(function (p) { return p.team === 'blue' && p.role !== 'goalkeeper' && p.id !== me.id; })
        .sort(function (a, b) {
          return Math.hypot(a.x - state.ball.x, a.z - state.ball.z) - Math.hypot(b.x - state.ball.x, b.z - state.ball.z);
        });
      if (candidates.length) {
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
    me.skillTimer = 0.38;
    me.skillCooldown = 1.6;
    me.stamina = Math.max(0, me.stamina - 0.18);
    me.vx = Math.sin(me.facing) * 23;
    me.vz = Math.cos(me.facing) * 23;

    sound.playSkillDash();
    spawn3DParticles(me.x, 0.3, me.z, 0x38bdf8, 12, 6, 3);
    sayCommentary(me.roleLabel + ' estetik bir ÇALIM ile rakibini ekarte etti!');
  }

  function beginShootOrTackle() {
    if (state.phase !== 'playing') return;
    const me = getControlledPlayer();
    if (!me) return;

    if (state.ball.ownerId === me.id) {
      input.shootHeld = true;
      input.shootCharge = 0.22;
    } else if (me.tackleCooldown <= 0) {
      me.tackleTimer = 0.32;
      me.tackleCooldown = 0.82;
      const dx = state.ball.x - me.x;
      const dz = state.ball.z - me.z;
      const dist = Math.hypot(dx, dz) || 1;
      me.facing = Math.atan2(dx, dz);
      me.vx = (dx / dist) * 22;
      me.vz = (dz / dist) * 22;
      spawn3DParticles(me.x, 0.2, me.z, 0x74c69d, 10, 6, 3.5);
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

    const targetGoalX = player.team === 'blue' ? PITCH.halfW : -PITCH.halfW;
    const goalAngle = Math.atan2(targetGoalX - player.x, -player.z);
    const diff = normalizeAngle(goalAngle - aimAngle);
    if (Math.abs(diff) < 0.78) {
      aimAngle = normalizeAngle(aimAngle + diff * 0.36);
    }

    const isSuper = power >= 0.85;
    const speed = 26 + power * 18 + (isSuper ? 6 : 0);

    state.kickoffLock = false;
    ball.ownerId = null;
    ball.pickupCooldown = 0.18;
    ball.isFireShot = isSuper;
    ball.vx = Math.sin(aimAngle) * speed;
    ball.vz = Math.cos(aimAngle) * speed;
    ball.vy = 5.4 + power * 5.8;
    // Hafif falso (kavis)
    ball.curveZ = (player.z > 0 ? -1 : 1) * (2.2 + power * 3.0);

    player.kickAnim = 0.26;
    state.lastTouchedBy = player.id;
    state.lastTouchedTeam = player.team;

    if (player.team === 'blue') state.shotsBlue++;
    else state.shotsRed++;

    sound.playKick(power, isSuper);
    if (isSuper) {
      addScreenShake(0.45, 0.24);
      spawn3DParticles(ball.x, 0.5, ball.z, 0xff6d00, 14, 7, 4.5);
      sayCommentary(player.roleLabel + ' müthiş bir ALEV SÜPER ŞUTU çıkardı!');
    } else {
      spawn3DParticles(ball.x, 0.4, ball.z, 0xffffff, 7, 4, 2.5);
    }
    updateContextualButtons();
  }

  // ==================== FİZİK & 5v5 YAPAY ZEKA ====================
  function getMoveInputVector() {
    let kx = 0;
    let kz = 0;
    if (input.keys.KeyW || input.keys.ArrowUp) kz -= 1;
    if (input.keys.KeyS || input.keys.ArrowDown) kz += 1;
    if (input.keys.KeyA || input.keys.ArrowLeft) kx -= 1;
    if (input.keys.KeyD || input.keys.ArrowRight) kx += 1;
    if (kx !== 0 || kz !== 0) {
      const len = Math.hypot(kx, kz);
      return { x: kx / len, z: kz / len };
    }
    return { x: input.joyX, z: input.joyY };
  }

  function isSprintActive() {
    return input.sprintTouch || Boolean(input.keys.ShiftLeft || input.keys.ShiftRight);
  }

  function steerToward(p, tx, tz, speedFactor, dt) {
    const dx = tx - p.x;
    const dz = tz - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.35) {
      p.vx *= 0.65;
      p.vz *= 0.65;
      return;
    }
    const spd = p.baseSpeed * speedFactor;
    p.vx = (dx / dist) * spd;
    p.vz = (dz / dist) * spd;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.facing = Math.atan2(dx, dz);
  }

  function update(rawDt) {
    state.clock += rawDt;

    if (state.phase === 'start') {
      // Menüdeyken stadyum etrafında sinematik 3D kamera dönüşü
      const ang = state.clock * 0.16;
      camera.position.set(Math.sin(ang) * 34, 18.5, Math.cos(ang) * 34);
      camera.lookAt(0, 1.5, 0);
      stadium.update(rawDt, state.clock, 0, 0);
      syncAllRigs(null);
      return;
    }

    if (state.phase === 'paused' || state.phase === 'ended') return;

    let dt = rawDt;
    if (state.slowMoTimer > 0) {
      state.slowMoTimer = Math.max(0, state.slowMoTimer - rawDt);
      dt = rawDt * 0.36;
    }

    if (state.toastTimer > 0) {
      state.toastTimer -= rawDt;
      if (state.toastTimer <= 0) toastEl.classList.add('hidden');
    }
    if (state.commentaryTimer > 0) {
      state.commentaryTimer -= rawDt;
      if (state.commentaryTimer <= 0) commentaryEl.classList.remove('visible');
    }
    if (state.shakeTime > 0) {
      state.shakeTime = Math.max(0, state.shakeTime - rawDt);
      if (state.shakeTime <= 0) state.shakeMag = 0;
    }
    if (state.netRippleLeft > 0) state.netRippleLeft = Math.max(0, state.netRippleLeft - rawDt * 1.9);
    if (state.netRippleRight > 0) state.netRippleRight = Math.max(0, state.netRippleRight - rawDt * 1.9);

    updateParticles3D(rawDt);
    stadium.update(rawDt, state.clock, state.netRippleLeft, state.netRippleRight);

    if (state.phase === 'kickoff' || state.phase === 'restart') {
      state.phaseTimer -= rawDt;
      updateBroadcastCamera(rawDt);
      syncAllRigs(null);
      if (state.phaseTimer <= 0) state.phase = 'playing';
      return;
    }

    if (state.phase === 'goal') {
      state.phaseTimer -= rawDt;
      state.players.forEach(function (p) { if (p.celebrate) p.stride += rawDt * 10; });
      updateBroadcastCamera(rawDt);
      syncAllRigs(null);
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
          sayCommentary('Süre doldu ve eşitlik var! ALTIN GOL başladı — ilk golü atan kazanır!', 4.2);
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
        input.shootCharge = Math.min(1, input.shootCharge + rawDt * 1.3);
      } else {
        input.shootHeld = false;
        input.shootCharge = 0;
      }
    }

    // Oyuncuları güncelle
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

      // Santra çemberi koruması
      if (state.kickoffLock && p.team !== state.kickoffTeam) {
        const dC = Math.hypot(p.x, p.z);
        if (dC < 8.5) {
          const a = Math.atan2(p.z, p.x);
          p.x = Math.cos(a) * 8.5;
          p.z = Math.sin(a) * 8.5;
        }
      }

      p.x = Math.max(-PITCH.halfW + 0.8, Math.min(PITCH.halfW - 0.8, p.x));
      p.z = Math.max(-PITCH.halfH + 0.8, Math.min(PITCH.halfH - 0.8, p.z));

      const spd = Math.hypot(p.vx, p.vz);
      if (spd > 0.6) p.stride += dt * spd * 1.05;
    }

    resolvePlayerCollisions();
    updateBall(dt);
    updateBroadcastCamera(rawDt);

    const passTarget =
      state.phase === 'playing' && controlled && state.ball.ownerId === controlled.id
        ? findBestPassTarget(controlled)
        : null;
    syncAllRigs(passTarget ? passTarget.id : null);
    updateHud();
    updateContextualButtons();
    drawMinimap();
  }

  function updateControlledPlayer(p, dt) {
    if (p.tackleTimer > 0) {
      p.tackleTimer -= dt;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.vx *= Math.pow(0.08, dt);
      p.vz *= Math.pow(0.08, dt);
      return;
    }
    if (p.skillTimer > 0) {
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.vx *= Math.pow(0.32, dt);
      p.vz *= Math.pow(0.32, dt);
      return;
    }
    if (input.pressTouch && !blueHasPossession()) {
      steerToward(p, state.ball.x, state.ball.z, 1.08, dt);
      return;
    }

    const mv = getMoveInputVector();
    const mag = Math.min(1, Math.hypot(mv.x, mv.z));
    const sprinting = isSprintActive() && mag > 0.12 && p.stamina > 0.06;

    if (sprinting) p.stamina = Math.max(0, p.stamina - dt * 0.28);
    else p.stamina = Math.min(1, p.stamina + dt * 0.24);

    const boost = sprinting ? 1.36 : 1.0;
    const dribble = state.ball.ownerId === p.id ? 0.94 : 1.0;
    const spd = p.baseSpeed * boost * dribble;

    p.vx = mv.x * spd;
    p.vz = mv.z * spd;
    p.x += p.vx * dt;
    p.z += p.vz * dt;

    if (mag > 0.08) p.facing = Math.atan2(mv.x, mv.z);
  }

  function updateBlueTeammateAI(p, dt) {
    const ball = state.ball;
    if (ball.ownerId === p.id) {
      state.controlledId = p.id;
      return;
    }
    const owner = state.players.find(function (pl) { return pl.id === ball.ownerId; });

    if (p.role === 'defender') {
      const sideBias = p.homeZ < 0 ? -7.5 : 7.5;
      if (owner && owner.team === 'red' && ball.x < 6) {
        const tx = Math.max(-PITCH.halfW + 7, ball.x - 3.2);
        const tz = ball.z * 0.65 + sideBias * 0.35;
        steerToward(p, tx, tz, 0.92, dt);
      } else {
        const tx = Math.max(-PITCH.halfW + 10, Math.min(-4, ball.x - 16));
        steerToward(p, tx, sideBias + ball.z * 0.25, 0.82, dt);
      }
      return;
    }

    // Orta Saha #7 veya boşta kalan Forvet #10
    if (owner && owner.team === 'blue') {
      const tx = Math.min(PITCH.halfW - 9, Math.max(-2, ball.x + 11));
      const tz = ball.z < 0 ? 11.5 : -11.5;
      steerToward(p, tx, tz, 0.92, dt);
    } else {
      const tx = Math.max(-PITCH.halfW + 14, Math.min(10, ball.x - 7));
      steerToward(p, tx, ball.z * 0.55, 0.85, dt);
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
      p.z += p.vz * dt;
      p.vx *= Math.pow(0.08, dt);
      p.vz *= Math.pow(0.08, dt);
      return;
    }

    if (ball.ownerId === p.id) {
      const distGoal = Math.hypot(-PITCH.halfW - p.x, -p.z);
      if (p.role !== 'striker' && distGoal > 28 && p.aiThinkTimer <= 0) {
        const fwd = state.players.find(function (pl) { return pl.id === 'red_9'; });
        if (fwd && fwd.x < p.x - 4) {
          const dx = fwd.x - p.x;
          const dz = fwd.z - p.z;
          const d = Math.hypot(dx, dz) || 1;
          p.facing = Math.atan2(dx, dz);
          state.kickoffLock = false;
          ball.ownerId = null;
          ball.pickupCooldown = 0.22;
          ball.vx = (dx / d) * 24;
          ball.vz = (dz / d) * 24;
          ball.vy = 2.5;
          p.kickAnim = 0.22;
          p.aiThinkTimer = 0.95;
          sound.playPass();
          return;
        }
      }

      const aimZ = p.z < 0 ? 2.6 : -2.6;
      steerToward(p, -PITCH.halfW + 2, aimZ, diff.aiSpeed, dt);

      if (distGoal < 23 && p.aiThinkTimer <= 0) {
        p.facing = Math.atan2(-PITCH.halfW - p.x, aimZ - p.z);
        fireShotFromPlayer(p, diff.aiShotPower + Math.random() * 0.18);
        p.aiThinkTimer = diff.shotCooldown;
      }
      return;
    }

    // Sadece topa en yakın 1 kırmızı oyuncu pres yapar
    const redOut = state.players.filter(function (pl) { return pl.team === 'red' && pl.role !== 'goalkeeper'; });
    redOut.sort(function (a, b) {
      return Math.hypot(a.x - ball.x, a.z - ball.z) - Math.hypot(b.x - ball.x, b.z - ball.z);
    });
    const isPresser = redOut[0] && redOut[0].id === p.id;

    if (isPresser && (!owner || owner.team === 'blue')) {
      const dB = Math.hypot(ball.x - p.x, ball.z - p.z);
      if (p.role === 'defender' && owner && owner.team === 'blue' && dB < 5.2 && dB > 2.2 && p.tackleCooldown <= 0 && Math.random() < diff.tackleChance * dt * 2.5) {
        p.tackleTimer = 0.28;
        p.tackleCooldown = 2.0;
        const dx = ball.x - p.x;
        const dz = ball.z - p.z;
        const d = Math.hypot(dx, dz) || 1;
        p.facing = Math.atan2(dx, dz);
        p.vx = (dx / d) * 20;
        p.vz = (dz / d) * 20;
        spawn3DParticles(p.x, 0.2, p.z, 0x74c69d, 8, 5, 3);
        sound.playTackle();
        return;
      }
      steerToward(p, ball.x + 0.8, ball.z, diff.aiSpeed * 0.94, dt);
    } else if (p.role === 'defender') {
      const sideBias = p.homeZ < 0 ? -7.5 : 7.5;
      const tx = Math.min(PITCH.halfW - 10, Math.max(5, ball.x + 15));
      steerToward(p, tx, sideBias + ball.z * 0.3, diff.aiSpeed * 0.84, dt);
    } else if (p.role === 'midfielder') {
      const tx = Math.min(PITCH.halfW - 15, Math.max(-8, ball.x + 6));
      steerToward(p, tx, ball.z < 0 ? 10 : -10, diff.aiSpeed * 0.86, dt);
    } else {
      const tx = Math.max(-PITCH.halfW + 12, ball.x - 10);
      steerToward(p, tx, ball.z < 0 ? 8 : -8, diff.aiSpeed * 0.88, dt);
    }
  }

  function updateGoalkeeperAI(p, dt) {
    const diff = getDiff();
    const ball = state.ball;
    const isBlue = p.team === 'blue';
    const lineX = isBlue ? -PITCH.halfW + 2.1 : PITCH.halfW - 2.1;

    if (ball.ownerId === p.id) {
      p.aiThinkTimer -= dt;
      p.vx = 0;
      p.vz = 0;
      p.facing = isBlue ? Math.PI / 2 : -Math.PI / 2;
      if (p.aiThinkTimer <= 0) {
        const mates = state.players.filter(function (pl) { return pl.team === p.team && pl.role !== 'goalkeeper'; });
        const target = mates[Math.floor(Math.random() * mates.length)];
        const dx = (target ? target.x : 0) - p.x;
        const dz = (target ? target.z : 0) - p.z;
        const d = Math.hypot(dx, dz) || 1;
        p.facing = Math.atan2(dx, dz);
        ball.ownerId = null;
        ball.pickupCooldown = 0.25;
        ball.isFireShot = false;
        ball.vx = (dx / d) * 29;
        ball.vz = (dz / d) * 29;
        ball.vy = 8.0;
        p.kickAnim = 0.26;
        sound.playKick(0.65, false);
        if (isBlue && target) state.controlledId = target.id;
      }
      return;
    }

    const approaching = isBlue ? ball.vx < -6 : ball.vx > 6;
    const nearGoal = isBlue ? ball.x < -PITCH.halfW + 22 : ball.x > PITCH.halfW - 22;
    let targetZ = Math.max(-PITCH.goalHalfW + 0.7, Math.min(PITCH.goalHalfW - 0.7, ball.z));

    if (approaching && nearGoal) {
      const tReach = Math.abs((lineX - ball.x) / (ball.vx || 1));
      const predZ = ball.z + ball.vz * Math.min(tReach, 0.75);
      targetZ = Math.max(-PITCH.goalHalfW + 0.5, Math.min(PITCH.goalHalfW - 0.5, predZ));
      if (Math.abs(targetZ - p.z) > 1.3 && p.diveTimer <= 0) {
        p.diveTimer = 0.42;
        p.diveDir = (targetZ > p.z ? 1 : -1) * (isBlue ? -1 : 1);
      }
    }

    const gkMult = isBlue ? 1.12 : diff.gkSpeed;
    const speedMult = (p.diveTimer > 0 ? 1.4 : 1.0) * gkMult;
    steerToward(p, lineX, targetZ, speedMult, dt);
    p.facing = isBlue ? Math.PI / 2 : -Math.PI / 2;
  }

  function resolvePlayerCollisions() {
    for (let i = 0; i < state.players.length; i++) {
      for (let j = i + 1; j < state.players.length; j++) {
        const a = state.players[i];
        const b = state.players[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minD = a.radius + b.radius;
        if (dist > 0 && dist < minD) {
          const push = (minD - dist) * 0.5;
          const nx = dx / dist;
          const nz = dz / dist;
          a.x -= nx * push;
          a.z -= nz * push;
          b.x += nx * push;
          b.z += nz * push;
        }
      }
    }
  }

  function triggerQuickRestart(label, bx, bz, team) {
    state.ball.ownerId = null;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.vz = 0;
    state.ball.y = 0.42;
    state.ball.x = bx;
    state.ball.z = bz;
    state.ball.isFireShot = false;
    state.ball.curveZ = 0;

    // İlgili takımın en yakın saha oyuncusunu topun yanına getir
    const takers = state.players.filter(function (p) { return p.team === team && p.role !== 'goalkeeper'; });
    takers.sort(function (a, b) {
      return Math.hypot(a.x - bx, a.z - bz) - Math.hypot(b.x - bx, b.z - bz);
    });
    const taker = takers[0];
    if (taker) {
      taker.x = bx + (team === 'blue' ? -1.1 : 1.1);
      taker.z = bz;
      taker.vx = 0;
      taker.vz = 0;
      state.ball.ownerId = taker.id;
      state.ball.pickupCooldown = 0.35;
      if (team === 'blue') state.controlledId = taker.id;
    }

    state.phase = 'restart';
    state.phaseTimer = 0.72;
    showToast(label, 0.9);
    sound.playWhistle(false);
  }

  function updateBall(dt) {
    const ball = state.ball;
    if (ball.pickupCooldown > 0) ball.pickupCooldown = Math.max(0, ball.pickupCooldown - dt);

    if (ball.ownerId) {
      const owner = state.players.find(function (p) { return p.id === ball.ownerId; });
      if (!owner) {
        ball.ownerId = null;
      } else {
        const offset = 1.05;
        ball.x = owner.x + Math.sin(owner.facing) * offset;
        ball.z = owner.z + Math.cos(owner.facing) * offset;
        ball.y = 0.42;
        ball.vx = owner.vx;
        ball.vy = 0;
        ball.vz = owner.vz;
        ball.isFireShot = false;
        ball.curveZ = 0;

        // Top dönüş animasyonu
        ball3D.mesh.rotation.x += ball.vz * dt * 1.4;
        ball3D.mesh.rotation.z -= ball.vx * dt * 1.4;

        if (ball.pickupCooldown <= 0 && owner.skillTimer <= 0) {
          for (let i = 0; i < state.players.length; i++) {
            const other = state.players[i];
            if (other.team === owner.team) continue;
            const d = Math.hypot(other.x - ball.x, other.z - ball.z);
            const stealR = other.tackleTimer > 0 ? 1.85 : 1.15;
            if (d < stealR) {
              ball.ownerId = other.id;
              ball.pickupCooldown = 0.36;
              state.kickoffLock = false;
              state.lastTouchedBy = other.id;
              state.lastTouchedTeam = other.team;
              other.touches++;
              if (other.team === 'blue' && other.role !== 'goalkeeper') state.controlledId = other.id;
              if (other.role === 'goalkeeper') {
                other.aiThinkTimer = 0.46;
                recordSave(other);
              } else {
                if (other.tackleTimer > 0) {
                  addScreenShake(0.25, 0.16);
                  sayCommentary(other.roleLabel + ' kayarak tertemiz top kesti!');
                }
                sound.playKick(0.32, false);
              }
              spawn3DParticles(ball.x, 0.4, ball.z, 0xffe066, 7, 5, 2.5);
              break;
            }
          }
        }
        return;
      }
    }

    // Serbest 3D top hareketi (falso + yerçekimi + sekme)
    if (Math.abs(ball.curveZ) > 0.05 && Math.hypot(ball.vx, ball.vz) > 8) {
      ball.vz += ball.curveZ * dt;
      ball.curveZ *= Math.pow(0.45, dt);
    }

    ball.x += ball.vx * dt;
    ball.z += ball.vz * dt;
    ball.y += ball.vy * dt;

    if (ball.y > 0.42 || ball.vy !== 0) {
      ball.vy -= 26 * dt;
      if (ball.y <= 0.42) {
        ball.y = 0.42;
        if (Math.abs(ball.vy) > 2.4) ball.vy = -ball.vy * 0.52;
        else ball.vy = 0;
      }
    }

    const drag = ball.y > 0.46 ? Math.pow(0.76, dt) : Math.pow(0.30, dt);
    ball.vx *= drag;
    ball.vz *= drag;
    const speed = Math.hypot(ball.vx, ball.vz);
    if (speed < 12) ball.isFireShot = false;

    ball3D.mesh.rotation.x += ball.vz * dt * 1.4;
    ball3D.mesh.rotation.z -= ball.vx * dt * 1.4;

    // Taç kontrolü (Z sınırları)
    if (Math.abs(ball.z) > PITCH.halfH + 0.6) {
      const nextTeam = state.lastTouchedTeam === 'blue' ? 'red' : 'blue';
      const clampedX = Math.max(-PITCH.halfW + 4, Math.min(PITCH.halfW - 4, ball.x));
      const clampedZ = Math.sign(ball.z) * (PITCH.halfH - 1.2);
      sayCommentary((nextTeam === 'blue' ? 'Mavi Takım' : state.opponentName) + ' taç atışıyla oyunu başlatıyor.');
      triggerQuickRestart('TAÇ ATIŞI', clampedX, clampedZ, nextTeam);
      return;
    }

    // Gol ve Aut/Korner kontrolü (X sınırları)
    const inGoalZ = Math.abs(ball.z) < PITCH.goalHalfW - 0.25;
    const underBar = ball.y < PITCH.goalH - 0.15;

    // Sol kale (Mavi kale -> Kırmızı gol)
    if (ball.x < -PITCH.halfW) {
      if (inGoalZ && underBar) {
        if (ball.x < -PITCH.halfW - 0.85) {
          state.netRippleLeft = 1.0;
          onGoalScored('red');
          return;
        }
      } else if (Math.abs(Math.abs(ball.z) - PITCH.goalHalfW) < 0.65 && ball.y < PITCH.goalH + 0.4) {
        sound.playPostHit();
        addScreenShake(0.35, 0.2);
        spawn3DParticles(-PITCH.halfW, ball.y, ball.z, 0xffffff, 12, 6, 4);
        sayCommentary('TOP DİREKTEN DÖNDÜ!');
        ball.x = -PITCH.halfW + 0.5;
        ball.vx = Math.abs(ball.vx) * 0.72;
      } else if (ball.x < -PITCH.halfW - 1.0) {
        if (state.lastTouchedTeam === 'blue') {
          sayCommentary(state.opponentName + ' köşe vuruşu kullanıyor!');
          triggerQuickRestart('KORNER!', -PITCH.halfW + 1.8, ball.z > 0 ? PITCH.halfH - 1.8 : -PITCH.halfH + 1.8, 'red');
        } else {
          sayCommentary('Aut! Mavi Kaleci #1 kale vuruşuyla başlıyor.');
          triggerQuickRestart('KALE VURUŞU', -PITCH.halfW + 5.2, 0, 'blue');
        }
        return;
      }
    }

    // Sağ kale (Kırmızı kale -> Mavi gol)
    if (ball.x > PITCH.halfW) {
      if (inGoalZ && underBar) {
        if (ball.x > PITCH.halfW + 0.85) {
          state.netRippleRight = 1.0;
          onGoalScored('blue');
          return;
        }
      } else if (Math.abs(Math.abs(ball.z) - PITCH.goalHalfW) < 0.65 && ball.y < PITCH.goalH + 0.4) {
        sound.playPostHit();
        addScreenShake(0.35, 0.2);
        spawn3DParticles(PITCH.halfW, ball.y, ball.z, 0xffffff, 12, 6, 4);
        sayCommentary('DİREK! İnanılmaz bir şut direkten sekti!');
        ball.x = PITCH.halfW - 0.5;
        ball.vx = -Math.abs(ball.vx) * 0.72;
      } else if (ball.x > PITCH.halfW + 1.0) {
        if (state.lastTouchedTeam === 'red') {
          sayCommentary('Mavi Takım köşe vuruşu kazandı!');
          triggerQuickRestart('KORNER!', PITCH.halfW - 1.8, ball.z > 0 ? PITCH.halfH - 1.8 : -PITCH.halfH + 1.8, 'blue');
        } else {
          sayCommentary('Aut! Rakip kale vuruşu kullanıyor.');
          triggerQuickRestart('KALE VURUŞU', PITCH.halfW - 5.2, 0, 'red');
        }
        return;
      }
    }

    // Serbest top kontrolü / kaleci kurtarışı
    if (ball.pickupCooldown <= 0) {
      for (let i = 0; i < state.players.length; i++) {
        const p = state.players[i];
        const d = Math.hypot(p.x - ball.x, p.z - ball.z);
        const reach = p.role === 'goalkeeper' ? 1.85 : 1.25;
        const maxH = p.role === 'goalkeeper' ? 2.65 : 1.8;
        if (d < reach && ball.y < maxH) {
          state.kickoffLock = false;
          if (p.role === 'goalkeeper' && speed > 11) {
            recordSave(p);
            if (speed > 30 || ball.isFireShot) {
              const deflectZ = (Math.random() - 0.5) * 14;
              ball.vx = (p.team === 'blue' ? 1 : -1) * 14;
              ball.vz = deflectZ;
              ball.vy = 4.2;
              ball.isFireShot = false;
              ball.pickupCooldown = 0.26;
              addScreenShake(0.25, 0.16);
              spawn3DParticles(ball.x, ball.y, ball.z, 0xffe066, 10, 6, 3);
              return;
            }
          }
          ball.ownerId = p.id;
          ball.isFireShot = false;
          ball.curveZ = 0;
          ball.pickupCooldown = 0.18;
          state.lastTouchedBy = p.id;
          state.lastTouchedTeam = p.team;
          p.touches++;
          if (p.role === 'goalkeeper') p.aiThinkTimer = 0.48;
          else if (p.team === 'blue') state.controlledId = p.id;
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

    let scorer = state.players.find(function (p) { return p.id === state.lastTouchedBy && p.team === scoringTeam; });
    if (!scorer) scorer = state.players.find(function (p) { return p.team === scoringTeam && p.role === 'striker'; });
    if (scorer) scorer.goals++;

    state.players.forEach(function (p) { p.celebrate = p.team === scoringTeam; });

    state.phase = 'goal';
    state.phaseTimer = 2.6;
    state.slowMoTimer = 0.45;
    state._nextKickoffTeam = scoringTeam === 'blue' ? 'red' : 'blue';
    addScreenShake(0.55, 0.35);

    spawnGoalConfetti3D(state.ball.x, state.ball.z, scoringTeam === 'blue');
    sound.playGoalFanfare(scoringTeam === 'blue');

    goalCardEl.className = scoringTeam === 'blue' ? 'goal-card' : 'goal-card red-goal';
    goalTitleEl.textContent = state.isGoldenGoal
      ? 'ALTIN GOL!'
      : scoringTeam === 'blue'
      ? 'GOL SEVİNCİ!'
      : 'RAKİP GOLÜ!';
    const teamText = scoringTeam === 'blue' ? 'MAVİ TAKIM (SEN)' : state.opponentName;
    goalSubEl.textContent = (scorer ? scorer.roleLabel : 'FORVET') + '  •  ' + teamText;
    goalBannerEl.classList.remove('hidden');

    sayCommentary('GOOOOL! ' + (scorer ? scorer.roleLabel : 'FORVET') + ' fileleri havalandırdı!', 3.2);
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
      if (pts > bestPts) { bestPts = pts; mvp = p; }
    }
    mvpNameEl.textContent = mvp.roleLabel;
    const mvpTeam = mvp.team === 'blue' ? 'Mavi Takım' : state.opponentName;
    mvpStatsEl.textContent =
      mvp.role === 'goalkeeper' ? mvp.saves + ' Kurtarış  •  ' + mvpTeam : mvp.goals + ' Gol  •  ' + mvpTeam;

    endStatsEl.innerHTML =
      '<span>Şut: <b>' + state.shotsBlue + '</b> - <b>' + state.shotsRed + '</b></span>' +
      '<span>Pas: <b>' + state.passesBlue + '</b></span>' +
      '<span>Kurtarış: <b>' + state.savesBlue + '</b> - <b>' + state.savesRed + '</b></span>';

    endOverlay.classList.remove('hidden');
  }

  // ==================== 3D YAYIN KAMERASI & MİNİMAP ====================
  function updateBroadcastCamera(dt) {
    const ctrl = getControlledPlayer();
    const ball = state.ball;
    let targetX = ball.x * 0.72 + (ctrl ? ctrl.x : ball.x) * 0.28 + ball.vx * 0.14;
    let targetZ = ball.z * 0.65 + (ctrl ? ctrl.z : ball.z) * 0.35;
    targetX = Math.max(-34, Math.min(34, targetX));
    targetZ = Math.max(-14, Math.min(16, targetZ));

    const inBox = Math.abs(ball.x) > 28;
    const goalCam = state.phase === 'goal';
    const wantH = goalCam ? 10.5 : inBox ? 14.5 : 16.8;
    const wantBack = goalCam ? 15.5 : inBox ? 21.5 : 24.5;

    const lerp = Math.min(1, dt * 4.8);
    state.camFocusX += (targetX - state.camFocusX) * lerp;
    state.camFocusZ += (targetZ - state.camFocusZ) * lerp;
    state.camHeight += (wantH - state.camHeight) * Math.min(1, dt * 3.0);
    state.camBack += (wantBack - state.camBack) * Math.min(1, dt * 3.0);

    let sx = 0;
    let sy = 0;
    if (state.shakeTime > 0 && state.shakeMag > 0) {
      sx = (Math.random() - 0.5) * state.shakeMag * 2;
      sy = (Math.random() - 0.5) * state.shakeMag * 2;
    }

    // Konsept görseldeki 3D yayın açısı: saha yanından hafif çapraz ve sinematik eğim
    camera.position.set(
      state.camFocusX - 4.5 + sx,
      state.camHeight + sy,
      state.camFocusZ + state.camBack
    );
    camera.lookAt(state.camFocusX + 2.5, 1.35, state.camFocusZ - 2.5);
  }

  function syncAllRigs(passTargetId) {
    ball3D.mesh.position.set(state.ball.x, state.ball.y, state.ball.z);
    ball3D.glow.visible = state.ball.isFireShot;

    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      const rig = state.rigs[p.id];
      if (!rig) continue;
      const isCtrl = p.id === state.controlledId;
      const isTarget = p.id === passTargetId;
      const charge = isCtrl && input.shootHeld && state.ball.ownerId === p.id ? input.shootCharge : 0;
      Player3D.animatePlayerRig(rig, p, isCtrl, isTarget, state.clock, charge);
    }
  }

  function drawMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    const g = minimapCtx;
    g.clearRect(0, 0, mw, mh);

    g.fillStyle = 'rgba(18, 46, 26, 0.55)';
    g.fillRect(0, 0, mw, mh);

    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 1.5;
    g.strokeRect(4, 4, mw - 8, mh - 8);
    g.beginPath();
    g.moveTo(mw / 2, 4);
    g.lineTo(mw / 2, mh - 4);
    g.stroke();
    g.beginPath();
    g.arc(mw / 2, mh / 2, mh * 0.16, 0, Math.PI * 2);
    g.stroke();

    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      const px = 6 + ((p.x + PITCH.halfW) / PITCH.w) * (mw - 12);
      const py = 6 + ((p.z + PITCH.halfH) / PITCH.h) * (mh - 12);
      const isCtrl = p.id === state.controlledId;
      g.fillStyle = p.team === 'blue' ? (isCtrl ? '#ffd43b' : '#339af0') : '#ff5252';
      g.beginPath();
      g.arc(px, py, isCtrl ? 4.5 : 3.2, 0, Math.PI * 2);
      g.fill();
    }

    const bx = 6 + ((state.ball.x + PITCH.halfW) / PITCH.w) * (mw - 12);
    const by = 6 + ((state.ball.z + PITCH.halfH) / PITCH.h) * (mh - 12);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(bx, by, 3.6, 0, Math.PI * 2);
    g.fill();
  }

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Başlangıç kurulumu
  updateRecordUI();
  initPlayers();
  resetPositions('blue');
  updateHud();
  drawMinimap();

  let lastTime = performance.now();
  function animate(now) {
    const dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})(window);
