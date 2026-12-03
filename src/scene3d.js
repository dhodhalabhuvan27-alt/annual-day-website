import * as THREE from 'three';
import gsap from 'gsap';
import { eventData } from './data.js';
import { sound } from './audio.js';
import { createVitMauritiusBuilding } from './building3d.js';

export class Scene3D {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    // Scene elements
    this.ocean = null;
    this.oceanGeom = null;
    this.island = null;
    this.stage = null;
    this.vitCrest = null;
    this.spotlights = [];
    this.particles = null;
    this.fireworks = [];
    this.zoneMarkers = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    // Lighting
    this.ambientLight = null;
    this.dirLight = null;
    this.hemiLight = null;

    // Camera targets
    this.cameraTarget = new THREE.Vector3(0, 2, 0);
    this.currentLookAt = new THREE.Vector3(0, 2, 0);
    this.mouseOffset = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.isMotionPaused = false;
    this.currentThemeId = 'cyber';

    // Waypoints for sections
    this.waypoints = {
      hero: { pos: new THREE.Vector3(0, 10, 22), look: new THREE.Vector3(0, 2, 0) },
      about: { pos: new THREE.Vector3(-10, 6, 14), look: new THREE.Vector3(-2, 1.5, 0) },
      campus: { pos: new THREE.Vector3(-5.5, 5.2, 5.2), look: new THREE.Vector3(-8.8, 4.0, -1.8) },
      events: { pos: new THREE.Vector3(0, 4, 9), look: new THREE.Vector3(0, 2.5, 0) },
      schedule: { pos: new THREE.Vector3(12, 8, 12), look: new THREE.Vector3(2, 1.5, -1) },
      awards: { pos: new THREE.Vector3(0, 3.2, 5), look: new THREE.Vector3(0, 2.8, -4) },
      zones: { pos: new THREE.Vector3(0, 16, 12), look: new THREE.Vector3(0, 0, 0) },
      pass: { pos: new THREE.Vector3(-6, 4, 15), look: new THREE.Vector3(0, 2, 2) }
    };

