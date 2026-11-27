/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { DiningTable, Restaurant, RestaurantThemeConfig } from '../../types/index.ts';
import { resolveRestaurantThemeConfig } from '../../data/venueThemes.ts';

export interface Table3DEntry {
  table: DiningTable;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  topMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
  lockDomeMesh: THREE.Mesh | null;
  candleLight: THREE.PointLight;
  position: THREE.Vector3;
  seatCameras: Array<{
    eyePos: THREE.Vector3;
    lookTarget: THREE.Vector3;
    label: string;
  }>;
}

export interface MultiVenueSceneAssets {
  theme: RestaurantThemeConfig;
  disposables: Array<{ dispose: () => void }>;
  tableEntries: Table3DEntry[];
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  skyMesh: THREE.Mesh;
  cameraPresets: Record<'overview' | 'focal' | 'lounge' | 'chef', { pos: [number, number, number]; target: [number, number, number]; label: string }>;
  update: (elapsed: number, delta: number) => void;
}

/* -------------------------------------------------------------------------- */
/* Procedural PBR Textures (Zero External 404s, SRGBColorSpace + Anisotropy)  */
/* -------------------------------------------------------------------------- */

function createScandinavianOakTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5c4430';
  ctx.fillRect(0, 0, 512, 512);

  const tones = ['#6a4f38', '#5e4531', '#73573f', '#543e2c'];
  const plankH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      ctx.fillStyle = tones[(row + col + 4) % tones.length];
      ctx.fillRect(x + 2, y + 2, 252, plankH - 4);
      ctx.strokeStyle = 'rgba(38, 26, 16, 0.28)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 6; g++) {
        const gy = y + 8 + g * 9;
        ctx.beginPath();
        ctx.moveTo(x + 4, gy);
        ctx.bezierCurveTo(x + 80, gy + (g % 2 ? 3 : -3), x + 170, gy + (g % 2 ? -2 : 2), x + 248, gy);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#2d2016';
    ctx.fillRect(0, y, 512, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDarkSlateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#171a1f';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 4;
  const size = 512 / tiles;
  const shades = ['#1c2026', '#191d22', '#20252c', '#161a1f'];
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      ctx.fillStyle = shades[(r * 3 + c) % shades.length];
      ctx.fillRect(c * size + 3, r * size + 3, size - 6, size - 6);
      // subtle mineral veining
      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.beginPath();
      ctx.moveTo(c * size + 12, r * size + 24);
      ctx.lineTo(c * size + size - 18, r * size + size - 20);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createTerracottaTileTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4f382d';
  ctx.fillRect(0, 0, 512, 512);

  const tiles = 6;
  const size = 512 / tiles;
  const shades = ['#9f563d', '#924d36', '#a85e44', '#8b4933'];
  for (let r = 0; r < tiles; r++) {
    for (let c = 0; c < tiles; c++) {
      ctx.fillStyle = shades[(r * 5 + c * 2) % shades.length];
      ctx.fillRect(c * size + 3, r * size + 3, size - 6, size - 6);
      ctx.fillStyle = 'rgba(255, 224, 194, 0.06)';
      ctx.fillRect(c * size + 6, r * size + 6, size - 14, 6);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCharcoalStoneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#121316';
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 8; row++) {
    const y = row * 64;
    const offset = (row % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const x = col * 128 + offset;
      const lum = 20 + ((row * 7 + col * 3) % 10);
      ctx.fillStyle = `rgb(${lum}, ${lum + 1}, ${lum + 4})`;
      ctx.fillRect(x + 2, y + 2, 124, 60);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSkyscraperFacadeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0d1322';
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 12; y < 500; y += 16) {
    for (let x = 10; x < 246; x += 20) {
      const seed = ((x * 13 + y * 29) % 17);
      if (seed > 5) {
        ctx.fillStyle = seed > 13 ? '#ffd894' : seed > 9 ? '#88c5ff' : '#f4b56a';
        ctx.fillRect(x, y, 12, 8);
      } else {
        ctx.fillStyle = '#182136';
        ctx.fillRect(x, y, 12, 8);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createVenueSkyTexture(
  skyMode: RestaurantThemeConfig['skyMode'],
  lightingMode: 'primary' | 'secondary'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);

  if (skyMode === 'sunset-lake') {
    if (lightingMode === 'primary') {
      grad.addColorStop(0.0, '#1c3b6b');
      grad.addColorStop(0.38, '#4c6d99');
      grad.addColorStop(0.62, '#c88e6d');
      grad.addColorStop(0.78, '#f5b363');
      grad.addColorStop(0.88, '#ffd999');
      grad.addColorStop(1.0, '#3e5368');
    } else {
      grad.addColorStop(0.0, '#0c1528');
      grad.addColorStop(0.5, '#192a48');
      grad.addColorStop(0.78, '#734b4c');
      grad.addColorStop(0.92, '#b0724d');
      grad.addColorStop(1.0, '#132030');
    }
  } else if (skyMode === 'twilight-skyline') {
    if (lightingMode === 'primary') {
      grad.addColorStop(0.0, '#070b18');
      grad.addColorStop(0.45, '#131d3b');
      grad.addColorStop(0.74, '#3e2d52');
      grad.addColorStop(0.86, '#a95542');
      grad.addColorStop(1.0, '#121521');
    } else {
      grad.addColorStop(0.0, '#03050a');
      grad.addColorStop(0.6, '#0a1020');
      grad.addColorStop(0.88, '#281e38');
      grad.addColorStop(1.0, '#090b12');
    }
  } else if (skyMode === 'sunlit-conservatory') {
    if (lightingMode === 'primary') {
      grad.addColorStop(0.0, '#5a9fd4');
      grad.addColorStop(0.42, '#9ed0f0');
      grad.addColorStop(0.72, '#e6f0d8');
      grad.addColorStop(0.88, '#fff0c8');
      grad.addColorStop(1.0, '#728d66');
    } else {
      grad.addColorStop(0.0, '#192f4a');
      grad.addColorStop(0.45, '#3b607a');
      grad.addColorStop(0.76, '#cfa57c');
      grad.addColorStop(1.0, '#2d402c');
    }
  } else {
    // charcoal-theatre
    grad.addColorStop(0.0, '#09090b');
    grad.addColorStop(0.6, '#141316');
    grad.addColorStop(0.88, '#2b1812');
    grad.addColorStop(1.0, '#0c0b0c');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  if (skyMode === 'sunset-lake' || skyMode === 'sunlit-conservatory') {
    const sunY = skyMode === 'sunset-lake' ? 385 : 280;
    const sunGrad = ctx.createRadialGradient(220, sunY, 8, 220, sunY, 170);
    sunGrad.addColorStop(0, 'rgba(255, 248, 220, 0.92)');
    sunGrad.addColorStop(0.3, 'rgba(255, 198, 118, 0.45)');
    sunGrad.addColorStop(1, 'rgba(255, 180, 90, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* -------------------------------------------------------------------------- */
/* Composite Dining Table Assembly (With Emerald/Amber/Crimson Rim Halos)     */
/* -------------------------------------------------------------------------- */

function buildCompositeTableForVenue(
  table: DiningTable,
  pos: THREE.Vector3,
  theme: RestaurantThemeConfig,
  isSelected: boolean,
  isSoftwareGl: boolean,
  disposables: Array<{ dispose: () => void }>,
  firePitFlames: THREE.Mesh[]
): Table3DEntry {
  const group = new THREE.Group();
  group.position.copy(pos);
  if (table.position3D?.rotationY) {
    group.rotation.y = table.position3D.rotationY;
  }

  const isLocked = Boolean(table.lockedByUserId);
  const isAvailable = table.status === 'Available' && !isLocked;
  const isOccupied = table.status === 'Occupied';
  const isReserved = table.status === 'Reserved' && !isLocked;

  const isRect = table.capacity >= 4;
  const tableW = table.capacity >= 6 ? 2.45 : isRect ? 1.65 : 1.02;
  const tableD = table.capacity >= 6 ? 1.25 : isRect ? 1.15 : 1.02;

  // Theme-specific tabletop material colors
  let baseTopHex = 0x6a4f38; // Scandinavian oak
  let metalHex = 0xc7a879; // Brushed brass
  let chairFabricHex = 0x262e29;

  if (theme.themeId === 'rooftop-skyline') {
    baseTopHex = 0x1f2228; // Dark slate/charred wood
    metalHex = 0x2a2d34; // Matte black steel
    chairFabricHex = 0x4c1d2b; // Plush velvet burgundy
  } else if (theme.themeId === 'botanica-glasshouse') {
    baseTopHex = 0xf2efe9; // Carrara marble
    metalHex = 0xc7a879; // Brass
    chairFabricHex = 0x203a2c; // Conservatory green
  } else if (theme.themeId === 'onyx-flame') {
    baseTopHex = 0x3b261b; // Dark walnut
    metalHex = 0xb86b3a; // Warm copper
    chairFabricHex = 0x1b1c1f; // Obsidian leather
  }

  let emissiveHex = 0x000000;
  let emissiveInt = 0;
  if (isSelected) {
    emissiveHex = 0xf59e0b;
    emissiveInt = 0.24;
  } else if (isLocked) {
    emissiveHex = 0xd97706;
    emissiveInt = 0.22;
  } else if (isAvailable) {
    emissiveHex = 0x10b981;
    emissiveInt = 0.08;
  } else if (isOccupied || isReserved) {
    emissiveHex = 0x991b1b;
    emissiveInt = 0.14;
  }

  const topMat = new THREE.MeshStandardMaterial({
    color: baseTopHex,
    emissive: emissiveHex,
    emissiveIntensity: emissiveInt,
    roughness: theme.themeId === 'botanica-glasshouse' ? 0.18 : 0.36,
    metalness: theme.themeId === 'rooftop-skyline' ? 0.24 : 0.12
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: isSelected ? 0xf5d491 : metalHex,
    metalness: 0.86,
    roughness: 0.24
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x16181a,
    metalness: 0.68,
    roughness: 0.42
  });
  const linenMat = new THREE.MeshStandardMaterial({
    color: theme.themeId === 'onyx-flame' ? 0x231f1e : isLocked ? 0xe7d6c0 : 0xf4eee4,
    roughness: 0.85,
    metalness: 0.02
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: theme.themeId === 'onyx-flame' ? 0x2a2b2e : 0xfbf8f2,
    roughness: 0.24,
    metalness: 0.08
  });
  const glassCupMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.05,
    metalness: 0.05,
    transparent: true,
    opacity: 0.56
  });
  const chairFabricMat = new THREE.MeshStandardMaterial({
    color: isSelected ? 0x856639 : chairFabricHex,
    roughness: 0.78,
    metalness: 0.05
  });

  disposables.push(topMat, metalMat, ironMat, linenMat, ceramicMat, glassCupMat, chairFabricMat);

  let topMesh: THREE.Mesh;
  let hitMesh: THREE.Mesh;

  if (isRect) {
    const shape = new THREE.Shape();
    const hw = tableW / 2;
    const hd = tableD / 2;
    const r = 0.1;
    shape.moveTo(-hw + r, -hd);
    shape.lineTo(hw - r, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
    shape.lineTo(hw, hd - r);
    shape.quadraticCurveTo(hw, hd, hw - r, hd);
    shape.lineTo(-hw + r, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
    shape.lineTo(-hw, -hd + r);
    shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

    const topGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2
    });
    topGeo.rotateX(Math.PI / 2);
    disposables.push(topGeo);

    topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.y = 0.78;
    topMesh.castShadow = !isSoftwareGl;
    topMesh.receiveShadow = true;
    group.add(topMesh);

    const rimGeo = new THREE.BoxGeometry(tableW + 0.04, 0.03, tableD + 0.04);
    disposables.push(rimGeo);
    const rimMesh = new THREE.Mesh(rimGeo, metalMat);
    rimMesh.position.y = 0.75;
    group.add(rimMesh);

    if (theme.themeId !== 'botanica-glasshouse') {
      const runnerGeo = new THREE.BoxGeometry(tableW * 0.86, 0.015, tableD * 0.42);
      disposables.push(runnerGeo);
      const runnerMesh = new THREE.Mesh(runnerGeo, linenMat);
      runnerMesh.position.y = 0.805;
      runnerMesh.receiveShadow = true;
      group.add(runnerMesh);
    }

    const legGeo = new THREE.CylinderGeometry(0.05, 0.07, 0.72, 12);
    const baseGeo = new THREE.BoxGeometry(0.14, 0.04, tableD * 0.7);
    disposables.push(legGeo, baseGeo);

    [-tableW * 0.28, tableW * 0.28].forEach(lx => {
      const leg = new THREE.Mesh(legGeo, ironMat);
      leg.position.set(lx, 0.38, 0);
      leg.castShadow = !isSoftwareGl;
      group.add(leg);

      const foot = new THREE.Mesh(baseGeo, metalMat);
      foot.position.set(lx, 0.02, 0);
      group.add(foot);
    });

    const hitGeo = new THREE.BoxGeometry(tableW + 0.65, 1.4, tableD + 0.65);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    disposables.push(hitGeo, hitMat);
    hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.y = 0.7;
    hitMesh.userData = { tableId: table.id, table };
    group.add(hitMesh);
  } else {
    const radius = 0.62;
    const topGeo = new THREE.CylinderGeometry(radius, radius - 0.02, 0.08, 28);
    const rimGeo = new THREE.TorusGeometry(radius + 0.01, 0.022, 10, 32);
    const pedGeo = new THREE.CylinderGeometry(0.055, 0.08, 0.72, 16);
    const footGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.04, 24);
    disposables.push(topGeo, rimGeo, pedGeo, footGeo);

    topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.y = 0.76;
    topMesh.castShadow = !isSoftwareGl;
    topMesh.receiveShadow = true;
    group.add(topMesh);

    const rim = new THREE.Mesh(rimGeo, metalMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.76;
    group.add(rim);

    const ped = new THREE.Mesh(pedGeo, ironMat);
    ped.position.y = 0.38;
    group.add(ped);

    const foot = new THREE.Mesh(footGeo, metalMat);
    foot.position.y = 0.02;
    group.add(foot);

    const hitGeo = new THREE.CylinderGeometry(radius + 0.5, radius + 0.5, 1.4, 16);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    disposables.push(hitGeo, hitMat);
    hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.y = 0.7;
    hitMesh.userData = { tableId: table.id, table };
    group.add(hitMesh);
  }

  // Centerpiece: Fire-pit on Skyline Ember Fire-Pit Booths OR Lantern Candle
  const isFirePit = theme.themeId === 'rooftop-skyline' && table.experienceTag === 'Fire-Pit Booth';
  let candleLight: THREE.PointLight;

  if (isFirePit) {
    const bowlGeo = new THREE.CylinderGeometry(0.28, 0.22, 0.07, 20);
    const emberGeo = new THREE.ConeGeometry(0.14, 0.24, 10);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xff8c33 });
    disposables.push(bowlGeo, emberGeo, emberMat);

    const bowl = new THREE.Mesh(bowlGeo, ironMat);
    bowl.position.y = 0.83;
    group.add(bowl);

    const flame = new THREE.Mesh(emberGeo, emberMat);
    flame.position.y = 0.96;
    group.add(flame);
    firePitFlames.push(flame);

    candleLight = new THREE.PointLight(0xff8c33, 1.65, 5.5);
    candleLight.position.set(0, 1.15, 0);
    group.add(candleLight);
  } else {
    const lanternBaseGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.04, 14);
    const lanternGlassGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.14, 14);
    const lanternFlameGeo = new THREE.SphereGeometry(0.026, 8, 8);
    const flameMat = new THREE.MeshBasicMaterial({
      color: isLocked ? 0xfbbf24 : isOccupied || isReserved ? 0xf43f5e : 0xffd27a
    });
    disposables.push(lanternBaseGeo, lanternGlassGeo, lanternFlameGeo, flameMat);

    const lBase = new THREE.Mesh(lanternBaseGeo, metalMat);
    lBase.position.y = 0.825;
    group.add(lBase);

    const lGlass = new THREE.Mesh(lanternGlassGeo, glassCupMat);
    lGlass.position.y = 0.91;
    group.add(lGlass);

    const lFlame = new THREE.Mesh(lanternFlameGeo, flameMat);
    lFlame.position.y = 0.89;
    group.add(lFlame);

    const lightColor = isLocked ? 0xfbbf24 : isOccupied || isReserved ? 0xf43f5e : 0xffb866;
    candleLight = new THREE.PointLight(lightColor, isSelected ? 1.25 : isLocked ? 1.1 : 0.65, 4.4);
    candleLight.position.set(0, 1.05, 0);
    group.add(candleLight);
  }

  // Chairs, Place Settings & Exact Chair-Level Seat Cameras
  const seatCameras: Array<{ eyePos: THREE.Vector3; lookTarget: THREE.Vector3; label: string }> = [];
  const plateGeo = new THREE.CylinderGeometry(0.14, 0.11, 0.02, 18);
  const wineStemGeo = new THREE.CylinderGeometry(0.008, 0.03, 0.1, 10);
  const wineBowlGeo = new THREE.CylinderGeometry(0.04, 0.015, 0.07, 12);
  const seatCushionGeo = new THREE.BoxGeometry(0.45, 0.07, 0.43);
  const backRestGeo = new THREE.BoxGeometry(0.45, 0.36, 0.06);
  const chairLegGeo = new THREE.CylinderGeometry(0.018, 0.014, 0.46, 8);
  disposables.push(plateGeo, wineStemGeo, wineBowlGeo, seatCushionGeo, backRestGeo, chairLegGeo);

  const chairCount = Math.min(table.capacity, 6);
  const chairOffsets: Array<{ x: number; z: number; rotY: number; label: string }> = [];

  if (!isRect) {
    chairOffsets.push({ x: -0.78, z: 0.15, rotY: -Math.PI / 2.3, label: 'Scenic Left Seat' });
    chairOffsets.push({ x: 0.78, z: 0.15, rotY: Math.PI / 2.3, label: 'Scenic Right Seat' });
  } else if (chairCount <= 4) {
    chairOffsets.push({ x: -0.42, z: tableD / 2 + 0.38, rotY: 0, label: 'Front View Seat A' });
    chairOffsets.push({ x: 0.42, z: tableD / 2 + 0.38, rotY: 0, label: 'Front View Seat B' });
    chairOffsets.push({ x: -0.42, z: -(tableD / 2 + 0.38), rotY: Math.PI, label: 'Lounge Seat C' });
    chairOffsets.push({ x: 0.42, z: -(tableD / 2 + 0.38), rotY: Math.PI, label: 'Lounge Seat D' });
  } else {
    chairOffsets.push({ x: -0.7, z: tableD / 2 + 0.38, rotY: 0, label: 'Front View Seat A' });
    chairOffsets.push({ x: 0.0, z: tableD / 2 + 0.38, rotY: 0, label: 'Center View Seat' });
    chairOffsets.push({ x: 0.7, z: tableD / 2 + 0.38, rotY: 0, label: 'Front View Seat C' });
    chairOffsets.push({ x: -0.7, z: -(tableD / 2 + 0.38), rotY: Math.PI, label: 'Inner Seat D' });
    chairOffsets.push({ x: 0.0, z: -(tableD / 2 + 0.38), rotY: Math.PI, label: 'Inner Center' });
    chairOffsets.push({ x: 0.7, z: -(tableD / 2 + 0.38), rotY: Math.PI, label: 'Inner Seat F' });
  }

  chairOffsets.forEach((cInfo, idx) => {
    const chair = new THREE.Group();
    chair.position.set(cInfo.x, 0, cInfo.z);
    chair.rotation.y = cInfo.rotY;

    const cushion = new THREE.Mesh(seatCushionGeo, chairFabricMat);
    cushion.position.y = 0.46;
    cushion.castShadow = !isSoftwareGl;
    chair.add(cushion);

    const back = new THREE.Mesh(backRestGeo, chairFabricMat);
    back.position.set(0, 0.72, 0.2);
    back.castShadow = !isSoftwareGl;
    chair.add(back);

    [
      [-0.18, -0.17],
      [0.18, -0.17],
      [-0.18, 0.17],
      [0.18, 0.17]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(chairLegGeo, ironMat);
      leg.position.set(lx, 0.23, lz);
      chair.add(leg);
    });

    group.add(chair);

    const plateDist = isRect ? tableD * 0.28 : 0.35;
    const px = isRect ? cInfo.x * 0.85 : cInfo.x * 0.45;
    const pz = isRect ? (cInfo.z > 0 ? plateDist : -plateDist) : cInfo.z * 0.45;

    const plate = new THREE.Mesh(plateGeo, ceramicMat);
    plate.position.set(px, 0.815, pz);
    group.add(plate);

    const stem = new THREE.Mesh(wineStemGeo, glassCupMat);
    stem.position.set(px + 0.14, 0.86, pz);
    group.add(stem);

    const bowl = new THREE.Mesh(wineBowlGeo, glassCupMat);
    bowl.position.set(px + 0.14, 0.93, pz);
    group.add(bowl);

    // Compute exact world-space chair eye-level position and focal view target
    const localEye = new THREE.Vector3(cInfo.x, 1.38, cInfo.z);
    const worldEye = localEye.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), group.rotation.y).add(pos);

    let lookTarget: THREE.Vector3;
    if (theme.themeId === 'lakeside-pavilion') {
      lookTarget = new THREE.Vector3(pos.x * 0.75 + (idx - 1) * 1.1, 1.55, -58);
    } else if (theme.themeId === 'rooftop-skyline') {
      lookTarget = new THREE.Vector3(pos.x * 0.8 + (idx - 1) * 1.4, 2.2, -62);
    } else if (theme.themeId === 'botanica-glasshouse') {
      lookTarget = new THREE.Vector3(pos.x * 0.4, 1.35, -16);
    } else {
      // Onyx & Flame: look directly at the glowing live Teppanyaki stage at origin (0, 1.25, 0)
      lookTarget = new THREE.Vector3(0, 1.28, 0.3);
    }

    seatCameras.push({
      eyePos: worldEye,
      lookTarget,
      label: cInfo.label
    });
  });

  // OS Concurrency 3D Rim Light Ring:
  // Amber (#FBBF24) = Locked for Preview by User_ID | Crimson (#F43F5E) = Occupied / Reserved | Soft Emerald (#34D399) = Available
  const haloRadius = isRect ? Math.max(tableW, tableD) * 0.76 : 1.08;
  const haloGeo = new THREE.RingGeometry(haloRadius, haloRadius + 0.12, 36);
  const haloColor = isLocked || isSelected
    ? 0xfbbf24 // Amber mutex lock / preview highlight
    : isOccupied || isReserved
    ? 0xf43f5e // Crimson occupied/reserved
    : 0x34d399; // Soft emerald available
  const haloMat = new THREE.MeshBasicMaterial({
    color: haloColor,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: isSelected ? 0.95 : isLocked ? 0.85 : isAvailable ? 0.65 : 0.6
  });
  disposables.push(haloGeo, haloMat);
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.rotation.x = -Math.PI / 2;
  haloMesh.position.y = 0.025;
  group.add(haloMesh);

  let lockDomeMesh: THREE.Mesh | null = null;
  if (isLocked) {
    const domeGeo = new THREE.CylinderGeometry(haloRadius * 0.92, haloRadius * 0.96, 1.38, 24, 1, true);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    disposables.push(domeGeo, domeMat);
    lockDomeMesh = new THREE.Mesh(domeGeo, domeMat);
    lockDomeMesh.position.y = 0.69;
    group.add(lockDomeMesh);
  }

  return {
    table,
    group,
    hitMesh,
    topMesh,
    haloMesh,
    lockDomeMesh,
    candleLight,
    position: pos,
    seatCameras
  };
}

