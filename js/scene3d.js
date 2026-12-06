(function () {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 6.5;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Group to hold 3D neural nodes + connecting lines
  const networkGroup = new THREE.Group();
  scene.add(networkGroup);

  const nodeCount = 95;
  const radius = 3.6;
  const positions = new Float32Array(nodeCount * 3);
  const nodeCoords = [];

  for (let i = 0; i < nodeCount; i++) {
    // Distribute points inside a 3D sphere
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    const r = radius * Math.cbrt(Math.random());

    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    nodeCoords.push(new THREE.Vector3(x, y, z));
  }

  const pointsGeometry = new THREE.BufferGeometry();
  pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const pointsMaterial = new THREE.PointsMaterial({
    color: 0x38bdf8,
    size: 0.085,
    transparent: true,
    opacity: 0.85
  });

  const particles = new THREE.Points(pointsGeometry, pointsMaterial);
  networkGroup.add(particles);

  // Connect nearby nodes with subtle lines
  const linePositions = [];
  const maxDistance = 1.45;

  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      const dist = nodeCoords[i].distanceTo(nodeCoords[j]);
      if (dist < maxDistance) {
        linePositions.push(
          nodeCoords[i].x, nodeCoords[i].y, nodeCoords[i].z,
          nodeCoords[j].x, nodeCoords[j].y, nodeCoords[j].z
        );
      }
    }
  }

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(linePositions, 3)
  );

  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x818cf8,
    transparent: true,
    opacity: 0.18
  });

  const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
  networkGroup.add(lines);

  // Subtle wireframe outer core
  const coreGeo = new THREE.IcosahedronGeometry(2.3, 1);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.08
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  networkGroup.add(coreMesh);

  // Mouse parallax tracking
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // Handle window resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  let animationId = null;
  let isRunning = true;

  function animate() {
    if (!isRunning) return;
    animationId = requestAnimationFrame(animate);

    targetX += (mouseX * 0.45 - targetX) * 0.04;
    targetY += (-mouseY * 0.45 - targetY) * 0.04;

    networkGroup.rotation.y += 0.0022;
    networkGroup.rotation.x += 0.001;

    networkGroup.rotation.y += (targetX - networkGroup.rotation.y) * 0.02;
    networkGroup.rotation.x += (targetY - networkGroup.rotation.x) * 0.02;

    coreMesh.rotation.y -= 0.0015;

    renderer.render(scene, camera);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isRunning = false;
      if (animationId) cancelAnimationFrame(animationId);
    } else {
      isRunning = true;
      animate();
    }
  });

  animate();
})();