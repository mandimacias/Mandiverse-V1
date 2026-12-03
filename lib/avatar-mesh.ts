import * as THREE from "three";
import { BodyType, HairstyleId, Persona } from "./avatar-personas";
import {
  createDenimTexture,
  createFaceTexture,
  createHairStrandTextures,
  createIrisTexture,
  createNameplateTexture,
} from "./avatar-textures";

export interface AvatarRig {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  hairGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  baseHipY: number;
  dispose: () => void;
  updateAnimation: (
    time: number,
    moveSpeed: number,
    options?: { isJumping?: boolean; jumpOffset?: number; waveAmount?: number }
  ) => void;
}

function shiftHex(hex: string, lDelta: number): string {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  hsl.l = THREE.MathUtils.clamp(hsl.l + lDelta, 0.03, 0.97);
  c.setHSL(hsl.h, hsl.s, hsl.l);
  return `#${c.getHexString()}`;
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = new THREE.Color(hexA);
  const b = new THREE.Color(hexB);
  a.lerp(b, t);
  return `#${a.getHexString()}`;
}

/**
 * Sculpts a stylized Y2K doll head geometry with soft cheeks, tapered heart-shaped jaw,
 * subtle eye sockets, and smooth porcelain curvature.
 */
function createSculptedHeadGeometry(bodyType: BodyType): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.245, 48, 40);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  // Note: Head mesh will be rotated -PI/2 on Y so u=0.5 faces +Z.
  // Before rotation, front of face is at +X!
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / 0.245; // +1 is front of face (before Y rotation)
    const ny = v.y / 0.245; // +1 is top of head
    const nz = v.z / 0.245; // +-1 is left/right sides

    // Slight vertical elongation for elegant proportions
    v.y *= bodyType === "male" ? 1.07 : 1.02;

    // Taper lower jaw & chin
    if (ny < 0.05) {
      const t = THREE.MathUtils.clamp((0.05 - ny) / 1.05, 0, 1);
      const jawTaper = bodyType === "male" ? 0.16 : 0.25;
      v.z *= 1 - t * jawTaper;
      // Gently pull chin slightly forward and down
      if (nx > 0.2 && ny < -0.45) {
        const chinFactor = THREE.MathUtils.clamp((-0.45 - ny) / 0.55, 0, 1);
        v.x += chinFactor * (bodyType === "male" ? 0.022 : 0.014) * nx;
        v.y -= chinFactor * 0.012;
      }
    }

    // Soft fullness in cheeks (signature cute glossy doll cheeks)
    if (nx > 0.3 && ny < 0.06 && ny > -0.58) {
      const cheekSide = Math.exp(-Math.pow((Math.abs(nz) - 0.52) / 0.26, 2));
      const cheekVert = Math.exp(-Math.pow((ny + 0.22) / 0.24, 2));
      const puff = cheekSide * cheekVert * (bodyType === "female" ? 0.024 : 0.012);
      v.x += puff * 0.7;
      v.z += Math.sign(nz) * puff * 0.85;
    }

    // Gentle eye socket recess so large almond eyes nestle cleanly
    if (nx > 0.55 && ny > -0.05 && ny < 0.32) {
      const eyeSide = Math.exp(-Math.pow((Math.abs(nz) - 0.36) / 0.18, 2));
      const eyeVert = Math.exp(-Math.pow((ny - 0.08) / 0.15, 2));
      v.x -= eyeSide * eyeVert * 0.015;
    }

    // Slightly flatter back of cranium for natural silhouette
    if (nx < -0.3) {
      v.x *= 0.96;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a distortion-free domed iris+pupil mesh using a gently bowed CircleGeometry.
 */
function createDomedIrisGeometry(radius: number, bulge: number): THREE.BufferGeometry {
  const geo = new THREE.CircleGeometry(radius, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const rNorm = Math.min(1, Math.hypot(x, y) / radius);
    const z = Math.cos(rNorm * Math.PI * 0.5) * bulge;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds one glossy stylized eye (sclera, domed customizable iris, clearcoat cornea,
 * winged lash frame, and animated blink eyelid).
 */
function buildStylizedEye(
  side: -1 | 1,
  bodyType: BodyType,
  irisTexture: THREE.CanvasTexture,
  skinMat: THREE.MeshPhysicalMaterial
): { group: THREE.Group; eyelid: THREE.Mesh } {
  const eyeGroup = new THREE.Group();
  const isFemale = bodyType === "female";

  // Smooth porcelain sclera
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: "#FAF6F5",
    roughness: 0.14,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.049, 28, 22), scleraMat);
  sclera.scale.set(isFemale ? 1.18 : 1.06, isFemale ? 0.92 : 0.8, 0.72);
  eyeGroup.add(sclera);

  // Distortion-free domed iris facing +Z
  const irisMat = new THREE.MeshPhysicalMaterial({
    map: irisTexture,
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0,
  });
  const iris = new THREE.Mesh(
    createDomedIrisGeometry(isFemale ? 0.04 : 0.035, 0.014),
    irisMat
  );
  iris.position.set(side * -0.004, 0.001, 0.031);
  iris.rotation.y = side * -0.08;
  eyeGroup.add(iris);

  // Curved dark upper lash line & winged liner
  const lashMat = new THREE.MeshStandardMaterial({
    color: "#110E13",
    roughness: 0.35,
  });

  const upperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-side * 0.056, -0.007, 0.025),
    new THREE.Vector3(-side * 0.02, 0.035, 0.037),
    new THREE.Vector3(side * 0.026, 0.036, 0.034),
    new THREE.Vector3(side * 0.062, isFemale ? 0.016 : 0.005, 0.016),
    ...(isFemale ? [new THREE.Vector3(side * 0.078, 0.034, 0.005)] : []),
  ]);
  const upperLash = new THREE.Mesh(
    new THREE.TubeGeometry(upperCurve, 20, isFemale ? 0.0068 : 0.0042, 8, false),
    lashMat
  );
  eyeGroup.add(upperLash);

  // Individual flared outer lashes for female look
  if (isFemale) {
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const lashSpike = new THREE.Mesh(
        new THREE.ConeGeometry(0.0036, 0.022 + t * 0.008, 6),
        lashMat
      );
      lashSpike.position.set(
        side * (0.042 + t * 0.024),
        0.027 - t * 0.004,
        0.027 - t * 0.012
      );
      lashSpike.rotation.z = -side * (0.65 + t * 0.32);
      lashSpike.rotation.x = 0.25;
      eyeGroup.add(lashSpike);
    }
  }

  // Soft lower lash contour
  const lowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-side * 0.046, -0.016, 0.025),
    new THREE.Vector3(0, -0.032, 0.034),
    new THREE.Vector3(side * 0.05, -0.012, 0.022),
  ]);
  const lowerLash = new THREE.Mesh(
    new THREE.TubeGeometry(lowerCurve, 14, 0.0024, 6, false),
    lashMat
  );
  eyeGroup.add(lowerLash);

  // Animated upper blink eyelid shell
  const eyelid = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    skinMat
  );
  eyelid.scale.set(isFemale ? 1.2 : 1.08, isFemale ? 0.96 : 0.84, 0.92);
  eyelid.rotation.x = -0.86; // Open position
  eyeGroup.add(eyelid);

  // Subtle upward cat-eye slant
  eyeGroup.rotation.z = side * (isFemale ? 0.09 : 0.03);
  eyeGroup.rotation.y = side * 0.16;

  return { group: eyeGroup, eyelid };
}

