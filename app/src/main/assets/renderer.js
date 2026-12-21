/* Süper Futbol 2.0 — 2.5D Stadyum, Tribün, Kamera ve Cel-Shaded Anime Karakter Çizim Motoru */
(function (global) {
  'use strict';

  const WORLD = {
    w: 2520,
    h: 1520,
    left: 220,
    right: 2300,
    top: 190,
    bottom: 1330,
    width: 2080,
    height: 1140,
    cx: 1260,
    cy: 760,
    goalDepth: 76,
    goalHeight: 264,
    goalTop: 760 - 132,
    goalBottom: 760 + 132,
  };

  // Deterministik stadyum seyircisi üret (kare başına rastgelelik yok -> sıfır titreme)
  const CROWD = [];
  (function buildCrowd() {
    let seed = 1337;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    const bluePalette = ['#339af0', '#74c0fc', '#ffffff', '#1971c2', '#ffd43b'];
    const redPalette = ['#fa5252', '#ff8787', '#ffffff', '#c92a2a', '#ffd43b'];
    const skins = ['#f3c29b', '#e5b18a', '#c78d60', '#966142'];

    function addStrip(x0, y0, x1, y1, rows, cols, forceTeam) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tx = (c + 0.5 + (rand() - 0.5) * 0.45) / cols;
          const ty = (r + 0.5 + (rand() - 0.5) * 0.3) / rows;
          const x = x0 + tx * (x1 - x0);
          const y = y0 + ty * (y1 - y0);
          const isBlue = forceTeam ? forceTeam === 'blue' : x < WORLD.cx;
          const pal = isBlue ? bluePalette : redPalette;
          CROWD.push({
            x,
            y,
            shirt: pal[Math.floor(rand() * pal.length)],
            skin: skins[Math.floor(rand() * skins.length)],
            phase: rand() * Math.PI * 2,
            team: isBlue ? 'blue' : 'red',
            hasScarf: rand() > 0.72,
          });
        }
      }
    }

    // Kuzey ve Güney tribünleri
    addStrip(160, 24, 2360, 134, 4, 62, null);
    addStrip(160, 1386, 2360, 1496, 4, 62, null);
    // Batı (Mavi kale arkası) ve Doğu (Kırmızı kale arkası) tribünleri
    addStrip(22, 180, 130, 1340, 26, 3, 'blue');
    addStrip(2390, 180, 2498, 1340, 26, 3, 'red');
  })();

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  function renderFrame(ctx, canvas, state, input, passTargetId) {
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.save();
    ctx.fillStyle = '#091510';
    ctx.fillRect(0, 0, cw, ch);

    // Tam ekran (letterbox olmadan) dinamik yayın kamerası
    // Görüş alanı: yatayda ~1260 dünya birimi, dikeyde ekran oranına göre otomatik
    const viewW = 1280 / state.camera.zoom;
    const scale = cw / viewW;
    const viewH = ch / scale;

    // Kamera sınırlandırması (tribün dışına çıkma)
    const halfW = viewW / 2;
    const halfH = viewH / 2;
    const camX = Math.max(halfW, Math.min(WORLD.w - halfW, state.camera.x));
    const camY = Math.max(halfH, Math.min(WORLD.h - halfH, state.camera.y));

    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTime > 0 && state.shakeMag > 0) {
      shakeX = (Math.random() - 0.5) * state.shakeMag * 2;
      shakeY = (Math.random() - 0.5) * state.shakeMag * 2;
    }

    ctx.translate(cw / 2 + shakeX * scale, ch / 2 + shakeY * scale);
    ctx.scale(scale, scale);
    ctx.translate(-camX, -camY);

    drawStadiumAndCrowd(ctx, state);
    drawPitch(ctx, state);
    drawParticles(ctx, state.particles);

    // Pas hedef halkası (sadece hücumdayken)
    if (passTargetId && state.phase === 'playing') {
      const target = state.players.find(function (p) { return p.id === passTargetId; });
      if (target) drawPassReticle(ctx, target, state.clock);
    }

    // Derinlik sıralaması (Y eksenine göre 2.5D üst üste binme)
    const entities = state.players.map(function (p) {
      return { type: 'player', y: p.y, obj: p };
    });
    entities.push({ type: 'ball', y: state.ball.y + 8, obj: state.ball });
    entities.sort(function (a, b) { return a.y - b.y; });

    for (let i = 0; i < entities.length; i++) {
      const item = entities[i];
      if (item.type === 'player') {
        drawCharacter(ctx, item.obj, item.obj.id === state.controlledId, state, input);
      } else {
        drawBall(ctx, item.obj);
      }
    }

    drawGoals3D(ctx, state);
    drawCornerFlags(ctx, state.clock);
    drawFloodlightBeams(ctx);
    drawConfetti(ctx, state.confetti);

    ctx.restore();

    // Gol parlama efekti
    if (state.screenFlash > 0) {
      ctx.fillStyle = 'rgba(255, 244, 180, ' + (state.screenFlash * 0.25) + ')';
      ctx.fillRect(0, 0, cw, ch);
    }

    // Ekran altı taktik radar minimap
    if (state.phase !== 'start') {
      drawMinimap(ctx, cw, ch, state);
    }
  }

  function drawStadiumAndCrowd(g, state) {
    // Stadyum beton tribün zemini
    g.fillStyle = '#141e2e';
    g.fillRect(0, 0, WORLD.w, WORLD.h);

    // Tribün basamak çizgileri
    g.fillStyle = '#1b283d';
    g.fillRect(16, 16, WORLD.w - 32, 134);
    g.fillRect(16, WORLD.h - 150, WORLD.w - 32, 134);
    g.fillRect(16, 150, 128, WORLD.h - 300);
    g.fillRect(WORLD.w - 144, 150, 128, WORLD.h - 300);

    // Saha çevresi koşu/çim kenarlığı
    g.fillStyle = '#184a28';
    g.fillRect(144, 150, WORLD.w - 288, WORLD.h - 300);

    // Animasyonlu seyirciler (golde sevinç zıplaması!)
    const excited = state.phase === 'goal';
    for (let i = 0; i < CROWD.length; i++) {
      const fan = CROWD[i];
      const jump = excited
        ? -Math.abs(Math.sin(state.clock * 11 + fan.phase)) * 10
        : Math.sin(state.clock * 2.5 + fan.phase) * 1.4;
      const fx = fan.x;
      const fy = fan.y + jump;

      // Gövde
      g.fillStyle = fan.shirt;
      g.beginPath();
      g.arc(fx, fy + 5, 7.5, Math.PI, Math.PI * 2);
      g.fill();

      // Kafa
      g.fillStyle = fan.skin;
      g.beginPath();
      g.arc(fx, fy - 2, 4.6, 0, Math.PI * 2);
      g.fill();

      // Gol veya atkı sallama
      if (fan.hasScarf && (excited || Math.sin(state.clock * 3 + fan.phase) > 0.65)) {
        g.strokeStyle = fan.shirt;
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(fx - 7, fy - 7);
        g.lineTo(fx + 7, fy - 11 + Math.sin(state.clock * 9 + fan.phase) * 3);
        g.stroke();
      }
    }

    // Üst & alt LED reklam panoları
    drawLedBoard(g, WORLD.left, WORLD.top - 34, WORLD.width, 22, state.clock);
    drawLedBoard(g, WORLD.left, WORLD.bottom + 12, WORLD.width, 22, state.clock);
  }

  function drawLedBoard(g, x, y, w, h, clock) {
    g.save();
    g.fillStyle = '#091629';
    g.strokeStyle = '#31609a';
    g.lineWidth = 2;
    roundRect(g, x, y, w, h, 4);
    g.fill();
    g.stroke();
    g.clip();

    const msg = '★ SÜPER FUTBOL 2.0   •   ŞAMPİYONLAR KUPASI   •   MAVİ TAKIM vs KIRMIZI TAKIM   •   CANLI YAYIN   ';
    g.font = '900 12px Segoe UI, sans-serif';
    g.fillStyle = '#74c0fc';
    g.textBaseline = 'middle';
    const scroll = (clock * 65) % 680;
    for (let px = x - scroll; px < x + w + 680; px += 680) {
      g.fillText(msg, px, y + h / 2 + 0.5);
    }
    g.restore();
  }

  function drawPitch(g, state) {
    // Biçilmiş 16 dikey çim şeridi
    const stripes = 16;
    const sw = WORLD.width / stripes;
    for (let i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 === 0 ? '#2b823f' : '#339348';
      g.fillRect(WORLD.left + i * sw, WORLD.top, sw + 0.6, WORLD.height);
    }

    // Hafif yatay biçim katmanı (profesyonel stadyum dama dokusu)
    g.fillStyle = 'rgba(255, 255, 255, 0.028)';
    const hBands = 6;
    const sh = WORLD.height / hBands;
    for (let j = 0; j < hBands; j += 2) {
      g.fillRect(WORLD.left, WORLD.top + j * sh, WORLD.width, sh);
    }

    // Kale önü hafif aşınmış çim tonu
    g.fillStyle = 'rgba(130, 118, 62, 0.14)';
    g.beginPath();
    g.ellipse(WORLD.left + 44, WORLD.cy, 44, 110, 0, 0, Math.PI * 2);
    g.ellipse(WORLD.right - 44, WORLD.cy, 44, 110, 0, 0, Math.PI * 2);
    g.fill();

    // Tebeşir saha çizgileri
    g.strokeStyle = 'rgba(246, 255, 249, 0.88)';
    g.lineWidth = 4.5;
    g.strokeRect(WORLD.left, WORLD.top, WORLD.width, WORLD.height);

    // Orta çizgi & çember
    g.beginPath();
    g.moveTo(WORLD.cx, WORLD.top);
    g.lineTo(WORLD.cx, WORLD.bottom);
    g.stroke();

    g.beginPath();
    g.arc(WORLD.cx, WORLD.cy, 155, 0, Math.PI * 2);
    g.stroke();

    // Santra koruma vurgusu (ilk dokunuş öncesi)
    if (state.kickoffLock) {
      g.strokeStyle = 'rgba(255, 212, 59, 0.55)';
      g.lineWidth = 3;
      g.setLineDash([12, 10]);
      g.beginPath();
      g.arc(WORLD.cx, WORLD.cy, 155, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
      g.strokeStyle = 'rgba(246, 255, 249, 0.88)';
      g.lineWidth = 4.5;
    }

    g.fillStyle = '#f6fff9';
    g.beginPath();
    g.arc(WORLD.cx, WORLD.cy, 7, 0, Math.PI * 2);
    g.fill();

    // Ceza sahaları ve altıpas
    const penW = 290;
    const penH = 590;
    const sixW = 104;
    const sixH = 340;
    g.strokeRect(WORLD.left, WORLD.cy - penH / 2, penW, penH);
    g.strokeRect(WORLD.right - penW, WORLD.cy - penH / 2, penW, penH);
    g.strokeRect(WORLD.left, WORLD.cy - sixH / 2, sixW, sixH);
    g.strokeRect(WORLD.right - sixW, WORLD.cy - sixH / 2, sixW, sixH);

    // Penaltı yayları ve noktaları
    g.beginPath();
    g.arc(WORLD.left + 205, WORLD.cy, 112, -0.72, 0.72);
    g.stroke();
    g.beginPath();
    g.arc(WORLD.right - 205, WORLD.cy, 112, Math.PI - 0.72, Math.PI + 0.72);
    g.stroke();

    g.beginPath();
    g.arc(WORLD.left + 205, WORLD.cy, 6, 0, Math.PI * 2);
    g.arc(WORLD.right - 205, WORLD.cy, 6, 0, Math.PI * 2);
    g.fill();

    // Köşe yayları
    const cr = 34;
    g.beginPath();
    g.arc(WORLD.left, WORLD.top, cr, 0, Math.PI / 2);
    g.stroke();
    g.beginPath();
    g.arc(WORLD.right, WORLD.top, cr, Math.PI / 2, Math.PI);
    g.stroke();
    g.beginPath();
    g.arc(WORLD.left, WORLD.bottom, cr, -Math.PI / 2, 0);
    g.stroke();
    g.beginPath();
    g.arc(WORLD.right, WORLD.bottom, cr, Math.PI, Math.PI * 1.5);
    g.stroke();

    // Kale iç zemini
    g.fillStyle = 'rgba(10, 28, 18, 0.5)';
    g.fillRect(WORLD.left - WORLD.goalDepth, WORLD.goalTop, WORLD.goalDepth, WORLD.goalHeight);
    g.fillRect(WORLD.right, WORLD.goalTop, WORLD.goalDepth, WORLD.goalHeight);
  }

  function drawGoals3D(g, state) {
    function drawNet(x, y, w, h, isLeft, ripple) {
      g.save();
      const shake = ripple > 0 ? Math.sin(state.clock * 42) * ripple * 11 : 0;
      const topLift = 18; // 2.5D perspektif yüksekliği

      // Gölge
      g.fillStyle = 'rgba(0, 0, 0, 0.25)';
      g.fillRect(x, y + 6, w, h);

      // File ağı
      g.strokeStyle = 'rgba(240, 248, 255, 0.42)';
      g.lineWidth = 1.6;
      for (let gx = x + 10; gx < x + w; gx += 13) {
        g.beginPath();
        g.moveTo(gx, y - topLift * 0.45);
        g.quadraticCurveTo(gx + shake, y + h / 2, gx, y + h);
        g.stroke();
      }
      for (let gy = y + 12; gy < y + h; gy += 15) {
        g.beginPath();
        g.moveTo(x, gy);
        g.quadraticCurveTo(x + w / 2 + shake * 0.6, gy, x + w, gy);
        g.stroke();
      }

      // Arka destek demirleri
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 4;
      g.beginPath();
      if (isLeft) {
        g.moveTo(x + w, y);
        g.lineTo(x, y + 8);
        g.lineTo(x, y + h - 8);
        g.lineTo(x + w, y + h);
      } else {
        g.moveTo(x, y);
        g.lineTo(x + w, y + 8);
        g.lineTo(x + w, y + h - 8);
        g.lineTo(x, y + h);
      }
      g.stroke();

      // Ön ana direkler ve üst direk (parlak beyaz 3D)
      const postX = isLeft ? x + w : x;
      g.strokeStyle = '#ffffff';
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(postX, y);
      g.lineTo(postX, y - topLift);
      g.moveTo(postX, y + h);
      g.lineTo(postX, y + h - topLift);
      g.stroke();

      // Üst direk perspektifi
      g.strokeStyle = '#f8fafc';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(postX, y - topLift);
      g.lineTo(postX, y + h - topLift);
      g.stroke();

      // Direk taban kapakları
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(postX, y, 7, 0, Math.PI * 2);
      g.arc(postX, y + h, 7, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    drawNet(WORLD.left - WORLD.goalDepth, WORLD.goalTop, WORLD.goalDepth, WORLD.goalHeight, true, state.netRippleLeft);
    drawNet(WORLD.right, WORLD.goalTop, WORLD.goalDepth, WORLD.goalHeight, false, state.netRippleRight);
  }

  function drawCornerFlags(g, clock) {
    const corners = [
      [WORLD.left, WORLD.top],
      [WORLD.right, WORLD.top],
      [WORLD.left, WORLD.bottom],
      [WORLD.right, WORLD.bottom],
    ];
    const wave = Math.sin(clock * 7) * 5;
    for (let i = 0; i < corners.length; i++) {
      const cx = corners[i][0];
      const cy = corners[i][1];
      g.save();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx, cy - 28);
      g.stroke();

      g.fillStyle = '#ffd43b';
      g.beginPath();
      g.moveTo(cx, cy - 28);
      g.lineTo(cx + 18, cy - 22 + wave * 0.45);
      g.lineTo(cx, cy - 16);
      g.closePath();
      g.fill();
      g.restore();
    }
  }

  function drawFloodlightBeams(g) {
    const corners = [
      [WORLD.left - 80, WORLD.top - 80, WORLD.cx - 320, WORLD.cy - 120],
      [WORLD.right + 80, WORLD.top - 80, WORLD.cx + 320, WORLD.cy - 120],
      [WORLD.left - 80, WORLD.bottom + 80, WORLD.cx - 320, WORLD.cy + 120],
      [WORLD.right + 80, WORLD.bottom + 80, WORLD.cx + 320, WORLD.cy + 120],
    ];
    g.save();
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i];
      const grad = g.createRadialGradient(c[0], c[1], 10, c[2], c[3], 640);
      grad.addColorStop(0, 'rgba(255, 252, 224, 0.14)');
      grad.addColorStop(1, 'rgba(255, 252, 224, 0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(c[2], c[3], 640, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  function drawPassReticle(g, target, clock) {
    g.save();
    g.translate(target.x, target.y + 22);
    const pulse = 1 + Math.sin(clock * 8) * 0.08;
    g.strokeStyle = 'rgba(56, 217, 169, 0.85)';
    g.lineWidth = 3;
    g.setLineDash([9, 7]);
    g.beginPath();
    g.ellipse(0, 0, 34 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    g.restore();
  }

  // ==================== EKLEMLİ CEL-SHADED ANİME KARAKTER ÇİZİCİ ====================
  function drawCharacter(g, p, isControlled, state, input) {
    g.save();
    g.translate(p.x, p.y);

    const spd = Math.hypot(p.vx, p.vy);
    const moving = spd > 22;
    const faceDir = Math.cos(p.facing) >= -0.05 ? 1 : -1;
    const bob = p.celebrate
      ? -Math.abs(Math.sin(p.stride)) * 16
      : moving
      ? -Math.abs(Math.sin(p.stride)) * 6
      : Math.sin(state.clock * 3.2 + p.homeX) * 1.4;
    const swing = moving ? Math.sin(p.stride) * 14 : 0;

    // 1. Zemin gölgesi
    g.fillStyle = 'rgba(0, 0, 0, 0.34)';
    g.beginPath();
    g.ellipse(0, 26, p.diveTimer > 0 ? 40 : 28, 12, 0, 0, Math.PI * 2);
    g.fill();

    // 2. Aktif oyuncu halkası, yön oku ve şut güç yayı
    const arrowColor = p.team === 'blue' ? '#339af0' : '#ff5252';
    if (isControlled) {
      const pulse = 1 + Math.sin(state.clock * 7) * 0.06;
      g.strokeStyle = '#74c0fc';
      g.lineWidth = 3.5;
      g.beginPath();
      g.ellipse(0, 24, 36 * pulse, 16 * pulse, 0, 0, Math.PI * 2);
      g.stroke();

      // Şut güç şarj yayı
      if (input && input.shootHeld && state.ball.ownerId === p.id) {
        const ch = input.shootCharge;
        g.strokeStyle = ch >= 0.85 ? '#ff3d00' : ch >= 0.5 ? '#ffd43b' : '#38d9a9';
        g.lineWidth = 6;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(0, -10, 48, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ch);
        g.stroke();
      }
    }

    // Yön oku
    g.save();
    g.translate(0, 24);
    g.rotate(p.facing);
    g.fillStyle = arrowColor;
    g.strokeStyle = '#0f172a';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(42, 0);
    g.lineTo(30, -7.5);
    g.lineTo(30, 7.5);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();

    // 3. Çalım mavi rüzgâr girdabı (referans görseldeki #10 hız rüzgârı!)
    if (p.skillTimer > 0) {
      g.save();
      g.strokeStyle = 'rgba(77, 208, 255, 0.85)';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(0, 12, 36, state.clock * 14, state.clock * 14 + Math.PI * 1.25);
      g.stroke();
      g.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(0, 14, 28, state.clock * 14 + 1.4, state.clock * 14 + 3.2);
      g.stroke();
      g.restore();
    }

    // Üstte aktif "SEN" oku
    if (isControlled) {
      g.fillStyle = '#ffd43b';
      g.strokeStyle = '#181d24';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, -64 + bob);
      g.lineTo(-9, -77 + bob);
      g.lineTo(9, -77 + bob);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // Gövdeyi yönüne göre ayna/eğim ile çiz
    g.save();
    g.translate(0, bob);

    if (p.diveTimer > 0) {
      g.rotate(p.diveDir * 0.72);
    } else if (p.tackleTimer > 0) {
      g.rotate(-faceDir * 0.52);
      g.translate(0, 10);
    } else if (moving) {
      g.rotate(faceDir * Math.min(0.14, spd / 2800));
    }

    // 4. Bacaklar (arka bacak, sonra ön bacak — dizli & kramponlu)
    const kickSwing = p.kickAnim > 0 ? Math.sin((p.kickAnim / 0.24) * Math.PI) * 20 : 0;
    const isSlide = p.tackleTimer > 0;
    drawArticulatedLeg(g, -8 * faceDir, 10, -swing * 0.85, p.skin, p.socks, p.team, false);
    drawArticulatedLeg(
      g,
      8 * faceDir,
      10,
      isSlide ? 24 * faceDir : swing * 0.85 + kickSwing * faceDir,
      p.skin,
      p.socks,
      p.team,
      isSlide
    );

    // 5. Şort (cel-shaded)
    g.fillStyle = p.shorts;
    g.strokeStyle = '#161b22';
    g.lineWidth = 2.6;
    roundRect(g, -17, 1, 34, 16, 6);
    g.fill();
    // Şort kenar gölgesi
    g.fillStyle = 'rgba(0, 0, 0, 0.14)';
    g.fillRect(-17, 1, 8, 16);
    g.stroke();

    // 6. Arka kol
    const armRaise = p.celebrate ? -22 : p.diveTimer > 0 ? -18 : 0;
    const sleeveColor = p.role === 'goalkeeper' ? p.jerseySecondary : p.jerseyPrimary;
    drawArticulatedArm(g, -20 * faceDir, -10 + armRaise, -swing * 0.5, sleeveColor, p.skin, p.gloves, false);

    // 7. Forma / Gövde (çizgili / şeritli + cel gölge + yaka + arma + numara)
    g.fillStyle = p.jerseyPrimary;
    roundRect(g, -18, -22, 36, 27, 9);
    g.fill();

    g.save();
    roundRect(g, -18, -22, 36, 27, 9);
    g.clip();

    if (p.striped) {
      g.fillStyle = p.jerseySecondary;
      g.fillRect(-14, -22, 6, 27);
      g.fillRect(-2, -22, 6, 27);
      g.fillRect(10, -22, 6, 27);
    } else if (p.role !== 'goalkeeper') {
      // Omuz şeritleri (#7 Mavi, #4 Kırmızı)
      g.fillStyle = p.jerseySecondary;
      g.fillRect(-18, -22, 36, 4.5);
    }

    // Cel-shading sol yan gölgesi & sağ parlama
    g.fillStyle = 'rgba(0, 0, 0, 0.16)';
    g.fillRect(-18, -22, 10, 27);
    g.fillStyle = 'rgba(255, 255, 255, 0.14)';
    g.fillRect(9, -22, 9, 27);
    g.restore();

    g.strokeStyle = '#161b22';
    g.lineWidth = 2.6;
    roundRect(g, -18, -22, 36, 27, 9);
    g.stroke();

    // V-yaka detayı
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(-6, -22);
    g.lineTo(0, -16);
    g.lineTo(6, -22);
    g.closePath();
    g.fill();

    // Forma numarası
    g.fillStyle = p.role === 'goalkeeper' && p.team === 'blue' ? '#102a43' : '#ffffff';
    g.strokeStyle = 'rgba(0, 0, 0, 0.6)';
    g.lineWidth = 2.8;
    g.font = '900 15px Segoe UI, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.strokeText(p.number, 0, -7);
    g.fillText(p.number, 0, -7);

    // 8. Ön kol (Kırmızı #9'da beyaz kaptanlık pazubandı!)
    drawArticulatedArm(g, 20 * faceDir, -10 + armRaise, swing * 0.5, sleeveColor, p.skin, p.gloves, p.armband);

    // 9. Etkileyici Anime Kafa, Yüz & Saç
    drawAnimeHead(g, p, 0, -37, faceDir, state.clock);

    g.restore();
    g.restore();
  }

  function drawArticulatedLeg(g, hipX, hipY, strideX, skin, sockColor, team, isSlide) {
    g.save();
    g.translate(hipX, hipY);
    const footX = isSlide ? strideX * 1.1 : strideX * 0.75;
    const footY = isSlide ? 9 : 14 - Math.abs(strideX) * 0.18;

    // Diz / baldır (ten)
    g.strokeStyle = '#161b22';
    g.lineWidth = 9.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(footX * 0.5, footY * 0.55);
    g.stroke();

    g.strokeStyle = skin;
    g.lineWidth = 5.5;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(footX * 0.5, footY * 0.55);
    g.stroke();

    // Çorap
    g.strokeStyle = '#161b22';
    g.lineWidth = 9.5;
    g.beginPath();
    g.moveTo(footX * 0.45, footY * 0.5);
    g.lineTo(footX, footY);
    g.stroke();

    g.strokeStyle = sockColor;
    g.lineWidth = 5.8;
    g.beginPath();
    g.moveTo(footX * 0.45, footY * 0.5);
    g.lineTo(footX, footY);
    g.stroke();

    // Krampon
    g.fillStyle = team === 'blue' ? '#1c7ed6' : '#c92a2a';
    g.strokeStyle = '#161b22';
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(footX + (footX >= 0 ? 3 : -3), footY + 3, 7.5, 4.4, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }

  function drawArticulatedArm(g, x, y, swing, sleeveColor, skinColor, gloveColor, hasArmband) {
    g.save();
    g.translate(x, y);
    g.rotate(swing * 0.04);

    // Kol / kol yeni
    g.fillStyle = sleeveColor;
    g.strokeStyle = '#161b22';
    g.lineWidth = 2.3;
    roundRect(g, -5.5, -6, 11, 13, 5);
    g.fill();
    g.stroke();

    if (hasArmband) {
      g.fillStyle = '#ffffff';
      g.fillRect(-4.8, 0, 9.6, 3.6);
    }

    // Ön kol + El / Kaleci Eldiveni
    g.fillStyle = gloveColor || skinColor;
    g.beginPath();
    g.arc(0, 10, gloveColor ? 7.2 : 4.8, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    if (gloveColor) {
      // Kaleci eldiveni manşeti
      g.fillStyle = '#185e6b';
      g.fillRect(-5, 4, 10, 3.5);
    }
    g.restore();
  }

  function drawAnimeHead(g, p, hx, hy, faceDir, clock) {
    g.save();
    g.translate(hx, hy);

    // Orta Saha #7'nin sallanan at kuyruğu (arkada)
    if (p.hairStyle === 'ponytail') {
      const sway = Math.sin(clock * 9 + p.stride) * 3;
      g.fillStyle = p.hair;
      g.strokeStyle = '#161b22';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(-12 * faceDir, -10);
      g.quadraticCurveTo(-28 * faceDir, -16 + sway, -24 * faceDir, 2 + sway);
      g.quadraticCurveTo(-16 * faceDir, 0, -10 * faceDir, -4);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // Kafa ve çene hatları
    g.fillStyle = p.skin;
    g.strokeStyle = '#161b22';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(0, 0, 17, 0, Math.PI * 2);
    g.fill();

    // Hafif cel gölgesi (çene altı)
    g.fillStyle = 'rgba(0, 0, 0, 0.1)';
    g.beginPath();
    g.arc(0, 1, 16.5, 0.25, Math.PI - 0.25);
    g.fill();
    g.stroke();

    // Anime gözleri ve kaşları
    const lookX = faceDir * 3.6;
    const lookY = Math.sin(p.facing) * 2.0;

    if (p.celebrate) {
      // Mutlu gülümseyen gözler (GOL SEVİNCİ!)
      g.strokeStyle = '#161b22';
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(-5 + lookX, 2, 3.2, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      g.beginPath();
      g.arc(5 + lookX, 2, 3.2, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      // Açık gülümseme
      g.fillStyle = '#c92a2a';
      g.beginPath();
      g.arc(lookX, 7.5, 4.2, 0, Math.PI);
      g.fill();
    } else {
      // Keskin anime gözleri + beyaz parlama
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.ellipse(-5 + lookX, 2 + lookY, 3.4, 3.8, 0, 0, Math.PI * 2);
      g.ellipse(5 + lookX, 2 + lookY, 3.4, 3.8, 0, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#161b22';
      g.beginPath();
      g.arc(-4.5 + lookX, 2.2 + lookY, 2.2, 0, Math.PI * 2);
      g.arc(5.5 + lookX, 2.2 + lookY, 2.2, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(-5.2 + lookX, 1.2 + lookY, 0.9, 0, Math.PI * 2);
      g.arc(4.8 + lookX, 1.2 + lookY, 0.9, 0, Math.PI * 2);
      g.fill();

      // Kararlı kaşlar
      g.strokeStyle = p.hair;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(-8.5 + lookX, -3 + lookY);
      g.lineTo(-2 + lookX, -1.8 + lookY);
      g.moveTo(8.5 + lookX, -3 + lookY);
      g.lineTo(2 + lookX, -1.8 + lookY);
      g.stroke();

      // Ağız (şutta/dalışta bağırış, normalde kararlı çizgi)
      if (p.kickAnim > 0 || p.diveTimer > 0) {
        g.fillStyle = '#7f1d1d';
        g.beginPath();
        g.ellipse(lookX, 8.5 + lookY * 0.5, 3.4, 2.4, 0, 0, Math.PI * 2);
        g.fill();
      } else {
        g.strokeStyle = '#6b3e26';
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(-2.5 + lookX, 8.5);
        g.quadraticCurveTo(lookX, 10, 3 + lookX, 8.2);
        g.stroke();
      }
    }

    // Saç modelleri (referans görsele sadık)
    g.fillStyle = p.hair;
    g.strokeStyle = '#161b22';
    g.lineWidth = 2.4;

    if (p.hairStyle === 'spiky_headband') {
      // Mavi Forvet #10: dikenli kahverengi saç + rüzgârda uçuşan mavi alın bandı!
      g.beginPath();
      g.moveTo(-17, -3);
      g.lineTo(-22, -13);
      g.lineTo(-12, -15);
      g.lineTo(-6, -24);
      g.lineTo(2, -18);
      g.lineTo(10, -23);
      g.lineTo(15, -14);
      g.lineTo(22, -11);
      g.lineTo(17, -3);
      g.closePath();
      g.fill();
      g.stroke();

      // Mavi alın bandı
      g.fillStyle = p.bandColor;
      roundRect(g, -17.2, -9.2, 34.4, 5.4, 2.5);
      g.fill();
      g.stroke();

      // Dalgalanan 2 kurdele ucu
      const flutter = Math.sin(clock * 14 + p.stride) * 4;
      g.beginPath();
      g.moveTo(-16 * faceDir, -7);
      g.lineTo(-29 * faceDir, -10 + flutter);
      g.lineTo(-25 * faceDir, -3 + flutter * 0.7);
      g.closePath();
      g.fill();
      g.stroke();
    } else if (p.hairStyle === 'ponytail') {
      // Mavi Orta Saha #7: kâkül + mavi saç bandı
      g.beginPath();
      g.arc(0, -3, 17, Math.PI * 1.04, Math.PI * 1.96);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = p.bandColor;
      roundRect(g, -15.5, -9, 31, 4.6, 2);
      g.fill();
      g.stroke();
    } else if (p.hairStyle === 'spiky_dark') {
      // Kırmızı Forvet #9: uzun siyah anime diken saçları
      g.beginPath();
      g.moveTo(-17, -2);
      g.lineTo(-21, -15);
      g.lineTo(-10, -24);
      g.lineTo(-2, -17);
      g.lineTo(6, -26);
      g.lineTo(14, -17);
      g.lineTo(20, -12);
      g.lineTo(17, -2);
      g.closePath();
      g.fill();
      g.stroke();
    } else if (p.hairStyle === 'cropped') {
      // Kırmızı Defans #4: keskin kısa saç
      g.beginPath();
      g.arc(0, -4, 16.6, Math.PI * 1.07, Math.PI * 1.93);
      g.closePath();
      g.fill();
    } else {
      // Kaleciler (#1) & Defans/Orta Saha: taranmış anime saç
      g.beginPath();
      g.moveTo(-17, -3);
      g.lineTo(-14, -18);
      g.lineTo(-3, -22);
      g.lineTo(9, -20);
      g.lineTo(18, -11);
      g.lineTo(17, -3);
      g.closePath();
      g.fill();
      g.stroke();
    }

    g.restore();
  }

  function drawBall(g, ball) {
    // Şut & alev izi
    for (let i = 0; i < ball.trail.length; i++) {
      const t = ball.trail[i];
      const ratio = (i + 1) / ball.trail.length;
      g.fillStyle = t.fire
        ? 'rgba(255, 98, 20, ' + (ratio * 0.6) + ')'
        : 'rgba(116, 192, 252, ' + (ratio * 0.34) + ')';
      g.beginPath();
      g.arc(t.x, t.y, ball.radius * ratio * (t.fire ? 1.25 : 0.9), 0, Math.PI * 2);
      g.fill();
    }

    // Zemin gölgesi
    const shadowScale = Math.max(0.5, 1 - ball.z / 210);
    g.fillStyle = 'rgba(0, 0, 0, 0.36)';
    g.beginPath();
    g.ellipse(
      ball.x,
      ball.y + 11,
      ball.radius * 1.15 * shadowScale,
      ball.radius * 0.56 * shadowScale,
      0,
      0,
      Math.PI * 2
    );
    g.fill();

    // Top gövdesi
    const drawY = ball.y - ball.z * 0.72;
    g.save();
    g.translate(ball.x, drawY);
    g.rotate(ball.spin);

    if (ball.isFireShot) {
      g.shadowColor = '#ff5722';
      g.shadowBlur = 22;
    }

    g.fillStyle = '#ffffff';
    g.strokeStyle = '#161b22';
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(0, 0, ball.radius, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    // Beşgen siyah paneller
    g.fillStyle = '#1d242e';
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const px = Math.cos(a) * 6.2;
      const py = Math.sin(a) * 6.2;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();

    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      g.beginPath();
      g.arc(Math.cos(a) * ball.radius * 0.88, Math.sin(a) * ball.radius * 0.88, 3.1, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  function drawParticles(g, particles) {
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const alpha = Math.max(0, (pt.life / pt.maxLife) * pt.alpha);
      g.fillStyle = pt.color;
      g.globalAlpha = alpha;
      g.beginPath();
      g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  function drawConfetti(g, confetti) {
    for (let i = 0; i < confetti.length; i++) {
      const c = confetti[i];
      g.save();
      g.translate(c.x, c.y);
      g.rotate(c.rot);
      g.fillStyle = c.color;
      g.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      g.restore();
    }
  }

  // ==================== TAKTİK RADAR MİNİMAP ====================
  function drawMinimap(g, cw, ch, state) {
    const mw = Math.min(cw * 0.22, 230);
    const mh = mw * (WORLD.height / WORLD.width);
    const mx = (cw - mw) / 2;
    const my = ch - mh - Math.max(10, ch * 0.022);

    g.save();
    g.fillStyle = 'rgba(7, 22, 16, 0.72)';
    g.strokeStyle = 'rgba(116, 192, 252, 0.55)';
    g.lineWidth = 2;
    roundRect(g, mx, my, mw, mh, 8);
    g.fill();
    g.stroke();

    // Orta çizgi & daire
    g.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(mx + mw / 2, my);
    g.lineTo(mx + mw / 2, my + mh);
    g.stroke();
    g.beginPath();
    g.arc(mx + mw / 2, my + mh / 2, mh * 0.14, 0, Math.PI * 2);
    g.stroke();

    // Oyuncular
    for (let i = 0; i < state.players.length; i++) {
      const p = state.players[i];
      const px = mx + ((p.x - WORLD.left) / WORLD.width) * mw;
      const py = my + ((p.y - WORLD.top) / WORLD.height) * mh;
      const isCtrl = p.id === state.controlledId;
      g.fillStyle = p.team === 'blue' ? (isCtrl ? '#ffd43b' : '#4dabf7') : '#ff6b6b';
      g.beginPath();
      g.arc(px, py, isCtrl ? 4.5 : 3.3, 0, Math.PI * 2);
      g.fill();
    }

    // Top
    const bx = mx + ((state.ball.x - WORLD.left) / WORLD.width) * mw;
    const by = my + ((state.ball.y - WORLD.top) / WORLD.height) * mh;
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#000000';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(bx, by, 3.6, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }

  // ==================== GOL SEVİNCİ / MVP / MENÜ PORTRE ÇİZİCİ ====================
  function drawPortrait(targetCanvas, player, celebrating) {
    if (!targetCanvas || !player) return;
    const pctx = targetCanvas.getContext('2d');
    const pw = targetCanvas.width;
    const ph = targetCanvas.height;
    pctx.clearRect(0, 0, pw, ph);

    const bg = pctx.createRadialGradient(pw / 2, ph / 2, 6, pw / 2, ph / 2, pw / 2);
    bg.addColorStop(0, player.team === 'blue' ? '#228be6' : '#e03131');
    bg.addColorStop(1, player.team === 'blue' ? '#0c2d52' : '#4a0d12');
    pctx.fillStyle = bg;
    pctx.beginPath();
    pctx.arc(pw / 2, ph / 2, pw / 2 - 2, 0, Math.PI * 2);
    pctx.fill();
    pctx.strokeStyle = '#ffd43b';
    pctx.lineWidth = 3;
    pctx.stroke();

    const preview = Object.assign({}, player, {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      facing: 0,
      stride: 0,
      kickAnim: 0,
      tackleTimer: 0,
      diveTimer: 0,
      skillTimer: 0,
      celebrate: Boolean(celebrating),
    });
    const dummyState = { clock: 0, ball: { ownerId: null } };
    pctx.save();
    pctx.beginPath();
    pctx.arc(pw / 2, ph / 2, pw / 2 - 4, 0, Math.PI * 2);
    pctx.clip();
    pctx.translate(pw / 2, ph * 0.72);
    pctx.scale(pw / 94, ph / 94);
    drawCharacter(pctx, preview, false, dummyState, null);
    pctx.restore();
  }

  global.SuperFutbolWorld = WORLD;
  global.SuperFutbolRenderer = {
    renderFrame: renderFrame,
    drawPortrait: drawPortrait,
  };
})(window);
