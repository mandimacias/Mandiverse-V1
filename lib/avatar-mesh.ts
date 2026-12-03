import * as THREE from "three";
import { BodyType, HairstyleId, Persona } from "./avatar-personas";
import {
  create2DFaceTexture,
  createDenimTexture,
  createHairStrandTextures,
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

/**
 * Creates a silky-smooth, adorably round & petite doll head geometry
 * so the 2D-illustrated Bratz face maps cleanly with zero lumps or stretching.
 */
function createRoundPetiteHeadGeometry(bodyType: BodyType): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.245, 56, 44);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const isFemale = bodyType === "female";

  // Before rotation.y = -PI/2, front of face is +X, sides are ±Z
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = v.y / 0.245;

    // Soft round doll proportions (slightly cute rounder silhouette for female)
    v.y *= isFemale ? 0.95 : 1.02;
    v.z *= isFemale ? 1.03 : 0.99;

    // Gentle delicate softness at the very bottom chin — keeps it round & petite!
    if (ny < -0.25) {
      const t = THREE.MathUtils.clamp((-0.25 - ny) / 0.75, 0, 1);
      const smoothT = t * t * (3 - 2 * t);
      v.z *= 1 - smoothT * (isFemale ? 0.14 : 0.08);
      v.x *= 1 - smoothT * 0.06;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the 7 stylish glossy hairstyles (4 glam long + 3 short/updo),
 * keeping the hairline cleanly lifted above the forehead so the 2D Bratz face shines!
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
    bumpScale: 0.008,
    roughness: 0.2,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    sheen: 0.72,
    sheenColor: new THREE.Color(shiftHex(hairColor, 0.26)),
    sheenRoughness: 0.3,
  });
  disposables.push(hairMat);

  const track = <T extends THREE.BufferGeometry>(geo: T): T => {
    disposables.push(geo);
    return geo;
  };

  // Glossy crown scalp dome + seamless full back-of-head coverage shell (ZERO bald spots!)
  const addScalpCap = (coverageY = 0.44, puff = 1.06, addPartSweeps = true) => {
    const capGeo = track(
      new THREE.SphereGeometry(0.252, 36, 28, 0, Math.PI * 2, 0, Math.PI * coverageY)
    );
    const cap = new THREE.Mesh(capGeo, hairMat);
    cap.scale.set(puff, bodyType === "male" ? 1.05 : 1.0, puff * 1.02);
    cap.position.set(0, 0.018, -0.014);
    cap.rotation.x = -0.54;
    cap.castShadow = true;
    group.add(cap);

    // Full back-of-head hemisphere (phi PI..2PI => strictly z <= 0, from crown down to nape!)
    const backShellGeo = track(
      new THREE.SphereGeometry(
        0.255,
        36,
        28,
        Math.PI * 0.94,
        Math.PI * 1.12,
        0,
        Math.PI * 0.88
      )
    );
    const backShell = new THREE.Mesh(backShellGeo, hairMat);
    backShell.scale.set(puff * 0.99, bodyType === "male" ? 1.03 : 0.98, puff * 1.01);
    backShell.position.set(0, 0.004, -0.008);
    backShell.castShadow = true;
    group.add(backShell);

    if (addPartSweeps) {
      for (const side of [-1, 1] as const) {
        const sweepCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.016, 0.238, 0.092),
          new THREE.Vector3(side * 0.135, 0.206, 0.145),
          new THREE.Vector3(side * 0.232, 0.102, 0.088),
          new THREE.Vector3(side * 0.238, -0.025, -0.025),
        ]);
        const sweep = new THREE.Mesh(
          track(new THREE.TubeGeometry(sweepCurve, 20, 0.034, 12, false)),
          hairMat
        );
        sweep.scale.set(1.0, 0.82, 0.78);
        sweep.castShadow = true;
        group.add(sweep);
      }
    }
  };

  if (hairstyle === "twin-braids") {
    addScalpCap(0.44, 1.06);

    const backCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.238, 28, 22)),
      hairMat
    );
    backCap.scale.set(0.98, 0.96, 0.84);
    backCap.position.set(0, 0.012, -0.062);
    group.add(backCap);

    const cuffMat = new THREE.MeshPhysicalMaterial({
      color: "#E4ECFA",
      metalness: 0.85,
      roughness: 0.16,
    });
    disposables.push(cuffMat);

    for (const side of [-1, 1] as const) {
      const tie = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.045, 0.014, 10, 20)),
        cuffMat
      );
      tie.position.set(side * 0.23, 0.16, -0.02);
      tie.rotation.y = side * 0.9;
      group.add(tie);

      const segments = 14;
      for (let i = 0; i < segments; i++) {
        const t = i / (segments - 1);
        const radius = THREE.MathUtils.lerp(0.052, 0.02, t);
        const swayX =
          side *
          (0.285 +
            Math.sin(t * 2.5) * 0.042 +
            t * (bodyType === "male" ? 0.1 : 0.065));
        const y = 0.155 - t * 0.76;
        const z = -0.035 + Math.sin(t * Math.PI) * 0.06 + t * 0.08;

        const lobeA = new THREE.Mesh(
          track(new THREE.SphereGeometry(radius, 14, 12)),
          hairMat
        );
        lobeA.scale.set(1.16, 0.84, 0.9);
        lobeA.position.set(swayX - side * 0.012, y, z + 0.008);
        lobeA.rotation.z = side * (i % 2 === 0 ? 0.45 : -0.45);
        lobeA.castShadow = true;
        group.add(lobeA);

        const lobeB = new THREE.Mesh(
          track(new THREE.SphereGeometry(radius * 0.92, 12, 10)),
          hairMat
        );
        lobeB.scale.set(1.12, 0.82, 0.86);
        lobeB.position.set(swayX + side * 0.014, y - 0.024, z - 0.006);
        lobeB.rotation.z = side * (i % 2 === 0 ? -0.45 : 0.45);
        group.add(lobeB);
      }

      const tendrilCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.145, 0.185, 0.155),
        new THREE.Vector3(side * 0.205, 0.035, 0.16),
        new THREE.Vector3(side * 0.182, -0.14, 0.148),
        new THREE.Vector3(side * 0.165, -0.32, 0.132),
      ]);
      const tendril = new THREE.Mesh(
        track(new THREE.TubeGeometry(tendrilCurve, 22, 0.014, 10, false)),
        hairMat
      );
      group.add(tendril);
    }
  } else if (hairstyle === "flipped-blowout") {
    addScalpCap(0.45, 1.09);

    for (const side of [-1, 1] as const) {
      const crownLift = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.145, 22, 18)),
        hairMat
      );
      crownLift.scale.set(0.86, 0.92, 1.22);
      crownLift.position.set(side * 0.125, 0.175, -0.01);
      crownLift.castShadow = true;
      group.add(crownLift);
    }

    // Lush sculpted hair curtains draping smoothly OVER the jacket & shoulders (zero clothing clipping!)
    const shoulderClear = bodyType === "male" ? 0.065 : 0.03;
    const strandCount = 15;
    for (let i = 0; i < strandCount; i++) {
      const u = i / (strandCount - 1);
      const theta = THREE.MathUtils.lerp(-1.42, 1.42, u);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const x = sinT * 0.27;
      const z = -cosT * 0.23 - 0.035;
      const isSide = Math.abs(sinT) > 0.45;
      const flipOut = isSide ? Math.sign(sinT) * 0.18 : sinT * 0.08;
      const flipBack = !isSide ? -0.14 : -0.07;
      const sideClear = Math.sign(sinT) * Math.abs(sinT) * (0.06 + shoulderClear);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.78, 0.18, z * 0.74),
        new THREE.Vector3(x * 1.12, 0.01, z * 1.04 - 0.02),
        new THREE.Vector3(x * 1.2 + sideClear * 0.6, -0.2, z * 1.22 - 0.07 - shoulderClear),
        new THREE.Vector3(
          x * 1.24 + sideClear + flipOut * 0.55,
          -0.38,
          z * 1.28 - 0.095 - shoulderClear + flipBack * 0.45
        ),
        new THREE.Vector3(
          x * 1.3 + sideClear + flipOut,
          -0.43,
          z * 1.24 - 0.1 - shoulderClear + flipBack
        ),
      ]);
      const ribbon = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 28, 0.068, 12, false)),
        hairMat
      );
      ribbon.scale.set(1.22, 1, 0.78);
      ribbon.castShadow = true;
      group.add(ribbon);
    }

    for (const side of [-1, 1] as const) {
      const waveCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.04, 0.23, 0.12),
        new THREE.Vector3(side * 0.17, 0.15, 0.168),
        new THREE.Vector3(side * 0.265, -0.02, 0.148),
        new THREE.Vector3(side * (0.275 + shoulderClear), -0.22, 0.135),
        new THREE.Vector3(side * (0.35 + shoulderClear), -0.34, 0.105),
      ]);
      const wave = new THREE.Mesh(
        track(new THREE.TubeGeometry(waveCurve, 24, 0.036, 12, false)),
        hairMat
      );
      wave.scale.set(1, 1, 0.75);
      wave.castShadow = true;
      group.add(wave);
    }
  } else if (hairstyle === "hime-bangs") {
    addScalpCap(0.45, 1.07, false);

    // Glossy straight blunt bangs sitting cleanly ABOVE the 2D brows!
    const bangPieces = 7;
    for (let i = 0; i < bangPieces; i++) {
      const u = i / (bangPieces - 1);
      const bx = THREE.MathUtils.lerp(-0.17, 0.17, u);
      const archZ = Math.cos((u - 0.5) * Math.PI * 0.95) * 0.22 + 0.03;
      const bangCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx * 0.75, 0.238, archZ * 0.62),
        new THREE.Vector3(bx * 0.96, 0.205, archZ * 0.96),
        new THREE.Vector3(bx, 0.15, archZ * 1.04),
        new THREE.Vector3(bx, 0.122, archZ * 1.02),
      ]);
      const bang = new THREE.Mesh(
        track(new THREE.TubeGeometry(bangCurve, 14, 0.038, 10, false)),
        hairMat
      );
      bang.scale.set(1.05, 1, 0.58);
      bang.castShadow = true;
      group.add(bang);
    }

    for (const side of [-1, 1] as const) {
      const himeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.18, 0.185, 0.125),
        new THREE.Vector3(side * 0.245, 0.05, 0.13),
        new THREE.Vector3(side * 0.242, -0.1, 0.12),
        new THREE.Vector3(side * 0.205, -0.22, 0.105),
      ]);
      const himeLock = new THREE.Mesh(
        track(new THREE.TubeGeometry(himeCurve, 20, 0.038, 12, false)),
        hairMat
      );
      himeLock.scale.set(0.95, 1, 0.62);
      himeLock.castShadow = true;
      group.add(himeLock);
    }

    // Thick glass-hair straight drape flowing cleanly OVER the back of the jacket (zero clipping!)
    const shoulderClear = bodyType === "male" ? 0.065 : 0.03;
    const backLocks = 15;
    for (let i = 0; i < backLocks; i++) {
      const u = i / (backLocks - 1);
      const theta = THREE.MathUtils.lerp(-1.32, 1.32, u);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const x = sinT * 0.265;
      const z = -cosT * 0.23 - 0.035;
      const sideClear = Math.sign(sinT) * Math.abs(sinT) * (0.05 + shoulderClear);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.85, 0.155, z * 0.82),
        new THREE.Vector3(x * 1.08, -0.08, z * 1.15 - 0.04),
        new THREE.Vector3(x * 1.18 + sideClear * 0.7, -0.38, z * 1.32 - 0.095 - shoulderClear),
        new THREE.Vector3(x * 1.15 + sideClear, -0.76, z * 1.28 - 0.095 - shoulderClear),
      ]);
      const lock = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 24, 0.064, 10, false)),
        hairMat
      );
      lock.scale.set(1.26, 1, 0.72);
      lock.castShadow = true;
      group.add(lock);
    }
  } else if (hairstyle === "sleek-clips") {
    addScalpCap(0.44, 1.065);

    const goldClipMat = new THREE.MeshPhysicalMaterial({
      color: "#F6D78A",
      metalness: 0.94,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    disposables.push(goldClipMat);

    // Long silky straight curtain locks draping cleanly OVER the puffer jacket & shoulders
    const shoulderClear = bodyType === "male" ? 0.065 : 0.03;
    const locks = 15;
    for (let i = 0; i < locks; i++) {
      const u = i / (locks - 1);
      const theta = THREE.MathUtils.lerp(-1.46, 1.46, u);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const x = sinT * 0.265;
      const z = -cosT * 0.23 - 0.035;
      const sideClear = Math.sign(sinT) * Math.abs(sinT) * (0.06 + shoulderClear);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x * 0.82, 0.175, z * 0.82),
        new THREE.Vector3(x * 1.08, -0.06, z * 1.15 - 0.04),
        new THREE.Vector3(x * 1.18 + sideClear * 0.7, -0.4, z * 1.32 - 0.095 - shoulderClear),
        new THREE.Vector3(x * 1.15 + sideClear, -0.82, z * 1.28 - 0.095 - shoulderClear),
      ]);
      const lock = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 26, 0.062, 10, false)),
        hairMat
      );
      lock.scale.set(1.24, 1, 0.72);
      lock.castShadow = true;
      group.add(lock);
    }

    for (const side of [-1, 1] as const) {
      for (let c = 0; c < 2; c++) {
        const clip = new THREE.Mesh(
          track(new THREE.TorusGeometry(0.026, 0.0068, 8, 18)),
          goldClipMat
        );
        clip.scale.set(1.65, 0.52, 0.8);
        clip.position.set(
          side * (0.246 + c * 0.008),
          0.082 - c * 0.068,
          0.095 - c * 0.012
        );
        clip.rotation.y = side * 0.85;
        clip.rotation.z = side * (0.22 - c * 0.06);
        group.add(clip);
      }
    }
  } else if (hairstyle === "high-bun-tendrils") {
    addScalpCap(0.45, 1.06);

    const backCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.24, 28, 22)),
      hairMat
    );
    backCap.scale.set(0.98, 0.96, 0.86);
    backCap.position.set(0, 0.012, -0.058);
    group.add(backCap);

    const bunGroup = new THREE.Group();
    bunGroup.position.set(0, 0.295, -0.055);
    bunGroup.rotation.x = -0.18;

    const bunCore = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.145, 26, 22)),
      hairMat
    );
    bunCore.scale.set(1.12, 0.92, 1.08);
    bunCore.castShadow = true;
    bunGroup.add(bunCore);

    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.118 - r * 0.014, 0.036, 12, 28)),
        hairMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.045 + r * 0.052;
      bunGroup.add(ring);
    }
    group.add(bunGroup);

    for (const side of [-1, 1] as const) {
      for (let tIdx = 0; tIdx < 2; tIdx++) {
        const dx = tIdx * 0.032;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * (0.12 + dx), 0.205, 0.145 - dx * 0.5),
          new THREE.Vector3(side * (0.205 + dx), 0.055, 0.16 - dx * 0.4),
          new THREE.Vector3(side * (0.175 + dx), -0.11, 0.155 - dx * 0.5),
          new THREE.Vector3(side * (0.205 + dx), -0.28, 0.13 - dx * 0.4),
        ]);
        const tendril = new THREE.Mesh(
          track(new THREE.TubeGeometry(curve, 22, 0.014 - tIdx * 0.003, 10, false)),
          hairMat
        );
        group.add(tendril);
      }
    }
  } else if (hairstyle === "curtain-crop") {
    addScalpCap(0.44, 1.06);

    const tufts = [
      { pos: [0, 0.21, -0.07], scale: [1.3, 0.68, 1.18], r: 0.175 },
      { pos: [0, 0.07, -0.17], scale: [1.18, 0.92, 0.76], r: 0.165 },
      { pos: [-0.15, 0.12, -0.12], scale: [0.85, 0.92, 0.88], r: 0.13 },
      { pos: [0.15, 0.12, -0.12], scale: [0.85, 0.92, 0.88], r: 0.13 },
    ];
    tufts.forEach((t) => {
      const m = new THREE.Mesh(track(new THREE.SphereGeometry(t.r, 20, 16)), hairMat);
      m.position.set(t.pos[0], t.pos[1], t.pos[2]);
      m.scale.set(t.scale[0], t.scale[1], t.scale[2]);
      m.castShadow = true;
      group.add(m);
    });

    for (const side of [-1, 1] as const) {
      for (let k = 0; k < 3; k++) {
        const offset = k * 0.032;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * (0.04 + offset * 0.5), 0.238, 0.115 - offset * 0.35),
          new THREE.Vector3(side * (0.14 + offset * 0.6), 0.192, 0.162 - offset * 0.45),
          new THREE.Vector3(side * (0.22 + offset * 0.35), 0.102 - offset * 0.2, 0.115 - offset * 0.7),
          new THREE.Vector3(side * (0.23 + offset * 0.15), 0.015 - offset * 0.25, 0.045 - offset * 0.8),
        ]);
        const strand = new THREE.Mesh(
          track(new THREE.TubeGeometry(curve, 16, 0.032 - k * 0.004, 10, false)),
          hairMat
        );
        strand.castShadow = true;
        group.add(strand);
      }
    }
  } else {
    const fadeCap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.25, 36, 26, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      hairMat
    );
    fadeCap.scale.set(1.03, bodyType === "male" ? 1.05 : 1.0, 1.03);
    fadeCap.position.set(0, 0.018, -0.012);
    fadeCap.rotation.x = -0.52;
    fadeCap.castShadow = true;
    group.add(fadeCap);

    // Full back & nape coverage for modern fade (zero bald spots!)
    const fadeBackShell = new THREE.Mesh(
      track(
        new THREE.SphereGeometry(
          0.252,
          36,
          26,
          Math.PI * 0.96,
          Math.PI * 1.08,
          0,
          Math.PI * 0.84
        )
      ),
      hairMat
    );
    fadeBackShell.scale.set(1.03, bodyType === "male" ? 1.03 : 0.98, 1.03);
    fadeBackShell.position.set(0, 0.004, -0.008);
    fadeBackShell.castShadow = true;
    group.add(fadeBackShell);

    const topCrop = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.19, 28, 20)),
      hairMat
    );
    topCrop.scale.set(1.06, 0.56, 1.14);
    topCrop.position.set(0, 0.21, -0.01);
    topCrop.castShadow = true;
    group.add(topCrop);

    const hairlineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.215, 0.098, 0.08),
      new THREE.Vector3(-0.14, 0.17, 0.155),
      new THREE.Vector3(0, 0.186, 0.178),
      new THREE.Vector3(0.14, 0.17, 0.155),
      new THREE.Vector3(0.215, 0.098, 0.08),
    ]);
    const hairline = new THREE.Mesh(
      track(new THREE.TubeGeometry(hairlineCurve, 20, 0.022, 10, false)),
      hairMat
    );
    group.add(hairline);
  }

  return { group, disposables };
}