/**
 * Builds the selected hairstyle (6 sculpted styles: 3 long, 3 short)
 * with glossy silky strand materials.
 */
function buildHairstyle(
  hairstyle: HairstyleId,
  hairColor: string,
  bodyType: BodyType
): { group: THREE.Group; disposables: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] } {
  const group = new THREE.Group();
  const disposables: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [];

  const { map, bumpMap } = createHairStrandTextures(hairColor);
  disposables.push(map, bumpMap);

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: "#FFFFFF",
    map,
    bumpMap,
    bumpScale: 0.007,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.72,
    clearcoatRoughness: 0.22,
    sheen: 0.65,
    sheenColor: new THREE.Color(shiftHex(hairColor, 0.22)),
    sheenRoughness: 0.35,
  });
  disposables.push(hairMat);

  const track = <T extends THREE.BufferGeometry>(geo: T): T => {
    disposables.push(geo);
    return geo;
  };

  // Base glossy scalp dome hugging the cranium (center-parted feel)
  const addScalpCap = (coverageY = 0.62, puff = 1.055) => {
    const capGeo = track(
      new THREE.SphereGeometry(0.252, 36, 28, 0, Math.PI * 2, 0, Math.PI * coverageY)
    );
    const cap = new THREE.Mesh(capGeo, hairMat);
    cap.scale.set(puff, bodyType === "male" ? 1.09 : 1.04, puff * 1.02);
    cap.position.set(0, 0.025, -0.012);
    cap.rotation.x = -0.16;
    cap.castShadow = true;
    group.add(cap);

    // Center-parted left & right forehead sweeps
    for (const side of [-1, 1] as const) {
      const sweepCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.015, 0.23, 0.12),
        new THREE.Vector3(side * 0.14, 0.19, 0.165),
        new THREE.Vector3(side * 0.235, 0.06, 0.085),
        new THREE.Vector3(side * 0.23, -0.06, -0.03),
      ]);
      const sweep = new THREE.Mesh(
        track(new THREE.TubeGeometry(sweepCurve, 20, 0.044, 12, false)),
        hairMat
      );
      sweep.scale.set(1.0, 0.85, 0.8);
      sweep.castShadow = true;
      group.add(sweep);
    }
  };

  if (hairstyle === "twin-braids") {
    // Inspired by the Neon-Lime twin-braid avatar in refs 1, 3, 4
    addScalpCap(0.64, 1.06);

    // Back coverage cap
    const backCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.245, 28, 22)),
      hairMat
    );
    backCap.scale.set(0.98, 1.0, 0.9);
    backCap.position.set(0, 0.01, -0.045);
    group.add(backCap);

    // Twin high sculpted braided pigtails + delicate face-framing tendrils
    for (const side of [-1, 1] as const) {
      // Hair tie cuff
      const cuffMat = new THREE.MeshPhysicalMaterial({
        color: "#E4ECFA",
        metalness: 0.75,
        roughness: 0.2,
      });
      disposables.push(cuffMat);
      const tie = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.045, 0.014, 10, 20)),
        cuffMat
      );
      tie.position.set(side * 0.23, 0.165, -0.02);
      tie.rotation.y = side * 0.9;
      group.add(tie);

      // Sculpted braided links cascading down past shoulders
      const segments = 13;
      for (let i = 0; i < segments; i++) {
        const t = i / (segments - 1);
        const radius = THREE.MathUtils.lerp(0.052, 0.021, t);
        const swayX = side * (0.265 + Math.sin(t * 2.4) * 0.045 + t * 0.02);
        const y = 0.16 - t * 0.72;
        const z = -0.015 + Math.sin(t * Math.PI) * 0.08 + t * 0.06;

        const lobeA = new THREE.Mesh(
          track(new THREE.SphereGeometry(radius, 14, 12)),
          hairMat
        );
        lobeA.scale.set(1.15, 0.85, 0.9);
        lobeA.position.set(swayX - side * 0.012, y, z + 0.008);
        lobeA.rotation.z = side * (i % 2 === 0 ? 0.45 : -0.45);
        lobeA.castShadow = true;
        group.add(lobeA);

        const lobeB = new THREE.Mesh(
          track(new THREE.SphereGeometry(radius * 0.92, 12, 10)),
          hairMat
        );
        lobeB.scale.set(1.1, 0.82, 0.85);
        lobeB.position.set(swayX + side * 0.014, y - 0.024, z - 0.006);
        lobeB.rotation.z = side * (i % 2 === 0 ? -0.45 : 0.45);
        group.add(lobeB);
      }

      // Slender glossy face-framing front braid strands
      const tendrilCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.16, 0.15, 0.16),
        new THREE.Vector3(side * 0.205, 0.01, 0.155),
        new THREE.Vector3(side * 0.185, -0.17, 0.145),
        new THREE.Vector3(side * 0.16, -0.34, 0.13),
      ]);
      const tendril = new THREE.Mesh(
        track(new THREE.TubeGeometry(tendrilCurve, 22, 0.015, 10, false)),
        hairMat
      );
      group.add(tendril);
    }
  } else if (hairstyle === "space-buns") {
    // Inspired by the Platinum Blonde avatar in ref 2
    addScalpCap(0.64, 1.07);

    // Twin high plump glossy space buns
    for (const side of [-1, 1] as const) {
      const bunGroup = new THREE.Group();
      bunGroup.position.set(side * 0.17, 0.275, -0.025);
      bunGroup.rotation.z = -side * 0.35;

      const coreBun = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.115, 24, 20)),
        hairMat
      );
      coreBun.scale.set(1.08, 0.92, 1.02);
      coreBun.castShadow = true;
      bunGroup.add(coreBun);

      const swirlRing = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.088, 0.036, 12, 24)),
        hairMat
      );
      swirlRing.rotation.x = Math.PI / 2;
      swirlRing.position.y = -0.018;
      bunGroup.add(swirlRing);

      group.add(bunGroup);
    }

    // Flowing voluminous glossy waves cascading down the back & shoulders
    const waveAngles = [-0.95, -0.62, -0.3, 0, 0.3, 0.62, 0.95];
    waveAngles.forEach((ang, idx) => {
      const spreadX = Math.sin(ang) * 0.27;
      const backZ = -Math.cos(ang) * 0.22 - 0.04;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(spreadX * 0.72, 0.14, backZ * 0.72),
        new THREE.Vector3(spreadX * 1.08, -0.08, backZ * 0.96),
        new THREE.Vector3(spreadX * 1.25 + (idx % 2 === 0 ? 0.02 : -0.02), -0.32, backZ * 1.12),
        new THREE.Vector3(spreadX * 1.15, -0.56, backZ * 0.92),
      ]);
      const strand = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 24, 0.068, 12, false)),
        hairMat
      );
      strand.scale.set(1.12, 1, 0.72);
      strand.castShadow = true;
      group.add(strand);
    });
  } else if (hairstyle === "spiky-updo") {
    // Inspired by the Jet-Black Y2K spiky half-up avatar in ref 5
    addScalpCap(0.62, 1.06);

    // High sleek top bun base
    const topBun = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.095, 22, 18)),
      hairMat
    );
    topBun.scale.set(1.15, 0.85, 0.95);
    topBun.position.set(0, 0.285, -0.055);
    topBun.castShadow = true;
    group.add(topBun);

    // Iconic Y2K glossy curved spikes fanning out from the bun
    const spikeConfigs = [
      { angleZ: -0.95, angleX: -0.15, len: 0.21 },
      { angleZ: -0.55, angleX: -0.25, len: 0.24 },
      { angleZ: -0.18, angleX: -0.32, len: 0.22 },
      { angleZ: 0.22, angleX: -0.28, len: 0.24 },
      { angleZ: 0.62, angleX: -0.2, len: 0.22 },
      { angleZ: 0.98, angleX: -0.12, len: 0.19 },
    ];
    spikeConfigs.forEach((sc) => {
      const spikeGeo = track(new THREE.ConeGeometry(0.028, sc.len, 12));
      spikeGeo.translate(0, sc.len * 0.5, 0);
      const spike = new THREE.Mesh(spikeGeo, hairMat);
      spike.position.set(0, 0.29, -0.055);
      spike.rotation.z = sc.angleZ;
      spike.rotation.x = sc.angleX;
      spike.scale.set(1.2, 1, 0.55);
      group.add(spike);
    });

    // Sleek straight curtain locks down the back & sides
    const lockCount = 9;
    for (let i = 0; i < lockCount; i++) {
      const u = i / (lockCount - 1);
      const theta = THREE.MathUtils.lerp(-1.25, 1.25, u);
      const x = Math.sin(theta) * 0.25;
      const z = -Math.cos(theta) * 0.22 - 0.02;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.85, 0.12, z * 0.85),
        new THREE.Vector3(x * 1.02, -0.16, z * 1.0),
        new THREE.Vector3(x * 1.06, -0.46, z * 1.04),
        new THREE.Vector3(x * 0.98, -0.68, z * 0.95),
      ]);
      const lock = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 20, 0.056, 10, false)),
        hairMat
      );
      lock.scale.set(1.15, 1, 0.52);
      lock.castShadow = true;
      group.add(lock);
    }
  } else if (hairstyle === "sleek-bob") {
    // Short style #1: Futuristic glossy chin-length bob with inward curved ends
    addScalpCap(0.66, 1.08);

    const panels = 11;
    for (let i = 0; i < panels; i++) {
      const u = i / (panels - 1);
      const theta = THREE.MathUtils.lerp(-1.55, 1.55, u);
      const x = Math.sin(theta) * 0.255;
      const z = -Math.cos(theta) * 0.235 - 0.01;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.82, 0.15, z * 0.82),
        new THREE.Vector3(x * 1.08, 0.02, z * 1.04),
        new THREE.Vector3(x * 1.06, -0.14, z * 1.02),
        new THREE.Vector3(x * 0.88, -0.24, z * 0.86),
      ]);
      const panel = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 18, 0.058, 10, false)),
        hairMat
      );
      panel.scale.set(1.05, 1, 0.65);
      panel.castShadow = true;
      group.add(panel);
    }
  } else if (hairstyle === "curtain-crop") {
    // Short style #2: Fluffy middle-parted Y2K curtain crop (great on Male & Female!)
    addScalpCap(0.58, 1.07);

    // Sculpted layered crown & fluffy back volume
    const tufts = [
      { pos: [0, 0.21, -0.06], scale: [1.35, 0.72, 1.25], r: 0.18 },
      { pos: [0, 0.08, -0.17], scale: [1.22, 0.95, 0.78], r: 0.17 },
      { pos: [-0.15, 0.12, -0.11], scale: [0.85, 0.95, 0.9], r: 0.13 },
      { pos: [0.15, 0.12, -0.11], scale: [0.85, 0.95, 0.9], r: 0.13 },
    ];
    tufts.forEach((t) => {
      const m = new THREE.Mesh(track(new THREE.SphereGeometry(t.r, 20, 16)), hairMat);
      m.position.set(t.pos[0], t.pos[1], t.pos[2]);
      m.scale.set(t.scale[0], t.scale[1], t.scale[2]);
      m.castShadow = true;
      group.add(m);
    });

    // Swooping middle-parted curtain bangs framing the forehead & temples
    for (const side of [-1, 1] as const) {
      for (let k = 0; k < 3; k++) {
        const offset = k * 0.036;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * (0.02 + offset * 0.5), 0.23, 0.14 - offset * 0.4),
          new THREE.Vector3(side * (0.12 + offset * 0.8), 0.17, 0.19 - offset * 0.5),
          new THREE.Vector3(side * (0.21 + offset * 0.5), 0.06 - offset * 0.3, 0.15 - offset * 0.9),
          new THREE.Vector3(side * (0.22 + offset * 0.2), -0.03 - offset * 0.4, 0.08 - offset * 1.1),
        ]);
        const strand = new THREE.Mesh(
          track(new THREE.TubeGeometry(curve, 16, 0.038 - k * 0.005, 10, false)),
          hairMat
        );
        strand.castShadow = true;
        group.add(strand);
      }
    }
  } else {
    // modern-fade (Short style #3): Clean sculpted short buzz / taper fade
    const fadeCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.25, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.57)),
      hairMat
    );
    fadeCap.scale.set(1.03, bodyType === "male" ? 1.09 : 1.04, 1.03);
    fadeCap.position.set(0, 0.022, -0.01);
    fadeCap.rotation.x = -0.2;
    fadeCap.castShadow = true;
    group.add(fadeCap);

    // Textured sculpted top volume
    const topCrop = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.195, 28, 20)),
      hairMat
    );
    topCrop.scale.set(1.06, 0.58, 1.18);
    topCrop.position.set(0, 0.21, 0.01);
    topCrop.castShadow = true;
    group.add(topCrop);

    // Crisp hairline edge across forehead
    const hairlineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.21, 0.08, 0.09),
      new THREE.Vector3(-0.14, 0.16, 0.17),
      new THREE.Vector3(0, 0.18, 0.205),
      new THREE.Vector3(0.14, 0.16, 0.17),
      new THREE.Vector3(0.21, 0.08, 0.09),
    ]);
    const hairline = new THREE.Mesh(
      track(new THREE.TubeGeometry(hairlineCurve, 20, 0.026, 10, false)),
      hairMat
    );
    group.add(hairline);
  }

  return { group, disposables };
}

