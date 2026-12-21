/* Süper Futbol 3D — İnsan Oranlı Eklemli 3D Futbolcular, PBR Forma/Yüz Dokuları ve 3D Futbol Topu */
(function (global) {
  'use strict';

  function createJerseyTexture(spec) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d');

    g.fillStyle = spec.jerseyPrimary;
    g.fillRect(0, 0, c.width, c.height);

    if (spec.striped) {
      g.fillStyle = spec.jerseySecondary;
      const stripeCount = 12;
      const sw = c.width / stripeCount;
      for (let i = 0; i < stripeCount; i += 2) {
        g.fillRect(i * sw, 0, sw * 0.52, c.height);
      }
    } else {
      // Omuz şeridi ve hafif kumaş deseni
      g.fillStyle = spec.jerseySecondary;
      g.fillRect(0, 0, c.width, 20);
      g.fillStyle = 'rgba(255,255,255,0.06)';
      for (let y = 26; y < c.height; y += 16) {
        g.fillRect(0, y, c.width, 4);
      }
    }

    // Yaka ve alt etek çizgisi
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, 10);
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(0, c.height - 10, c.width, 10);

    // CylinderGeometry UV sarılımı:
    // x = 256 -> ön göğüs (+Z), x = 0 / 512 -> sırt (-Z)
    const numColor = spec.role === 'goalkeeper' && spec.team === 'blue' ? '#0f2544' : '#ffffff';

    // Ön göğüs kulüp arması + küçük numara
    g.fillStyle = spec.team === 'blue' ? '#0d47a1' : '#8f1419';
    g.strokeStyle = '#ffd43b';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(286, 64, 15, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    g.font = '900 54px Segoe UI, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 6;
    g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.fillStyle = numColor;
    g.strokeText(spec.number, 256, 138);
    g.fillText(spec.number, 256, 138);

    // Sırt büyük forma numarası (UV dikişi etrafında sol+sağ yarım olarak değil, güvenli merkezleme)
    // Dikişi ön yerine yana kaydırmak için mesh rotation.y kullanacağız; sırt = x: 128 veya 384 değil,
    // CylinderGeometry varsayılanında +Z = u=0.5 (x=256), -Z = u=0/1 (x=0 & 512).
    // Bu yüzden büyük sırt numarasını iki uca simetrik koymak yerine,
    // torso silindirini Math.PI/2 döndürüp ön=128, sırt=384 yapıyoruz -> dikiş yan koltuk altında kalır!
    // Yeniden çizelim: u=0.25 (x=128) = ÖN GÖĞÜS, u=0.75 (x=384) = SIRT!
    g.fillStyle = spec.jerseyPrimary;
    g.fillRect(0, 0, c.width, c.height);
    if (spec.striped) {
      g.fillStyle = spec.jerseySecondary;
      const stripeCount = 14;
      const sw = c.width / stripeCount;
      for (let i = 0; i < stripeCount; i += 2) {
        g.fillRect(i * sw, 0, sw * 0.48, c.height);
      }
    } else {
      g.fillStyle = spec.jerseySecondary;
      g.fillRect(0, 0, c.width, 18);
    }

    // Yaka
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, 9);

    // ÖN GÖĞÜS (x = 128)
    g.fillStyle = spec.team === 'blue' ? '#103b78' : '#7a1217';
    g.strokeStyle = '#ffd43b';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(156, 56, 13, 0, Math.PI * 2);
    g.fill();
    g.stroke();

    g.font = '900 44px Segoe UI, sans-serif';
    g.strokeStyle = 'rgba(0,0,0,0.5)';
    g.lineWidth = 5;
    g.fillStyle = numColor;
    g.strokeText(spec.number, 128, 128);
    g.fillText(spec.number, 128, 128);

    // SIRT BÜYÜK NUMARA (x = 384 — yayın kamerasında en çok görünen yer!)
    g.font = '900 102px Segoe UI, sans-serif';
    g.lineWidth = 10;
    g.strokeStyle = 'rgba(0,0,0,0.6)';
    g.strokeText(spec.number, 384, 146);
    g.fillText(spec.number, 384, 146);

    // Sırtta oyuncu isim şeridi
    g.font = '800 22px Segoe UI, sans-serif';
    g.lineWidth = 4;
    const backTag = spec.backName || 'SÜPER';
    g.strokeText(backTag, 384, 58);
    g.fillText(backTag, 384, 58);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createFaceTexture(spec) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');

    g.fillStyle = spec.skin;
    g.fillRect(0, 0, 256, 128);

    // Arka ve üst saç kaplaması
    g.fillStyle = spec.hair;
    g.fillRect(0, 0, 256, 42);
    g.fillRect(0, 38, 86, 64);
    g.fillRect(170, 38, 86, 64);

    // Yüz (u=0.5 -> x=128)
    g.fillStyle = spec.skin;
    g.beginPath();
    g.ellipse(128, 72, 42, 42, 0, 0, Math.PI * 2);
    g.fill();

    // Gözler
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.ellipse(115, 65, 6.5, 4.2, 0, 0, Math.PI * 2);
    g.ellipse(141, 65, 6.5, 4.2, 0, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = '#1b1b1f';
    g.beginPath();
    g.arc(115, 65, 2.8, 0, Math.PI * 2);
    g.arc(141, 65, 2.8, 0, Math.PI * 2);
    g.fill();

    // Kaşlar
    g.strokeStyle = spec.hair;
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(107, 56);
    g.lineTo(122, 58);
    g.moveTo(149, 56);
    g.lineTo(134, 58);
    g.stroke();

    // Burun gölgesi ve ağız
    g.strokeStyle = 'rgba(80, 40, 25, 0.35)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(128, 66);
    g.lineTo(126, 78);
    g.lineTo(131, 79);
    g.stroke();

    g.strokeStyle = 'rgba(110, 48, 38, 0.72)';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(120, 88);
    g.quadraticCurveTo(128, 92, 136, 88);
    g.stroke();

    // Mavi alın bandı (#10 / #7)
    if (spec.bandColor) {
      g.fillStyle = spec.bandColor;
      g.fillRect(0, 38, 256, 11);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createSoccerBallTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f8fafc';
    g.fillRect(0, 0, 512, 256);

    // Klasik siyah beşgen desenleri
    g.fillStyle = '#181e27';
    const spots = [
      [64, 64], [192, 64], [320, 64], [448, 64],
      [128, 128], [256, 128], [384, 128], [0, 128], [512, 128],
      [64, 192], [192, 192], [320, 192], [448, 192],
    ];
    for (let i = 0; i < spots.length; i++) {
      const sx = spots[i][0];
      const sy = spots[i][1];
      g.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5 - Math.PI / 2;
        const px = sx + Math.cos(a) * 24;
        const py = sy + Math.sin(a) * 24;
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createPlayerMesh(spec) {
    const root = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({ color: spec.skin, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: spec.hair, roughness: 0.8 });
    const shortsMat = new THREE.MeshStandardMaterial({ color: spec.shorts, roughness: 0.78 });
    const socksMat = new THREE.MeshStandardMaterial({ color: spec.socks, roughness: 0.8 });
    const sleeveMat = new THREE.MeshStandardMaterial({
      color: spec.role === 'goalkeeper' ? spec.jerseySecondary : spec.jerseyPrimary,
      roughness: 0.75,
    });
    const cleatMat = new THREE.MeshStandardMaterial({
      color: spec.cleatColor || (spec.team === 'blue' ? '#228be6' : '#d62828'),
      roughness: 0.35,
      metalness: 0.15,
    });
    const gloveMat = spec.gloves
      ? new THREE.MeshStandardMaterial({ color: spec.gloves, roughness: 0.5 })
      : null;

    const jerseyTex = createJerseyTexture(spec);
    const torsoMat = new THREE.MeshStandardMaterial({ map: jerseyTex, roughness: 0.74 });
    const faceTex = createFaceTexture(spec);
    const headMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.62 });

    // Ana eklem hiyerarşisi (gerçek insan oranları ~2.12 birim boy)
    const bodyGroup = new THREE.Group();
    bodyGroup.position.y = 1.05; // Kalça yüksekliği
    root.add(bodyGroup);

    // Kalça / Şort gövdesi
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.28, 12), shortsMat);
    pelvis.castShadow = true;
    bodyGroup.add(pelvis);

    // Üst Gövde Grubu
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 0.12;
    bodyGroup.add(torsoGroup);

    // Atletik göğüs/bel silindiri (rotation.y = Math.PI/2 -> ön=+Z, sırt=-Z)
    const torsoMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.66, 16), torsoMat);
    torsoMesh.position.y = 0.34;
    torsoMesh.rotation.y = -Math.PI / 2;
    torsoMesh.scale.set(1.06, 1.0, 0.72);
    torsoMesh.castShadow = true;
    torsoGroup.add(torsoMesh);

    // Boyun + Kafa
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.13, 10), skinMat);
    neck.position.y = 0.71;
    torsoGroup.add(neck);

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.89;
    torsoGroup.add(headGroup);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), headMat);
    headMesh.scale.set(0.9, 1.06, 0.96);
    headMesh.rotation.y = -Math.PI / 2;
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // 3D Saç Hacmi ve Aksesuarlar
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.218, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairCrown.position.y = 0.03;
    hairCrown.scale.set(0.92, 1.04, 0.98);
    hairCrown.castShadow = true;
    headGroup.add(hairCrown);

    let headbandTail = null;
    if (spec.hairStyle === 'spiky_headband') {
      // Mavi #10'un rüzgârda uçuşan 3D mavi alın bandı uçları
      const bandMat = new THREE.MeshStandardMaterial({ color: spec.bandColor, roughness: 0.5 });
      const tailGeo = new THREE.BoxGeometry(0.08, 0.04, 0.24);
      headbandTail = new THREE.Mesh(tailGeo, bandMat);
      headbandTail.position.set(0, 0.04, -0.24);
      headGroup.add(headbandTail);
    } else if (spec.hairStyle === 'ponytail') {
      // Orta Saha #7'nin 3D at kuyruğu
      const pony = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 10), hairMat);
      pony.position.set(0, 0.03, -0.24);
      pony.rotation.x = -1.15;
      pony.castShadow = true;
      headGroup.add(pony);
      headbandTail = pony;
    }

    // Kollar (Sol & Sağ — omuz + üst kol + dirsek + ön kol + el/eldiven)
    function makeArm(sideSign) {
      const shoulder = new THREE.Group();
      shoulder.position.set(sideSign * 0.34, 0.58, 0);
      torsoGroup.add(shoulder);

      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.32, 10), sleeveMat);
      upper.position.y = -0.15;
      upper.castShadow = true;
      shoulder.add(upper);

      if (spec.armband && sideSign === -1) {
        const armband = new THREE.Mesh(
          new THREE.CylinderGeometry(0.092, 0.088, 0.07, 10),
          new THREE.MeshStandardMaterial({ color: 0xffffff })
        );
        armband.position.y = -0.18;
        shoulder.add(armband);
      }

      const elbow = new THREE.Group();
      elbow.position.y = -0.31;
      shoulder.add(elbow);

      const foreMat = spec.role === 'goalkeeper' ? sleeveMat : skinMat;
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.3, 10), foreMat);
      forearm.position.y = -0.14;
      forearm.castShadow = true;
      elbow.add(forearm);

      const hand = new THREE.Mesh(
        new THREE.SphereGeometry(gloveMat ? 0.095 : 0.06, 10, 8),
        gloveMat || skinMat
      );
      hand.position.y = -0.31;
      hand.scale.set(1.0, 1.2, 0.85);
      elbow.add(hand);

      return { shoulder: shoulder, elbow: elbow };
    }

    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    // Bacaklar (Sol & Sağ — kalça + şort paçası + uyluk + diz + çoraplı baldır + krampon)
    function makeLeg(sideSign) {
      const hip = new THREE.Group();
      hip.position.set(sideSign * 0.14, -0.05, 0);
      bodyGroup.add(hip);

      const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.24, 10), shortsMat);
      shortLeg.position.y = -0.12;
      shortLeg.castShadow = true;
      hip.add(shortLeg);

      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.082, 0.26, 10), skinMat);
      thigh.position.y = -0.32;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.y = -0.45;
      hip.add(knee);

      const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.06, 0.44, 10), socksMat);
      calf.position.y = -0.22;
      calf.castShadow = true;
      knee.add(calf);

      const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.29), cleatMat);
      cleat.position.set(0, -0.47, 0.065);
      cleat.castShadow = true;
      knee.add(cleat);

      return { hip: hip, knee: knee };
    }

    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    // Zemin aktif seçim halkası & pas hedef halkası
    const ringMat = new THREE.MeshBasicMaterial({
      color: spec.team === 'blue' ? 0x38bdf8 : 0xff5252,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const selectRing = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.86, 28), ringMat);
    selectRing.rotation.x = -Math.PI / 2;
    selectRing.position.y = 0.04;
    selectRing.visible = false;
    root.add(selectRing);

    // Zemin şut güç yayı
    const powerArcMat = new THREE.MeshBasicMaterial({
      color: 0xffd43b,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });
    const powerArc = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.16, 24), powerArcMat);
    powerArc.rotation.x = -Math.PI / 2;
    powerArc.position.y = 0.05;
    powerArc.visible = false;
    root.add(powerArc);

    // Çalım / hız izi halkası
    const skillMat = new THREE.MeshBasicMaterial({
      color: 0x38d9a9,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
    });
    const skillRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 1.05, 24), skillMat);
    skillRing.rotation.x = -Math.PI / 2;
    skillRing.position.y = 0.06;
    skillRing.visible = false;
    root.add(skillRing);

    return {
      root: root,
      bodyGroup: bodyGroup,
      torsoGroup: torsoGroup,
      headGroup: headGroup,
      headbandTail: headbandTail,
      leftArm: leftArm,
      rightArm: rightArm,
      leftLeg: leftLeg,
      rightLeg: rightLeg,
      selectRing: selectRing,
      ringMat: ringMat,
      powerArc: powerArc,
      powerArcMat: powerArcMat,
      skillRing: skillRing,
    };
  }

  function animatePlayerRig(rig, p, isControlled, isPassTarget, clock, shootCharge) {
    rig.root.position.set(p.x, 0, p.z);
    // Three.js +Z yönü öne bakar -> facing (vx, vz) için Math.atan2(vx, vz)
    rig.root.rotation.y = p.facing;

    const speed = Math.hypot(p.vx, p.vz);
    const moving = speed > 0.6;
    const stride = p.stride;

    // Sıfırla
    rig.bodyGroup.position.set(0, 1.05, 0);
    rig.bodyGroup.rotation.set(0, 0, 0);
    rig.torsoGroup.rotation.set(0, 0, 0);
    rig.leftArm.shoulder.rotation.set(0, 0, 0.14);
    rig.leftArm.elbow.rotation.set(-0.25, 0, 0);
    rig.rightArm.shoulder.rotation.set(0, 0, -0.14);
    rig.rightArm.elbow.rotation.set(-0.25, 0, 0);
    rig.leftLeg.hip.rotation.set(0, 0, 0);
    rig.leftLeg.knee.rotation.set(0, 0, 0);
    rig.rightLeg.hip.rotation.set(0, 0, 0);
    rig.rightLeg.knee.rotation.set(0, 0, 0);

    if (p.celebrate) {
      // Gol sevinci zıplaması & kolları havaya kaldırma
      rig.bodyGroup.position.y = 1.08 + Math.abs(Math.sin(stride * 1.4)) * 0.42;
      rig.leftArm.shoulder.rotation.set(-2.5, 0, 0.45);
      rig.rightArm.shoulder.rotation.set(-2.5, 0, -0.45);
      rig.leftLeg.hip.rotation.x = Math.sin(stride * 1.4) * 0.4;
      rig.rightLeg.hip.rotation.x = -Math.sin(stride * 1.4) * 0.4;
    } else if (p.diveTimer > 0) {
      // Kaleci havada tam uzanarak kurtarış!
      rig.bodyGroup.position.y = 0.65;
      rig.bodyGroup.rotation.z = p.diveDir * 1.28;
      rig.leftArm.shoulder.rotation.set(-2.65, 0, 0.15);
      rig.rightArm.shoulder.rotation.set(-2.65, 0, -0.15);
      rig.leftLeg.knee.rotation.x = 0.45;
      rig.rightLeg.knee.rotation.x = 0.25;
    } else if (p.tackleTimer > 0) {
      // Kayarak müdahale (gerçekçi alçak kayış!)
      rig.bodyGroup.position.y = 0.42;
      rig.bodyGroup.rotation.x = -0.95;
      rig.rightLeg.hip.rotation.x = -0.65;
      rig.rightLeg.knee.rotation.x = 0.08;
      rig.leftLeg.hip.rotation.x = 0.35;
      rig.leftLeg.knee.rotation.x = 1.25;
      rig.leftArm.shoulder.rotation.set(0.4, 0, 0.75);
      rig.rightArm.shoulder.rotation.set(-0.5, 0, -0.5);
    } else if (p.kickAnim > 0) {
      // Şut / pas vuruş biomekaniği
      const phase = 1 - p.kickAnim / 0.26;
      const whip = Math.sin(phase * Math.PI);
      rig.torsoGroup.rotation.x = 0.22;
      rig.torsoGroup.rotation.y = -whip * 0.45;
      rig.rightLeg.hip.rotation.x = -whip * 1.35;
      rig.rightLeg.knee.rotation.x = (1 - whip) * 0.85;
      rig.leftLeg.hip.rotation.x = 0.25;
      rig.leftArm.shoulder.rotation.set(-0.9 * whip, 0, 0.4);
      rig.rightArm.shoulder.rotation.set(0.7 * whip, 0, -0.3);
    } else if (moving) {
      // Atletik 3D koşu döngüsü
      const amp = Math.min(1.05, speed / 12.5);
      const s = Math.sin(stride);
      const c = Math.cos(stride);
      rig.bodyGroup.position.y = 1.05 + Math.abs(c) * 0.11 * amp;
      rig.torsoGroup.rotation.x = 0.16 * amp;
      rig.torsoGroup.rotation.y = -s * 0.14 * amp;

      rig.leftLeg.hip.rotation.x = s * 0.92 * amp;
      rig.leftLeg.knee.rotation.x = Math.max(0, -c) * 0.95 * amp;

      rig.rightLeg.hip.rotation.x = -s * 0.92 * amp;
      rig.rightLeg.knee.rotation.x = Math.max(0, c) * 0.95 * amp;

      rig.leftArm.shoulder.rotation.x = -s * 0.82 * amp;
      rig.leftArm.elbow.rotation.x = -0.65 * amp;
      rig.rightArm.shoulder.rotation.x = s * 0.82 * amp;
      rig.rightArm.elbow.rotation.x = -0.65 * amp;
    } else {
      // Hazır bekleme nefesi
      rig.bodyGroup.position.y = 1.05 + Math.sin(clock * 3.2 + p.homeX) * 0.025;
      if (p.role === 'goalkeeper') {
        rig.bodyGroup.position.y = 0.96;
        rig.torsoGroup.rotation.x = 0.18;
        rig.leftArm.shoulder.rotation.set(-0.65, 0, 0.55);
        rig.rightArm.shoulder.rotation.set(-0.65, 0, -0.55);
      }
    }

    if (rig.headbandTail) {
      rig.headbandTail.rotation.y = Math.sin(clock * 12 + stride) * 0.28;
    }

    // Zemin halkaları
    if (isControlled) {
      rig.selectRing.visible = true;
      rig.ringMat.color.setHex(0x38bdf8);
      const pulse = 1 + Math.sin(clock * 7) * 0.07;
      rig.selectRing.scale.set(pulse, pulse, 1);
    } else if (isPassTarget) {
      rig.selectRing.visible = true;
      rig.ringMat.color.setHex(0x38d9a9);
      const pulse = 1 + Math.sin(clock * 9) * 0.1;
      rig.selectRing.scale.set(pulse, pulse, 1);
    } else {
      rig.selectRing.visible = false;
    }

    if (isControlled && shootCharge > 0) {
      rig.powerArc.visible = true;
      const sc = 0.75 + shootCharge * 0.55;
      rig.powerArc.scale.set(sc, sc, 1);
      rig.powerArcMat.color.setHex(
        shootCharge >= 0.85 ? 0xff3d00 : shootCharge >= 0.5 ? 0xffd43b : 0x38d9a9
      );
    } else {
      rig.powerArc.visible = false;
    }

    rig.skillRing.visible = p.skillTimer > 0;
    if (p.skillTimer > 0) {
      rig.skillRing.rotation.z = clock * 14;
    }
  }

  function createBall3D() {
    const tex = createSoccerBallTexture();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 18),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.05 })
    );
    mesh.castShadow = true;
    mesh.position.set(0, 0.42, 0);

    // Süper şut ateş halesi
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xff6d00, transparent: true, opacity: 0.45 })
    );
    glow.visible = false;
    mesh.add(glow);

    return { mesh: mesh, glow: glow };
  }

  global.SuperFutbolPlayer3D = {
    createPlayerMesh: createPlayerMesh,
    animatePlayerRig: animatePlayerRig,
    createBall3D: createBall3D,
  };
})(window);
