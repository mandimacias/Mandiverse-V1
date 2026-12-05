import * as THREE from "three";
import { BodyType, HairstyleId, Persona } from "./avatar-personas";
import {
  create2DFaceTexture,
  createCamoTexture,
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

    // Soft round petite doll proportions for female; stronger athletic masculine head for male
    v.y *= isFemale ? 0.95 : 1.05;
    v.z *= isFemale ? 1.03 : 0.97;

    if (ny < -0.25) {
      const t = THREE.MathUtils.clamp((-0.25 - ny) / 0.75, 0, 1);
      const smoothT = t * t * (3 - 2 * t);
      if (isFemale) {
        v.z *= 1 - smoothT * 0.14;
        v.x *= 1 - smoothT * 0.06;
      } else {
        // Stronger squared masculine jaw & subtly defined chin
        v.z *= 1 - smoothT * 0.04;
        if (v.x > 0.04) {
          v.x += smoothT * 0.012;
        }
      }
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
  } else if (hairstyle === "locs-cap") {
    // Inspired directly by the male streetwear reference image: Freeform Locs + Olive Cap!
    addScalpCap(0.46, 1.05, false);

    // Dynamic textured freeform locs peeking out around both sides & the back
    const locSpecs = [
      // Left side locs
      [-0.24, 0.08, 0.02, -0.55, 0.1, 0.14],
      [-0.26, 0.03, -0.02, -0.82, 0.05, 0.15],
      [-0.25, -0.02, -0.05, -1.05, -0.1, 0.14],
      [-0.23, -0.07, -0.08, -1.25, -0.15, 0.13],
      [-0.2, 0.11, -0.07, -0.45, -0.25, 0.14],
      // Right side locs
      [0.24, 0.08, 0.02, 0.55, -0.1, 0.14],
      [0.26, 0.03, -0.02, 0.82, -0.05, 0.15],
      [0.25, -0.02, -0.05, 1.05, 0.1, 0.14],
      [0.23, -0.07, -0.08, 1.25, 0.15, 0.13],
      [0.2, 0.11, -0.07, 0.45, 0.25, 0.14],
      // Back locs fanning cleanly around the nape
      [-0.14, 0.02, -0.22, -0.35, -0.7, 0.15],
      [-0.07, -0.02, -0.24, -0.15, -0.85, 0.16],
      [0.0, -0.03, -0.25, 0.0, -0.9, 0.16],
      [0.07, -0.02, -0.24, 0.15, -0.85, 0.16],
      [0.14, 0.02, -0.22, 0.35, -0.7, 0.15],
      [-0.12, -0.09, -0.21, -0.3, -1.1, 0.13],
      [0.0, -0.11, -0.22, 0.0, -1.15, 0.14],
      [0.12, -0.09, -0.21, 0.3, -1.1, 0.13],
    ];
    locSpecs.forEach(([x, y, z, rz, rx, len]) => {
      const loc = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.026, len, 6, 10)),
        hairMat
      );
      loc.position.set(x, y, z);
      loc.rotation.set(rx, 0, rz);
      loc.castShadow = true;
      group.add(loc);
    });

    // Olive-Sage Streetwear Baseball Cap tilted slightly sideways/back (Ref image!)
    const capMat = new THREE.MeshStandardMaterial({
      color: "#7E8357",
      roughness: 0.78,
      metalness: 0.04,
    });
    const capDarkMat = new THREE.MeshStandardMaterial({
      color: "#5D623F",
      roughness: 0.85,
    });
    disposables.push(capMat, capDarkMat);

    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.125, -0.01);
    hatGroup.rotation.set(-0.22, -0.26, -0.06); // Cool angled streetwear cap tilt!

    const crown = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.256, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.54)),
      capMat
    );
    crown.scale.set(1.02, 0.9, 1.06);
    crown.castShadow = true;
    hatGroup.add(crown);

    // Top cap button
    const topBtn = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.024, 12, 10)),
      capDarkMat
    );
    topBtn.position.set(0, 0.225, 0);
    hatGroup.add(topBtn);

    // Sculpted curved baseball cap brim extending out to the front-right
    const brimGeo = track(
      new THREE.CylinderGeometry(0.22, 0.23, 0.018, 28, 1, false, -Math.PI * 0.45, Math.PI * 0.9)
    );
    const brim = new THREE.Mesh(brimGeo, capDarkMat);
    brim.position.set(0, 0.012, 0.145);
    brim.scale.set(1.06, 1, 0.82);
    brim.rotation.x = 0.08;
    brim.castShadow = true;
    hatGroup.add(brim);

    group.add(hatGroup);
  } else if (hairstyle === "rebel-quiff") {
    // Sexy new-age James Dean short swept side-part comb-over / modern quiff!
    addScalpCap(0.45, 1.035, false);

    // Sculpted asymmetrical swept-over crown volume (lifted high from left part -> swept to right!)
    const mainQuiff = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.18, 28, 22)),
      hairMat
    );
    mainQuiff.scale.set(1.18, 0.66, 1.24);
    mainQuiff.position.set(0.035, 0.242, 0.045);
    mainQuiff.rotation.set(-0.22, -0.18, -0.18);
    mainQuiff.castShadow = true;
    group.add(mainQuiff);

    // 5 sculpted sweeping comb-over ribbons arching smoothly from left side-part across the crown!
    const sweepRows = [
      { zOff: 0.145, liftY: 0.278, r: 0.044 },
      { zOff: 0.095, liftY: 0.295, r: 0.048 },
      { zOff: 0.035, liftY: 0.292, r: 0.048 },
      { zOff: -0.03, liftY: 0.272, r: 0.045 },
      { zOff: -0.095, liftY: 0.238, r: 0.042 },
    ];
    sweepRows.forEach((row) => {
      const sweepCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.145, 0.185, row.zOff - 0.02),
        new THREE.Vector3(-0.04, row.liftY, row.zOff + 0.025),
        new THREE.Vector3(0.095, row.liftY - 0.018, row.zOff + 0.015),
        new THREE.Vector3(0.215, 0.145, row.zOff - 0.035),
        new THREE.Vector3(0.232, 0.04, row.zOff - 0.075),
      ]);
      const strand = new THREE.Mesh(
        track(new THREE.TubeGeometry(sweepCurve, 22, row.r, 12, false)),
        hairMat
      );
      strand.scale.set(1, 0.78, 1);
      strand.castShadow = true;
      group.add(strand);
    });

    // Effortless slightly tousled James Dean front curl dipping softly near the upper right brow
    const rebelCurl = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.06, 0.255, 0.175),
      new THREE.Vector3(0.04, 0.272, 0.205),
      new THREE.Vector3(0.14, 0.228, 0.195),
      new THREE.Vector3(0.19, 0.158, 0.165),
    ]);
    const curlMesh = new THREE.Mesh(
      track(new THREE.TubeGeometry(rebelCurl, 18, 0.03, 10, false)),
      hairMat
    );
    curlMesh.scale.set(1, 0.8, 0.85);
    curlMesh.castShadow = true;
    group.add(curlMesh);

    // Clean sleek tapered left side comb-back & sideburns
    for (const side of [-1, 1] as const) {
      const sideSweep = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.205, 0.14, 0.09),
        new THREE.Vector3(side * 0.238, 0.07, 0.03),
        new THREE.Vector3(side * 0.232, -0.02, -0.05),
      ]);
      const sideMesh = new THREE.Mesh(
        track(new THREE.TubeGeometry(sideSweep, 14, 0.03, 10, false)),
        hairMat
      );
      sideMesh.scale.set(0.75, 1, 1);
      group.add(sideMesh);
    }
  } else if (hairstyle === "dread-fringe") {
    // Inspired by Ref Grid Row 2 Col 1: Cascading Textured Dreadlock Fringe!
    addScalpCap(0.46, 1.05, false);

    // Subtle warmer tip accent material for dynamic dread depth
    const tipMat = new THREE.MeshPhysicalMaterial({
      color: shiftHex(hairColor, 0.14),
      map,
      bumpMap,
      bumpScale: 0.008,
      roughness: 0.28,
      clearcoat: 0.55,
    });
    disposables.push(tipMat);

    // 7 iconic forward-draping forehead fringe locs (stopping cleanly above eyes!)
    const frontFringe = [
      { x: -0.14, yEnd: 0.08, zEnd: 0.21, sway: -0.04 },
      { x: -0.095, yEnd: 0.095, zEnd: 0.24, sway: -0.025 },
      { x: -0.048, yEnd: 0.11, zEnd: 0.255, sway: -0.01 },
      { x: 0.0, yEnd: 0.115, zEnd: 0.26, sway: 0.015 },
      { x: 0.05, yEnd: 0.105, zEnd: 0.252, sway: 0.02 },
      { x: 0.1, yEnd: 0.09, zEnd: 0.235, sway: 0.03 },
      { x: 0.145, yEnd: 0.075, zEnd: 0.205, sway: 0.045 },
    ];
    frontFringe.forEach((f, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(f.x * 0.55, 0.255, 0.02),
        new THREE.Vector3(f.x * 0.95, 0.235, 0.155),
        new THREE.Vector3(f.x + f.sway * 0.5, 0.165, f.zEnd * 0.96),
        new THREE.Vector3(f.x + f.sway, f.yEnd, f.zEnd),
      ]);
      const loc = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 16, 0.024, 8, false)),
        idx % 2 === 0 ? hairMat : tipMat
      );
      loc.castShadow = true;
      group.add(loc);
    });

    // Side & back cascading dreads framing the temples and full back of head
    const ringCount = 14;
    for (let i = 0; i < ringCount; i++) {
      const u = i / (ringCount - 1);
      const theta = THREE.MathUtils.lerp(-2.55, 2.55, u);
      // Skip dead front where fringe already drapes
      if (Math.abs(theta) < 0.72) continue;
      const sx = Math.sin(theta) * 0.25;
      const sz = Math.cos(theta) * 0.23 - 0.02;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.45, 0.25, sz * 0.45 - 0.02),
        new THREE.Vector3(sx * 0.98, 0.19, sz * 0.95),
        new THREE.Vector3(sx * 1.15, 0.03, sz * 1.12),
        new THREE.Vector3(sx * 1.12, -0.14 - (i % 3) * 0.03, sz * 1.08),
      ]);
      const loc = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 16, 0.026, 8, false)),
        i % 3 === 0 ? tipMat : hairMat
      );
      loc.castShadow = true;
      group.add(loc);
    }
  } else {
    // liberty-spikes: Inspired by Ref Grid Row 1 Col 4 — Bold Punk Rockstar Liberty Spikes!
    addScalpCap(0.46, 1.05, false);

    // Front-crown radial fan of 9 dramatic sculpted punk spikes
    const frontSpikes = [
      { angZ: -1.42, angX: 0.08, len: 0.25, r: 0.044 },
      { angZ: -1.08, angX: 0.05, len: 0.29, r: 0.048 },
      { angZ: -0.74, angX: 0.02, len: 0.32, r: 0.052 },
      { angZ: -0.38, angX: 0.0, len: 0.34, r: 0.054 },
      { angZ: 0.0, angX: -0.02, len: 0.35, r: 0.056 },
      { angZ: 0.38, angX: 0.0, len: 0.34, r: 0.054 },
      { angZ: 0.74, angX: 0.02, len: 0.32, r: 0.052 },
      { angZ: 1.08, angX: 0.05, len: 0.29, r: 0.048 },
      { angZ: 1.42, angX: 0.08, len: 0.25, r: 0.044 },
    ];
    frontSpikes.forEach((sp) => {
      const coneGeo = track(new THREE.ConeGeometry(sp.r, sp.len, 12));
      coneGeo.translate(0, sp.len * 0.5, 0);
      const spike = new THREE.Mesh(coneGeo, hairMat);
      spike.position.set(
        -Math.sin(sp.angZ) * 0.2,
        0.04 + Math.cos(sp.angZ) * 0.19,
        0.03
      );
      spike.rotation.z = sp.angZ;
      spike.rotation.x = sp.angX;
      spike.castShadow = true;
      group.add(spike);
    });

    // Staggered back row of 6 spikes so the punk silhouette rocks from 360 degrees!
    const backSpikes = [-1.15, -0.7, -0.24, 0.24, 0.7, 1.15];
    backSpikes.forEach((angZ) => {
      const len = 0.27;
      const coneGeo = track(new THREE.ConeGeometry(0.046, len, 12));
      coneGeo.translate(0, len * 0.5, 0);
      const spike = new THREE.Mesh(coneGeo, hairMat);
      spike.position.set(
        -Math.sin(angZ) * 0.19,
        0.03 + Math.cos(angZ) * 0.18,
        -0.12
      );
      spike.rotation.z = angZ;
      spike.rotation.x = -0.45;
      spike.castShadow = true;
      group.add(spike);
    });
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
    facialHair: persona.facialHair,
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
  const camoTex = trackTex(createCamoTexture());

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
      color: isChrome ? "#1E2028" : isFemale ? "#C9C2E8" : "#24262E",
      roughness: 0.35,
      metalness: 0.3,
    })
  );

  // Masculine streetwear fabric materials (Matte heavyweight tee, Olive Camo vest/cargo, Charcoal varsity!)
  const matteBlackTeeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#1B1B20",
      roughness: 0.82,
      metalness: 0.04,
    })
  );

  const camoCargoMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      map: camoTex,
      roughness: 0.82,
      metalness: 0.04,
    })
  );

  const oliveTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#3F4B30",
      roughness: 0.72,
      metalness: 0.08,
    })
  );

  const slateCargoMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#31353E",
      roughness: 0.76,
      metalness: 0.06,
    })
  );

  const varsityCreamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: "#ECE9E2",
      roughness: 0.65,
      metalness: 0.04,
    })
  );

  const goldChainMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#F0C96A",
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 0.8,
    })
  );

  const malePantsMat = isChrome ? camoCargoMat : slateCargoMat;

  // Root & Hierarchy
  const root = new THREE.Group();
  const baseHipY = isFemale ? 0.87 : 0.94;

  const hips = new THREE.Group();
  hips.position.y = baseHipY;
  root.add(hips);

  const pelvisWidth = isFemale ? 0.16 : 0.165;
  const pelvis = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(pelvisWidth, 24, 18)),
    isFemale ? (isChrome ? baggyDenimMat : luxeTrouserMat) : malePantsMat
  );
  pelvis.scale.set(isFemale ? 1.14 : 1.08, 0.78, 0.86);
  pelvis.castShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(pelvisWidth * 1.04, pelvisWidth * 1.1, 0.058, 24)),
    isFemale ? (isChrome ? blackSleekMat : lilacAccentMat) : matteBlackTeeMat
  );
  belt.position.y = 0.05;
  belt.scale.set(1.06, 1, 0.84);
  hips.add(belt);

  const buckle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.062, 0.04, 0.024)),
    isFemale ? earringMat : goldChainMat
  );
  buckle.position.set(0, 0.05, pelvisWidth * 0.9);
  hips.add(buckle);

  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  const shoulderHalfW = isFemale ? 0.168 : 0.242;
  const torsoHeight = isFemale ? 0.39 : 0.45;

  if (isFemale) {
    // FEMALE OUTFITS (Glossy Chrome Street Puffer Vest OR Gallery Luxe Puffy Cream Bomber)
    if (isChrome) {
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
        trackGeo(new THREE.CylinderGeometry(0.104, 0.122, 0.16, 24)),
        lilacAccentMat
      );
      lowerTop.position.y = 0.06;
      lowerTop.scale.set(1.06, 1, 0.8);
      lowerTop.castShadow = true;
      torso.add(lowerTop);
    }

    const chestTop = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.132, 0.098, 0.26, 24)),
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
      const ribR = THREE.MathUtils.lerp(0.126, 0.15, t);
      const pufferGeo = trackGeo(
        new THREE.TorusGeometry(ribR, isChrome ? 0.042 : 0.05, 14, 32, Math.PI * 1.68)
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
  } else {
    // MALE OUTFITS — Broad Athletic Streetwear Silhouette!
    if (isChrome) {
      // Male Outfit 1: Heavyweight Boxy Black Tee + Olive Camo Tactical Utility Vest (Ref image!)
      const boxyTee = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.205, 0.182, 0.45, 24)),
        matteBlackTeeMat
      );
      boxyTee.position.y = 0.21;
      boxyTee.scale.set(1.12, 1, 0.78);
      boxyTee.castShadow = true;
      torso.add(boxyTee);

      // Crewneck tee collar rib
      const teeCollar = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.088, 0.018, 10, 24)),
        matteBlackTeeMat
      );
      teeCollar.rotation.x = Math.PI / 2;
      teeCollar.position.y = torsoHeight - 0.015;
      torso.add(teeCollar);

      // Sculpted Olive Camo Tactical Utility Vest plate (front & back)
      const vestCore = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.32, 0.31, 0.27)),
        camoCargoMat
      );
      vestCore.position.set(0, 0.23, 0.005);
      vestCore.castShadow = true;
      torso.add(vestCore);

      // Tactical shoulder straps over the black tee
      for (const side of [-1, 1] as const) {
        const strap = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.068, 0.14, 0.24)),
          camoCargoMat
        );
        strap.position.set(side * 0.125, 0.39, 0);
        strap.castShadow = true;
        torso.add(strap);
      }

      // 3 Tactical Front Utility Pouches
      for (let p = -1; p <= 1; p++) {
        const pouch = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.082, 0.105, 0.048)),
          oliveTrimMat
        );
        pouch.position.set(p * 0.095, 0.165, 0.148);
        pouch.castShadow = true;
        torso.add(pouch);

        const flap = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.084, 0.026, 0.052)),
          camoCargoMat
        );
        flap.position.set(p * 0.095, 0.212, 0.15);
        torso.add(flap);
      }

      // Red/White Streetwear Chest Patch (nod to the TRILLIONZ vest patch in ref image!)
      const patchBack = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.15, 0.052, 0.016)),
        trackMat(new THREE.MeshStandardMaterial({ color: "#F4F2EC", roughness: 0.6 }))
      );
      patchBack.position.set(0, 0.305, 0.144);
      torso.add(patchBack);

      const patchRed = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.132, 0.036, 0.018)),
        trackMat(new THREE.MeshStandardMaterial({ color: "#C84B31", roughness: 0.5 }))
      );
      patchRed.position.set(0, 0.305, 0.146);
      torso.add(patchRed);

      // Gold pocket chain accent
      const pocketChain = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.028, 0.006, 8, 16)),
        goldChainMat
      );
      pocketChain.position.set(0.095, 0.155, 0.175);
      torso.add(pocketChain);
    } else {
      // Male Outfit 2: Broad Athletic Heavyweight Varsity Bomber + Dark Tee
      const innerTee = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.185, 0.165, 0.43, 24)),
        matteBlackTeeMat
      );
      innerTee.position.y = 0.21;
      innerTee.scale.set(1.08, 1, 0.78);
      innerTee.castShadow = true;
      torso.add(innerTee);

      // Open-front boxy athletic cream varsity jacket panels
      for (const side of [-1, 1] as const) {
        const panel = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.165, 0.38, 0.285)),
          varsityCreamMat
        );
        panel.position.set(side * 0.118, 0.23, -0.005);
        panel.castShadow = true;
        torso.add(panel);
      }

      // Back panel of varsity bomber
      const backPanel = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.36, 0.38, 0.14)),
        varsityCreamMat
      );
      backPanel.position.set(0, 0.23, -0.082);
      backPanel.castShadow = true;
      torso.add(backPanel);

      // Charcoal ribbed varsity collar (baked horizontal + cleanly open at +Z front!)
      const vCollarGeo = trackGeo(
        new THREE.TorusGeometry(0.112, 0.024, 12, 24, Math.PI * 1.48)
      );
      vCollarGeo.rotateX(Math.PI / 2);
      const vCollar = new THREE.Mesh(vCollarGeo, slateCargoMat);
      vCollar.rotation.y = -0.76 * Math.PI;
      vCollar.position.set(0, torsoHeight - 0.012, -0.01);
      torso.add(vCollar);

      const vHem = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.195, 0.188, 0.055, 24)),
        slateCargoMat
      );
      vHem.position.y = 0.05;
      vHem.scale.set(1.12, 1, 0.8);
      torso.add(vHem);
    }
  }

  // Neck (Graceful slender neck on Female; Stronger athletic neck on Male!)
  const neck = new THREE.Mesh(
    trackGeo(
      new THREE.CylinderGeometry(
        isFemale ? 0.042 : 0.062,
        isFemale ? 0.052 : 0.072,
        0.135,
        20
      )
    ),
    bodySkinMat
  );
  neck.position.y = torsoHeight + 0.048;
  neck.castShadow = true;
  torso.add(neck);

  // Necklace (Glossy choker on Female; Cool gold chain on Male!)
  if (isFemale) {
    const necklace = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.054, 0.007, 10, 24)),
      earringMat
    );
    necklace.rotation.x = Math.PI / 2 + 0.12;
    necklace.position.y = torsoHeight + 0.014;
    torso.add(necklace);
  } else {
    const chain = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.082, 0.0065, 8, 24)),
      goldChainMat
    );
    chain.rotation.x = Math.PI / 2 + 0.25;
    chain.position.set(0, torsoHeight - 0.012, 0.02);
    torso.add(chain);
  }

  // =====================
  // HEAD (Petite Round Doll on Female; Stronger Masculine Head on Male!)
  // =====================
  const head = new THREE.Group();
  head.position.y = torsoHeight + (isFemale ? 0.242 : 0.255);
  if (isFemale) {
    head.scale.set(0.84, 0.82, 0.84);
  } else {
    head.scale.set(0.9, 0.92, 0.9);
  }
  torso.add(head);

  const headGeo = trackGeo(createRoundPetiteHeadGeometry(persona.bodyType));
  const headMesh = new THREE.Mesh(headGeo, faceSkinMat);
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Ears (Chunky Hoop Earrings on Female; Clean Masculine Ears on Male!)
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(isFemale ? 0.036 : 0.042, 14, 12)),
      bodySkinMat
    );
    ear.scale.set(0.46, 1.08, 0.78);
    ear.position.set(side * 0.242, -0.018, -0.012);
    ear.rotation.y = side * 0.24;
    head.add(ear);

    if (isFemale) {
      const hoop = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.036, 0.0062, 10, 22)),
        earringMat
      );
      hoop.position.set(side * 0.248, -0.076, -0.002);
      hoop.rotation.y = Math.PI / 2 - side * 0.14;
      head.add(hoop);
    }
  }

  // Hairstyle
  const builtHair = buildHairstyle(persona.hairstyle, persona.hairColor, persona.bodyType);
  disposables.push(...builtHair.disposables);
  const hairGroup = builtHair.group;
  head.add(hairGroup);

  // =====================
  // ARMS (Sleek on Female; Broad Athletic + Oversized Tee Sleeves / Varsity Sleeves on Male!)
  // =====================
  const buildArm = (side: -1 | 1) => {
    const upperGroup = new THREE.Group();
    upperGroup.position.set(
      side * (shoulderHalfW + (isFemale ? 0.026 : 0.018)),
      torsoHeight - 0.055,
      0
    );
    torso.add(upperGroup);

    if (isFemale) {
      const sleeveIsPuffer = !isChrome;
      const armRadius = sleeveIsPuffer ? 0.064 : 0.036;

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
        trackGeo(new THREE.CapsuleGeometry(sleeveIsPuffer ? 0.056 : 0.032, 0.21, 10, 16)),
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
        trackGeo(new THREE.SphereGeometry(0.034, 14, 12)),
        bodySkinMat
      );
      hand.scale.set(0.82, 1.18, 0.65);
      hand.position.y = -0.255;
      forearmGroup.add(hand);

      return { upperGroup, forearmGroup };
    }

    // MALE ARMS: Oversized Short Tee Sleeve + Muscular Forearm (Tactical Streetwear)
    // OR Heavyweight Charcoal Varsity Sleeve (Varsity Street)!
    const upperMat = isChrome ? matteBlackTeeMat : slateCargoMat;
    const forearmMat = isChrome ? bodySkinMat : slateCargoMat;
    const sleeveR = isChrome ? 0.072 : 0.068;

    const shoulder = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(sleeveR * 1.05, 16, 14)),
      upperMat
    );
    shoulder.castShadow = true;
    upperGroup.add(shoulder);

    // Dropped oversized tee sleeve / varsity upper sleeve
    const upperSleeve = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(sleeveR * 0.96, sleeveR * 1.04, 0.22, 18)),
      upperMat
    );
    upperSleeve.position.y = -0.115;
    upperSleeve.castShadow = true;
    upperGroup.add(upperSleeve);

    // Muscular skin bicep emerging cleanly from tee sleeve
    if (isChrome) {
      const bicep = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.05, 0.09, 8, 14)),
        bodySkinMat
      );
      bicep.position.y = -0.22;
      bicep.castShadow = true;
      upperGroup.add(bicep);
    }

    const forearmGroup = new THREE.Group();
    forearmGroup.position.y = -0.26;
    upperGroup.add(forearmGroup);

    const forearm = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(isChrome ? 0.048 : 0.056, 0.22, 10, 16)),
      forearmMat
    );
    forearm.position.y = -0.115;
    forearm.castShadow = true;
    forearmGroup.add(forearm);

    if (!isChrome) {
      const cuff = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.048, 0.014, 10, 18)),
        varsityCreamMat
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.225;
      forearmGroup.add(cuff);
    }

    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.048, 14, 12)),
      bodySkinMat
    );
    hand.scale.set(0.88, 1.15, 0.72);
    hand.position.y = -0.26;
    forearmGroup.add(hand);

    return { upperGroup, forearmGroup };
  };

  const leftArmRig = buildArm(-1);
  const rightArmRig = buildArm(1);

  // =====================
  // LEGS & BOOTS / CARGO PANTS
  // =====================
  const buildLeg = (side: -1 | 1) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * (isFemale ? 0.088 : 0.102), -0.04, 0);
    hips.add(legGroup);

    const pantMat = isFemale
      ? isChrome
        ? baggyDenimMat
        : luxeTrouserMat
      : malePantsMat;
    const thighLen = isFemale ? 0.36 : 0.4;
    const shinLen = isFemale ? 0.39 : 0.42;

    const thigh = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(
          isFemale ? (isChrome ? 0.096 : 0.088) : 0.106,
          isFemale ? (isChrome ? 0.118 : 0.1) : 0.112,
          thighLen,
          20
        )
      ),
      pantMat
    );
    thigh.position.y = -thighLen * 0.5;
    thigh.castShadow = true;
    legGroup.add(thigh);

    // Sculpted side cargo pocket on Male cargo pants!
    if (!isFemale) {
      const cargoPocket = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.036, 0.125, 0.095)),
        isChrome ? oliveTrimMat : matteBlackTeeMat
      );
      cargoPocket.position.set(side * 0.104, -thighLen * 0.58, 0.01);
      cargoPocket.castShadow = true;
      legGroup.add(cargoPocket);
    }

    const shinGroup = new THREE.Group();
    shinGroup.position.y = -thighLen;
    legGroup.add(shinGroup);

    const shin = new THREE.Mesh(
      trackGeo(
        new THREE.CylinderGeometry(
          isFemale ? (isChrome ? 0.116 : 0.098) : 0.11,
          isFemale ? (isChrome ? 0.142 : 0.116) : 0.116,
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
      trackGeo(new THREE.CapsuleGeometry(isFemale ? 0.068 : 0.074, 0.12, 10, 16)),
      bootMat
    );
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.scale.set(1.06, 1.0, 0.78);
    shoeUpper.position.set(0, footY + 0.02, 0.048);
    shoeUpper.castShadow = true;
    shinGroup.add(shoeUpper);

    const shoeSole = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isFemale ? 0.145 : 0.158, 0.05, 0.26)),
      soleMat
    );
    shoeSole.position.set(0, footY - 0.015, 0.045);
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
