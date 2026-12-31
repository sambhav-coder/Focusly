// Focusly 3D Mountain Summit Scene (Three.js)
window.Focusly3D = (function () {
  let renderer, scene, camera, animId;
  let avatarGroup, leftLeg, rightLeg, leftArm, rightArm, certGroup, stars;
  let stairPoints = [];
  let targetProgress = 0;
  let smoothProgress = 0;
  let active = false;

  function createCertificateTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 340;
    const ctx = canvas.getContext('2d');

    // Dark cosmic certificate background
    const grad = ctx.createLinearGradient(0, 0, 512, 340);
    grad.addColorStop(0, '#091124');
    grad.addColorStop(1, '#111d38');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 340);

    // Gold border
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 484, 312);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 460, 288);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE OF INTERNSHIP', 256, 78);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px sans-serif';
    ctx.fillText('PROUDLY AWARDED TO', 256, 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('SAMBHAV YADAV', 256, 168);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('PAID FLUTTER DEVELOPER INTERN', 256, 212);

    ctx.fillStyle = '#10b981';
    ctx.font = '14px monospace';
    ctx.fillText('DSA + FLUTTER SUMMIT COMPLETED', 256, 260);

    // Gold seal
    ctx.beginPath();
    ctx.arc(425, 258, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.fillStyle = '#091124';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('★', 425, 264);

    return new THREE.CanvasTexture(canvas);
  }

  function buildMountain() {
    const group = new THREE.Group();

    // Main central mountain
    const coneGeo = new THREE.ConeGeometry(13, 18, 9, 5);
    const pos = coneGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < 8.5 && y > -8.5) {
        pos.setX(i, pos.getX(i) + Math.sin(i * 1.7) * 0.65);
        pos.setZ(i, pos.getZ(i) + Math.cos(i * 2.1) * 0.65);
      }
    }
    coneGeo.computeVertexNormals();

    const mtnMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.85,
      metalness: 0.2,
      flatShading: true
    });
    const mtn = new THREE.Mesh(coneGeo, mtnMat);
    mtn.position.y = 8.5;
    group.add(mtn);

    // Glowing cyan wireframe overlay
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.16
    });
    const wire = new THREE.Mesh(coneGeo, wireMat);
    wire.position.y = 8.52;
    wire.scale.set(1.005, 1.005, 1.005);
    group.add(wire);

    // Surrounding secondary peaks
    const peaks = [
      { x: -16, z: -8, r: 9, h: 13, c: 0x0b1220 },
      { x: 15, z: -10, r: 10, h: 14, c: 0x0b1220 },
      { x: -12, z: -18, r: 12, h: 16, c: 0x09101d },
      { x: 18, z: 6, r: 8, h: 10, c: 0x0c1424 }
    ];
    peaks.forEach((p) => {
      const g = new THREE.ConeGeometry(p.r, p.h, 7);
      const m = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({ color: p.c, flatShading: true, roughness: 0.9 })
      );
      m.position.set(p.x, p.h / 2 - 1, p.z);
      group.add(m);
    });

    // Base ground grid
    const grid = new THREE.GridHelper(90, 45, 0x10b981, 0x1e293b);
    grid.position.y = -0.5;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    group.add(grid);

    return group;
  }

  function buildStairs(sceneRef) {
    stairPoints = [];
    const totalSteps = 26;
    const stairGroup = new THREE.Group();

    for (let i = 0; i < totalSteps; i++) {
      const t = i / (totalSteps - 1);
      const angle = -0.65 + t * Math.PI * 1.45;
      const radius = 10.5 * (1 - t * 0.82) + 1.1;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = 0.3 + t * 16.5;

      stairPoints.push(new THREE.Vector3(x, y, z));

      const stepGeo = new THREE.BoxGeometry(1.75, 0.26, 1.05);
      const stepColor = t > 0.82 ? 0xfbbf24 : t > 0.45 ? 0x38bdf8 : 0x10b981;
      const stepMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: stepColor,
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.6
      });
      const step = new THREE.Mesh(stepGeo, stepMat);
      step.position.set(x, y, z);
      step.lookAt(0, y, 0);
      stairGroup.add(step);
    }

    sceneRef.add(stairGroup);
  }

  function buildAvatar() {
    const group = new THREE.Group();

    // Black leather jacket torso
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.35 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.95, 0.42), jacketMat);
    torso.position.y = 1.15;
    group.add(torso);

    // Inner light shirt collar accent
    const shirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.55, 0.44),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
    );
    shirt.position.y = 1.25;
    group.add(shirt);

    // Head
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd99b72, roughness: 0.6 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), skinMat);
    head.position.y = 1.92;
    group.add(head);

    // Curly dark hair cap
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.y = 1.97;
    group.add(hair);

    // Glasses frame
    const glassMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const leftLens = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 8, 16), glassMat);
    leftLens.position.set(-0.1, 1.93, 0.3);
    const rightLens = leftLens.clone();
    rightLens.position.x = 0.1;
    group.add(leftLens, rightLens);

    // Limbs
    const legGeo = new THREE.BoxGeometry(0.24, 0.72, 0.26);
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    leftLeg = new THREE.Mesh(legGeo, pantsMat);
    leftLeg.position.set(-0.19, 0.38, 0);
    rightLeg = new THREE.Mesh(legGeo, pantsMat);
    rightLeg.position.set(0.19, 0.38, 0);
    group.add(leftLeg, rightLeg);

    const armGeo = new THREE.BoxGeometry(0.2, 0.72, 0.22);
    leftArm = new THREE.Mesh(armGeo, jacketMat);
    leftArm.position.set(-0.5, 1.15, 0);
    rightArm = new THREE.Mesh(armGeo, jacketMat);
    rightArm.position.set(0.5, 1.15, 0);
    group.add(leftArm, rightArm);

    // Floating holographic portrait of Sambhav's AI Avatar above climber
    const texLoader = new THREE.TextureLoader();
    texLoader.load('assets/sambhav-avatar.jpg', (tex) => {
      const badgeGeo = new THREE.CircleGeometry(0.65, 32);
      const badgeMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
      const badge = new THREE.Mesh(badgeGeo, badgeMat);
      badge.position.set(0, 3.05, 0);

      const ringGeo = new THREE.RingGeometry(0.67, 0.74, 32);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(0, 3.05, 0);

      badge.name = 'avatarBillboard';
      ring.name = 'avatarBillboardRing';
      group.add(badge, ring);
    });

    return group;
  }

  function buildSummitCertificate() {
    const group = new THREE.Group();
    group.position.set(0, 18.2, 0);

    // Pedestal
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.8, 0.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xfbbf24, emissiveIntensity: 0.25 })
    );
    ped.position.y = -0.8;
    group.add(ped);

    // Glowing Certificate Plaque
    const certTex = createCertificateTexture();
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 2.5, 0.14),
      [
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 }),
        new THREE.MeshBasicMaterial({ map: certTex }),
        new THREE.MeshBasicMaterial({ map: certTex })
      ]
    );
    plaque.position.y = 1.25;
    group.add(plaque);

    // Vertical summit light beam
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 1.6, 18, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.11,
        side: THREE.DoubleSide
      })
    );
    beam.position.y = 8.5;
    group.add(beam);

    return group;
  }

  function buildStars() {
    const count = 900;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 110;
      positions[i + 1] = Math.random() * 55 - 5;
      positions[i + 2] = (Math.random() - 0.5) * 110;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.22, transparent: true, opacity: 0.75 })
    );
  }

  function init(canvasEl) {
    if (!window.THREE || !canvasEl) return;
    destroy();
    active = true;

    renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070e, 0.018);

    camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(16, 5, 18);

    // Lighting
    scene.add(new THREE.AmbientLight(0x94a3b8, 0.85));
    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    dirLight.position.set(15, 28, 15);
    scene.add(dirLight);

    const goldLight = new THREE.PointLight(0xfbbf24, 2.2, 24);
    goldLight.position.set(0, 20, 2);
    scene.add(goldLight);

    scene.add(buildMountain());
    buildStairs(scene);
    avatarGroup = buildAvatar();
    scene.add(avatarGroup);
    certGroup = buildSummitCertificate();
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

    // Position avatar along stair points
    if (stairPoints.length > 1 && avatarGroup) {
      const idxFloat = smoothProgress * (stairPoints.length - 1);
      const i0 = Math.floor(idxFloat);
      const i1 = Math.min(stairPoints.length - 1, i0 + 1);
      const frac = idxFloat - i0;

      const pos = new THREE.Vector3().lerpVectors(stairPoints[i0], stairPoints[i1], frac);
      avatarGroup.position.set(pos.x, pos.y + 0.14, pos.z);
      avatarGroup.lookAt(0, pos.y + 0.14, 0);

      // Subtle climbing stride animation
      const stride = Math.sin(time * 4.5 + smoothProgress * 22) * 0.45;
      if (leftLeg && rightLeg && leftArm && rightArm) {
        leftLeg.rotation.x = stride;
        rightLeg.rotation.x = -stride;
        leftArm.rotation.x = -stride * 0.8;
        rightArm.rotation.x = stride * 0.8;
      }

      // Billboard portrait toward camera
      const badge = avatarGroup.getObjectByName('avatarBillboard');
      const ring = avatarGroup.getObjectByName('avatarBillboardRing');
      if (badge) badge.lookAt(camera.position);
      if (ring) ring.lookAt(camera.position);

      // Smoothly ascend camera with climber toward summit certificate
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

    if (stars) {
      stars.rotation.y = time * 0.015;
    }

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
