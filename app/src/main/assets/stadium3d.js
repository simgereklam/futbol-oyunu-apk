/* Süper Futbol 3D — Gerçek 3D Stadyum, PBR Çim Saha, Çok Katlı Tribün, LED Panolar ve 3D Kaleler */
(function (global) {
  'use strict';

  const PITCH = {
    w: 92,          // X ekseni (-46 .. +46)
    h: 58,          // Z ekseni (-29 .. +29)
    halfW: 46,
    halfH: 29,
    goalW: 8.6,     // Kale genişliği (Z ekseni -4.3 .. +4.3)
    goalHalfW: 4.3,
    goalH: 3.25,    // Kale yüksekliği (Y ekseni)
    goalD: 3.1,     // Kale derinliği
  };

  function createPitchTexture() {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 1024;
    const g = c.getContext('2d');

    // 18 biçilmiş dikey çim şeridi
    const stripes = 18;
    const sw = c.width / stripes;
    for (let i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 === 0 ? '#2f8037' : '#399141';
      g.fillRect(i * sw, 0, sw + 1, c.height);
    }

    // Çapraz/yatay çok hafif çim biçim katmanı
    g.fillStyle = 'rgba(255,255,255,0.032)';
    const bands = 8;
    const bh = c.height / bands;
    for (let j = 0; j < bands; j += 2) {
      g.fillRect(0, j * bh, c.width, bh);
    }

    // Doğal çim dokusu (ince gren)
    let seed = 4242;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    for (let k = 0; k < 26000; k++) {
      const gx = rand() * c.width;
      const gy = rand() * c.height;
      g.fillStyle = rand() > 0.5 ? 'rgba(220,255,200,0.05)' : 'rgba(12,48,18,0.07)';
      g.fillRect(gx, gy, 3, 2);
    }

    // Kale önlerinde hafif aşınmış toprak/çim tonu
    const padX = 88;
    const padY = 56;
    const fw = c.width - padX * 2;
    const fh = c.height - padY * 2;
    const cx = c.width / 2;
    const cy = c.height / 2;

    g.fillStyle = 'rgba(130, 112, 66, 0.17)';
    g.beginPath();
    g.ellipse(padX + 26, cy, 34, 78, 0, 0, Math.PI * 2);
    g.ellipse(c.width - padX - 26, cy, 34, 78, 0, 0, Math.PI * 2);
    g.fill();

    // FIFA tebeşir çizgileri
    g.strokeStyle = 'rgba(248, 255, 250, 0.94)';
    g.lineWidth = 7;
    g.strokeRect(padX, padY, fw, fh);

    // Orta saha çizgisi ve çemberi
    g.beginPath();
    g.moveTo(cx, padY);
    g.lineTo(cx, c.height - padY);
    g.stroke();

    g.beginPath();
    g.arc(cx, cy, 132, 0, Math.PI * 2);
    g.stroke();

    g.fillStyle = '#f8fffa';
    g.beginPath();
    g.arc(cx, cy, 10, 0, Math.PI * 2);
    g.fill();

    // Ceza sahaları ve altıpas
    const penW = 290;
    const penH = 505;
    const sixW = 104;
    const sixH = 248;
    g.strokeRect(padX, cy - penH / 2, penW, penH);
    g.strokeRect(c.width - padX - penW, cy - penH / 2, penW, penH);
    g.strokeRect(padX, cy - sixH / 2, sixW, sixH);
    g.strokeRect(c.width - padX - sixW, cy - sixH / 2, sixW, sixH);

    // Penaltı noktaları ve yayları
    g.beginPath();
    g.arc(padX + 202, cy, 8, 0, Math.PI * 2);
    g.arc(c.width - padX - 202, cy, 8, 0, Math.PI * 2);
    g.fill();

    g.beginPath();
    g.arc(padX + 202, cy, 120, -0.68, 0.68);
    g.stroke();
    g.beginPath();
    g.arc(c.width - padX - 202, cy, 120, Math.PI - 0.68, Math.PI + 0.68);
    g.stroke();

    // Köşe yayları
    const cr = 30;
    g.beginPath();
    g.arc(padX, padY, cr, 0, Math.PI / 2);
    g.stroke();
    g.beginPath();
    g.arc(c.width - padX, padY, cr, Math.PI / 2, Math.PI);
    g.stroke();
    g.beginPath();
    g.arc(padX, c.height - padY, cr, -Math.PI / 2, 0);
    g.stroke();
    g.beginPath();
    g.arc(c.width - padX, c.height - padY, cr, Math.PI, Math.PI * 1.5);
    g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createCrowdTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const g = c.getContext('2d');

    g.fillStyle = '#1b2430';
    g.fillRect(0, 0, c.width, c.height);

    // Tribün beton merdiven basamakları
    const rows = 20;
    const rh = c.height / rows;
    let seed = 9001;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    const shirtPalette = [
      '#1e6fd9', '#4dabf7', '#ffffff', '#e03131', '#ff6b6b',
      '#f59f00', '#2b3445', '#dee2e6', '#1971c2', '#c92a2a', '#ffd43b'
    ];
    const skins = ['#f1c29b', '#dfb089', '#c1895e', '#8e5a3b'];

    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      g.fillStyle = r % 2 === 0 ? '#232e3d' : '#1b2430';
      g.fillRect(0, y, c.width, rh);

      // Koridor merdivenleri
      for (let col = 0; col < 76; col++) {
        if (col % 19 === 0) continue;
        const x = (col + 0.5) * (c.width / 76) + (rand() - 0.5) * 3;
        const sy = y + rh * 0.55 + (rand() - 0.5) * 2;
        g.fillStyle = shirtPalette[Math.floor(rand() * shirtPalette.length)];
        g.beginPath();
        g.arc(x, sy + 5, 5.2, Math.PI, Math.PI * 2);
        g.fill();
        g.fillStyle = skins[Math.floor(rand() * skins.length)];
        g.beginPath();
        g.arc(x, sy - 1, 3.2, 0, Math.PI * 2);
        g.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(6, 1);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createLedBoardTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 96;
    const g = c.getContext('2d');

    const grad = g.createLinearGradient(0, 0, 1024, 0);
    grad.addColorStop(0, '#0d47a1');
    grad.addColorStop(0.5, '#1976d2');
    grad.addColorStop(1, '#0d47a1');
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);

    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.fillRect(0, 0, c.width, 6);
    g.fillRect(0, c.height - 6, c.width, 6);

    g.fillStyle = '#ffffff';
    g.font = '900 38px Segoe UI, sans-serif';
    g.textBaseline = 'middle';
    g.fillText('★ SÜPER FUTBOL 3D   •   ŞAMPİYONLAR KUPASI   •   MAVİ vs RAKİP   ', 18, c.height / 2 + 2);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(4, 1);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createNetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(245, 250, 255, 0.85)';
    g.lineWidth = 5;
    const step = 32;
    for (let x = 0; x <= 256; x += step) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 256);
      g.stroke();
    }
    for (let y = 0; y <= 256; y += step) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 2.5);
    return tex;
  }

  function buildGoal3D(isLeft, netTex) {
    const group = new THREE.Group();
    const xSign = isLeft ? -1 : 1;
    const postMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.35,
    });
    const postR = 0.14;
    const gw = PITCH.goalW;
    const gh = PITCH.goalH;
    const gd = PITCH.goalD;

    // İki ön dikey direk + üst direk
    const vPostGeo = new THREE.CylinderGeometry(postR, postR, gh, 12);
    const p1 = new THREE.Mesh(vPostGeo, postMat);
    p1.position.set(0, gh / 2, -gw / 2);
    p1.castShadow = true;
    group.add(p1);

    const p2 = new THREE.Mesh(vPostGeo, postMat);
    p2.position.set(0, gh / 2, gw / 2);
    p2.castShadow = true;
    group.add(p2);

    const crossGeo = new THREE.CylinderGeometry(postR, postR, gw + postR * 2, 12);
    crossGeo.rotateX(Math.PI / 2);
    const crossbar = new THREE.Mesh(crossGeo, postMat);
    crossbar.position.set(0, gh, 0);
    crossbar.castShadow = true;
    group.add(crossbar);

    // Arka destek çerçevesi
    const backMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.4 });
    const sideBarGeo = new THREE.CylinderGeometry(0.08, 0.08, gd, 8);
    sideBarGeo.rotateZ(Math.PI / 2);

    [-gw / 2, gw / 2].forEach(function (zPos) {
      const topSide = new THREE.Mesh(sideBarGeo, backMat);
      topSide.position.set(xSign * gd / 2, gh - 0.12, zPos);
      group.add(topSide);

      const botSide = new THREE.Mesh(sideBarGeo, backMat);
      botSide.position.set(xSign * gd / 2, 0.08, zPos);
      group.add(botSide);

      const backV = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, gh - 0.1, 8), backMat);
      backV.position.set(xSign * gd, (gh - 0.1) / 2, zPos);
      group.add(backV);
    });

    const backCross = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, gw, 8), backMat);
    backCross.rotation.x = Math.PI / 2;
    backCross.position.set(xSign * gd, gh - 0.12, 0);
    group.add(backCross);

    // 3D File ağları (arka, üst, sol, sağ)
    const netMat = new THREE.MeshStandardMaterial({
      map: netTex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      roughness: 0.9,
      depthWrite: false,
    });

    const backNet = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh, 10, 6), netMat);
    backNet.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
    backNet.position.set(xSign * gd, gh / 2, 0);
    group.add(backNet);

    const topNet = new THREE.Mesh(new THREE.PlaneGeometry(gd, gw, 4, 8), netMat);
    topNet.rotation.x = Math.PI / 2;
    topNet.position.set(xSign * gd / 2, gh - 0.06, 0);
    group.add(topNet);

    const sideNetGeo = new THREE.PlaneGeometry(gd, gh, 4, 6);
    const side1 = new THREE.Mesh(sideNetGeo, netMat);
    side1.position.set(xSign * gd / 2, gh / 2, -gw / 2);
    group.add(side1);

    const side2 = new THREE.Mesh(sideNetGeo, netMat);
    side2.position.set(xSign * gd / 2, gh / 2, gw / 2);
    group.add(side2);

    group.position.set(isLeft ? -PITCH.halfW : PITCH.halfW, 0, 0);
    return { group: group, backNet: backNet };
  }

  function createStadium(scene) {
    // 1. Gökyüzü ve sis (derinlik hissi)
    scene.background = new THREE.Color(0x8bb6d8);
    scene.fog = new THREE.Fog(0x8bb6d8, 130, 275);

    // 2. Stadyum ışıklandırması (güneş + gökyüzü dolgu + projektör vurgusu)
    const hemi = new THREE.HemisphereLight(0xdff2ff, 0x26592d, 0.85);
    hemi.position.set(0, 60, 0);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff7e4, 1.32);
    sun.position.set(-28, 56, 36);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 160;
    sun.shadow.camera.left = -60;
    sun.shadow.camera.right = 60;
    sun.shadow.camera.top = 42;
    sun.shadow.camera.bottom = -42;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fillLight = new THREE.DirectionalLight(0xcbe6ff, 0.38);
    fillLight.position.set(35, 34, -30);
    scene.add(fillLight);

    // 3. Saha ve çevre çim zemini
    const apron = new THREE.Mesh(
      new THREE.PlaneGeometry(165, 125),
      new THREE.MeshStandardMaterial({ color: 0x245e2b, roughness: 0.96 })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.y = -0.04;
    apron.receiveShadow = true;
    scene.add(apron);

    const pitchTex = createPitchTexture();
    // Çizgiler padX/padY kadar içeride olduğundan düzlem hafif geniş tutulur
    const pitchMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(PITCH.w * (2048 / (2048 - 176)), PITCH.h * (1024 / (1024 - 112))),
      new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.88, metalness: 0.02 })
    );
    pitchMesh.rotation.x = -Math.PI / 2;
    pitchMesh.receiveShadow = true;
    scene.add(pitchMesh);

    // 4. Parlak mavi LED saha kenarı reklam panoları
    const ledTex = createLedBoardTexture();
    const ledMat = new THREE.MeshStandardMaterial({
      map: ledTex,
      emissive: new THREE.Color(0x1e88e5),
      emissiveMap: ledTex,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    });

    const northLed = new THREE.Mesh(new THREE.BoxGeometry(106, 1.35, 0.35), ledMat);
    northLed.position.set(0, 0.68, -PITCH.halfH - 3.6);
    scene.add(northLed);

    const southLed = new THREE.Mesh(new THREE.BoxGeometry(106, 1.35, 0.35), ledMat);
    southLed.position.set(0, 0.68, PITCH.halfH + 3.6);
    scene.add(southLed);

    const eastLed = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.35, 65), ledMat);
    eastLed.position.set(PITCH.halfW + 5.2, 0.68, 0);
    scene.add(eastLed);

    const westLed = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.35, 65), ledMat);
    westLed.position.set(-PITCH.halfW - 5.2, 0.68, 0);
    scene.add(westLed);

    // 5. İki Katlı 3D Stadyum Tribünleri + Çatı + Projektör Bankaları
    const crowdTex = createCrowdTexture();
    const crowdMat = new THREE.MeshStandardMaterial({ map: crowdTex, roughness: 0.9 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.7, metalness: 0.25 });
    const ledRibbonMat = new THREE.MeshStandardMaterial({
      color: 0x228be6,
      emissive: 0x1971c2,
      emissiveIntensity: 0.75,
    });

    function addStand(length, posX, posZ, rotY) {
      const stand = new THREE.Group();
      stand.position.set(posX, 0, posZ);
      stand.rotation.y = rotY;

      // Alt tribün eğimli seyirci bloğu
      const lowerSlope = new THREE.Mesh(new THREE.BoxGeometry(length, 10.5, 14), crowdMat);
      lowerSlope.position.set(0, 4.4, -7.2);
      lowerSlope.rotation.x = 0.56;
      stand.add(lowerSlope);

      // Orta kat mavi LED şeridi
      const midRibbon = new THREE.Mesh(new THREE.BoxGeometry(length, 1.1, 0.7), ledRibbonMat);
      midRibbon.position.set(0, 10.3, -12.6);
      stand.add(midRibbon);

      // Üst tribün katı
      const upperSlope = new THREE.Mesh(new THREE.BoxGeometry(length, 12, 16), crowdMat);
      upperSlope.position.set(0, 15.8, -19.2);
      upperSlope.rotation.x = 0.62;
      stand.add(upperSlope);

      // Arka beton duvar
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(length, 24, 2), concreteMat);
      backWall.position.set(0, 12, -26.5);
      stand.add(backWall);

      // Stadyum çatısı
      const roof = new THREE.Mesh(new THREE.BoxGeometry(length + 4, 1.2, 22), roofMat);
      roof.position.set(0, 24.5, -16.5);
      roof.rotation.x = 0.14;
      stand.add(roof);

      // Çatı projektör lambaları
      const floodMat = new THREE.MeshBasicMaterial({ color: 0xfffbe6 });
      [-length * 0.34, 0, length * 0.34].forEach(function (fx) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.6, 0.6), floodMat);
        panel.position.set(fx, 22.8, -6.5);
        panel.rotation.x = 0.45;
        stand.add(panel);
      });

      scene.add(stand);
    }

    // Kuzey (kamera karşısındaki ana görkemli tribün), Doğu ve Batı kale arkaları, Güney arka tribün
    addStand(126, 0, -PITCH.halfH - 5.2, 0);
    addStand(126, 0, PITCH.halfH + 5.2, Math.PI);
    addStand(76, PITCH.halfW + 6.8, 0, -Math.PI / 2);
    addStand(76, -PITCH.halfW - 6.8, 0, Math.PI / 2);

    // 6. 3D Kaleler ve Ağlar
    const netTex = createNetTexture();
    const leftGoal = buildGoal3D(true, netTex);
    const rightGoal = buildGoal3D(false, netTex);
    scene.add(leftGoal.group);
    scene.add(rightGoal.group);

    // 7. Köşe bayrakları
    const flags = [];
    const flagGeo = new THREE.PlaneGeometry(0.95, 0.6);
    const flagMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, side: THREE.DoubleSide });
    const poleGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.65, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    [
      [-PITCH.halfW, -PITCH.halfH],
      [PITCH.halfW, -PITCH.halfH],
      [-PITCH.halfW, PITCH.halfH],
      [PITCH.halfW, PITCH.halfH],
    ].forEach(function (pt) {
      const fg = new THREE.Group();
      fg.position.set(pt[0], 0, pt[1]);
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 0.825;
      fg.add(pole);
      const cloth = new THREE.Mesh(flagGeo, flagMat);
      cloth.position.set(0.47, 1.35, 0);
      fg.add(cloth);
      scene.add(fg);
      flags.push(cloth);
    });

    // 8. Yedek kulübeleri (Kuzey kenarında)
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.32,
      roughness: 0.15,
    });
    [-16, 16].forEach(function (bx) {
      const bench = new THREE.Group();
      bench.position.set(bx, 0, -PITCH.halfH - 2.0);
      const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.4, 1.4), benchMat);
      base.position.y = 0.2;
      bench.add(base);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.0, 1.4), glassMat);
      canopy.position.y = 1.25;
      bench.add(canopy);
      scene.add(bench);
    });

    return {
      ledTex: ledTex,
      leftGoal: leftGoal,
      rightGoal: rightGoal,
      flags: flags,
      update: function (dt, clock, netRippleLeft, netRippleRight) {
        ledTex.offset.x = (clock * 0.09) % 1;
        for (let i = 0; i < flags.length; i++) {
          flags[i].rotation.y = Math.sin(clock * 6 + i) * 0.25;
        }
        // Gol anında kale arka filesi dalgalanması
        leftGoal.backNet.position.x = -PITCH.goalD - (netRippleLeft > 0 ? Math.sin(clock * 38) * netRippleLeft * 0.45 : 0);
        rightGoal.backNet.position.x = PITCH.goalD + (netRippleRight > 0 ? Math.sin(clock * 38) * netRippleRight * 0.45 : 0);
      },
    };
  }

  global.SuperFutbolPitch = PITCH;
  global.SuperFutbolStadium3D = { createStadium: createStadium };
})(window);
