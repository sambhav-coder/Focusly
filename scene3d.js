// Focusly 3D Hill-Station Mountain Summit Scene (Three.js)
// Features: Brown Hill-Station Mountain + Pine Trees + AI Avatar Robot + Dynamic User Certificate
window.Focusly3D = (function () {
  let renderer, scene, camera, animId;
  let robotGroup, leftLeg, rightLeg, leftArm, rightArm, certGroup, stars;
  let stairPoints = [];
  let targetProgress = 0;
  let smoothProgress = 0;
  let active = false;

  function getCertificateTitle(goals) {
    const hasDsa = goals && goals.includes('dsa');
    const hasFlutter = goals && goals.includes('flutter');
    if (hasDsa && hasFlutter) return 'DSA & FLUTTER DEVELOPER INTERN';
    if (hasDsa) return 'DSA & ALGORITHMS MASTERY';
    return 'PAID FLUTTER DEVELOPER INTERN';
  }

  function createCertificateTexture(userProfile) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 340;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 340);
    grad.addColorStop(0, '#140f0a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 340);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 484, 312);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 460, 288);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 256, 76);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px sans-serif';
    ctx.fillText('AWARDED AT THE SUMMIT TO', 256, 118);

    const displayName = (userProfile && userProfile.name ? userProfile.name : 'FOCUSLY CLIMBER').toUpperCase();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(displayName.slice(0, 22), 256, 166);

    const goalLine = getCertificateTitle(userProfile && userProfile.goals);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(goalLine, 256, 212);

    ctx.fillStyle = '#10b981';
    ctx.font = '13px monospace';
    ctx.fillText('FOCUSLY • ZERO-DISTRACTION SUMMIT', 256, 260);

    ctx.beginPath();
    ctx.arc(430, 258, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.fillStyle = '#140f0a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('★', 430, 265);

    return new THREE.CanvasTexture(canvas);
  }

  function buildHillStationMountain() {
    const group = new THREE.Group();

    // Main brown hill-station mountain
    const coneGeo = new THREE.ConeGeometry(13.5, 18.2, 10, 6);
    const pos = coneGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < 8.5 && y > -8.5) {
        pos.setX(i, pos.getX(i) + Math.sin(i * 1.9) * 0.72);
        pos.setZ(i, pos.getZ(i) + Math.cos(i * 2.3) * 0.72);
      }
    }
    coneGeo.computeVertexNormals();

    const brownRockMat = new THREE.MeshStandardMaterial({
      color: 0x7a4b2a, // Warm earthy brown
      roughness: 0.92,
      metalness: 0.08,
      flatShading: true
    });
    const mainMtn = new THREE.Mesh(coneGeo, brownRockMat);
    mainMtn.position.y = 8.6;
    group.add(mainMtn);

    // Subtle warm ridge contour lines
    const ridgeWire = new THREE.Mesh(
      coneGeo,
      new THREE.MeshBasicMaterial({ color: 0xa16b43, wireframe: true, transparent: true, opacity: 0.14 })
    );
    ridgeWire.position.y = 8.62;
    ridgeWire.scale.set(1.004, 1.004, 1.004);
    group.add(ridgeWire);

    // Surrounding brown hill-station peaks
    const hills = [
      { x: -16, z: -8, r: 9.5, h: 13.5, c: 0x5c381f },
      { x: 15.5, z: -10, r: 10.5, h: 14.5, c: 0x6b4226 },
      { x: -12, z: -19, r: 12.5, h: 16, c: 0x4f301a },
      { x: 18, z: 7, r: 8.5, h: 10.5, c: 0x6e4427 }
    ];
    hills.forEach((p) => {
      const m = new THREE.Mesh(
        new THREE.ConeGeometry(p.r, p.h, 8),
        new THREE.MeshStandardMaterial({ color: p.c, flatShading: true, roughness: 0.95 })
      );
      m.position.set(p.x, p.h / 2 - 1, p.z);
      group.add(m);
    });

    // Hill-station pine trees scattered around lower slopes
    const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x1e4620, flatShading: true, roughness: 0.9 });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x2d6a4f, flatShading: true, roughness: 0.9 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.95 });

    for (let i = 0; i < 38; i++) {
      const angle = (i / 38) * Math.PI * 2 + (i % 3) * 0.2;
      const dist = 11.5 + (i % 5) * 2.1;
      const tx = Math.cos(angle) * dist;
      const tz = Math.sin(angle) * dist;
      const ty = Math.max(0, 1.5 - (dist - 11.5) * 0.25);

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.8, 6), trunkMat);
      trunk.position.y = 0.4;
      const foliage1 = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.6, 6), i % 2 === 0 ? pineMat1 : pineMat2);
      foliage1.position.y = 1.4;
      const foliage2 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.2, 6), i % 2 === 0 ? pineMat2 : pineMat1);
      foliage2.position.y = 2.15;
      tree.add(trunk, foliage1, foliage2);
      tree.position.set(tx, ty - 0.5, tz);
      const scale = 0.85 + (i % 4) * 0.22;
      tree.scale.set(scale, scale, scale);
      group.add(tree);
    }

    // Earthy valley floor
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(55, 32),
      new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    group.add(ground);

    return group;
  }

  function buildStairs(sceneRef) {
    stairPoints = [];
    const totalSteps = 26;
    const stairGroup = new THREE.Group();

    for (let i = 0; i < totalSteps; i++) {
      const t = i / (totalSteps - 1);
      const angle = -0.65 + t * Math.PI * 1.45;
      const radius = 10.6 * (1 - t * 0.82) + 1.15;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = 0.3 + t * 16.5;

      stairPoints.push(new THREE.Vector3(x, y, z));

      // Stone/wood hill-station stair with warm lantern glow
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.28, 1.1),
        new THREE.MeshStandardMaterial({
          color: 0x9c7a54,
          emissive: t > 0.82 ? 0xfbbf24 : 0xd97706,
          emissiveIntensity: t > 0.82 ? 0.45 : 0.18,
          roughness: 0.75
        })
      );
      step.position.set(x, y, z);
      step.lookAt(0, y, 0);
      stairGroup.add(step);
    }

    sceneRef.add(stairGroup);
  }

  function buildAIRobot(avatarSrc) {
    const group = new THREE.Group();

    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.28 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.3 });
    const glowCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const glowGoldMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

    // Robot Torso + Chest Reactor Core
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.98, 0.5), chassisMat);
    torso.position.y = 1.2;
    group.add(torso);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), glowCyanMat);
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 1.28, 0.24);
    group.add(core);

    // Shoulder pads
    const lPad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.48), darkMetalMat);
    lPad.position.set(-0.54, 1.62, 0);
    const rPad = lPad.clone();
    rPad.position.x = 0.54;
    group.add(lPad, rPad);

    // Robot Head + Glowing Visor + Antennas
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.54, 0.54), chassisMat);
    head.position.y = 2.02;
    group.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.06), darkMetalMat);
    visor.position.set(0, 2.04, 0.27);
    group.add(visor);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.04), glowCyanMat);
    eyeL.position.set(-0.13, 2.04, 0.295);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.13;
    group.add(eyeL, eyeR);

    // Twin Robot Antennas
    const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.28, 8), darkMetalMat);
    antL.position.set(-0.22, 2.4, 0);
    const antTipL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), glowGoldMat);
    antTipL.position.set(-0.22, 2.55, 0);
    const antR = antL.clone();
    antR.position.x = 0.22;
    const antTipR = antTipL.clone();
    antTipR.position.x = 0.22;
    group.add(antL, antTipL, antR, antTipR);

    // Articulated Robot Legs & Arms
    const legGeo = new THREE.BoxGeometry(0.24, 0.72, 0.28);
    leftLeg = new THREE.Mesh(legGeo, darkMetalMat);
    leftLeg.position.set(-0.21, 0.38, 0);
    rightLeg = new THREE.Mesh(legGeo, darkMetalMat);
    rightLeg.position.set(0.21, 0.38, 0);
    group.add(leftLeg, rightLeg);

    const armGeo = new THREE.BoxGeometry(0.2, 0.7, 0.22);
    leftArm = new THREE.Mesh(armGeo, chassisMat);
    leftArm.position.set(-0.55, 1.15, 0);
    rightArm = new THREE.Mesh(armGeo, chassisMat);
    rightArm.position.set(0.55, 1.15, 0);
    group.add(leftArm, rightArm);

    // User's AI Avatar holographic badge hovering above the Robot
    const srcToLoad = avatarSrc || 'assets/sambhav-avatar.jpg';
    const texLoader = new THREE.TextureLoader();
    texLoader.load(srcToLoad, (tex) => {
      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(0.64, 32),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
      );
      badge.position.set(0, 3.25, 0);
      badge.name = 'avatarBillboard';

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.66, 0.74, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
      );
      ring.position.set(0, 3.25, 0);
      ring.name = 'avatarBillboardRing';

      group.add(badge, ring);
    });

    return group;
  }

  function buildSummitCertificate(userProfile) {
    const group = new THREE.Group();
    group.position.set(0, 18.2, 0);

    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.8, 0.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x3e2723, emissive: 0xfbbf24, emissiveIntensity: 0.28 })
    );
    ped.position.y = -0.8;
    group.add(ped);

    const certTex = createCertificateTexture(userProfile);
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(3.9, 2.55, 0.14),
      [
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }),
        new THREE.MeshBasicMaterial({ map: certTex }),
        new THREE.MeshBasicMaterial({ map: certTex })
      ]
    );
    plaque.position.y = 1.28;
    group.add(plaque);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 1.65, 18, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.12, side: THREE.DoubleSide })
    );
    beam.position.y = 8.5;
    group.add(beam);

    return group;
  }

  function buildStars() {
    const count = 800;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 110;
      positions[i + 1] = Math.random() * 55;
      positions[i + 2] = (Math.random() - 0.5) * 110;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0xfde68a, size: 0.2, transparent: true, opacity: 0.7 })
    );
  }

  function init(canvasEl, userProfile) {
    if (!window.THREE || !canvasEl) return;
    destroy();
    active = true;

    renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x16110e, 0.017);

    camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(16, 5, 18);

    // Warm hill-station golden-hour + sky lighting
    scene.add(new THREE.AmbientLight(0xfde68a, 0.65));
    const sunLight = new THREE.DirectionalLight(0xfbbf24, 1.35);
    sunLight.position.set(18, 28, 14);
    scene.add(sunLight);

    const skyFill = new THREE.DirectionalLight(0x38bdf8, 0.55);
    skyFill.position.set(-16, 18, -14);
    scene.add(skyFill);

    scene.add(buildHillStationMountain());
    buildStairs(scene);
    robotGroup = buildAIRobot(userProfile && userProfile.avatarDataUrl);
    scene.add(robotGroup);
    certGroup = buildSummitCertificate(userProfile);
    scene.add(certGroup);
    stars = buildStars();
    scene.add(stars);

    window.addEventListener('resize', onResize);
    animate();
  }

  function onResize() {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function setScrollProgress(p) {
    targetProgress = Math.max(0, Math.min(1, p));
  }

  function animate() {
    if (!active) return;
    animId = requestAnimationFrame(animate);

    const time = performance.now() * 0.001;
    smoothProgress += (targetProgress - smoothProgress) * 0.07;

    if (stairPoints.length > 1 && robotGroup) {
      const idxFloat = smoothProgress * (stairPoints.length - 1);
      const i0 = Math.floor(idxFloat);
      const i1 = Math.min(stairPoints.length - 1, i0 + 1);
      const frac = idxFloat - i0;

      const pos = new THREE.Vector3().lerpVectors(stairPoints[i0], stairPoints[i1], frac);
      robotGroup.position.set(pos.x, pos.y + 0.14, pos.z);
      robotGroup.lookAt(0, pos.y + 0.14, 0);

      const stride = Math.sin(time * 4.5 + smoothProgress * 22) * 0.45;
      if (leftLeg && rightLeg && leftArm && rightArm) {
        leftLeg.rotation.x = stride;
        rightLeg.rotation.x = -stride;
        leftArm.rotation.x = -stride * 0.8;
        rightArm.rotation.x = stride * 0.8;
      }

      const badge = robotGroup.getObjectByName('avatarBillboard');
      const ring = robotGroup.getObjectByName('avatarBillboardRing');
      if (badge) badge.lookAt(camera.position);
      if (ring) ring.lookAt(camera.position);

      const camAngle = -0.35 + smoothProgress * 1.45;
      const camDist = 17 - smoothProgress * 5.5;
      const camY = 4.2 + smoothProgress * 15.8;
      camera.position.set(Math.cos(camAngle) * camDist, camY, Math.sin(camAngle) * camDist);
      camera.lookAt(0, 6 + smoothProgress * 12.2, 0);
    }

    if (certGroup) {
      certGroup.rotation.y = time * 0.55;
      certGroup.position.y = 18.2 + Math.sin(time * 2) * 0.22;
    }

    if (stars) stars.rotation.y = time * 0.012;

    renderer.render(scene, camera);
  }

  function destroy() {
    active = false;
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    if (renderer) {
      renderer.dispose();
      renderer = null;
    }
  }

  return { init, setScrollProgress, destroy };
})();