    this.init();
  }

  init() {
    // 1. Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.copy(this.waypoints.hero.pos);
    this.currentLookAt.copy(this.waypoints.hero.look);
    this.camera.lookAt(this.currentLookAt);

    // 2. Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    // 3. Environmental Atmosphere & Lighting
    this.setupLighting();

    // 4. Build 3D World Objects
    this.createOcean();
    this.createMauritiusIsland();
    this.createCampusBuilding();
    this.createFestivalAmphitheatre();
    this.createVitMonogram();
    this.createBackdropPeaks();
    this.createPalmTrees();
    this.createSpotlights();
    this.createAmbientParticles();
    this.createZoneMarkers();

    // 5. Apply Initial Theme (Cyber Neon Gala)
    this.applyTheme('cyber', false);

    // 6. Event Listeners
    window.addEventListener('resize', this.onResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
    this.renderer.domElement.addEventListener('pointerdown', this.onCanvasClick.bind(this));

    // Check user reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.isMotionPaused = true;
    }

    // 7. Start Render Loop
    this.animate();
  }

  setupLighting() {
    this.scene.fog = new THREE.FogExp2(0x061122, 0.022);

    this.ambientLight = new THREE.AmbientLight(0x00f0ff, 0.9);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.8);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0x9d4edd, 2.2);
    this.dirLight.position.set(15, 25, 10);
    this.scene.add(this.dirLight);
  }

  createOcean() {
    // Highly segmented ocean plane for wave animations
    this.oceanGeom = new THREE.PlaneGeometry(160, 160, 64, 64);
    this.oceanGeom.rotateX(-Math.PI / 2);

    // Store original vertices for procedural sine waves
    const pos = this.oceanGeom.attributes.position;
    this.oceanInitialPositions = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count * 3; i++) {
      this.oceanInitialPositions[i] = pos.array[i];
    }

    this.oceanMat = new THREE.MeshStandardMaterial({
      color: 0x052a42,
      roughness: 0.15,
      metalness: 0.85,
      transparent: true,
      opacity: 0.92,
      wireframe: false
    });

    this.ocean = new THREE.Mesh(this.oceanGeom, this.oceanMat);
    this.ocean.position.y = -0.3;
    this.scene.add(this.ocean);
  }

  createMauritiusIsland() {
    this.island = new THREE.Group();

    // 1. Terraced Coral & Volcanic Basalt Base
    const baseGeom = new THREE.CylinderGeometry(14, 17, 3, 32);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x111e2e,
      roughness: 0.8,
      metalness: 0.2,
      flatShading: true
    });
    const baseMesh = new THREE.Mesh(baseGeom, baseMat);
    baseMesh.position.y = 0.5;
    this.island.add(baseMesh);

    // 2. Glowing Bioluminescent Shoreline Ring
    const ringGeom = new THREE.TorusGeometry(14.8, 0.35, 16, 64);
    ringGeom.rotateX(Math.PI / 2);
    this.ringMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85
    });
    const ringMesh = new THREE.Mesh(ringGeom, this.ringMat);
    ringMesh.position.y = 1.8;
    this.island.add(ringMesh);

    // 3. Top Lush Island Lawn (Deep Emerald / Indigo)
    const topGeom = new THREE.CylinderGeometry(13.8, 14, 0.6, 32);
    const topMat = new THREE.MeshStandardMaterial({
      color: 0x092b3a,
      roughness: 0.6,
      metalness: 0.3
    });
    const topMesh = new THREE.Mesh(topGeom, topMat);
    topMesh.position.y = 2.1;
    this.island.add(topMesh);

    this.scene.add(this.island);
  }

  createFestivalAmphitheatre() {
    this.stage = new THREE.Group();

    // 1. Tiered Stepped Seating Arcs
    for (let r = 1; r <= 3; r++) {
      const arcGeom = new THREE.CylinderGeometry(7.5 + r * 1.5, 7.5 + r * 1.5, 0.4, 24, 1, true, 0, Math.PI * 1.3);
      arcGeom.rotateY(-Math.PI * 0.65);
      const arcMat = new THREE.MeshStandardMaterial({
        color: 0x17283c,
        roughness: 0.5,
        metalness: 0.4
      });
      const arcMesh = new THREE.Mesh(arcGeom, arcMat);
      arcMesh.position.set(0, 2.2 + r * 0.3, 0);
      this.stage.add(arcMesh);
    }

    // 2. Central Performance Stage Platform
    const stageGeom = new THREE.CylinderGeometry(5.2, 5.5, 0.6, 32);
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x0c1524,
      roughness: 0.1,
      metalness: 0.9,
    });
    const stageMesh = new THREE.Mesh(stageGeom, stageMat);
    stageMesh.position.set(0, 2.5, 1.2);
    this.stage.add(stageMesh);

    // Stage Glowing LED Edge
    const stageEdgeGeom = new THREE.TorusGeometry(5.3, 0.12, 16, 48);
    stageEdgeGeom.rotateX(Math.PI / 2);
    const stageEdgeMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
    const stageEdgeMesh = new THREE.Mesh(stageEdgeGeom, stageEdgeMat);
    stageEdgeMesh.position.set(0, 2.8, 1.2);
    this.stage.add(stageEdgeMesh);

    // 3. Futuristic Tensile Pavilion Canopy (Arched Geometric Truss)
    const archGeom = new THREE.TorusGeometry(6, 0.18, 12, 32, Math.PI);
    const archMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      metalness: 0.9,
      roughness: 0.1
    });

    const arch1 = new THREE.Mesh(archGeom, archMat);
    arch1.position.set(0, 2.8, 1.2);
    arch1.rotation.y = Math.PI * 0.2;
    this.stage.add(arch1);

    const arch2 = new THREE.Mesh(archGeom, archMat);
    arch2.position.set(0, 2.8, 1.2);
    arch2.rotation.y = -Math.PI * 0.2;
    this.stage.add(arch2);

    // 4. Laser Emitter Towers
    for (let i = -1; i <= 1; i += 2) {
      const towerGeom = new THREE.CylinderGeometry(0.18, 0.3, 4.5, 8);
      const towerMat = new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.8 });
      const tower = new THREE.Mesh(towerGeom, towerMat);
      tower.position.set(i * 4.2, 4.5, -0.5);
      this.stage.add(tower);

      const beaconGeom = new THREE.SphereGeometry(0.35, 16, 16);
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      const beacon = new THREE.Mesh(beaconGeom, beaconMat);
      beacon.position.set(i * 4.2, 6.8, -0.5);
      this.stage.add(beacon);
    }

    this.scene.add(this.stage);
  }

  createCampusBuilding() {
    this.building = createVitMauritiusBuilding();
    // Position elegantly on the west wing of the island
    this.building.position.set(-7.8, 2.1, -1.2);
    this.building.rotation.y = 0.48;
    this.building.scale.set(0.68, 0.68, 0.68);
    this.scene.add(this.building);
  }

  createVitMonogram() {
    this.vitCrest = new THREE.Group();

    // Texture Loader for official logo
    const textureLoader = new THREE.TextureLoader();
    const logoTexture = textureLoader.load('/vit-mauritius-logo.jpg');

    // Central Floating Official VIT Mauritius Medal Plaque
    const coinGeom = new THREE.CylinderGeometry(1.4, 1.4, 0.16, 48);
    coinGeom.rotateX(Math.PI / 2);

    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      metalness: 0.95,
      roughness: 0.15,
      emissive: 0x996515,
      emissiveIntensity: 0.2
    });

    const faceMat = new THREE.MeshStandardMaterial({
      map: logoTexture,
      metalness: 0.2,
      roughness: 0.2
    });

    // Mesh with logo face and golden rim
    const materials = [rimMat, faceMat, faceMat];
    const coreMesh = new THREE.Mesh(coinGeom, materials);
    this.vitCrest.add(coreMesh);

    // Glowing outer aura ring
    const auraGeom = new THREE.TorusGeometry(1.46, 0.05, 16, 48);
    const auraMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const auraRing = new THREE.Mesh(auraGeom, auraMat);
    this.vitCrest.add(auraRing);

    // Dual Orbiting Gyroscope Rings
    const ring1Geom = new THREE.TorusGeometry(2.1, 0.08, 16, 48);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      metalness: 0.9,
      roughness: 0.2
    });
    this.orbitRing1 = new THREE.Mesh(ring1Geom, ring1Mat);
    this.vitCrest.add(this.orbitRing1);

    const ring2Geom = new THREE.TorusGeometry(2.6, 0.06, 16, 48);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xff007f,
      metalness: 0.9,
      roughness: 0.2
    });
    this.orbitRing2 = new THREE.Mesh(ring2Geom, ring2Mat);
    this.orbitRing2.rotation.x = Math.PI / 2;
    this.vitCrest.add(this.orbitRing2);

    // Position above stage
    this.vitCrest.position.set(0, 5.8, 1.2);
    this.scene.add(this.vitCrest);
  }

  createBackdropPeaks() {
    // Stylized Le Morne inspired volcanic peaks
    const peaksGroup = new THREE.Group();
    const peakGeom = new THREE.ConeGeometry(8, 18, 6);
    const peakMat = new THREE.MeshStandardMaterial({
      color: 0x08162b,
      roughness: 0.9,
      metalness: 0.1,
      flatShading: true
    });

    const p1 = new THREE.Mesh(peakGeom, peakMat);
    p1.position.set(-28, 7, -35);
    p1.rotation.y = 0.4;
    peaksGroup.add(p1);

    const p2 = new THREE.Mesh(peakGeom, peakMat);
    p2.position.set(24, 6, -42);
    p2.scale.set(1.2, 1.1, 1.2);
    p2.rotation.y = -0.3;
    peaksGroup.add(p2);

    const p3 = new THREE.Mesh(peakGeom, peakMat);
    p3.position.set(-5, 9, -50);
    p3.scale.set(1.5, 1.4, 1.5);
    peaksGroup.add(p3);

    this.scene.add(peaksGroup);
  }

  createPalmTrees() {
    const palmGroup = new THREE.Group();
    const positions = [
      { x: -9, z: 2 },
      { x: -8.2, z: 4 },
      { x: 9.5, z: 1.5 },
      { x: 8, z: 4.5 },
      { x: -5, z: -7 },
      { x: 6, z: -6.5 }
    ];

    positions.forEach(pt => {
      const tree = new THREE.Group();

      // Curved Trunk
      const trunkGeom = new THREE.CylinderGeometry(0.18, 0.35, 3.8, 8);
      const trunkMat = new THREE.MeshStandardMaterial({
        color: 0x3d2817,
        roughness: 0.9
      });
      const trunk = new THREE.Mesh(trunkGeom, trunkMat);
      trunk.position.y = 1.9;
      trunk.rotation.z = (Math.random() - 0.5) * 0.25;
      tree.add(trunk);

      // Fronds / Palm Leaves
      for (let i = 0; i < 7; i++) {
        const angle = (i / 7) * Math.PI * 2;
        const leafGeom = new THREE.ConeGeometry(0.65, 3.2, 4);
        leafGeom.rotateX(Math.PI / 2.6);
        const leafMat = new THREE.MeshStandardMaterial({
          color: 0x059669,
          roughness: 0.6,
          metalness: 0.2
        });
        const leaf = new THREE.Mesh(leafGeom, leafMat);
        leaf.position.set(0, 3.7, 0);
        leaf.rotation.y = angle;
        leaf.rotation.z = 0.45;
        tree.add(leaf);
      }

      tree.position.set(pt.x, 2.1, pt.z);
      palmGroup.add(tree);
    });

    this.scene.add(palmGroup);
  }

  createSpotlights() {
    // 4 Oscillating stage spotlights
    const colors = [0x00f0ff, 0xff007f, 0xffd166, 0x7000ff];
    for (let i = 0; i < 4; i++) {
      const spot = new THREE.SpotLight(colors[i], 8, 35, Math.PI / 6, 0.4, 1.2);
      spot.position.set((i - 1.5) * 2.8, 2.7, 1.2);

      const target = new THREE.Object3D();
      target.position.set((i - 1.5) * 4, 15, -4);
      this.scene.add(target);
      spot.target = target;

      this.scene.add(spot);
      this.spotlights.push({ spot, target, baseAngle: i * (Math.PI / 2), speed: 0.9 + i * 0.2 });
    }
  }

  createAmbientParticles() {
    const particleCount = 1400;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0x00f0ff);
    const color2 = new THREE.Color(0xff007f);
    const color3 = new THREE.Color(0xffd166);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 70;
      positions[i * 3 + 1] = Math.random() * 30 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 70;

      const pick = Math.random();
      const col = pick < 0.4 ? color1 : (pick < 0.75 ? color2 : color3);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  createZoneMarkers() {
    eventData.zones.forEach(zone => {
      const group = new THREE.Group();

      // Pulsating Marker Pin
      const pinGeom = new THREE.OctahedronGeometry(0.45, 0);
      const pinMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      const pin = new THREE.Mesh(pinGeom, pinMat);
      group.add(pin);

      // Light beam below pin
      const beamGeom = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        transparent: true,
        opacity: 0.6
      });
      const beam = new THREE.Mesh(beamGeom, beamMat);
      beam.position.y = -0.7;
      group.add(beam);

      group.position.set(zone.pos.x, zone.pos.y + 1.2, zone.pos.z);
      group.userData = { zone };
      this.zoneMarkers.push(group);
      this.scene.add(group);
    });
  }

  launchFirework(originX = null, originZ = null) {
    sound.playFirework();

    const burstX = originX !== null ? originX : (Math.random() - 0.5) * 20;
    const burstY = Math.random() * 8 + 10;
    const burstZ = originZ !== null ? originZ : (Math.random() - 0.5) * 15;

    const count = 100;
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];

    const palette = [
      new THREE.Color(0x00f0ff),
      new THREE.Color(0xff007f),
      new THREE.Color(0xffd166),
      new THREE.Color(0x7000ff),
      new THREE.Color(0x00ff88)
    ];
    const chosenColor = palette[Math.floor(Math.random() * palette.length)];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = burstX;
      positions[i * 3 + 1] = burstY;
      positions[i * 3 + 2] = burstZ;

      // Spherical burst velocity
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = Math.random() * 5 + 3;

      velocities.push(new THREE.Vector3(
        speed * Math.sin(phi) * Math.cos(theta),
        speed * Math.sin(phi) * Math.sin(theta),
        speed * Math.cos(phi)
      ));
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.28,
      color: chosenColor,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending
    });

    const fireworkMesh = new THREE.Points(geom, mat);
    this.scene.add(fireworkMesh);

    this.fireworks.push({
      mesh: fireworkMesh,
      velocities,
      age: 0,
      maxAge: 1.8
    });
  }

  applyTheme(themeId, animate = true) {
    const theme = eventData.themes.find(t => t.id === themeId) || eventData.themes[1];
    this.currentThemeId = theme.id;

    const duration = animate ? 1.4 : 0;

    if (animate) {
      gsap.to(this.ambientLight.color, {
        r: ((theme.ambientColor >> 16) & 255) / 255,
        g: ((theme.ambientColor >> 8) & 255) / 255,
        b: (theme.ambientColor & 255) / 255,
        duration
      });

      gsap.to(this.dirLight.color, {
        r: ((theme.lightColor >> 16) & 255) / 255,
        g: ((theme.lightColor >> 8) & 255) / 255,
        b: (theme.lightColor & 255) / 255,
        duration
      });

      gsap.to(this.scene.fog.color, {
        r: ((theme.fogColor >> 16) & 255) / 255,
        g: ((theme.fogColor >> 8) & 255) / 255,
        b: (theme.fogColor & 255) / 255,
        duration
      });

      gsap.to(this.oceanMat.color, {
        r: ((theme.skyColor >> 16) & 255) / 255 * 0.3,
        g: ((theme.skyColor >> 8) & 255) / 255 * 0.3,
        b: (theme.skyColor & 255) / 255 * 0.4,
        duration
      });
    } else {
      this.ambientLight.color.setHex(theme.ambientColor);
      this.dirLight.color.setHex(theme.lightColor);
      this.scene.fog.color.setHex(theme.fogColor);
      this.oceanMat.color.setHex(theme.skyColor).multiplyScalar(0.35);
    }

    document.documentElement.style.setProperty('--accent-glow', theme.accentColor);
  }

  navigateToSection(sectionKey) {
    const target = this.waypoints[sectionKey] || this.waypoints.hero;

    gsap.to(this.camera.position, {
      x: target.pos.x,
      y: target.pos.y,
      z: target.pos.z,
      duration: 1.8,
      ease: 'power3.inOut'
    });

    gsap.to(this.currentLookAt, {
      x: target.look.x,
      y: target.look.y,
      z: target.look.z,
      duration: 1.8,
      ease: 'power3.inOut'
    });
  }

  onResize() {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  onMouseMove(e) {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    // Dampened parallax offset
    this.mouseOffset.targetX = (e.clientX / window.innerWidth - 0.5) * 2.2;
    this.mouseOffset.targetY = (e.clientY / window.innerHeight - 0.5) * -1.6;
  }

  onCanvasClick(e) {
    // Only launch firework if clicking upper half of screen (sky) and not on a button
    if (e.clientY < window.innerHeight * 0.75) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const intersects = this.raycaster.intersectObjects(this.zoneMarkers, true);

      if (intersects.length > 0) {
        // Clicked a 3D zone marker!
        const marker = intersects[0].object.parent;
        if (marker && marker.userData && marker.userData.zone) {
          this.highlightZone(marker.userData.zone);
          return;
        }
      }

      // Sky click launches firework
      const worldX = this.pointer.x * 12;
      const worldZ = this.camera.position.z - 12;
      this.launchFirework(worldX, worldZ);
    }
  }

  highlightZone(zone) {
    sound.playChime(880);
    // Smooth camera lookAt zone
    gsap.to(this.camera.position, {
      x: zone.pos.x * 1.5,
      y: zone.pos.y + 4.5,
      z: zone.pos.z + 8,
      duration: 1.4,
      ease: 'power2.out'
    });
    gsap.to(this.currentLookAt, {
      x: zone.pos.x,
      y: zone.pos.y,
      z: zone.pos.z,
      duration: 1.4,
      ease: 'power2.out'
    });

    const infoPill = document.getElementById('zone-live-pill');
    if (infoPill) {
      infoPill.innerHTML = `<strong>${zone.name}</strong> • ${zone.desc}`;
      infoPill.classList.add('visible');
      setTimeout(() => infoPill.classList.remove('visible'), 5000);
    }
  }

  toggleMotion() {
    this.isMotionPaused = !this.isMotionPaused;
    return !this.isMotionPaused;
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    // 1. Ocean Sine Wave Surface Simulation
    if (this.oceanGeom && (!this.isMotionPaused)) {
      const pos = this.oceanGeom.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = this.oceanInitialPositions[i * 3];
        const v = this.oceanInitialPositions[i * 3 + 2];
        const wave1 = Math.sin(u * 0.18 + elapsed * 1.4) * 0.18;
        const wave2 = Math.cos(v * 0.14 + elapsed * 1.1) * 0.16;
        const wave3 = Math.sin((u + v) * 0.08 + elapsed * 0.8) * 0.12;
        pos.array[i * 3 + 1] = wave1 + wave2 + wave3;
      }
      pos.needsUpdate = true;
    }

    // 2. VIT Golden Monogram & Gyroscope Ring Rotation
    if (this.vitCrest && (!this.isMotionPaused)) {
      this.vitCrest.rotation.y = elapsed * 0.5;
      this.vitCrest.position.y = 5.8 + Math.sin(elapsed * 1.8) * 0.25;

      if (this.orbitRing1) this.orbitRing1.rotation.x = elapsed * 1.1;
      if (this.orbitRing2) this.orbitRing2.rotation.z = elapsed * -0.9;
    }

    // 3. Oscillating Stage Spotlights
    if (this.spotlights.length > 0 && (!this.isMotionPaused)) {
      this.spotlights.forEach(item => {
        const angle = elapsed * item.speed + item.baseAngle;
        item.target.position.x = Math.sin(angle) * 12;
        item.target.position.z = Math.cos(angle) * 8 - 4;
        item.target.position.y = 12 + Math.sin(angle * 1.5) * 4;
      });
    }

    // 4. Floating Particles
    if (this.particles && (!this.isMotionPaused)) {
      this.particles.rotation.y = elapsed * 0.02;
    }

    // 5. Zone Markers Bobbing
    if (this.zoneMarkers.length > 0 && (!this.isMotionPaused)) {
      this.zoneMarkers.forEach((m, idx) => {
        m.rotation.y = elapsed * 1.5;
        m.position.y = (m.userData.zone.pos.y + 1.2) + Math.sin(elapsed * 2.2 + idx) * 0.15;
      });
    }

    // 6. Fireworks Physics & Particle Update
    for (let f = this.fireworks.length - 1; f >= 0; f--) {
      const fw = this.fireworks[f];
      fw.age += delta;
      const progress = fw.age / fw.maxAge;

      if (progress >= 1.0) {
        this.scene.remove(fw.mesh);
        fw.mesh.geometry.dispose();
        fw.mesh.material.dispose();
        this.fireworks.splice(f, 1);
        continue;
      }

      fw.mesh.material.opacity = 1.0 - Math.pow(progress, 1.8);
      const pos = fw.mesh.geometry.attributes.position;

      for (let i = 0; i < fw.velocities.length; i++) {
        const vel = fw.velocities[i];
        // Apply gravity & air drag
        vel.y -= 9.8 * 0.35 * delta;
        vel.multiplyScalar(0.985);

        pos.array[i * 3] += vel.x * delta;
        pos.array[i * 3 + 1] += vel.y * delta;
        pos.array[i * 3 + 2] += vel.z * delta;
      }
      pos.needsUpdate = true;
    }

    // 7. Smooth Mouse Parallax Dampening
    this.mouseOffset.x += (this.mouseOffset.targetX - this.mouseOffset.x) * 0.05;
    this.mouseOffset.y += (this.mouseOffset.targetY - this.mouseOffset.y) * 0.05;

    this.camera.position.x += (this.mouseOffset.x * 0.5);
    this.camera.position.y += (this.mouseOffset.y * 0.3);

    this.camera.lookAt(this.currentLookAt);

    // 8. Render
    this.renderer.render(this.scene, this.camera);
  }
}
