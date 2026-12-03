import * as THREE from 'three';

// Procedural breeze-block / claustra screen texture generator
function createBreezeBlockTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Concrete base
  ctx.fillStyle = '#b0b8c2';
  ctx.fillRect(0, 0, 512, 512);

  const gridSize = 4; // 4x4 blocks
  const blockSize = 512 / gridSize;

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const x = c * blockSize;
      const y = r * blockSize;

      // Outer block border / mortar line
      ctx.strokeStyle = '#858e99';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 2, y + 2, blockSize - 4, blockSize - 4);

      // Inner beveled frame
      ctx.fillStyle = '#c5ccd6';
      ctx.fillRect(x + 6, y + 6, blockSize - 12, blockSize - 12);

      // Deep dark cavity behind lattice
      const cx = x + blockSize / 2;
      const cy = y + blockSize / 2;
      const radius = blockSize * 0.36;

      ctx.fillStyle = '#222830';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Concrete inner cross / floral petal pattern
      ctx.fillStyle = '#a8b0ba';
      ctx.lineWidth = blockSize * 0.14;
      ctx.strokeStyle = '#a8b0ba';

      // Cross bars
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      ctx.stroke();

      // Central diamond hub
      ctx.fillStyle = '#c5ccd6';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Subtle shadow gradient
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 4, y + 4, blockSize - 8, blockSize - 8);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Procedural modern window texture with interior illumination
function createWindowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Dark graphite frame
  ctx.fillStyle = '#181d24';
  ctx.fillRect(0, 0, 256, 256);

  // Tinted glass with warm interior glow
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0d1829');
  grad.addColorStop(0.6, '#1a334d');
  grad.addColorStop(1, '#ffeedd44'); // warm interior lamp reflection
  ctx.fillStyle = grad;
  ctx.fillRect(12, 12, 232, 232);

  // Window mullions
  ctx.fillStyle = '#181d24';
  ctx.fillRect(124, 12, 8, 232);
  ctx.fillRect(12, 124, 232, 8);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createVitMauritiusBuilding() {
  const buildingGroup = new THREE.Group();
  buildingGroup.name = 'VitMauritiusCampusBuilding';

  // Common materials matching photo
  const whiteConcreteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f8,
    roughness: 0.75,
    metalness: 0.05
  });

  const darkLouvreMat = new THREE.MeshStandardMaterial({
    color: 0x22262c,
    roughness: 0.35,
    metalness: 0.8
  });

  const railingMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.4,
    metalness: 0.7
  });

  const breezeBlockTex = createBreezeBlockTexture();
  breezeBlockTex.repeat.set(1, 2);
  const breezeBlockMat = new THREE.MeshStandardMaterial({
    map: breezeBlockTex,
    roughness: 0.85,
    metalness: 0.1
  });

  const windowTex = createWindowTexture();
  const windowMat = new THREE.MeshStandardMaterial({
    map: windowTex,
    roughness: 0.15,
    metalness: 0.85
  });

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xdde2e8,
    roughness: 0.6
  });

  // ========================================================
  // 1. BASE PLINTH & COURTYARD
  // ========================================================
  const plinthGeom = new THREE.BoxGeometry(16, 0.4, 14);
  const plinth = new THREE.Mesh(plinthGeom, floorMat);
  plinth.position.set(0, 0.2, 0);
  buildingGroup.add(plinth);

  // ========================================================
  // 2. CENTRAL BREEZE-BLOCK TOWER (3 STOREYS)
  // ========================================================
  const towerWidth = 3.6;
  const towerHeight = 8.6;
  const towerDepth = 3.8;
  const towerX = -0.6;
  const towerZ = 0;

  // Outer Concrete Tower Frame
  const towerFrameGeom = new THREE.BoxGeometry(towerWidth, towerHeight, towerDepth);
  const towerFrame = new THREE.Mesh(towerFrameGeom, whiteConcreteMat);
  towerFrame.position.set(towerX, towerHeight / 2 + 0.4, towerZ);
  buildingGroup.add(towerFrame);

  // Front Recessed Panels with Breeze-Block Screens (Stacked 3 panels matching photo)
  const panelHeight = 2.2;
  const panelWidth = 2.4;
  for (let lvl = 0; lvl < 3; lvl++) {
    const screenGeom = new THREE.PlaneGeometry(panelWidth, panelHeight);
    const screenMesh = new THREE.Mesh(screenGeom, breezeBlockMat);
    screenMesh.position.set(
      towerX,
      1.8 + lvl * 2.5,
      towerZ + towerDepth / 2 + 0.02
    );
    buildingGroup.add(screenMesh);
  }

  // ========================================================
  // 3. VERTICAL ARCHITECTURAL LOUVRES / FINS (ICONIC SCREEN)
  // ========================================================
  const louvreCount = 14;
  const louvreWidth = 0.08;
  const louvreDepth = 0.55;
  const louvreHeight = 8.2;
  const louvresStartX = towerX - towerWidth / 2 - 0.2;

  for (let i = 0; i < louvreCount; i++) {
    const louvreGeom = new THREE.BoxGeometry(louvreWidth, louvreHeight, louvreDepth);
    const louvreMesh = new THREE.Mesh(louvreGeom, darkLouvreMat);
    louvreMesh.position.set(
      louvresStartX - i * 0.16,
      louvreHeight / 2 + 0.4,
      towerZ + towerDepth / 2 + 0.28
    );
    louvreMesh.rotation.y = 0.15; // slight sun-blocking angle
    buildingGroup.add(louvreMesh);
  }

  // Top header beam connecting the louvres
  const headerBeamGeom = new THREE.BoxGeometry(louvreCount * 0.16 + 0.3, 0.2, louvreDepth + 0.1);
  const headerBeam = new THREE.Mesh(headerBeamGeom, darkLouvreMat);
  headerBeam.position.set(
    louvresStartX - (louvreCount * 0.16) / 2,
    louvreHeight + 0.4,
    towerZ + towerDepth / 2 + 0.28
  );
  buildingGroup.add(headerBeam);

  // ========================================================
  // 4. LEFT WING (GROUND COLONNADE & UPPER BALCONY)
  // ========================================================
  const leftWingWidth = 5.2;
  const leftWingHeight = 6.2;
  const leftWingDepth = 3.6;
  const leftWingX = towerX - towerWidth / 2 - 2.8;

  // Solid rear and side wall
  const leftWallGeom = new THREE.BoxGeometry(leftWingWidth, leftWingHeight, 0.4);
  const leftWall = new THREE.Mesh(leftWallGeom, whiteConcreteMat);
  leftWall.position.set(leftWingX, leftWingHeight / 2 + 0.4, towerZ - leftWingDepth / 2 + 0.2);
  buildingGroup.add(leftWall);

  const leftSideWallGeom = new THREE.BoxGeometry(0.4, leftWingHeight, leftWingDepth);
  const leftSideWall = new THREE.Mesh(leftSideWallGeom, whiteConcreteMat);
  leftSideWall.position.set(leftWingX - leftWingWidth / 2 + 0.2, leftWingHeight / 2 + 0.4, towerZ);
  buildingGroup.add(leftSideWall);

  // Mid-floor slab (balcony floor)
  const midFloorGeom = new THREE.BoxGeometry(leftWingWidth, 0.3, leftWingDepth);
  const midFloor = new THREE.Mesh(midFloorGeom, floorMat);
  midFloor.position.set(leftWingX, 3.4, towerZ);
  buildingGroup.add(midFloor);

  // Roof slab / parapet
  const roofSlabGeom = new THREE.BoxGeometry(leftWingWidth, 0.35, leftWingDepth + 0.3);
  const roofSlab = new THREE.Mesh(roofSlabGeom, whiteConcreteMat);
  roofSlab.position.set(leftWingX, leftWingHeight + 0.4, towerZ);
  buildingGroup.add(roofSlab);

  // Front Structural Pillars (Colonnade)
  const pillarGeom = new THREE.BoxGeometry(0.5, leftWingHeight, 0.5);
  const pillar1 = new THREE.Mesh(pillarGeom, whiteConcreteMat);
  pillar1.position.set(leftWingX - leftWingWidth / 2 + 0.3, leftWingHeight / 2 + 0.4, towerZ + leftWingDepth / 2 - 0.25);
  buildingGroup.add(pillar1);

  // Upper Balcony Railings
  function createBalconyRailing(width, height) {
    const railGroup = new THREE.Group();
    // Top handrail
    const handrailGeom = new THREE.BoxGeometry(width, 0.06, 0.06);
    const handrail = new THREE.Mesh(handrailGeom, railingMat);
    handrail.position.y = height;
    railGroup.add(handrail);

    // Bottom rail
    const botRail = new THREE.Mesh(handrailGeom, railingMat);
    botRail.position.y = 0.08;
    railGroup.add(botRail);

    // Vertical bars
    const barCount = Math.floor(width / 0.18);
    for (let b = 0; b <= barCount; b++) {
      const barGeom = new THREE.CylinderGeometry(0.015, 0.015, height, 6);
      const bar = new THREE.Mesh(barGeom, railingMat);
      bar.position.set(-width / 2 + b * (width / barCount), height / 2, 0);
      railGroup.add(bar);
    }
    return railGroup;
  }

  const leftRailing = createBalconyRailing(3.6, 0.95);
  leftRailing.position.set(leftWingX + 0.3, 3.55, towerZ + leftWingDepth / 2 - 0.25);
  buildingGroup.add(leftRailing);

  // Recessed Windows on both floors
  const win1 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), windowMat);
  win1.position.set(leftWingX, 1.6, towerZ - 0.4);
  buildingGroup.add(win1);

  const win2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), windowMat);
  win2.position.set(leftWingX, 4.6, towerZ - 0.4);
  buildingGroup.add(win2);

  // ========================================================
  // 5. RIGHT COURTYARD WING (L-SHAPED WING EXTENSION)
  // ========================================================
  const rightWingWidth = 6.4;
  const rightWingHeight = 6.2;
  const rightWingDepth = 4.2;
  const rightWingX = towerX + towerWidth / 2 + rightWingWidth / 2;
  const rightWingZ = towerZ + 1.2;

  // Main Right Wing Block
  const rightBlockGeom = new THREE.BoxGeometry(rightWingWidth, rightWingHeight, rightWingDepth);
  const rightBlock = new THREE.Mesh(rightBlockGeom, whiteConcreteMat);
  rightBlock.position.set(rightWingX, rightWingHeight / 2 + 0.4, rightWingZ);
  buildingGroup.add(rightBlock);

  // Connecting Corridor Breeze Block Wall
  const corridorScreenGeom = new THREE.PlaneGeometry(2.4, 4.8);
  const corridorScreen = new THREE.Mesh(corridorScreenGeom, breezeBlockMat);
  corridorScreen.position.set(towerX + towerWidth / 2 + 0.02, 3.2, rightWingZ - 0.6);
  corridorScreen.rotation.y = -Math.PI / 2;
  buildingGroup.add(corridorScreen);

  // Right Wing Open Balcony Corridor Cutout
  const rightRailing = createBalconyRailing(4.8, 0.95);
  rightRailing.position.set(rightWingX, 3.55, rightWingZ - rightWingDepth / 2 + 0.1);
  rightRailing.rotation.y = Math.PI;
  buildingGroup.add(rightRailing);

  // Windows along right facade
  for (let w = 0; w < 3; w++) {
    const rWin = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), windowMat);
    rWin.position.set(rightWingX - 1.8 + w * 1.8, 4.6, rightWingZ + rightWingDepth / 2 + 0.02);
    buildingGroup.add(rWin);

    const rWinLower = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), windowMat);
    rWinLower.position.set(rightWingX - 1.8 + w * 1.8, 1.8, rightWingZ + rightWingDepth / 2 + 0.02);
    buildingGroup.add(rWinLower);
  }

  // ========================================================
  // 6. OFFICIAL VIT MAURITIUS LOGO EMBLEM ON BUILDING
  // ========================================================
  const textureLoader = new THREE.TextureLoader();
  const logoTexture = textureLoader.load('/vit-mauritius-logo.jpg');

  // Circular logo plaque
  const plaqueGeom = new THREE.CylinderGeometry(0.85, 0.85, 0.08, 32);
  plaqueGeom.rotateX(Math.PI / 2);

  const plaqueMat = new THREE.MeshStandardMaterial({
    map: logoTexture,
    metalness: 0.3,
    roughness: 0.2
  });

  const logoPlaque = new THREE.Mesh(plaqueGeom, plaqueMat);
  // Mount proudly atop the central tower
  logoPlaque.position.set(towerX, towerHeight + 0.9, towerZ + towerDepth / 2 + 0.05);
  buildingGroup.add(logoPlaque);

  // Glowing neon frame ring around building logo
  const plaqueRingGeom = new THREE.TorusGeometry(0.88, 0.04, 16, 48);
  const plaqueRingMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
  const plaqueRing = new THREE.Mesh(plaqueRingGeom, plaqueRingMat);
  plaqueRing.position.set(towerX, towerHeight + 0.9, towerZ + towerDepth / 2 + 0.07);
  buildingGroup.add(plaqueRing);

  // ========================================================
  // 7. COURTYARD TROPICAL LANDSCAPING (MATCHING PHOTO)
  // ========================================================
  const courtyardGroup = new THREE.Group();

  // Grass garden bed
  const grassGeom = new THREE.BoxGeometry(6.5, 0.1, 4.5);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x3d743a, roughness: 0.9 });
  const grass = new THREE.Mesh(grassGeom, grassMat);
  grass.position.set(0.8, 0.45, 4.2);
  courtyardGroup.add(grass);

  // Natural Garden Boulders
  const rockPositions = [
    { x: -0.6, z: 4.8, r: 0.28 },
    { x: 0.2, z: 5.2, r: 0.35 },
    { x: 1.1, z: 4.9, r: 0.26 },
    { x: 2.2, z: 4.5, r: 0.32 },
    { x: 2.9, z: 5.1, r: 0.25 }
  ];

  rockPositions.forEach(rp => {
    const rockGeom = new THREE.DodecahedronGeometry(rp.r, 1);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x5a544b, roughness: 0.95 });
    const rock = new THREE.Mesh(rockGeom, rockMat);
    rock.position.set(rp.x, 0.55 + rp.r * 0.4, rp.z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    courtyardGroup.add(rock);
  });

  // Young Fan Palms (as seen in photo foreground)
  function createCourtyardPalm(x, z, scale = 1.0) {
    const palm = new THREE.Group();
    // Stem
    const stemGeom = new THREE.CylinderGeometry(0.06, 0.1, 1.2 * scale, 8);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x5c4228, roughness: 0.8 });
    const stem = new THREE.Mesh(stemGeom, stemMat);
    stem.position.y = 0.6 * scale;
    palm.add(stem);

    // Palm fan fronds
    for (let f = 0; f < 8; f++) {
      const angle = (f / 8) * Math.PI * 2;
      const frondGeom = new THREE.ConeGeometry(0.3 * scale, 1.4 * scale, 4);
      frondGeom.rotateX(Math.PI / 2.8);
      const frondMat = new THREE.MeshStandardMaterial({ color: 0x48bb78, roughness: 0.5 });
      const frond = new THREE.Mesh(frondGeom, frondMat);
      frond.position.set(0, 1.2 * scale, 0);
      frond.rotation.y = angle;
      frond.rotation.z = 0.55;
      palm.add(frond);
    }
    palm.position.set(x, 0.45, z);
    return palm;
  }

  courtyardGroup.add(createCourtyardPalm(0.5, 4.2, 1.2));
  courtyardGroup.add(createCourtyardPalm(2.4, 4.6, 0.95));
  courtyardGroup.add(createCourtyardPalm(-1.8, 3.8, 0.85));

  buildingGroup.add(courtyardGroup);

  // ========================================================
  // 8. ARCHITECTURAL UPLIGHTING FIXTURES
  // ========================================================
  const uplightColors = [0x00f0ff, 0xffd166, 0x00f0ff];
  const uplightPositions = [towerX, leftWingX + 1, rightWingX - 1];

  uplightPositions.forEach((ux, idx) => {
    const spot = new THREE.SpotLight(uplightColors[idx], 4, 14, Math.PI / 4, 0.5, 1);
    spot.position.set(ux, 0.5, 2.5);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(ux, 5, 0);
    buildingGroup.add(spotTarget);
    spot.target = spotTarget;
    buildingGroup.add(spot);
  });

  return buildingGroup;
}
