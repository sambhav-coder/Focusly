// Focusly 3D Hill-Station Mountain Summit Scene (Three.js)
// Procedural high-res earthy brown hill-station terrain + sculpted metallic AI Avatar Robot + Summit Certificate
window.Focusly3D = (function () {
  let renderer, scene, camera, animId;
  let robotGroup, leftLeg, rightLeg, leftArm, rightArm, certGroup, dustParticles;
  let stairPoints = [];
  let targetProgress = 0;
  let smoothProgress = 0;
  let active = false;

  // Smooth procedural hill-station mountain height function
  function getMountainHeight(x, z) {
    const r = Math.sqrt(x * x + z * z);
    // Main central peak + organic ridge undulations
    const mainPeak = 18.5 * Math.exp(-(r * r) / 195);
    const ridge1 = 2.6 * Math.sin(x * 0.18) * Math.cos(z * 0.16) * Math.exp(-(r * r) / 520);
    const ridge2 = 1.2 * Math.sin(x * 0.42 + z * 0.35) * Math.exp(-(r * r) / 400);
    const foothills = 3.2 * Math.sin(x * 0.08 + 1.2) * Math.cos(z * 0.09 - 0.6);
    const detail = 0.35 * Math.sin(x * 0.9) * Math.cos(z * 0.85);
    return Math.max(-1.5, mainPeak + ridge1 + ridge2 + foothills * 0.45 + detail);
  }

  function getCertificateTitle(goals) {
    const hasDsa = goals && goals.includes('dsa');
    const hasFlutter = goals && goals.includes('flutter');
    if (hasDsa && hasFlutter) return 'DSA & FLUTTER DEVELOPER INTERN';
    if (hasDsa) return 'DSA & ALGORITHMS MASTERY';
    return 'PAID FLUTTER DEVELOPER INTERN';
  }

  function createCertificateTexture(userProfile) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1024, 680);
    grad.addColorStop(0, '#120e0b');
    grad.addColorStop(0.5, '#1d1815');
    grad.addColorStop(1, '#141923');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 680);

    ctx.strokeStyle = '#d4a359';
    canvas.style && (ctx.lineCap = 'round');
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 976, 632);

    ctx.strokeStyle = 'rgba(212, 163, 89, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(46, 46, 932, 588);

    ctx.fillStyle = '#e6b86a';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF ACHIEVEMENT', 512, 140);

    ctx.fillStyle = '#a8a29e';
    ctx.font = '24px sans-serif';
    ctx.fillText('AWARDED AT THE SUMMIT TO', 512, 220);

    const displayName = (userProfile && userProfile.name ? userProfile.name : 'FOCUSLY CLIMBER').toUpperCase();
    ctx.fillStyle = '#fafaf9';
    ctx.font = 'bold 62px sans-serif';
    ctx.fillText(displayName.slice(0, 22), 512, 316);

    const goalLine = getCertificateTitle(userProfile && userProfile.goals);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(goalLine, 512, 410);

    ctx.fillStyle = '#34d399';
    ctx.font = '22px monospace';
    ctx.fillText('FOCUSLY • ZERO-DISTRACTION SUMMIT', 512, 510);

    ctx.beginPath();
    ctx.arc(850, 520, 48, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a359';
    ctx.fill();
    ctx.fillStyle = '#120e0b';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('★', 850, 532);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 4;
    return tex;
  }

  function buildHillStationTerrain() {
    const group = new THREE.Group();

    const size = 110;
    const segs = 110;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cForest = new THREE.Color(0x1f3524); // Deep hill-station pine valley
    const cEarth = new THREE.Color(0x5b3b24);  // Rich earthy brown soil
    const cRock = new THREE.Color(0x825738);   // Warm sunlit brown rock
    const cRidge = new THREE.Color(0xa67c58);  // High ridge sandstone
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getMountainHeight(x, z);
      pos.setY(i, y);

      if (y < 2.2) {
        tmp.copy(cForest).lerp(cEarth, Math.max(0, y / 2.2));
      } else if (y < 9.5) {
        tmp.copy(cEarth).lerp(cRock, (y - 2.2) / 7.3);
      } else {
        tmp.copy(cRock).lerp(cRidge, Math.min(1, (y - 9.5) / 8.5));
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.04
    });

    const terrain = new THREE.Mesh(geo, terrainMat);
    group.add(terrain);

    // Scatter organic pine trees around the lower hill-station slopes
    const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x1b3b26, roughness: 0.9 });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x264d33, roughness: 0.9 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.95 });

    for (let i = 0; i < 65; i++) {
      const ang = i * 2.39996; // Golden angle distribution
      const dist = 13 + (i % 14) * 1.9;
      const tx = Math.cos(ang) * dist;
      const tz = Math.sin(ang) * dist;
      const ty = getMountainHeight(tx, tz);
      if (ty > 7.5) continue;

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.85, 7), trunkMat);
      trunk.position.y = 0.4;
      const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.7, 8), i % 2 === 0 ? pineMat1 : pineMat2);
      f1.position.y = 1.45;
      const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 8), i % 2 === 0 ? pineMat2 : pineMat1);
      f2.position.y = 2.2;
      tree.add(trunk, f1, f2);
      tree.position.set(tx, ty - 0.15, tz);
      const s = 0.75 + (i % 5) * 0.18;
      tree.scale.set(s, s, s);
      group.add(tree);
    }

    return group;
  }

  function buildStairs(sceneRef) {
    stairPoints = [];
    const totalSteps = 30;
    const stairGroup = new THREE.Group();

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7a6552, roughness: 0.85, metalness: 0.08 });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xd4a359,
      emissive: 0xd4a359,
      emissiveIntensity: 0.25,
      roughness: 0.4
    });

    for (let i = 0; i < totalSteps; i++) {
      const t = i / (totalSteps - 1);
      const angle = -0.8 + t * Math.PI * 1.55;
      const radius = 15.5 * (1 - t * 0.86) + 1.4;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = getMountainHeight(x, z) + 0.18;

      stairPoints.push(new THREE.Vector3(x, y, z));

      const step = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 1.15), stoneMat);
      step.position.set(x, y, z);
      step.lookAt(0, y, 0);
      stairGroup.add(step);

      // Subtle warm trail marker on every 3rd step
      if (i % 3 === 0 || i === totalSteps - 1) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 8), trimMat);
        post.position.set(x * 1.04, y + 0.35, z * 1.04);
        stairGroup.add(post);
      }
    }

    sceneRef.add(stairGroup);
  }

  function buildSculptedAIRobot(avatarSrc) {
    const group = new THREE.Group();

    const titaniumMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, metalness: 0.82, roughness: 0.22 });
    const darkJointMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.75, roughness: 0.35 });
    const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.88, roughness: 0.2 });

    // Smooth capsule torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.45, 8, 16), titaniumMat);
    torso.position.y = 1.25;
    group.add(torso);

    // Chest arc-reactor ring
    const reactor = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 24), cyanGlowMat);
    reactor.position.set(0, 1.32, 0.34);
    group.add(reactor);

    // Smooth rounded helmet head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), titaniumMat);
    head.position.y = 2.02;
    group.add(head);

    // Sleek dark visor wrap + glowing eyes
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 0.16, 20, 1, false, -0.9, 1.8),
      darkJointMat
    );
    visor.position.set(0, 2.02, 0.02);
    group.add(visor);

    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), cyanGlowMat);
    eyeL.position.set(-0.11, 2.03, 0.31);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.11;
    group.add(eyeL, eyeR);

    // Sleek gold antenna fin
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.26, 8), goldMat);
    fin.position.set(0, 2.38, -0.05);
    group.add(fin);

    // Articulated smooth capsule legs & arms
    const legGeo = new THREE.CapsuleGeometry(0.11, 0.44, 6, 12);
    leftLeg = new THREE.Mesh(legGeo, darkJointMat);
    leftLeg.position.set(-0.19, 0.42, 0);
    rightLeg = new THREE.Mesh(legGeo, darkJointMat);
    rightLeg.position.set(0.19, 0.42, 0);
    group.add(leftLeg, rightLeg);

    const armGeo = new THREE.CapsuleGeometry(0.09, 0.42, 6, 12);
    leftArm = new THREE.Mesh(armGeo, titaniumMat);
    leftArm.position.set(-0.48, 1.24, 0);
    rightArm = new THREE.Mesh(armGeo, titaniumMat);
    rightArm.position.set(0.48, 1.24, 0);
    group.add(leftArm, rightArm);

    // User's AI Avatar holographic portrait hovering above the robot
    const srcToLoad = avatarSrc || 'assets/sambhav-avatar.jpg';
    const texLoader = new THREE.TextureLoader();
    texLoader.load(srcToLoad, (tex) => {
      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(0.62, 32),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
      );
      badge.position.set(0, 3.25, 0);
      badge.name = 'avatarBillboard';

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.64, 0.72, 32),
        new THREE.MeshBasicMaterial({ color: 0xd4a359, side: THREE.DoubleSide })
      );
      ring.position.set(0, 3.25, 0);
      ring.name = 'avatarBillboardRing';

      group.add(badge, ring);
    });

    return group;
  }

  function buildSummitCertificate(userProfile) {
    const peakY = getMountainHeight(0, 0);
    const group = new THREE.Group();
    group.position.set(0, peakY + 0.6, 0);

    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.7, 0.85, 16),
      new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.7, metalness: 0.2 })
    );
    ped.position.y = -0.3;
    group.add(ped);

    const certTex = createCertificateTexture(userProfile);
    const goldFrameMat = new THREE.MeshStandardMaterial({ color: 0xd4a359, metalness: 0.85, roughness: 0.2 });
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 2.65, 0.14),
      [
        goldFrameMat, goldFrameMat, goldFrameMat, goldFrameMat,
        new THREE.MeshBasicMaterial({ map: certTex }),
        new THREE.MeshBasicMaterial({ map: certTex })
      ]
    );
    plaque.position.y = 1.65;
    group.add(plaque);

    return group;
  }

  function buildAtmosphericDust() {
    const count = 450;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 90;
      positions[i + 1] = Math.random() * 34 + 1;
      positions[i + 2] = (Math.random() - 0.5) * 90;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0xfde68a, size: 0.16, transparent: true, opacity: 0.48 })
    );
  }

  function init(canvasEl, userProfile) {
    if (!window.THREE || !canvasEl) return;
    destroy();
    active = true;

    renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x130f0d);
    scene.fog = new THREE.FogExp2(0x1c1512, 0.016);

    camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 220);
    camera.position.set(19, 8, 21);

    // Studio golden-hour hill-station lighting
    const hemi = new THREE.HemisphereLight(0xfef3c7, 0x291d16, 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffedd5, 1.55);
    sun.position.set(24, 34, 18);
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rim.position.set(-20, 16, -18);
    scene.add(rim);

    scene.add(buildHillStationTerrain());
    buildStairs(scene);
    robotGroup = buildSculptedAIRobot(userProfile && userProfile.avatarDataUrl);
    scene.add(robotGroup);
    certGroup = buildSummitCertificate(userProfile);
    scene.add(certGroup);
    dustParticles = buildAtmosphericDust();
    scene.add(dustParticles);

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
      robotGroup.position.set(pos.x, pos.y + 0.17, pos.z);
      robotGroup.lookAt(0, pos.y + 0.17, 0);

      const stride = Math.sin(time * 4.5 + smoothProgress * 22) * 0.42;
      if (leftLeg && rightLeg && leftArm && rightArm) {
        leftLeg.rotation.x = stride;
        rightLeg.rotation.x = -stride;
        leftArm.rotation.x = -stride * 0.75;
        rightArm.rotation.x = stride * 0.75;
      }

      const badge = robotGroup.getObjectByName('avatarBillboard');
      const ring = robotGroup.getObjectByName('avatarBillboardRing');
      if (badge) badge.lookAt(camera.position);
      if (ring) ring.lookAt(camera.position);

      const camAngle = -0.35 + smoothProgress * 1.45;
      const camDist = 20 - smoothProgress * 7.2;
      const camY = 7.5 + smoothProgress * 14.5;
      camera.position.set(Math.cos(camAngle) * camDist, camY, Math.sin(camAngle) * camDist);
      camera.lookAt(0, 7.5 + smoothProgress * 12, 0);
    }

    if (certGroup) {
      certGroup.rotation.y = time * 0.45;
      const basePeak = getMountainHeight(0, 0) + 0.6;
      certGroup.position.y = basePeak + Math.sin(time * 1.8) * 0.18;
    }

    if (dustParticles) dustParticles.rotation.y = time * 0.01;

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