/* -------------------------------------------------------------------------- */
/* Theme 1: Lakeside Bistro (Waterfront Glass Pavilion)                       */
/* -------------------------------------------------------------------------- */

function buildLakesideEnvironment(
  scene: THREE.Scene,
  lightingMode: 'primary' | 'secondary',
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  disposables: Array<{ dispose: () => void }>
): (elapsed: number) => void {
  const waterUniforms = { uTime: { value: 0 } };
  const isSun = lightingMode === 'primary';

  const sunOrbGeo = new THREE.CircleGeometry(7.5, 32);
  const sunOrbMat = new THREE.MeshBasicMaterial({ color: isSun ? 0xfff0c2 : 0xffb070, fog: false });
  disposables.push(sunOrbGeo, sunOrbMat);
  const sunOrb = new THREE.Mesh(sunOrbGeo, sunOrbMat);
  sunOrb.position.set(-14, isSun ? 21 : 12, -155);
  scene.add(sunOrb);

  // Scandinavian oak floor + cedar lakeside patio
  const oakTex = createScandinavianOakTexture(maxAnisotropy);
  const indoorFloorGeo = new THREE.BoxGeometry(24, 0.3, 19);
  const indoorFloorMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.42, metalness: 0.08 });
  disposables.push(oakTex, indoorFloorGeo, indoorFloorMat);
  const indoorFloor = new THREE.Mesh(indoorFloorGeo, indoorFloorMat);
  indoorFloor.position.set(-0.5, -0.15, 0);
  indoorFloor.receiveShadow = true;
  scene.add(indoorFloor);

  // Acoustic wood-slat ceiling rafters
  const slatMat = new THREE.MeshStandardMaterial({ color: 0x7a5b3e, roughness: 0.55 });
  const slatGeo = new THREE.BoxGeometry(23.5, 0.18, 0.24);
  disposables.push(slatMat, slatGeo);
  for (let sz = -8; sz <= 6; sz += 2.0) {
    const slat = new THREE.Mesh(slatGeo, slatMat);
    slat.position.set(-0.5, 4.75, sz);
    scene.add(slat);
  }

  // Frameless floor-to-ceiling glass facade (z = -9.4)
  const brassFrameMat = new THREE.MeshStandardMaterial({ color: 0xc7a879, metalness: 0.85, roughness: 0.25 });
  const glassPaneMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ff,
    roughness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.14 : 0.18,
    depthWrite: false
  });
  const glassGeo = new THREE.PlaneGeometry(23.5, 4.4);
  const mullionGeo = new THREE.BoxGeometry(0.1, 4.5, 0.14);
  disposables.push(brassFrameMat, glassPaneMat, glassGeo, mullionGeo);

  const glassWall = new THREE.Mesh(glassGeo, glassPaneMat);
  glassWall.position.set(-0.5, 2.35, -9.4);
  glassWall.renderOrder = 3;
  scene.add(glassWall);

  for (let mx = -11.5; mx <= 10.5; mx += 4.4) {
    const m = new THREE.Mesh(mullionGeo, brassFrameMat);
    m.position.set(mx, 2.35, -9.4);
    scene.add(m);
  }

  // Outdoor cedar terrace right wing
  const patioGeo = new THREE.BoxGeometry(9.5, 0.32, 18.5);
  const patioMat = new THREE.MeshStandardMaterial({ color: 0x4c3726, roughness: 0.68 });
  disposables.push(patioGeo, patioMat);
  const patio = new THREE.Mesh(patioGeo, patioMat);
  patio.position.set(16.2, -0.14, 0.2);
  patio.receiveShadow = true;
  scene.add(patio);

  // Shimmering deep-blue lake
  const lakeGeo = new THREE.PlaneGeometry(340, 175, 48, 32);
  lakeGeo.rotateX(-Math.PI / 2);
  const lakeMat = new THREE.MeshPhysicalMaterial({
    color: isSun ? 0x0b4f85 : 0x09294d,
    roughness: 0.09,
    metalness: 0.18,
    clearcoat: 1.0
  });
  lakeMat.onBeforeCompile = shader => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nfloat wave = sin(transformed.x * 0.28 + uTime * 1.4) * 0.09 + cos(transformed.z * 0.35 + uTime * 1.1) * 0.07;\ntransformed.y += wave;`
      );
  };
  disposables.push(lakeGeo, lakeMat);
  const lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
  lakeMesh.position.set(0, -1.1, -94);
  scene.add(lakeMesh);

  // Sun reflection ribbon
  const shimmerGeo = new THREE.PlaneGeometry(16, 130);
  shimmerGeo.rotateX(-Math.PI / 2);
  const shimmerMat = new THREE.MeshBasicMaterial({
    color: isSun ? 0xffc670 : 0xd88b55,
    transparent: true,
    opacity: isSun ? 0.28 : 0.14,
    depthWrite: false
  });
  disposables.push(shimmerGeo, shimmerMat);
  const shimmerMesh = new THREE.Mesh(shimmerGeo, shimmerMat);
  shimmerMesh.position.set(-10, -0.96, -80);
  scene.add(shimmerMesh);

  // Pine-covered rolling hills & distant shoreline lights
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x223e2a, roughness: 0.9 });
  const hillGeo = new THREE.PlaneGeometry(320, 95, 48, 16);
  hillGeo.rotateX(-Math.PI / 2);
  const posAttr = hillGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i) - 115;
    const d = Math.max(0, -68 - vz);
    posAttr.setY(i, Math.max(0, Math.min(26, d * 0.42) + Math.sin(vx * 0.045) * 4.8));
  }
  hillGeo.computeVertexNormals();
  disposables.push(hillGeo, hillMat);
  const hills = new THREE.Mesh(hillGeo, hillMat);
  hills.position.set(0, -1.0, -115);
  scene.add(hills);

  const treeCount = 160;
  const coneGeo = new THREE.ConeGeometry(1.4, 4.4, 7);
  coneGeo.translate(0, 2.2, 0);
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x1d4728, roughness: 0.85 });
  disposables.push(coneGeo, treeMat);
  const pines = new THREE.InstancedMesh(coneGeo, treeMat, treeCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < treeCount; i++) {
    const tx = ((i * 37) % 220) - 110;
    const tz = -72 - ((i * 29) % 68);
    const d = Math.max(0, -68 - tz);
    const ty = Math.max(0, Math.min(26, d * 0.42) + Math.sin(tx * 0.045) * 4.8) - 1.0;
    const s = 0.85 + (i % 6) * 0.08;
    dummy.position.set(tx, ty, tz);
    dummy.scale.set(s, s * 1.1, s);
    dummy.updateMatrix();
    pines.setMatrixAt(i, dummy.matrix);
  }
  pines.instanceMatrix.needsUpdate = true;
  pines.computeBoundingSphere();
  scene.add(pines);

  // Far-shore glowing shoreline town lights + sailboat
  const shoreLightGeo = new THREE.BoxGeometry(2.6, 2.2, 2.4);
  const shoreMat = new THREE.MeshStandardMaterial({ color: 0xe8dac6, roughness: 0.85 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffd584 });
  const winGeo = new THREE.PlaneGeometry(0.5, 0.5);
  disposables.push(shoreLightGeo, shoreMat, winMat, winGeo);

  for (let i = -3; i <= 3; i++) {
    const cottage = new THREE.Mesh(shoreLightGeo, shoreMat);
    cottage.position.set(i * 7.5, 0.2, -69);
    scene.add(cottage);
    const win = new THREE.Mesh(winGeo, winMat);
    win.position.set(i * 7.5, 0.5, -67.7);
    scene.add(win);
  }

  const sailboatGroup = new THREE.Group();
  const hullGeo = new THREE.BoxGeometry(2.6, 0.45, 0.95);
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xf4efe8, roughness: 0.4 });
  const mastGeo = new THREE.CylinderGeometry(0.04, 0.05, 3.4, 8);
  const sailGeo = new THREE.BufferGeometry();
  sailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0.3, 0, 1.3, 0.3, 0, 0, 3.1, 0]), 3));
  sailGeo.computeVertexNormals();
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, side: THREE.DoubleSide });
  disposables.push(hullGeo, hullMat, mastGeo, sailGeo, sailMat);
  sailboatGroup.add(new THREE.Mesh(hullGeo, hullMat));
  const mast = new THREE.Mesh(mastGeo, brassFrameMat);
  mast.position.y = 1.7;
  sailboatGroup.add(mast);
  sailboatGroup.add(new THREE.Mesh(sailGeo, sailMat));
  sailboatGroup.position.set(6, -0.95, -36);
  scene.add(sailboatGroup);

  return (elapsed: number) => {
    waterUniforms.uTime.value = elapsed;
    sailboatGroup.position.x = 6 + Math.sin(elapsed * 0.08) * 14;
    sailboatGroup.position.y = -0.95 + Math.sin(elapsed * 1.4) * 0.06;
  };
}

/* -------------------------------------------------------------------------- */
/* Theme 2: Skyline Ember (Modern Rooftop Lounge)                             */
/* -------------------------------------------------------------------------- */

function buildSkylineEmberEnvironment(
  scene: THREE.Scene,
  lightingMode: 'primary' | 'secondary',
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  disposables: Array<{ dispose: () => void }>
): (elapsed: number) => void {
  // Sleek Dark Slate Rooftop Deck
  const slateTex = createDarkSlateTexture(maxAnisotropy);
  const deckGeo = new THREE.BoxGeometry(28, 0.4, 21);
  const deckMat = new THREE.MeshStandardMaterial({ map: slateTex, roughness: 0.38, metalness: 0.18 });
  disposables.push(slateTex, deckGeo, deckMat);
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.set(0, -0.2, 0);
  deck.receiveShadow = true;
  scene.add(deck);

  // Matte Black Steel Pergola Frame + Warm Amber LED Strips
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x121418, metalness: 0.8, roughness: 0.32 });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });
  const postGeo = new THREE.BoxGeometry(0.24, 4.4, 0.24);
  const beamGeo = new THREE.BoxGeometry(26, 0.22, 0.24);
  const ledGeo = new THREE.BoxGeometry(25.6, 0.05, 0.06);
  disposables.push(steelMat, ledMat, postGeo, beamGeo, ledGeo);

  [-12, 0, 12].forEach(px => {
    [-8.5, 7.5].forEach(pz => {
      const post = new THREE.Mesh(postGeo, steelMat);
      post.position.set(px, 2.2, pz);
      scene.add(post);
    });
  });

  for (let bz = -8.5; bz <= 7.5; bz += 4.0) {
    const beam = new THREE.Mesh(beamGeo, steelMat);
    beam.position.set(0, 4.4, bz);
    scene.add(beam);

    const strip = new THREE.Mesh(ledGeo, ledMat);
    strip.position.set(0, 4.26, bz);
    scene.add(strip);
  }

  // Frameless Glass Rooftop Parapet along North & Side Edges
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x99b8d9,
    roughness: 0.08,
    transparent: true,
    opacity: isSoftwareGl ? 0.16 : 0.22,
    depthWrite: false
  });
  const northRailGeo = new THREE.BoxGeometry(28, 1.15, 0.08);
  const sideRailGeo = new THREE.BoxGeometry(0.08, 1.15, 21);
  disposables.push(glassMat, northRailGeo, sideRailGeo);

  const nRail = new THREE.Mesh(northRailGeo, glassMat);
  nRail.position.set(0, 0.58, -10.3);
  nRail.renderOrder = 3;
  scene.add(nRail);

  [-13.9, 13.9].forEach(rx => {
    const sRail = new THREE.Mesh(sideRailGeo, glassMat);
    sRail.position.set(rx, 0.58, 0);
    sRail.renderOrder = 3;
    scene.add(sRail);
  });

  // Back Lounge Wall + Warm Backlit Bar Shelf
  const barWallGeo = new THREE.BoxGeometry(28, 4.4, 0.4);
  const barWallMat = new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.72 });
  const barGlowGeo = new THREE.PlaneGeometry(14, 1.6);
  const barGlowMat = new THREE.MeshBasicMaterial({ color: 0xd97706, transparent: true, opacity: 0.55 });
  disposables.push(barWallGeo, barWallMat, barGlowGeo, barGlowMat);

  const backWall = new THREE.Mesh(barWallGeo, barWallMat);
  backWall.position.set(0, 2.2, 10.3);
  scene.add(backWall);

  const barGlow = new THREE.Mesh(barGlowGeo, barGlowMat);
  barGlow.position.set(0, 2.1, 10.05);
  barGlow.rotation.y = Math.PI;
  scene.add(barGlow);

  // Panoramic Twilight City Skyline (56 Instanced Glowing Skyscrapers)
  const buildingCount = 56;
  const facadeTex = createSkyscraperFacadeTexture(maxAnisotropy);
  const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
  const bldgMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    emissive: 0xffc878,
    emissiveMap: facadeTex,
    emissiveIntensity: lightingMode === 'primary' ? 0.85 : 1.15,
    roughness: 0.35,
    metalness: 0.45
  });
  disposables.push(facadeTex, bldgGeo, bldgMat);

  const skylineMesh = new THREE.InstancedMesh(bldgGeo, bldgMat, buildingCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < buildingCount; i++) {
    const angle = -Math.PI * 0.85 + (i / (buildingCount - 1)) * Math.PI * 0.7;
    const ring = i % 3;
    const dist = 38 + ring * 22 + ((i * 11) % 12);
    const bx = Math.cos(angle) * dist * 1.45;
    const bz = -Math.abs(Math.sin(angle) * dist) - 22;
    const w = 4.2 + (i % 4) * 1.8;
    const h = 18 + ((i * 17) % 34);
    dummy.position.set(bx, h / 2 - 22, bz);
    dummy.scale.set(w, h, w * 0.9);
    dummy.rotation.y = (i % 5) * 0.15;
    dummy.updateMatrix();
    skylineMesh.setMatrixAt(i, dummy.matrix);
  }
  skylineMesh.instanceMatrix.needsUpdate = true;
  skylineMesh.computeBoundingSphere();
  scene.add(skylineMesh);

  // Moving Traffic Light Trails on Avenues Below the Rooftop
  const trailGeo = new THREE.BoxGeometry(2.6, 0.16, 0.35);
  const amberTrailMat = new THREE.MeshBasicMaterial({ color: 0xffc166 });
  const redTrailMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  disposables.push(trailGeo, amberTrailMat, redTrailMat);

  const trafficCars: Array<{ mesh: THREE.Mesh; speed: number; laneZ: number; dir: number; offset: number }> = [];
  for (let i = 0; i < 24; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const mesh = new THREE.Mesh(trailGeo, dir > 0 ? amberTrailMat : redTrailMat);
    const laneZ = -26 - (i % 4) * 8;
    mesh.position.set(-60 + (i * 11) % 120, -14.5, laneZ);
    scene.add(mesh);
    trafficCars.push({ mesh, speed: 12 + (i % 5) * 4, laneZ, dir, offset: i * 9 });
  }

  return (elapsed: number) => {
    for (let i = 0; i < trafficCars.length; i++) {
      const car = trafficCars[i];
      const span = 140;
      const x = (((elapsed * car.speed + car.offset) % span) - span / 2) * car.dir;
      car.mesh.position.x = x;
    }
  };
}

/* -------------------------------------------------------------------------- */
/* Theme 3: Botanica Glasshouse (Sunlit Garden Conservatory)                  */
/* -------------------------------------------------------------------------- */

function buildBotanicaEnvironment(
  scene: THREE.Scene,
  _lightingMode: 'primary' | 'secondary',
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  disposables: Array<{ dispose: () => void }>
): (elapsed: number) => void {
  // Terracotta Conservatory Floor
  const terraTex = createTerracottaTileTexture(maxAnisotropy);
  const floorGeo = new THREE.BoxGeometry(26, 0.3, 20);
  const floorMat = new THREE.MeshStandardMaterial({ map: terraTex, roughness: 0.58, metalness: 0.04 });
  disposables.push(terraTex, floorGeo, floorMat);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0, -0.15, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  // Victorian Dark Green Wrought-Iron Glasshouse Arches & Columns
  const wroughtIronMat = new THREE.MeshStandardMaterial({ color: 0x1b3326, metalness: 0.65, roughness: 0.35 });
  const glassRoofMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f7ea,
    roughness: 0.08,
    transparent: true,
    opacity: isSoftwareGl ? 0.12 : 0.16,
    depthWrite: false
  });
  const colGeo = new THREE.CylinderGeometry(0.14, 0.18, 4.5, 12);
  const archGeo = new THREE.TorusGeometry(11.5, 0.14, 8, 36, Math.PI);
  disposables.push(wroughtIronMat, glassRoofMat, colGeo, archGeo);

  for (let az = -7.5; az <= 7.5; az += 3.75) {
    const leftCol = new THREE.Mesh(colGeo, wroughtIronMat);
    leftCol.position.set(-11.5, 2.25, az);
    scene.add(leftCol);

    const rightCol = new THREE.Mesh(colGeo, wroughtIronMat);
    rightCol.position.set(11.5, 2.25, az);
    scene.add(rightCol);

    const arch = new THREE.Mesh(archGeo, wroughtIronMat);
    arch.position.set(0, 4.2, az);
    scene.add(arch);
  }

  // Hanging Ferns + Potted Olive Trees
  const potGeo = new THREE.CylinderGeometry(0.45, 0.32, 0.65, 14);
  const potMat = new THREE.MeshStandardMaterial({ color: 0x9b543a, roughness: 0.8 });
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.12, 2.1, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4f3b2b, roughness: 0.9 });
  const canopyGeo = new THREE.DodecahedronGeometry(0.85, 1);
  const oliveLeafMat = new THREE.MeshStandardMaterial({ color: 0x4a7846, roughness: 0.78 });
  const fernMat = new THREE.MeshStandardMaterial({ color: 0x2d6a3e, roughness: 0.75 });
  disposables.push(potGeo, potMat, trunkGeo, trunkMat, canopyGeo, oliveLeafMat, fernMat);

  const oliveSpots = [
    [-10.2, -5.5],
    [10.2, -5.5],
    [-10.2, 2.5],
    [10.2, 2.5],
    [-10.2, 7.2],
    [10.2, 7.2]
  ];
  oliveSpots.forEach(([ox, oz]) => {
    const tree = new THREE.Group();
    tree.position.set(ox, 0, oz);
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.y = 0.32;
    tree.add(pot);
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.4;
    tree.add(trunk);
    const leaf1 = new THREE.Mesh(canopyGeo, oliveLeafMat);
    leaf1.position.set(0, 2.6, 0);
    leaf1.scale.set(1.2, 0.9, 1.2);
    tree.add(leaf1);
    scene.add(tree);
  });

  // Hanging fern baskets suspended from arches
  for (let fx = -6; fx <= 6; fx += 4) {
    const fern = new THREE.Mesh(canopyGeo, fernMat);
    fern.position.set(fx, 4.9, -2.0);
    fern.scale.set(0.65, 0.55, 0.65);
    scene.add(fern);
  }

  // Botanical Courtyard Exterior Ground + Crystal Koi Pond + Stone Fountain (z = -15)
  const lawnGeo = new THREE.PlaneGeometry(140, 90);
  lawnGeo.rotateX(-Math.PI / 2);
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x2d4e2c, roughness: 0.92 });
  disposables.push(lawnGeo, lawnMat);
  const lawn = new THREE.Mesh(lawnGeo, lawnMat);
  lawn.position.set(0, -0.18, -42);
  scene.add(lawn);

  // Carved Stone Koi Pond Rim & Crystal Water
  const pondRimGeo = new THREE.TorusGeometry(5.6, 0.42, 12, 36);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xbcb6aa, roughness: 0.85 });
  const pondWaterGeo = new THREE.CircleGeometry(5.4, 36);
  pondWaterGeo.rotateX(-Math.PI / 2);
  const pondWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x165e63,
    roughness: 0.06,
    metalness: 0.12,
    clearcoat: 1.0
  });
  disposables.push(pondRimGeo, stoneMat, pondWaterGeo, pondWaterMat);

  const pondRim = new THREE.Mesh(pondRimGeo, stoneMat);
  pondRim.rotation.x = Math.PI / 2;
  pondRim.position.set(0, 0.05, -16.5);
  scene.add(pondRim);

  const pondWater = new THREE.Mesh(pondWaterGeo, pondWaterMat);
  pondWater.position.set(0, 0.02, -16.5);
  scene.add(pondWater);

  // Two-Tier Carved Stone Fountain in Center of Koi Pond
  const pedGeo = new THREE.CylinderGeometry(0.45, 0.65, 1.35, 16);
  const basinGeo = new THREE.CylinderGeometry(1.35, 0.6, 0.35, 20);
  const topSpoutGeo = new THREE.ConeGeometry(0.55, 1.1, 16, 1, true);
  const sprayMat = new THREE.MeshPhysicalMaterial({ color: 0xdff7ff, transparent: true, opacity: 0.45, roughness: 0.05 });
  disposables.push(pedGeo, basinGeo, topSpoutGeo, sprayMat);

  const fPed = new THREE.Mesh(pedGeo, stoneMat);
  fPed.position.set(0, 0.68, -16.5);
  scene.add(fPed);
  const fBasin = new THREE.Mesh(basinGeo, stoneMat);
  fBasin.position.set(0, 1.35, -16.5);
  scene.add(fBasin);
  const fSpray = new THREE.Mesh(topSpoutGeo, sprayMat);
  fSpray.position.set(0, 2.05, -16.5);
  scene.add(fSpray);

  // Animated Golden & Crimson Koi Fish swimming smoothly inside the pond
  const koiGeo = new THREE.ConeGeometry(0.14, 0.56, 8);
  koiGeo.rotateX(Math.PI / 2);
  const koiOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.3 });
  const koiWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 });
  disposables.push(koiGeo, koiOrangeMat, koiWhiteMat);

  const koiList: Array<{ mesh: THREE.Mesh; radius: number; speed: number; phase: number }> = [];
  for (let i = 0; i < 7; i++) {
    const kMesh = new THREE.Mesh(koiGeo, i % 2 === 0 ? koiOrangeMat : koiWhiteMat);
    scene.add(kMesh);
    koiList.push({ mesh: kMesh, radius: 2.2 + (i % 3) * 0.85, speed: 0.45 + i * 0.08, phase: i * 1.1 });
  }

  // Surrounding Cypress / Olive Garden Hedge Trees
  const bushGeo = new THREE.SphereGeometry(2.6, 12, 10);
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2f5e32, roughness: 0.88 });
  disposables.push(bushGeo, bushMat);
  for (let bx = -32; bx <= 32; bx += 6.5) {
    const bush = new THREE.Mesh(bushGeo, bushMat);
    bush.position.set(bx, 1.8, -28 - (Math.abs(bx) % 5));
    bush.scale.set(1.1, 1.35, 1.1);
    scene.add(bush);
  }

  return (elapsed: number) => {
    fSpray.scale.y = 1 + Math.sin(elapsed * 6.0) * 0.06;
    for (let i = 0; i < koiList.length; i++) {
      const k = koiList[i];
      const ang = elapsed * k.speed + k.phase;
      const kx = Math.cos(ang) * k.radius;
      const kz = -16.5 + Math.sin(ang) * (k.radius * 0.85);
      k.mesh.position.set(kx, 0.07, kz);
      k.mesh.rotation.y = -ang;
    }
  };
}

/* -------------------------------------------------------------------------- */
/* Theme 4: Onyx & Flame (Teppanyaki & Open-Kitchen Theatre)                  */
/* -------------------------------------------------------------------------- */

function buildOnyxFlameEnvironment(
  scene: THREE.Scene,
  _lightingMode: 'primary' | 'secondary',
  maxAnisotropy: number,
  _isSoftwareGl: boolean,
  disposables: Array<{ dispose: () => void }>
): (elapsed: number) => void {
  // Charcoal Stone Floor & Dramatic Textured Walls
  const stoneTex = createCharcoalStoneTexture(maxAnisotropy);
  const floorGeo = new THREE.BoxGeometry(24, 0.3, 20);
  const floorMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.5, metalness: 0.15 });
  const wallGeo = new THREE.BoxGeometry(24, 5.4, 0.45);
  const sideWallGeo = new THREE.BoxGeometry(0.45, 5.4, 20);
  const wallMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.78, metalness: 0.08 });
  disposables.push(stoneTex, floorGeo, floorMat, wallGeo, sideWallGeo, wallMat);

  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0, -0.15, 0);
  floor.receiveShadow = true;
  scene.add(floor);

  const northWall = new THREE.Mesh(wallGeo, wallMat);
  northWall.position.set(0, 2.7, -9.8);
  scene.add(northWall);

  [-11.8, 11.8].forEach(wx => {
    const sw = new THREE.Mesh(sideWallGeo, wallMat);
    sw.position.set(wx, 2.7, 0);
    scene.add(sw);
  });

  // Central Live Teppanyaki Culinary Theatre Stage (at x=0, z=0.4)
  const stageGroup = new THREE.Group();
  stageGroup.position.set(0, 0, 0.4);

  const darkWalnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2417, roughness: 0.35, metalness: 0.1 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xc97342, metalness: 0.9, roughness: 0.2 });
  const grillSteelMat = new THREE.MeshStandardMaterial({
    color: 0x2c2927,
    emissive: 0xff5a1f,
    emissiveIntensity: 0.42,
    metalness: 0.75,
    roughness: 0.35
  });
  const flameRingMat = new THREE.MeshBasicMaterial({ color: 0xff7b29 });

  const baseGeo = new THREE.BoxGeometry(6.8, 0.95, 2.8);
  const searPlateGeo = new THREE.BoxGeometry(4.8, 0.08, 1.5);
  const hoodGeo = new THREE.CylinderGeometry(1.6, 3.2, 1.35, 4);
  hoodGeo.rotateY(Math.PI / 4);
  const chimneyGeo = new THREE.BoxGeometry(1.4, 2.2, 1.4);
  disposables.push(darkWalnutMat, copperMat, grillSteelMat, flameRingMat, baseGeo, searPlateGeo, hoodGeo, chimneyGeo);

  const stageBase = new THREE.Mesh(baseGeo, darkWalnutMat);
  stageBase.position.y = 0.48;
  stageGroup.add(stageBase);

  const searPlate = new THREE.Mesh(searPlateGeo, grillSteelMat);
  searPlate.position.y = 0.98;
  stageGroup.add(searPlate);

  const copperHood = new THREE.Mesh(hoodGeo, copperMat);
  copperHood.position.y = 3.25;
  stageGroup.add(copperHood);

  const chimney = new THREE.Mesh(chimneyGeo, copperMat);
  chimney.position.y = 4.9;
  stageGroup.add(chimney);

  const stageFireLight = new THREE.PointLight(0xff6b2b, 3.2, 14);
  stageFireLight.position.set(0, 1.85, 0);
  stageGroup.add(stageFireLight);

  // Stylized Master Chef Silhouette behind the teppanyaki grill
  const chefGroup = new THREE.Group();
  chefGroup.position.set(0, 0, 1.9);
  const bodyGeo = new THREE.CylinderGeometry(0.24, 0.28, 1.25, 12);
  const headGeo = new THREE.SphereGeometry(0.18, 12, 12);
  const toqueGeo = new THREE.CylinderGeometry(0.19, 0.16, 0.32, 12);
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a17a, roughness: 0.6 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.8 });
  disposables.push(bodyGeo, headGeo, toqueGeo, jacketMat, skinMat, hatMat);

  const torso = new THREE.Mesh(bodyGeo, jacketMat);
  torso.position.y = 0.72;
  chefGroup.add(torso);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.y = 1.52;
  chefGroup.add(head);
  const hat = new THREE.Mesh(toqueGeo, hatMat);
  hat.position.y = 1.76;
  chefGroup.add(hat);
  stageGroup.add(chefGroup);

  // Dramatic Copper Pendant Spotlights
  const pendantGeo = new THREE.ConeGeometry(0.24, 0.28, 16, 1, true);
  const bulbGeo = new THREE.SphereGeometry(0.07, 8, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd394 });
  disposables.push(pendantGeo, bulbGeo, bulbMat);
  for (let px = -7.5; px <= 7.5; px += 3.75) {
    const pShade = new THREE.Mesh(pendantGeo, copperMat);
    pShade.position.set(px, 3.4, -4.5);
    scene.add(pShade);
    const pBulb = new THREE.Mesh(bulbGeo, bulbMat);
    pBulb.position.set(px, 3.28, -4.5);
    scene.add(pBulb);
  }

  // Rising Steam & Glowing Ember Particles over the Teppanyaki Stage
  const particleCount = 48;
  const positions = new Float32Array(particleCount * 3);
  const phases = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = ((i * 19) % 40) * 0.1 - 2.0;
    positions[i * 3 + 1] = 1.05 + (i % 10) * 0.18;
    positions[i * 3 + 2] = ((i * 7) % 10) * 0.1 - 0.5;
    phases[i] = i * 0.37;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xff9f59,
    size: 0.11,
    transparent: true,
    opacity: 0.78
  });
  disposables.push(particleGeo, particleMat);
  const particles = new THREE.Points(particleGeo, particleMat);
  stageGroup.add(particles);

  scene.add(stageGroup);

  return (elapsed: number) => {
    grillSteelMat.emissiveIntensity = 0.38 + Math.sin(elapsed * 3.8) * 0.12;
    stageFireLight.intensity = 3.0 + Math.sin(elapsed * 5.2) * 0.45;
    chefGroup.position.x = Math.sin(elapsed * 0.9) * 1.1;

    const attr = particleGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < particleCount; i++) {
      const cycle = ((elapsed * 0.85 + phases[i]) % 1.8) / 1.8;
      arr[i * 3 + 1] = 1.05 + cycle * 1.95;
      arr[i * 3] += Math.sin(elapsed * 2 + phases[i]) * 0.002;
    }
    attr.needsUpdate = true;
  };
}

/* -------------------------------------------------------------------------- */
/* Unified Multi-Venue Scene Orchestrator                                     */
/* -------------------------------------------------------------------------- */

export function buildMultiVenueRestaurantScene(
  scene: THREE.Scene,
  restaurant: Restaurant,
  selectedTableId: string | null,
  lightingMode: 'primary' | 'secondary',
  maxAnisotropy: number,
  isSoftwareGl: boolean
): MultiVenueSceneAssets {
  const theme = resolveRestaurantThemeConfig(restaurant);
  const disposables: Array<{ dispose: () => void }> = [];

  // Dynamic Horizon Fog & Sky Dome matching Restaurant Theme
  const fogHex =
    theme.themeId === 'lakeside-pavilion'
      ? lightingMode === 'primary'
        ? 0xd9a173
        : 0x1a2232
      : theme.themeId === 'rooftop-skyline'
      ? lightingMode === 'primary'
        ? 0x161d34
        : 0x070a14
      : theme.themeId === 'botanica-glasshouse'
      ? lightingMode === 'primary'
        ? 0xdce8d5
        : 0x20302a
      : 0x121012;

  scene.background = new THREE.Color(fogHex);
  scene.fog = new THREE.FogExp2(fogHex, theme.themeId === 'onyx-flame' ? 0.014 : 0.0052);

  const skyTex = createVenueSkyTexture(theme.skyMode, lightingMode);
  const skyGeo = new THREE.SphereGeometry(210, 32, 20);
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
  disposables.push(skyTex, skyGeo, skyMat);
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  // Calibrated Three-Point Lighting Rig
  const hemiSky =
    theme.themeId === 'botanica-glasshouse'
      ? 0xcbe8ff
      : theme.themeId === 'rooftop-skyline'
      ? 0x4b5f92
      : theme.themeId === 'onyx-flame'
      ? 0x3b3533
      : 0x89b4e0;
  const hemiLight = new THREE.HemisphereLight(hemiSky, 0x261d17, theme.themeId === 'onyx-flame' ? 0.48 : 0.82);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(
    new THREE.Color(theme.lightingColorHex),
    theme.themeId === 'rooftop-skyline' ? 1.1 : theme.themeId === 'onyx-flame' ? 1.2 : 1.95
  );
  sunLight.position.set(-16, 20, -45);
  sunLight.target.position.set(0, 0, 0);
  scene.add(sunLight.target);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 95;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -18;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
  }
  scene.add(sunLight);

  const interiorFill = new THREE.PointLight(
    theme.themeId === 'onyx-flame' ? 0xff924c : 0xffd7a1,
    1.35,
    34,
    1.4
  );
  interiorFill.position.set(0, 5.2, 0);
  scene.add(interiorFill);

  // Build Venue-Specific Architecture & Exterior World
  let updateAtmosphere: (elapsed: number) => void;
  if (theme.themeId === 'rooftop-skyline') {
    updateAtmosphere = buildSkylineEmberEnvironment(scene, lightingMode, maxAnisotropy, isSoftwareGl, disposables);
  } else if (theme.themeId === 'botanica-glasshouse') {
    updateAtmosphere = buildBotanicaEnvironment(scene, lightingMode, maxAnisotropy, isSoftwareGl, disposables);
  } else if (theme.themeId === 'onyx-flame') {
    updateAtmosphere = buildOnyxFlameEnvironment(scene, lightingMode, maxAnisotropy, isSoftwareGl, disposables);
  } else {
    updateAtmosphere = buildLakesideEnvironment(scene, lightingMode, maxAnisotropy, isSoftwareGl, disposables);
  }

  // Assemble Multi-Part Dining Tables with Status Rim Halos
  const firePitFlames: THREE.Mesh[] = [];
  const tableEntries: Table3DEntry[] = [];
  restaurant.tables.forEach((tbl, idx) => {
    let pos: THREE.Vector3;
    if (tbl.position3D) {
      pos = new THREE.Vector3(tbl.position3D.x, 0, tbl.position3D.z);
    } else if (tbl.section === 'Outdoor Patio' && theme.themeId === 'lakeside-pavilion') {
      pos = new THREE.Vector3(14.5 + (idx % 2) * 3.5, 0, -5 + Math.floor(idx / 2) * 4.5);
    } else {
      const cols = 4;
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      pos = new THREE.Vector3(-7.2 + col * 4.8, 0, -5.8 + row * 4.4);
    }

    const entry = buildCompositeTableForVenue(
      tbl,
      pos,
      theme,
      tbl.id === selectedTableId,
      isSoftwareGl,
      disposables,
      firePitFlames
    );
    scene.add(entry.group);
    tableEntries.push(entry);
  });

  // Venue-specific Camera Presets
  const cameraPresets =
    theme.themeId === 'rooftop-skyline'
      ? {
          overview: { pos: [0, 13.5, 16.5] as [number, number, number], target: [0, 0.8, -3.5] as [number, number, number], label: 'Rooftop Overview' },
          focal: { pos: [0, 4.4, 2.8] as [number, number, number], target: [0, 1.5, -24] as [number, number, number], label: 'City Skyline Edge' },
          lounge: { pos: [-9.5, 5.2, 6.2] as [number, number, number], target: [0, 1.0, -1.2] as [number, number, number], label: 'Fire-Pit Lounges' },
          chef: { pos: [8.5, 4.8, 1.0] as [number, number, number], target: [0, 1.4, 8.5] as [number, number, number], label: 'Velvet Bar' }
        }
      : theme.themeId === 'botanica-glasshouse'
      ? {
          overview: { pos: [0, 12.8, 15.8] as [number, number, number], target: [0, 0.8, -4.0] as [number, number, number], label: 'Conservatory Plan' },
          focal: { pos: [0, 4.2, -1.0] as [number, number, number], target: [0, 1.0, -16.5] as [number, number, number], label: 'Koi Courtyard' },
          lounge: { pos: [9.5, 5.0, 5.5] as [number, number, number], target: [-2, 1.2, -1.5] as [number, number, number], label: 'Olive Grove' },
          chef: { pos: [-9.0, 4.8, 5.0] as [number, number, number], target: [2, 1.4, -3.0] as [number, number, number], label: 'Iron Arches' }
        }
      : theme.themeId === 'onyx-flame'
      ? {
          overview: { pos: [0, 11.5, 14.5] as [number, number, number], target: [0, 0.9, 0] as [number, number, number], label: 'Theatre Overview' },
          focal: { pos: [0, 3.6, -6.5] as [number, number, number], target: [0, 1.2, 0.4] as [number, number, number], label: 'Teppanyaki Stage' },
          lounge: { pos: [-9.5, 4.5, 4.5] as [number, number, number], target: [0, 1.2, 0.4] as [number, number, number], label: 'Walnut Counter' },
          chef: { pos: [8.5, 4.2, 5.8] as [number, number, number], target: [0, 1.3, 1.2] as [number, number, number], label: 'Chef Plating' }
        }
      : {
          overview: { pos: [0, 14.5, 16.5] as [number, number, number], target: [2.5, 0.5, -3.5] as [number, number, number], label: 'Floor Overview' },
          focal: { pos: [0.5, 5.2, 3.8] as [number, number, number], target: [0.5, 1.5, -18] as [number, number, number], label: 'Window Line' },
          lounge: { pos: [21.5, 6.2, 9.5] as [number, number, number], target: [13.5, 1.2, -5.0] as [number, number, number], label: 'Sunset Patio' },
          chef: { pos: [-3.0, 5.5, -1.5] as [number, number, number], target: [-3.0, 1.2, 7.6] as [number, number, number], label: "Chef's Counter" }
        };

  return {
    theme,
    disposables,
    tableEntries,
    sunLight,
    hemiLight,
    skyMesh,
    cameraPresets,
    update: (elapsed: number, _delta: number) => {
      updateAtmosphere(elapsed);
      for (let i = 0; i < firePitFlames.length; i++) {
        const f = firePitFlames[i];
        const flicker = 0.9 + Math.sin(elapsed * 9 + i * 2) * 0.18;
        f.scale.set(1, flicker, 1);
      }
      for (let i = 0; i < tableEntries.length; i++) {
        const entry = tableEntries[i];
        if (entry.table.id === selectedTableId) {
          entry.candleLight.intensity = 1.2 + Math.sin(elapsed * 5 + i) * 0.15;
          const s = 1 + Math.sin(elapsed * 3.5) * 0.04;
          entry.haloMesh.scale.set(s, s, s);
        }
      }
    }
  };
}