/**
 * Builds the complete articulated 3D stylized avatar rig for a Persona.
 */
export function buildAvatarRig(
  persona: Persona,
  options?: { showNameplate?: boolean }
): AvatarRig {
  const disposables: (THREE.BufferGeometry | THREE.Material | THREE.Texture)[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.push(t);
    return t;
  };

  const isFemale = persona.bodyType === "female";
  const isChrome = persona.outfit === "chrome-street";

  // Textures
  const faceTex = trackTex(createFaceTexture(persona.skinTone, persona.bodyType));
  const irisTex = trackTex(createIrisTexture(persona.eyeColor));
  const denimTex = trackTex(createDenimTexture());

  // Materials
  const faceSkinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#FFFFFF",
      map: faceTex,
      roughness: 0.26,
      metalness: 0.02,
      clearcoat: isFemale ? 0.58 : 0.36,
      clearcoatRoughness: 0.24,
      sheen: 0.35,
      sheenColor: new THREE.Color(shiftHex(persona.skinTone, 0.15)),
      sheenRoughness: 0.5,
    })
  );

  const bodySkinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: persona.skinTone,
      roughness: 0.3,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
    })
  );

  const lipColor = isFemale
    ? mixHex(persona.skinTone, "#E96A84", 0.68)
    : mixHex(persona.skinTone, "#B86B6B", 0.38);
  const lipMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: lipColor,
      roughness: isFemale ? 0.12 : 0.34,
      metalness: 0.04,
      clearcoat: isFemale ? 1.0 : 0.32,
      clearcoatRoughness: 0.08,
    })
  );

  const browColor = mixHex(persona.hairColor, "#2B1B14", 0.55);
  const browMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: browColor,
      roughness: 0.5,
    })
  );

  const earringMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isChrome ? "#E8EFF8" : "#F5D799",
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 0.8,
    })
  );

  // Outfit materials
  const chromePufferMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#D4E4F4",
      metalness: 0.72,
      roughness: 0.18,
      iridescence: 1.0,
      iridescenceIOR: 1.38,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
    })
  );

  const blackSleekMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#15151C",
      roughness: 0.38,
      metalness: 0.12,
      clearcoat: 0.42,
    })
  );

  const baggyDenimMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#FFFFFF",
      map: denimTex,
      roughness: 0.68,
      metalness: 0.06,
      clearcoat: 0.12,
    })
  );

  const creamPufferMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#F5F2FA",
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
      iridescence: 0.35,
    })
  );

  const lilacAccentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#C4B5F4",
      metalness: 0.55,
      roughness: 0.22,
      clearcoat: 0.8,
      iridescence: 0.75,
    })
  );

  const luxeTrouserMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#E4E0EE",
      roughness: 0.52,
      metalness: 0.05,
      clearcoat: 0.2,
    })
  );

  const bootMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isChrome ? "#111218" : "#F4F2FA",
      roughness: 0.22,
      metalness: 0.15,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
    })
  );

  const soleMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isChrome ? "#1E2028" : "#C9C2E8",
      roughness: 0.35,
      metalness: 0.3,
    })
  );

  // Root & Hierarchy
  const root = new THREE.Group();
  const baseHipY = isFemale ? 0.87 : 0.92;

  const hips = new THREE.Group();
  hips.position.y = baseHipY;
  root.add(hips);

  // Pelvis / Waistband
  const pelvisWidth = isFemale ? 0.155 : 0.15;
  const pelvis = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(pelvisWidth, 24, 18)),
    isChrome ? baggyDenimMat : luxeTrouserMat
  );
  pelvis.scale.set(1.12, 0.78, 0.84);
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Belt / Waist trim
  const belt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(pelvisWidth * 1.06, pelvisWidth * 1.12, 0.06, 24)),
    isChrome ? blackSleekMat : lilacAccentMat
  );
  belt.position.y = 0.05;
  belt.scale.set(1.06, 1, 0.82);
  hips.add(belt);

  // Metallic buckle
  const buckle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.065, 0.042, 0.025)),
    earringMat
  );
  buckle.position.set(0, 0.05, pelvisWidth * 0.9);
  hips.add(buckle);

  // Torso group
  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  const shoulderHalfW = isFemale ? 0.175 : 0.22;
  const torsoHeight = isFemale ? 0.39 : 0.43;

  // Lower midriff (tasteful crop on female Chrome Street like ref 3!)
  if (isChrome && isFemale) {
    const midriff = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.102, 0.118, 0.14, 24)),
      bodySkinMat
    );
    midriff.position.y = 0.055;
    midriff.scale.set(1.05, 1, 0.78);
    midriff.castShadow = true;
    torso.add(midriff);
  } else {
    const lowerTop = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(
          isFemale ? 0.112 : 0.14,
          isFemale ? 0.128 : 0.145,
          0.16,
          24
        )
      ),
      isChrome ? blackSleekMat : lilacAccentMat
    );
    lowerTop.position.y = 0.06;
    lowerTop.scale.set(1.08, 1, 0.82);
    lowerTop.castShadow = true;
    torso.add(lowerTop);
  }

  // Upper chest / inner top
  const chestTop = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        isFemale ? 0.135 : 0.175,
        isFemale ? 0.105 : 0.14,
        0.26,
        24
      )
    ),
    isChrome ? blackSleekMat : lilacAccentMat
  );
  chestTop.position.y = 0.24;
  chestTop.scale.set(1.08, 1, 0.82);
  chestTop.castShadow = true;
  torso.add(chestTop);

  // Outfit Outerwear: Quilted Puffer Vest (Chrome Street) OR Inflatable Cream Bomber (Gallery Luxe)
  const outerMat = isChrome ? chromePufferMat : creamPufferMat;
  const puffRibCount = 3;
  for (let i = 0; i < puffRibCount; i++) {
    const t = i / (puffRibCount - 1);
    const ribY = 0.14 + t * 0.19;
    const ribR = THREE.MathUtils.lerp(
      isFemale ? 0.132 : 0.162,
      isFemale ? 0.156 : 0.192,
      t
    );
    // Sculpted open-front puffer rib wrapping cleanly around back & sides, open at +Z center
    const pufferGeo = trackGeo(
      new THREE.TorusGeometry(
        ribR,
        isChrome ? 0.044 : 0.052,
        14,
        32,
        Math.PI * 1.68
      )
    );
    pufferGeo.rotateX(Math.PI / 2);
    const pufferArc = new THREE.Mesh(pufferGeo, outerMat);
    pufferArc.rotation.y = -0.66 * Math.PI;
    pufferArc.position.set(0, ribY, -0.008);
    pufferArc.scale.set(1.06, 1, 0.86);
    pufferArc.castShadow = true;
    torso.add(pufferArc);
  }

  // Popped sculpted puffer collar (open cleanly at +Z front)
  const collarGeo = trackGeo(
    new THREE.TorusGeometry(0.105, 0.036, 14, 28, Math.PI * 1.52)
  );
  collarGeo.rotateX(Math.PI / 2);
  const collar = new THREE.Mesh(collarGeo, outerMat);
  collar.rotation.y = -0.74 * Math.PI;
  collar.position.set(0, torsoHeight - 0.01, -0.01);
  collar.castShadow = true;
  torso.add(collar);

  // Neck
  const neck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.052, 0.062, 0.12, 20)),
    bodySkinMat
  );
  neck.position.y = torsoHeight + 0.045;
  neck.castShadow = true;
  torso.add(neck);

  // Subtle choker/necklace accent
  const necklace = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.062, 0.008, 10, 24)),
    earringMat
  );
  necklace.rotation.x = Math.PI / 2 + 0.12;
  necklace.position.y = torsoHeight + 0.015;
  torso.add(necklace);

  // =====================
  // HEAD & STYLIZED FACE
  // =====================
  const head = new THREE.Group();
  head.position.y = torsoHeight + 0.27;
  torso.add(head);

  const headGeo = trackGeo(createSculptedHeadGeometry(persona.bodyType));
  const headMesh = new THREE.Mesh(headGeo, faceSkinMat);
  headMesh.rotation.y = -Math.PI / 2; // Aligns face canvas u=0.5 directly to +Z!
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Eyes (Left & Right)
  const eyeX = isFemale ? 0.088 : 0.084;
  const eyeY = 0.018;
  const eyeZ = 0.195;

  const leftEyeBuild = buildStylizedEye(-1, persona.bodyType, irisTex, bodySkinMat);
  leftEyeBuild.group.position.set(-eyeX, eyeY, eyeZ);
  head.add(leftEyeBuild.group);

  const rightEyeBuild = buildStylizedEye(1, persona.bodyType, irisTex, bodySkinMat);
  rightEyeBuild.group.position.set(eyeX, eyeY, eyeZ);
  head.add(rightEyeBuild.group);

  // Expressive sculpted 3D Eyebrows
  for (const side of [-1, 1] as const) {
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.036, isFemale ? 0.078 : 0.072, 0.222),
      new THREE.Vector3(side * 0.088, isFemale ? 0.098 : 0.084, 0.214),
      new THREE.Vector3(side * 0.144, isFemale ? 0.078 : 0.074, 0.175),
    ]);
    const browMesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(browCurve, 14, isFemale ? 0.0085 : 0.011, 8, false)),
      browMat
    );
    browMesh.scale.set(1, 0.72, 0.65);
    head.add(browMesh);
  }

  // Cute sculpted upturned nose
  const noseBridge = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.011, 0.036, 8, 12)),
    bodySkinMat
  );
  noseBridge.position.set(0, -0.015, 0.236);
  noseBridge.rotation.x = -0.22;
  head.add(noseBridge);

  const noseTip = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.017, 16, 14)),
    bodySkinMat
  );
  noseTip.scale.set(1.18, 0.85, 0.95);
  noseTip.position.set(0, -0.038, 0.248);
  head.add(noseTip);

  // Glossy plump doll lips (Cupid's bow upper lobes + full glossy lower cushion)
  const lipGroup = new THREE.Group();
  lipGroup.position.set(0, -0.104, 0.218);
  head.add(lipGroup);

  const lipScale = isFemale ? 1.0 : 0.8;
  for (const side of [-1, 1] as const) {
    const upperLobe = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.022 * lipScale, 16, 14)),
      lipMat
    );
    upperLobe.scale.set(1.38, 0.76, 0.75);
    upperLobe.position.set(side * 0.016 * lipScale, 0.01 * lipScale, 0.004);
    upperLobe.rotation.z = -side * 0.18;
    lipGroup.add(upperLobe);
  }

  const lowerLip = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.027 * lipScale, 18, 14)),
    lipMat
  );
  lowerLip.scale.set(1.52, 0.84, 0.84);
  lowerLip.position.set(0, -0.011 * lipScale, 0.004);
  lipGroup.add(lowerLip);

  // Subtle mouth crease line
  const mouthLine = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.068 * lipScale, 0.0035, 0.012)),
    trackMat(new THREE.MeshBasicMaterial({ color: shiftHex(lipColor, -0.3) }))
  );
  mouthLine.position.set(0, -0.001, 0.018);
  lipGroup.add(mouthLine);

  // Ears & Mini Hoop Earrings
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.04, 14, 12)),
      bodySkinMat
    );
    ear.scale.set(0.5, 1.15, 0.82);
    ear.position.set(side * 0.232, -0.02, -0.01);
    ear.rotation.y = side * 0.25;
    head.add(ear);

    const hoop = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(isFemale ? 0.022 : 0.014, 0.0048, 8, 18)),
      earringMat
    );
    hoop.position.set(side * 0.236, -0.066, -0.005);
    hoop.rotation.y = Math.PI / 2;
    head.add(hoop);
  }

  // Hairstyle
  const builtHair = buildHairstyle(persona.hairstyle, persona.hairColor, persona.bodyType);
  disposables.push(...builtHair.disposables);
  const hairGroup = builtHair.group;
  head.add(hairGroup);

  // =====================
  // ARMS (Articulated)
  // =====================
  const buildArm = (side: -1 | 1) => {
    const upperGroup = new THREE.Group();
    upperGroup.position.set(side * (shoulderHalfW + 0.03), torsoHeight - 0.055, 0);
    torso.add(upperGroup);

    const sleeveIsPuffer = !isChrome; // Gallery Luxe has puffed cream sleeves; Chrome Street is a sleeveless puffer vest!
    const armRadius = sleeveIsPuffer ? 0.068 : isFemale ? 0.039 : 0.048;

    // Shoulder joint
    const shoulder = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(armRadius * 1.08, 16, 14)),
      sleeveIsPuffer ? creamPufferMat : bodySkinMat
    );
    shoulder.castShadow = true;
    upperGroup.add(shoulder);

    // Upper arm
    const upperArm = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(armRadius * 0.92, 0.19, 10, 16)),
      sleeveIsPuffer ? creamPufferMat : bodySkinMat
    );
    upperArm.position.y = -0.13;
    upperArm.castShadow = true;
    upperGroup.add(upperArm);

    // Forearm pivot
    const forearmGroup = new THREE.Group();
    forearmGroup.position.y = -0.26;
    upperGroup.add(forearmGroup);

    const forearm = new THREE.Mesh(
      trackGeo(
        new THREE.CapsuleGeometry(
          sleeveIsPuffer ? 0.058 : isFemale ? 0.033 : 0.041,
          0.19,
          10,
          16
        )
      ),
      sleeveIsPuffer ? creamPufferMat : bodySkinMat
    );
    forearm.position.y = -0.12;
    forearm.castShadow = true;
    forearmGroup.add(forearm);

    // Cuff detail for Gallery Luxe
    if (sleeveIsPuffer) {
      const cuff = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.045, 0.014, 10, 18)),
        lilacAccentMat
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.22;
      forearmGroup.add(cuff);
    }

    // Smooth stylized hand
    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isFemale ? 0.036 : 0.042, 14, 12)),
      bodySkinMat
    );
    hand.scale.set(0.82, 1.18, 0.65);
    hand.position.y = -0.255;
    forearmGroup.add(hand);

    return { upperGroup, forearmGroup };
  };

  const leftArmRig = buildArm(-1);
  const rightArmRig = buildArm(1);

  // =====================
  // LEGS & BOOTS (Wide-leg Streetwear Silhouette!)
  // =====================
  const buildLeg = (side: -1 | 1) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * (isFemale ? 0.088 : 0.095), -0.04, 0);
    hips.add(legGroup);

    const pantMat = isChrome ? baggyDenimMat : luxeTrouserMat;
    const thighLen = isFemale ? 0.36 : 0.39;
    const shinLen = isFemale ? 0.39 : 0.41;

    // Upper wide-leg trouser thigh
    const thigh = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(
          isChrome ? 0.096 : 0.088,
          isChrome ? 0.118 : 0.1,
          thighLen,
          20
        )
      ),
      pantMat
    );
    thigh.position.y = -thighLen * 0.5;
    thigh.castShadow = true;
    legGroup.add(thigh);

    // Knee/Shin pivot
    const shinGroup = new THREE.Group();
    shinGroup.position.y = -thighLen;
    legGroup.add(shinGroup);

    // Flared baggy lower leg (signature Y2K silhouette like ref image 3!)
    const shin = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(
          isChrome ? 0.116 : 0.098,
          isChrome ? 0.142 : 0.116,
          shinLen,
          20
        )
      ),
      pantMat
    );
    shin.position.y = -shinLen * 0.48;
    shin.castShadow = true;
    shinGroup.add(shin);

    // Chunky Platform Boot / Futuristic Sneaker
    const footY = -shinLen - 0.035;
    const shoeUpper = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.068, 0.11, 10, 16)),
      bootMat
    );
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(1.05, 1.0, 0.78);
    shoeUpper.position.set(0, footY + 0.02, 0.045);
    shoeUpper.castShadow = true;
    shinGroup.add(shoeUpper);

    const shoeSole = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.145, 0.048, 0.245)),
      soleMat
    );
    shoeSole.position.set(0, footY - 0.015, 0.042);
    shoeSole.castShadow = true;
    shinGroup.add(shoeSole);

    return { legGroup, shinGroup };
  };

  const leftLegRig = buildLeg(-1);
  const rightLegRig = buildLeg(1);

  // Optional floating nameplate in Explore Mode
  if (options?.showNameplate) {
    const npTex = trackTex(
      createNameplateTexture(persona.name, persona.vibe, persona.hairColor)
    );
    const npMat = trackMat(
      new THREE.SpriteMaterial({
        map: npTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const sprite = new THREE.Sprite(npMat);
    sprite.scale.set(1.18, 0.3, 1);
    sprite.position.set(0, isFemale ? 2.1 : 2.18, 0);
    root.add(sprite);
  }

  // =====================
  // ANIMATION CONTROLLER
  // =====================
  const updateAnimation = (
    time: number,
    moveSpeed: number,
    animOpts?: { isJumping?: boolean; jumpOffset?: number; waveAmount?: number }
  ) => {
    const speedFactor = THREE.MathUtils.clamp(moveSpeed / 4.2, 0, 1.35);
    const walkFreq = 7.4 + speedFactor * 3.2;
    const phase = time * walkFreq;
    const isMoving = speedFactor > 0.04;
    const jumpOffset = animOpts?.jumpOffset ?? 0;
    const waveAmount = animOpts?.waveAmount ?? 0;

    // Breathing + walking stride bob
    const breath = Math.sin(time * 2.1) * 0.012;
    const walkBob = isMoving ? Math.abs(Math.sin(phase)) * 0.055 * speedFactor : 0;
    hips.position.y = baseHipY + breath + walkBob + jumpOffset;

    // Subtle runway hip sway while walking
    hips.rotation.z = isMoving
      ? Math.sin(phase) * (isFemale ? 0.065 : 0.03) * speedFactor
      : Math.sin(time * 1.4) * 0.012;
    hips.rotation.y = isMoving ? Math.sin(phase) * 0.08 * speedFactor : 0;

    // Forward lean when walking/running
    torso.rotation.x = isMoving ? 0.07 * speedFactor : 0;
    torso.rotation.y = isMoving ? -Math.sin(phase) * 0.1 * speedFactor : Math.sin(time * 1.1) * 0.02;

    // Leg stride + knee bend
    const legAmp = 0.62 * speedFactor;
    if (animOpts?.isJumping) {
      leftLegRig.legGroup.rotation.x = -0.35;
      rightLegRig.legGroup.rotation.x = 0.25;
      leftLegRig.shinGroup.rotation.x = 0.55;
      rightLegRig.shinGroup.rotation.x = 0.45;
    } else {
      leftLegRig.legGroup.rotation.x = Math.sin(phase) * legAmp;
      rightLegRig.legGroup.rotation.x = -Math.sin(phase) * legAmp;
      leftLegRig.shinGroup.rotation.x = Math.max(0, -Math.cos(phase)) * 0.65 * speedFactor;
      rightLegRig.shinGroup.rotation.x = Math.max(0, Math.cos(phase)) * 0.65 * speedFactor;
    }

    // Arm swing (opposite to legs) + Wave emote override on right arm
    const armAmp = 0.55 * speedFactor;
    leftArmRig.upperGroup.rotation.x = -Math.sin(phase) * armAmp;
    leftArmRig.upperGroup.rotation.z = 0.14 + speedFactor * 0.06;
    leftArmRig.forearmGroup.rotation.x = -0.18 - Math.max(0, Math.sin(phase)) * 0.35 * speedFactor;

    if (waveAmount > 0.01) {
      rightArmRig.upperGroup.rotation.x = THREE.MathUtils.lerp(
        Math.sin(phase) * armAmp,
        -0.35,
        waveAmount
      );
      rightArmRig.upperGroup.rotation.z = THREE.MathUtils.lerp(
        -0.14,
        -2.35 + Math.sin(time * 12) * 0.22,
        waveAmount
      );
      rightArmRig.forearmGroup.rotation.x = THREE.MathUtils.lerp(-0.18, -0.55, waveAmount);
    } else {
      rightArmRig.upperGroup.rotation.x = Math.sin(phase) * armAmp;
      rightArmRig.upperGroup.rotation.z = -0.14 - speedFactor * 0.06;
      rightArmRig.forearmGroup.rotation.x = -0.18 - Math.max(0, -Math.sin(phase)) * 0.35 * speedFactor;
    }

    // Subtle expressive head movement + secondary hair bounce
    head.rotation.y = Math.sin(time * 0.85) * 0.06;
    head.rotation.z = Math.sin(time * 1.3) * 0.025;
    hairGroup.rotation.x = isMoving ? 0.06 * speedFactor + Math.sin(phase * 2) * 0.03 * speedFactor : 0;
    hairGroup.rotation.z = isMoving ? Math.cos(phase) * 0.04 * speedFactor : 0;

    // Periodic natural eye blinking (every ~3.8 seconds)
    const blinkCycle = time % 3.8;
    const blinkVal =
      blinkCycle > 3.62
        ? Math.sin(((blinkCycle - 3.62) / 0.18) * Math.PI)
        : 0;
    const lidRot = THREE.MathUtils.lerp(-0.84, 0.25, blinkVal);
    leftEyeBuild.eyelid.rotation.x = lidRot;
    rightEyeBuild.eyelid.rotation.x = lidRot;
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    hips,
    torso,
    head,
    hairGroup,
    leftArm: leftArmRig.upperGroup,
    rightArm: rightArmRig.upperGroup,
    leftForearm: leftArmRig.forearmGroup,
    rightForearm: rightArmRig.forearmGroup,
    leftLeg: leftLegRig.legGroup,
    rightLeg: rightLegRig.legGroup,
    leftShin: leftLegRig.shinGroup,
    rightShin: rightLegRig.shinGroup,
    leftEyelid: leftEyeBuild.eyelid,
    rightEyelid: rightEyeBuild.eyelid,
    baseHipY,
    dispose,
    updateAnimation,
  };
}