/**
 * Builds the complete articulated 3D avatar rig with a round petite head
 * and crisp 2D-illustrated Bratz face (with smooth 3-frame blinking & all 6 emotions!).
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

  // 3 Pre-rendered 2D Face Textures (Open, Half-Blink, Closed) for zero-lag smooth blinking!
  const baseFaceParams = {
    skinTone: persona.skinTone,
    bodyType: persona.bodyType,
    eyeColor: persona.eyeColor,
    hairColor: persona.hairColor,
    emotion: persona.emotion,
    makeup: persona.makeup,
  };
  const faceOpenTex = trackTex(
    create2DFaceTexture({ ...baseFaceParams, blinkPhase: 0 })
  );
  const faceHalfTex = trackTex(
    create2DFaceTexture({ ...baseFaceParams, blinkPhase: 0.5 })
  );
  const faceClosedTex = trackTex(
    create2DFaceTexture({ ...baseFaceParams, blinkPhase: 1 })
  );
  const denimTex = trackTex(createDenimTexture());

  // Soft satin-gloss porcelain material so the 2D Bratz art stays crisp & luminous!
  const faceSkinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#FFFFFF",
      map: faceOpenTex,
      roughness: 0.34,
      metalness: 0.01,
      clearcoat: isFemale ? 0.38 : 0.22,
      clearcoatRoughness: 0.28,
      sheen: 0.22,
      sheenColor: new THREE.Color(shiftHex(persona.skinTone, 0.14)),
      sheenRoughness: 0.55,
    })
  );

  const bodySkinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: persona.skinTone,
      roughness: 0.3,
      metalness: 0.02,
      clearcoat: isFemale ? 0.42 : 0.26,
      clearcoatRoughness: 0.26,
    })
  );

  const earringMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: isChrome ? "#EEF4FC" : "#F6DA98",
      metalness: 0.95,
      roughness: 0.1,
      clearcoat: 1.0,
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

  const pelvisWidth = isFemale ? 0.16 : 0.15;
  const pelvis = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(pelvisWidth, 24, 18)),
    isChrome ? baggyDenimMat : luxeTrouserMat
  );
  pelvis.scale.set(1.14, 0.78, 0.84);
  pelvis.castShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(pelvisWidth * 1.04, pelvisWidth * 1.12, 0.058, 24)),
    isChrome ? blackSleekMat : lilacAccentMat
  );
  belt.position.y = 0.05;
  belt.scale.set(1.06, 1, 0.82);
  hips.add(belt);

  const buckle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.062, 0.04, 0.024)),
    earringMat
  );
  buckle.position.set(0, 0.05, pelvisWidth * 0.9);
  hips.add(buckle);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  const shoulderHalfW = isFemale ? 0.168 : 0.22;
  const torsoHeight = isFemale ? 0.39 : 0.43;

  if (isChrome && isFemale) {
    const midriff = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.094, 0.114, 0.145, 24)),
      bodySkinMat
    );
    midriff.position.y = 0.055;
    midriff.scale.set(1.04, 1, 0.76);
    midriff.castShadow = true;
    torso.add(midriff);
  } else {
    const lowerTop = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(
          isFemale ? 0.104 : 0.14,
          isFemale ? 0.122 : 0.145,
          0.16,
          24
        )
      ),
      isChrome ? blackSleekMat : lilacAccentMat
    );
    lowerTop.position.y = 0.06;
    lowerTop.scale.set(1.06, 1, 0.8);
    lowerTop.castShadow = true;
    torso.add(lowerTop);
  }

  const chestTop = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        isFemale ? 0.132 : 0.175,
        isFemale ? 0.098 : 0.14,
        0.26,
        24
      )
    ),
    isChrome ? blackSleekMat : lilacAccentMat
  );
  chestTop.position.y = 0.24;
  chestTop.scale.set(1.06, 1, 0.8);
  chestTop.castShadow = true;
  torso.add(chestTop);

  const outerMat = isChrome ? chromePufferMat : creamPufferMat;
  const puffRibCount = 3;
  for (let i = 0; i < puffRibCount; i++) {
    const t = i / (puffRibCount - 1);
    const ribY = 0.14 + t * 0.19;
    const ribR = THREE.MathUtils.lerp(
      isFemale ? 0.126 : 0.162,
      isFemale ? 0.15 : 0.192,
      t
    );
    const pufferGeo = trackGeo(
      new THREE.TorusGeometry(
        ribR,
        isChrome ? 0.042 : 0.05,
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

  const collarGeo = trackGeo(
    new THREE.TorusGeometry(0.102, 0.034, 14, 28, Math.PI * 1.52)
  );
  collarGeo.rotateX(Math.PI / 2);
  const collar = new THREE.Mesh(collarGeo, outerMat);
  collar.rotation.y = -0.74 * Math.PI;
  collar.position.set(0, torsoHeight - 0.01, -0.01);
  collar.castShadow = true;
  torso.add(collar);

  // Graceful slender neck
  const neck = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        isFemale ? 0.042 : 0.054,
        isFemale ? 0.052 : 0.064,
        0.13,
        20
      )
    ),
    bodySkinMat
  );
  neck.position.y = torsoHeight + 0.046;
  neck.castShadow = true;
  torso.add(neck);

  const necklace = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(isFemale ? 0.054 : 0.062, 0.007, 10, 24)),
    earringMat
  );
  necklace.rotation.x = Math.PI / 2 + 0.12;
  necklace.position.y = torsoHeight + 0.014;
  torso.add(necklace);

  // =====================
  // ROUND, PETITE HEAD WITH CRISP 2D BRATZ FACE
  // =====================
  const head = new THREE.Group();
  head.position.y = torsoHeight + 0.242;
  // Petite & adorably round head scale (automatically scales hair & earrings cleanly!)
  if (isFemale) {
    head.scale.set(0.84, 0.82, 0.84);
  } else {
    head.scale.set(0.88, 0.88, 0.88);
  }
  torso.add(head);

  const headGeo = trackGeo(createRoundPetiteHeadGeometry(persona.bodyType));
  const headMesh = new THREE.Mesh(headGeo, faceSkinMat);
  headMesh.rotation.y = -Math.PI / 2; // Maps 2D canvas front center (1024, 512) squarely to +Z!
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Dainty Ears & Chunky Silver/Gold Hoop Earrings
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.036, 14, 12)),
      bodySkinMat
    );
    ear.scale.set(0.46, 1.08, 0.78);
    ear.position.set(side * 0.242, -0.018, -0.012);
    ear.rotation.y = side * 0.24;
    head.add(ear);

    const hoop = new THREE.Mesh(
      trackGeo(
        new THREE.TorusGeometry(
          isFemale ? 0.036 : 0.014,
          isFemale ? 0.0062 : 0.0042,
          10,
          22
        )
      ),
      earringMat
    );
    hoop.position.set(side * 0.248, -0.076, -0.002);
    hoop.rotation.y = Math.PI / 2 - side * 0.14;
    head.add(hoop);
  }

  // Hairstyle (all 7 styles fit seamlessly on the round petite head!)
  const builtHair = buildHairstyle(persona.hairstyle, persona.hairColor, persona.bodyType);
  disposables.push(...builtHair.disposables);
  const hairGroup = builtHair.group;
  head.add(hairGroup);

  // =====================
  // ARMS
  // =====================
  const buildArm = (side: -1 | 1) => {
    const upperGroup = new THREE.Group();
    upperGroup.position.set(side * (shoulderHalfW + 0.026), torsoHeight - 0.055, 0);
    torso.add(upperGroup);

    const sleeveIsPuffer = !isChrome;
    const armRadius = sleeveIsPuffer ? 0.064 : isFemale ? 0.036 : 0.048;

    const shoulder = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(armRadius * 1.06, 16, 14)),
      sleeveIsPuffer ? creamPufferMat : bodySkinMat
    );
    shoulder.castShadow = true;
    upperGroup.add(shoulder);

    const upperArm = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(armRadius * 0.94, 0.22, 10, 16)),
      sleeveIsPuffer ? creamPufferMat : bodySkinMat
    );
    upperArm.position.y = -0.13;
    upperArm.castShadow = true;
    upperGroup.add(upperArm);

    const forearmGroup = new THREE.Group();
    forearmGroup.position.y = -0.25;
    upperGroup.add(forearmGroup);

    const forearm = new THREE.Mesh(
      trackGeo(
        new THREE.CapsuleGeometry(
          sleeveIsPuffer ? 0.056 : isFemale ? 0.032 : 0.042,
          0.21,
          10,
          16
        )
      ),
      sleeveIsPuffer ? creamPufferMat : bodySkinMat
    );
    forearm.position.y = -0.115;
    forearm.castShadow = true;
    forearmGroup.add(forearm);

    if (sleeveIsPuffer) {
      const cuff = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.044, 0.013, 10, 18)),
        lilacAccentMat
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.22;
      forearmGroup.add(cuff);
    }

    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isFemale ? 0.034 : 0.042, 14, 12)),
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
  // LEGS & BOOTS
  // =====================
  const buildLeg = (side: -1 | 1) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * (isFemale ? 0.088 : 0.095), -0.04, 0);
    hips.add(legGroup);

    const pantMat = isChrome ? baggyDenimMat : luxeTrouserMat;
    const thighLen = isFemale ? 0.36 : 0.39;
    const shinLen = isFemale ? 0.39 : 0.41;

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

    const shinGroup = new THREE.Group();
    shinGroup.position.y = -thighLen;
    legGroup.add(shinGroup);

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
    sprite.position.set(0, isFemale ? 2.02 : 2.12, 0);
    root.add(sprite);
  }

  // =====================
  // ANIMATION CONTROLLER (with smooth 3-frame 2D blinking!)
  // =====================
  let currentFaceTex: THREE.CanvasTexture = faceOpenTex;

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

    const breath = Math.sin(time * 2.1) * 0.012;
    const walkBob = isMoving ? Math.abs(Math.sin(phase)) * 0.055 * speedFactor : 0;
    hips.position.y = baseHipY + breath + walkBob + jumpOffset;

    hips.rotation.z = isMoving
      ? Math.sin(phase) * (isFemale ? 0.072 : 0.03) * speedFactor
      : Math.sin(time * 1.4) * 0.012;
    hips.rotation.y = isMoving ? Math.sin(phase) * 0.08 * speedFactor : 0;

    torso.rotation.x = isMoving ? 0.07 * speedFactor : 0;
    torso.rotation.y = isMoving
      ? -Math.sin(phase) * 0.1 * speedFactor
      : Math.sin(time * 1.1) * 0.02;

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

    head.rotation.y = Math.sin(time * 0.85) * 0.06;
    head.rotation.z = Math.sin(time * 1.3) * 0.025;
    hairGroup.rotation.x = isMoving
      ? 0.05 * speedFactor + Math.abs(Math.sin(phase)) * 0.03 * speedFactor
      : 0;
    hairGroup.rotation.z = isMoving ? Math.cos(phase) * 0.035 * speedFactor : 0;

    // Smooth 3-frame 2D blinking (open -> half -> closed -> half -> open every ~3.6s)
    const blinkCycle = time % 3.6;
    let nextTex = faceOpenTex;
    if (blinkCycle > 3.4 && blinkCycle <= 3.44) {
      nextTex = faceHalfTex;
    } else if (blinkCycle > 3.44 && blinkCycle <= 3.54) {
      nextTex = faceClosedTex;
    } else if (blinkCycle > 3.54 && blinkCycle <= 3.58) {
      nextTex = faceHalfTex;
    }
    if (nextTex !== currentFaceTex) {
      currentFaceTex = nextTex;
      faceSkinMat.map = nextTex;
      faceSkinMat.needsUpdate = true;
    }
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
    baseHipY,
    dispose,
    updateAnimation,
  };
}
