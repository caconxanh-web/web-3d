import * as THREE from 'three';
import type { TropismExpId } from '../data/plant-tropism';

export interface TropismSimState {
  expId: TropismExpId;
  progress: number; // 0..1 (mapped to days or hours)
  showOverlays: boolean;
  // Experiment-specific controls
  lightSide: 'right' | 'left' | 'closed';
  chemMode: 'mineral' | 'toxic' | 'control';
  gravityMode: '0' | '90' | '180' | 'clinostat';
  mimosaState: number; // 0 open .. 1 folded
  flytrapState: number; // 0 open .. 1 closed
  wavePulse: number; // 0..1 animated pulse ring
}

export interface TropismMetrics {
  metric1: string;
  metric2: string;
  timeText: string;
}

export interface CameraPreset {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: readonly CameraPreset[] = [
  { label: 'Toàn cảnh', position: [0, 2.6, 8.6], target: [0, 1.0, 0] },
  { label: 'Mặt sau', position: [0, 2.6, -8.6], target: [0, 1.0, 0] },
  { label: 'Trên xuống', position: [0, 9.2, 1.8], target: [0, 0.8, 0] },
  { label: 'Nghiêng 3D', position: [6.2, 4.2, 6.2], target: [0, 1.0, 0] },
  { label: 'Cận cảnh', position: [0, 2.0, 4.8], target: [0, 1.2, 0] },
  { label: 'Dưới lên', position: [0, 0.4, 7.6], target: [0, 1.8, 0] },
];

export interface TropismSceneHandle {
  group: THREE.Group;
  update: (state: TropismSimState, elapsedSec: number) => TropismMetrics;
  dispose: () => void;
}

function createPot(radiusTop = 0.72, radiusBot = 0.52, height = 0.9): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: '#c27b52', roughness: 0.75 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#a8643e', roughness: 0.7 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.95 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBot, height, 24), potMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop + 0.08, radiusTop + 0.06, 0.14, 24),
    rimMat,
  );
  rim.position.y = height - 0.04;

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop - 0.04, radiusTop - 0.04, 0.08, 24),
    soilMat,
  );
  soil.position.y = height - 0.05;

  g.add(body, rim, soil);
  return g;
}

function createGlassBox(w: number, h: number, d: number, opacity = 0.16): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#e2f1f8',
    transparent: true,
    opacity,
    roughness: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const box = new THREE.Mesh(geo, mat);
  box.position.y = h / 2;

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: '#64748b', transparent: true, opacity: 0.55 }),
  );
  edges.position.y = h / 2;

  g.add(box, edges);
  return g;
}

function createCurvedStem(
  bendAngleRad: number,
  height: number,
  segments = 16,
  color = '#22c55e',
): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = bendAngleRad * Math.pow(t, 1.35);
    const x = Math.sin(angle) * height * t * 0.68;
    const y = Math.cos(angle) * height * t;
    pts.push(new THREE.Vector3(x, y, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, 0.055, 10, false);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.55 });
  return new THREE.Mesh(geo, mat);
}

function createLeafPair(color = '#16a34a'): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.28, 12, 10);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });

  const left = new THREE.Mesh(geo, mat);
  left.scale.set(1.2, 0.25, 0.65);
  left.position.set(-0.26, 0.05, 0);
  left.rotation.z = 0.28;

  const right = new THREE.Mesh(geo, mat);
  right.scale.set(1.2, 0.25, 0.65);
  right.position.set(0.26, 0.05, 0);
  right.rotation.z = -0.28;

  g.add(left, right);
  return g;
}

function createRootCurve(
  bendX: number,
  length: number,
  color = '#e7d5b8',
): THREE.Mesh {
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bendX * 0.25, -length * 0.35, 0.02),
    new THREE.Vector3(bendX * 0.72, -length * 0.72, -0.02),
    new THREE.Vector3(bendX, -length, 0),
  ];
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.04, 8, false);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  return new THREE.Mesh(geo, mat);
}

function createAuxinDots(count: number, color = '#f59e0b'): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.05, 10, 8);
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    g.add(m);
  }
  return g;
}

function disposeGroup(group: THREE.Group): void {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      geos.add(obj.geometry);
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      list.forEach((m) => mats.add(m));
    }
  });
  geos.forEach((g) => g.dispose());
  mats.forEach((m) => m.dispose());
  group.clear();
}

export function buildTropismScene(expId: TropismExpId): TropismSceneHandle {
  const group = new THREE.Group();

  // Shared laboratory table
  const tableGeo = new THREE.BoxGeometry(9.6, 0.28, 4.4);
  const tableMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.65 });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.y = -0.14;
  table.receiveShadow = true;
  group.add(table);

  if (expId === 'huong-sang') {
    const leftGroup = new THREE.Group();
    leftGroup.position.set(-2.0, 0, 0);
    leftGroup.add(createGlassBox(2.2, 3.0, 2.0, 0.12), createPot(0.68, 0.5, 0.85));

    const rightGroup = new THREE.Group();
    rightGroup.position.set(2.0, 0, 0);
    rightGroup.add(createGlassBox(2.2, 3.0, 2.0, 0.2), createPot(0.68, 0.5, 0.85));

    // Dynamic plants container
    const leftPlant = new THREE.Group();
    leftPlant.position.y = 0.84;
    const rightPlant = new THREE.Group();
    rightPlant.position.y = 0.84;
    leftGroup.add(leftPlant);
    rightGroup.add(rightPlant);

    // Light rays overlay
    const topLight = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 2.2, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    topLight.position.set(0, 2.1, 0);
    leftGroup.add(topLight);

    const sideLight = new THREE.Mesh(
      new THREE.ConeGeometry(0.85, 2.3, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    rightGroup.add(sideLight);

    const auxinDots = createAuxinDots(12, '#f97316');
    rightPlant.add(auxinDots);

    group.add(leftGroup, rightGroup);

    let lastKey = '';
    return {
      group,
      update(state, elapsed) {
        const day = state.progress * 5;
        const height = 0.65 + state.progress * 1.15;
        const maxBendDeg = state.lightSide === 'closed' ? 4 : 52;
        const dir = state.lightSide === 'left' ? -1 : state.lightSide === 'right' ? 1 : 0;
        const bendDeg = maxBendDeg * state.progress * dir;
        const bendRad = (bendDeg * Math.PI) / 180;

        topLight.visible = state.showOverlays;
        sideLight.visible = state.showOverlays && state.lightSide !== 'closed';
        if (state.lightSide === 'right') {
          sideLight.position.set(0.65, 1.85, 0);
          sideLight.rotation.z = -Math.PI / 3;
        } else {
          sideLight.position.set(-0.65, 1.85, 0);
          sideLight.rotation.z = Math.PI / 3;
        }
        auxinDots.visible = state.showOverlays && state.lightSide !== 'closed';

        const key = `${Math.round(state.progress * 60)}-${state.lightSide}`;
        if (key !== lastKey) {
          lastKey = key;
          // Rebuild curved stems cleanly
          leftPlant.children.slice().forEach((c) => {
            if (c !== auxinDots) leftPlant.remove(c);
          });
          rightPlant.children.slice().forEach((c) => {
            if (c !== auxinDots) rightPlant.remove(c);
          });

          const lStem = createCurvedStem(0, height, 16, '#22c55e');
          const lLeaves = createLeafPair('#16a34a');
          lLeaves.position.set(0, height, 0);
          leftPlant.add(lStem, lLeaves);

          const rStem = createCurvedStem(bendRad, height, 16, '#22c55e');
          const rLeaves = createLeafPair('#16a34a');
          const tipAngle = bendRad;
          rLeaves.position.set(
            Math.sin(tipAngle) * height * 0.68,
            Math.cos(tipAngle) * height,
            0,
          );
          rLeaves.rotation.z = -tipAngle * 0.85;
          rightPlant.add(rStem, rLeaves);
        }

        // Animate Auxin dots along shaded side
        auxinDots.children.forEach((dot, i) => {
          const t = (i / auxinDots.children.length + elapsed * 0.14) % 1;
          const ang = bendRad * Math.pow(t, 1.35);
          const shadeOffset = -dir * 0.12;
          dot.position.set(
            Math.sin(ang) * height * t * 0.68 + shadeOffset,
            Math.cos(ang) * height * t,
            0.09,
          );
        });

        const darkPct = state.lightSide === 'closed' ? 50 : Math.round(50 + state.progress * 28);
        const lightPct = 100 - darkPct;

        return {
          metric1: `0.0° / ${Math.abs(bendDeg).toFixed(1)}°`,
          metric2: `${darkPct}% / ${lightPct}%`,
          timeText: `Ngày ${day.toFixed(1)} / 5.0`,
        };
      },
      dispose: () => disposeGroup(group),
    };
  }

  if (expId === 'huong-hoa' || expId === 'huong-nuoc') {
    const isWater = expId === 'huong-nuoc';
    const leftGroup = new THREE.Group();
    leftGroup.position.set(-2.0, 0, 0);
    const rightGroup = new THREE.Group();
    rightGroup.position.set(2.0, 0, 0);

    const tankGeo = new THREE.BoxGeometry(2.3, 1.9, 1.2);
    const soilMat = new THREE.MeshStandardMaterial({
      color: '#a18065',
      transparent: true,
      opacity: 0.72,
      roughness: 0.95,
    });
    leftGroup.add(createGlassBox(2.4, 2.0, 1.3, 0.14));
    const lSoil = new THREE.Mesh(tankGeo, soilMat);
    lSoil.position.y = 0.96;
    leftGroup.add(lSoil);

    rightGroup.add(createGlassBox(2.4, 2.0, 1.3, 0.14));
    const rSoil = new THREE.Mesh(tankGeo, soilMat);
    rSoil.position.y = 0.96;
    rightGroup.add(rSoil);

    // Chemical / porous water pot on right edge of right tank
    const stimulusMesh = new THREE.Mesh(
      isWater
        ? new THREE.CylinderGeometry(0.28, 0.22, 0.95, 18)
        : new THREE.SphereGeometry(0.32, 18, 14),
      new THREE.MeshStandardMaterial({
        color: isWater ? '#38bdf8' : '#a855f7',
        transparent: true,
        opacity: 0.85,
        roughness: 0.3,
      }),
    );
    stimulusMesh.position.set(0.75, 1.22, 0.1);
    rightGroup.add(stimulusMesh);

    // Diffusion aura ring
    const aura = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 20, 16),
      new THREE.MeshBasicMaterial({
        color: isWater ? '#38bdf8' : '#a855f7',
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    );
    aura.position.copy(stimulusMesh.position);
    rightGroup.add(aura);

    const lPlant = new THREE.Group();
    lPlant.position.y = 1.9;
    const rPlant = new THREE.Group();
    rPlant.position.y = 1.9;
    leftGroup.add(lPlant, );
    rightGroup.add(rPlant);
    group.add(leftGroup, rightGroup);

    let lastKey = '';
    return {
      group,
      update(state, elapsed) {
        const day = state.progress * 10;
        const rootLen = 0.35 + state.progress * 1.1;
        const mode = isWater ? 'mineral' : state.chemMode;
        const bendDir = mode === 'mineral' ? 1 : mode === 'toxic' ? -1 : 0;
        const bendX = bendDir * state.progress * 0.72;

        aura.visible = state.showOverlays && mode !== 'control';
        stimulusMesh.visible = mode !== 'control';
        if (!isWater) {
          const col = mode === 'toxic' ? '#ef4444' : '#a855f7';
          (stimulusMesh.material as THREE.MeshStandardMaterial).color.set(col);
          (aura.material as THREE.MeshBasicMaterial).color.set(col);
        }
        const pulse = 1 + Math.sin(elapsed * 2.4) * 0.12;
        aura.scale.setScalar(pulse);

        const key = `${Math.round(state.progress * 50)}-${mode}`;
        if (key !== lastKey) {
          lastKey = key;
          lPlant.clear();
          rPlant.clear();

          // Control plant
          const lStem = createCurvedStem(0, 0.55 + state.progress * 0.45, 10, '#22c55e');
          const lLeaf = createLeafPair('#16a34a');
          lLeaf.position.y = 0.55 + state.progress * 0.45;
          lPlant.add(lStem, lLeaf, createRootCurve(0, rootLen));
          lPlant.add(createRootCurve(-0.18, rootLen * 0.65));
          lPlant.add(createRootCurve(0.18, rootLen * 0.65));

          // Experiment plant
          const rStem = createCurvedStem(0, 0.55 + state.progress * 0.45, 10, '#22c55e');
          const rLeaf = createLeafPair('#16a34a');
          rLeaf.position.y = 0.55 + state.progress * 0.45;
          rPlant.add(rStem, rLeaf, createRootCurve(bendX, rootLen, isWater ? '#bae6fd' : '#fde68a'));
          rPlant.add(createRootCurve(bendX * 0.65 - 0.15, rootLen * 0.65));
          rPlant.add(createRootCurve(bendX * 0.85 + 0.15, rootLen * 0.72));
        }

        const angleDeg = Math.round(Math.abs(bendX) * 48);
        return {
          metric1: `${(rootLen * 2.4).toFixed(1)} cm • ${bendDir >= 0 ? '+' : '-'}${angleDeg}°`,
          metric2: isWater
            ? 'Hướng nước dương (+)'
            : mode === 'mineral'
              ? 'Hướng hóa dương (+)'
              : mode === 'toxic'
                ? 'Hướng hóa âm (-)'
                : 'Mọc thẳng (ĐC)',
          timeText: `Ngày ${day.toFixed(1)} / 10.0`,
        };
      },
      dispose: () => disposeGroup(group),
    };
  }

  if (expId === 'huong-trong-luc') {
    const leftGroup = new THREE.Group();
    leftGroup.position.set(-2.1, 0, 0);
    leftGroup.add(createGlassBox(2.0, 2.0, 1.2, 0.16));

    const lSoil = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.85, 1.1),
      new THREE.MeshStandardMaterial({ color: '#a18065', transparent: true, opacity: 0.6 }),
    );
    lSoil.position.y = 0.94;
    leftGroup.add(lSoil);

    const lPlant = new THREE.Group();
    lPlant.position.set(0, 1.85, 0);
    leftGroup.add(lPlant);

    // Right: rotatable frame (clinostat stand)
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 1.6, 12),
      new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.5, roughness: 0.4 }),
    );
    stand.position.set(2.1, 0.8, -0.75);
    group.add(stand);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(2.1, 1.55, 0);
    const rBox = createGlassBox(1.9, 1.9, 1.1, 0.16);
    rBox.position.y = -0.95;
    const rSoil = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.75, 1.0),
      new THREE.MeshStandardMaterial({ color: '#a18065', transparent: true, opacity: 0.6 }),
    );
    rightPivot.add(rBox, rSoil);

    const rPlant = new THREE.Group();
    rPlant.position.set(0, 0.88, 0);
    rightPivot.add(rPlant);

    // Gravity arrows overlay
    const gArrowL = new THREE.ArrowHelper(
      new THREE.Vector3(0, -1, 0),
      new THREE.Vector3(-3.35, 2.5, 0),
      1.6,
      0x10b981,
    );
    const gArrowR = new THREE.ArrowHelper(
      new THREE.Vector3(0, -1, 0),
      new THREE.Vector3(3.45, 2.5, 0),
      1.6,
      0x10b981,
    );
    group.add(leftGroup, rightPivot, gArrowL, gArrowR);

    let lastKey = '';
    return {
      group,
      update(state, elapsed) {
        const day = state.progress * 5;
        gArrowL.visible = state.showOverlays;
        gArrowR.visible = state.showOverlays;

        if (state.gravityMode === 'clinostat') {
          rightPivot.rotation.z = elapsed * 1.1;
        } else {
          const deg = Number(state.gravityMode);
          rightPivot.rotation.z = (-deg * Math.PI) / 180;
        }

        const key = `${Math.round(state.progress * 40)}-${state.gravityMode}`;
        if (key !== lastKey) {
          lastKey = key;
          lPlant.clear();
          rPlant.clear();

          const h = 0.45 + state.progress * 0.65;
          const lStem = createCurvedStem(0, h, 10, '#22c55e');
          const lLeaf = createLeafPair('#16a34a');
          lLeaf.position.y = h;
          lPlant.add(lStem, lLeaf, createRootCurve(0, h * 1.1));

          const stemBend =
            state.gravityMode === '90'
              ? -state.progress * 1.15
              : state.gravityMode === '180'
                ? state.progress * 1.85
                : 0;
          const rootBend =
            state.gravityMode === '90'
              ? -state.progress * 0.55
              : state.gravityMode === '180'
                ? state.progress * 0.75
                : 0;

          const rStem = createCurvedStem(stemBend, h, 14, '#22c55e');
          const rLeaf = createLeafPair('#16a34a');
          rLeaf.position.set(Math.sin(stemBend) * h * 0.68, Math.cos(stemBend) * h, 0);
          rLeaf.rotation.z = -stemBend * 0.8;
          rPlant.add(rStem, rLeaf, createRootCurve(rootBend, h * 1.1));
        }

        const stemDeg =
          state.gravityMode === '90'
            ? Math.round(state.progress * 68)
            : state.gravityMode === '180'
              ? Math.round(state.progress * 110)
              : 0;
        return {
          metric1: `Thân +${stemDeg}° / Rễ -${Math.round(stemDeg * 0.75)}°`,
          metric2: state.gravityMode === 'clinostat' ? '50% / 50% (Clinostat)' : '68% / 32%',
          timeText: `Ngày ${day.toFixed(1)} / 5.0`,
        };
      },
      dispose: () => disposeGroup(group),
    };
  }

  if (expId === 'huong-tiep-xuc') {
    const expGroup = new THREE.Group();
    expGroup.position.set(-1.6, 0, 0);
    expGroup.add(createPot(0.68, 0.5, 0.85));

    // Bamboo pole
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 3.6, 14),
      new THREE.MeshStandardMaterial({ color: '#c2a679', roughness: 0.8 }),
    );
    pole.position.set(0.18, 2.25, 0);
    expGroup.add(pole);

    const ctrlGroup = new THREE.Group();
    ctrlGroup.position.set(1.8, 0, 0);
    ctrlGroup.add(createPot(0.68, 0.5, 0.85));

    const vineHolder = new THREE.Group();
    vineHolder.position.y = 0.85;
    expGroup.add(vineHolder);

    const ctrlHolder = new THREE.Group();
    ctrlHolder.position.y = 0.85;
    ctrlGroup.add(ctrlHolder);

    group.add(expGroup, ctrlGroup);

    let lastKey = -1;
    return {
      group,
      update(state) {
        const day = state.progress * 10;
        const key = Math.round(state.progress * 50) + (state.showOverlays ? 1000 : 0);
        if (key !== lastKey) {
          lastKey = key;
          vineHolder.clear();
          ctrlHolder.clear();

          // Helical climbing vine wrapping around the bamboo pole
          const turns = 0.4 + state.progress * 2.4;
          const totalH = 0.7 + state.progress * 2.2;
          const pts: THREE.Vector3[] = [];
          const segs = 48;
          for (let i = 0; i <= segs; i++) {
            const t = i / segs;
            const ang = t * turns * Math.PI * 2;
            const r = 0.16;
            pts.push(new THREE.Vector3(0.18 + Math.cos(ang) * r, t * totalH, Math.sin(ang) * r));
          }
          const vine = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.048, 8, false),
            new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.55 }),
          );
          vineHolder.add(vine);

          // Auxin highlight dots along outer face of tendril
          if (state.showOverlays) {
            const dots = createAuxinDots(10, '#facc15');
            dots.children.forEach((d, idx) => {
              const t = (idx + 0.5) / 10;
              const ang = t * turns * Math.PI * 2;
              d.position.set(0.18 + Math.cos(ang) * 0.24, t * totalH, Math.sin(ang) * 0.24);
            });
            vineHolder.add(dots);
          }

          // Control plant without support pole bends low
          const cStem = createCurvedStem(0.25 + state.progress * 0.2, 0.65 + state.progress * 0.9, 14, '#22c55e');
          const cLeaf = createLeafPair('#16a34a');
          cLeaf.position.set(0.25 * (0.65 + state.progress * 0.9), 0.6 + state.progress * 0.85, 0);
          ctrlHolder.add(cStem, cLeaf);
        }

        const turns = (0.4 + state.progress * 2.4).toFixed(1);
        return {
          metric1: `${turns} vòng`,
          metric2: state.progress > 0.25 ? 'Auxin cao — Dãn dài nhanh' : 'Đang tìm giá thể',
          timeText: `Ngày ${day.toFixed(1)} / 10.0`,
        };
      },
      dispose: () => disposeGroup(group),
    };
  }

  if (expId === 'trinh-nu') {
    const pot = createPot(1.15, 0.85, 1.05);
    group.add(pot);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 1.65, 12),
      new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.6 }),
    );
    stem.position.y = 1.75;
    group.add(stem);

    // Pink fluffy Mimosa flowers
    const flowerGeo = new THREE.SphereGeometry(0.2, 16, 12);
    const flowerMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.85 });
    for (const [fx, fy, fz] of [
      [-0.35, 2.75, 0.1],
      [0.25, 2.95, -0.15],
      [0.0, 2.6, 0.35],
    ]) {
      const f = new THREE.Mesh(flowerGeo, flowerMat);
      f.position.set(fx, fy, fz);
      group.add(f);
    }

    // 4 compound branches that droop when touched
    const branches: { pivot: THREE.Group; baseRotZ: number; leaflets: THREE.Mesh[] }[] = [];
    const leafletGeo = new THREE.SphereGeometry(0.11, 8, 6);
    const leafletMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.5 });

    for (let b = 0; b < 4; b++) {
      const pivot = new THREE.Group();
      const angleY = (b / 4) * Math.PI * 2 + 0.4;
      pivot.position.set(0, 1.55 + (b % 2) * 0.45, 0);
      pivot.rotation.y = angleY;

      const rachis = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.03, 1.55, 8),
        new THREE.MeshStandardMaterial({ color: '#65a30d' }),
      );
      rachis.rotation.z = -Math.PI / 2;
      rachis.position.x = 0.78;
      pivot.add(rachis);

      const leaflets: THREE.Mesh[] = [];
      for (let i = 0; i < 6; i++) {
        for (const side of [-1, 1]) {
          const lf = new THREE.Mesh(leafletGeo, leafletMat);
          lf.scale.set(1.4, 0.25, 0.65);
          lf.position.set(0.32 + i * 0.21, 0.04, side * 0.18);
          pivot.add(lf);
          leaflets.push(lf);
        }
      }
      group.add(pivot);
      branches.push({ pivot, baseRotZ: 0.18, leaflets });
    }

    // Ion dots overlay
    const ions = createAuxinDots(12, '#38bdf8');
    ions.position.y = 1.7;
    group.add(ions);

    return {
      group,
      update(state, elapsed) {
        const fold = state.mimosaState;
        branches.forEach(({ pivot, baseRotZ, leaflets }) => {
          pivot.rotation.z = baseRotZ - fold * 0.78;
          leaflets.forEach((lf, idx) => {
            const side = idx % 2 === 0 ? -1 : 1;
            lf.rotation.x = side * fold * 0.95;
          });
        });

        ions.visible = state.showOverlays;
        ions.children.forEach((dot, i) => {
          const a = (i / 12) * Math.PI * 2 + elapsed * 1.4;
          const r = 0.22 + fold * 0.45;
          dot.position.set(Math.cos(a) * r, Math.sin(elapsed * 3 + i) * 0.15, Math.sin(a) * r);
        });

        return {
          metric1: fold > 0.5 ? 'Đang cụp lá khép' : 'Trạng thái cân bằng',
          metric2: fold > 0.5 ? 'Mất nước → Giảm sức trương' : 'Căng nước — Mở đều',
          timeText: fold > 0.5 ? 'Đã kích thích cơ học' : 'Sẵn sàng chạm lá',
        };
      },
      dispose: () => disposeGroup(group),
    };
  }

  if (expId === 'bat-ruoi') {
    const pot = createPot(1.3, 0.95, 1.0);
    group.add(pot);

    const jaws: { left: THREE.Group; right: THREE.Group }[] = [];
    const jawColors = { outer: '#84cc16', inner: '#ec4899' };

    for (let i = 0; i < 3; i++) {
      const trap = new THREE.Group();
      const ang = (i / 3) * Math.PI * 2 + 0.3;
      trap.position.set(Math.cos(ang) * 0.52, 1.42 + (i === 0 ? 0.28 : 0), Math.sin(ang) * 0.42);
      trap.rotation.y = -ang + Math.PI / 2;

      // Stalk
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.72, 10),
        new THREE.MeshStandardMaterial({ color: '#65a30d' }),
      );
      stalk.position.y = -0.35;
      trap.add(stalk);

      // Left and right hinged jaw halves
      const makeHalf = (side: -1 | 1) => {
        const pivot = new THREE.Group();
        const outer = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 18, 12, 0, Math.PI, 0, Math.PI * 0.5),
          new THREE.MeshStandardMaterial({ color: jawColors.outer, side: THREE.DoubleSide }),
        );
        outer.scale.set(1.2, 0.55, 0.85);
        outer.rotation.x = Math.PI;
        pivot.add(outer);

        const inner = new THREE.Mesh(
          new THREE.CircleGeometry(0.52, 18, 0, Math.PI),
          new THREE.MeshStandardMaterial({ color: jawColors.inner, side: THREE.DoubleSide }),
        );
        inner.rotation.x = -Math.PI / 2;
        inner.scale.set(1.15, 0.75, 1);
        pivot.add(inner);

        // Teeth spikes along edge
        const toothGeo = new THREE.ConeGeometry(0.025, 0.24, 6);
        const toothMat = new THREE.MeshStandardMaterial({ color: '#a3e635' });
        for (let t = 0; t < 7; t++) {
          const tooth = new THREE.Mesh(toothGeo, toothMat);
          const a = (t / 6) * Math.PI;
          tooth.position.set(Math.cos(a) * 0.58, 0.1, Math.sin(a) * 0.35 * side);
          tooth.rotation.x = side * 0.35;
          pivot.add(tooth);
        }

        pivot.rotation.x = side * 0.55;
        return pivot;
      };

      const left = makeHalf(-1);
      const right = makeHalf(1);
      trap.add(left, right);
      group.add(trap);
      jaws.push({ left, right });
    }

    // Signal wave ring
    const waveRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.04, 8, 36),
      new THREE.MeshBasicMaterial({ color: '#f43f5e', transparent: true, opacity: 0.7 }),
    );
    waveRing.rotation.x = Math.PI / 2;
    waveRing.position.y = 1.6;
    group.add(waveRing);

    return {
      group,
      update(state, elapsed) {
        const closed = state.flytrapState;
        jaws.forEach(({ left, right }) => {
          left.rotation.x = -(0.95 - closed * 0.88);
          right.rotation.x = 0.95 - closed * 0.88;
        });

        waveRing.visible = state.showOverlays && closed > 0.05;
        const p = (elapsed * 1.4) % 1;
        waveRing.scale.setScalar(0.6 + p * 1.25);
        (waveRing.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.8;

        return {
          metric1: closed > 0.5 ? 'Đã sập chặt con mồi' : 'Đang mở sẵn sàng',
          metric2: 'Lan truyền dạng sóng',
          timeText: closed > 0.5 ? 'Đã kích thích lông cảm giác' : 'Chờ côn trùng chạm bẫy',
        };
      },
      dispose: () => disposeGroup(group),
    };
  }

  // 8. Hoa Bồ công anh (Dandelion day/night growth movement)
  const pot = createPot(1.1, 0.85, 0.95);
  group.add(pot);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 1.85, 16),
    new THREE.MeshStandardMaterial({ color: '#84cc16', roughness: 0.6 }),
  );
  stem.position.y = 1.82;
  group.add(stem);

  // Calyx
  const calyx = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.22, 0.34, 18),
    new THREE.MeshStandardMaterial({ color: '#4d7c0f', roughness: 0.7 }),
  );
  calyx.position.y = 2.75;
  group.add(calyx);

  // 18 golden petals hinged around top
  const petalPivots: THREE.Group[] = [];
  const petalGeo = new THREE.ConeGeometry(0.12, 0.85, 6);
  petalGeo.translate(0, 0.42, 0);
  const petalMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.45 });

  for (let i = 0; i < 18; i++) {
    const p = new THREE.Group();
    const ang = (i / 18) * Math.PI * 2;
    p.position.set(Math.cos(ang) * 0.32, 2.86, Math.sin(ang) * 0.32);
    p.rotation.y = -ang;

    const mesh = new THREE.Mesh(petalGeo, petalMat);
    mesh.scale.set(1.1, 1, 0.35);
    p.add(mesh);
    group.add(p);
    petalPivots.push(p);
  }

  // Indicator ring for upper/lower petal growth
  const growthRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.035, 8, 36),
    new THREE.MeshBasicMaterial({ color: '#eab308', transparent: true, opacity: 0.65 }),
  );
  growthRing.rotation.x = Math.PI / 2;
  growthRing.position.y = 3.05;
  group.add(growthRing);

  return {
    group,
    update(state) {
      const hour = state.progress * 24;
      // Open widest at noon (12h), closed at night (0h/24h)
      const openness = Math.max(0, Math.sin(((hour - 4) / 16) * Math.PI));
      const tilt = 0.12 + openness * 1.12;
      petalPivots.forEach((p, idx) => {
        p.rotation.z = -(tilt + (idx % 2) * 0.08);
      });

      growthRing.visible = state.showOverlays;
      growthRing.scale.setScalar(0.55 + openness * 0.55);

      const hr = Math.floor(hour);
      const mn = Math.floor((hour - hr) * 60);
      const pad = (n: number) => String(n).padStart(2, '0');
      const phase = hour >= 6 && hour <= 17 ? 'Trưa nắng' : 'Chạng vạng / Tối';

      return {
        metric1: openness > 0.45 ? 'Sinh trưởng nhanh → Nở' : 'Sinh trưởng chậm',
        metric2: openness > 0.45 ? 'Sinh trưởng chậm' : 'Sinh trưởng nhanh → Khép',
        timeText: `Chu kì ngày – đêm: ${pad(hr)}:${pad(mn)} (${phase})`,
      };
    },
    dispose: () => disposeGroup(group),
  };
}
