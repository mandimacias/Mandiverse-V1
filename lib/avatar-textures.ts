import * as THREE from "three";
import { BodyType } from "./avatar-personas";

function shiftColor(hex: string, amount: number): string {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  hsl.l = THREE.MathUtils.clamp(hsl.l + amount, 0.02, 0.98);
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
 * Generates a glossy airbrushed face map aligned to a SphereGeometry
 * where u=0.5, v=0.5 faces +Z (after rotating sphere by -Math.PI/2 on Y).
 */
export function createFaceTexture(
  skinTone: string,
  bodyType: BodyType
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Base skin tone
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle ambient vertical shading (slightly warmer under jaw, luminous forehead)
  const vGrad = ctx.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0, shiftColor(skinTone, -0.05));
  vGrad.addColorStop(0.35, shiftColor(skinTone, 0.04));
  vGrad.addColorStop(0.65, skinTone);
  vGrad.addColorStop(1, shiftColor(skinTone, -0.09));
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Airbrushed rosy cheek blush (signature dewy doll look)
  const blushColor = mixHex(skinTone, "#E86C78", bodyType === "female" ? 0.56 : 0.25);
  const blushAlpha = bodyType === "female" ? 0.55 : 0.22;

  const drawSoftOval = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: string,
    alpha: number
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Cheeks (left and right of u=0.5 => x=256)
  drawSoftOval(212, 276, 34, 24, blushColor, blushAlpha);
  drawSoftOval(300, 276, 34, 24, blushColor, blushAlpha);

  // Cute subtle nose tip blush
  drawSoftOval(256, 266, 13, 9, blushColor, bodyType === "female" ? 0.32 : 0.14);

  // Dewy highlighter glow on cheekbones, nose bridge, forehead, chin
  const highlight = shiftColor(skinTone, 0.2);
  drawSoftOval(218, 266, 16, 10, highlight, bodyType === "female" ? 0.42 : 0.2);
  drawSoftOval(294, 266, 16, 10, highlight, bodyType === "female" ? 0.42 : 0.2);
  drawSoftOval(256, 250, 7, 16, highlight, 0.34);
  drawSoftOval(256, 200, 26, 16, highlight, 0.22);

  // Soft pearlescent eyeshadow shimmer for female persona
  if (bodyType === "female") {
    const lidShimmer = mixHex(skinTone, "#F5C6E0", 0.52);
    drawSoftOval(228, 232, 20, 12, lidShimmer, 0.52);
    drawSoftOval(284, 232, 20, 12, lidShimmer, 0.52);
  } else {
    // Subtle sculpted brow-bone shadow for male persona
    const browShadow = shiftColor(skinTone, -0.1);
    drawSoftOval(228, 234, 18, 9, browShadow, 0.24);
    drawSoftOval(284, 234, 18, 9, browShadow, 0.24);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a high-detail glossy eyeball texture with customizable iris color,
 * radial fibers, dark limbal ring, and crisp studio catchlights.
 */
export function createIrisTexture(eyeColor: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  // Sclera (warm porcelain white with soft shading near poles)
  const scleraGrad = ctx.createRadialGradient(128, 128, 20, 128, 128, 130);
  scleraGrad.addColorStop(0, "#FFFFFF");
  scleraGrad.addColorStop(0.75, "#F6F1F0");
  scleraGrad.addColorStop(1, "#DCD2D4");
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Iris centered at (128, 128) — mapped directly to front +Z pole of eye sphere
  const cx = 128;
  const cy = 128;
  const irisR = 46;

  // Outer limbal ring
  ctx.beginPath();
  ctx.arc(cx, cy, irisR + 3, 0, Math.PI * 2);
  ctx.fillStyle = shiftColor(eyeColor, -0.32);
  ctx.fill();

  // Base iris gradient
  const irisGrad = ctx.createRadialGradient(cx, cy + 5, 6, cx, cy, irisR);
  irisGrad.addColorStop(0, shiftColor(eyeColor, 0.16));
  irisGrad.addColorStop(0.55, eyeColor);
  irisGrad.addColorStop(0.9, shiftColor(eyeColor, -0.2));
  irisGrad.addColorStop(1, shiftColor(eyeColor, -0.35));
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fillStyle = irisGrad;
  ctx.fill();

  // Radial iris fibers
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 64; i++) {
    const angle = (i / 64) * Math.PI * 2;
    ctx.rotate((Math.PI * 2) / 64);
    ctx.strokeStyle = i % 2 === 0 ? shiftColor(eyeColor, 0.24) : shiftColor(eyeColor, -0.18);
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(irisR - 3, 0);
    ctx.stroke();
    void angle;
  }
  ctx.restore();

  // Warm inner halo around pupil
  const haloGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 26);
  haloGrad.addColorStop(0, shiftColor(eyeColor, 0.28));
  haloGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();

  // Pupil
  ctx.beginPath();
  ctx.arc(cx, cy, 19, 0, Math.PI * 2);
  ctx.fillStyle = "#0A090C";
  ctx.fill();

  // Upper shadow from lashes/eyelid
  const shadowGrad = ctx.createLinearGradient(cx, cy - irisR, cx, cy + 6);
  shadowGrad.addColorStop(0, "rgba(10, 8, 16, 0.42)");
  shadowGrad.addColorStop(1, "rgba(10, 8, 16, 0)");
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR + 2, 0, Math.PI * 2);
  ctx.fill();

  // Crisp studio glossy catchlights
  ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
  ctx.beginPath();
  ctx.ellipse(cx + 15, cy - 15, 9, 6, -0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.beginPath();
  ctx.arc(cx - 14, cy + 14, 4.2, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates silky hair strand streaks for glossy stylized hair rendering.
 */
export function createHairStrandTextures(hairColor: string): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = hairColor;
  cCtx.fillRect(0, 0, 256, 256);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 256, 256);

  const lighter = shiftColor(hairColor, 0.14);
  const darker = shiftColor(hairColor, -0.14);

  for (let x = 0; x < 256; x += 2) {
    const wave = Math.sin(x * 0.37) * 0.5 + Math.cos(x * 0.13) * 0.5;
    cCtx.fillStyle = wave > 0 ? lighter : darker;
    cCtx.globalAlpha = 0.18 + Math.abs(wave) * 0.14;
    cCtx.fillRect(x, 0, 1.5, 256);

    const grey = Math.floor(128 + wave * 65);
    bCtx.fillStyle = `rgb(${grey},${grey},${grey})`;
    bCtx.fillRect(x, 0, 1.5, 256);
  }

  // Glossy horizontal crown sheen band
  const sheenGrad = cCtx.createLinearGradient(0, 0, 0, 256);
  sheenGrad.addColorStop(0, "rgba(0,0,0,0.08)");
  sheenGrad.addColorStop(0.32, "rgba(255,255,255,0.22)");
  sheenGrad.addColorStop(0.45, "rgba(255,255,255,0.04)");
  sheenGrad.addColorStop(0.75, "rgba(255,255,255,0.12)");
  sheenGrad.addColorStop(1, "rgba(0,0,0,0.12)");
  cCtx.globalAlpha = 1;
  cCtx.fillStyle = sheenGrad;
  cCtx.fillRect(0, 0, 256, 256);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);

  return { map, bumpMap };
}

/**
 * Generates a subtle glossy quilted / denim fabric texture for outfits.
 */
export function createDenimTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#16171C";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle diagonal twill weave
  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1;
  for (let i = -256; i < 512; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }

  // Contrast white streetwear topstitch vertical seams
  ctx.strokeStyle = "rgba(215, 224, 238, 0.35)";
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.lineTo(28, 256);
  ctx.moveTo(228, 0);
  ctx.lineTo(228, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates a soft studio HDR-like environment reflection texture using PMREMGenerator.
 */
export function createStudioEnvMap(
  renderer: THREE.WebGLRenderer
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#EAE8F2");

  // Overhead bright studio softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: "#FFFFFF", side: THREE.DoubleSide })
  );
  topBox.position.set(0, 9, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Cool silver-blue left rim panel
  const leftPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: "#DCEEFF", side: THREE.DoubleSide })
  );
  leftPanel.position.set(-10, 3, 4);
  leftPanel.lookAt(0, 1, 0);
  envScene.add(leftPanel);

  // Warm peach-lilac right reflector
  const rightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: "#FCE6F4", side: THREE.DoubleSide })
  );
  rightPanel.position.set(10, 3, 4);
  rightPanel.lookAt(0, 1, 0);
  envScene.add(rightPanel);

  // Front soft fill ring
  const frontPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 8),
    new THREE.MeshBasicMaterial({ color: "#FFFDFB", side: THREE.DoubleSide })
  );
  frontPanel.position.set(0, 4, 11);
  frontPanel.lookAt(0, 1, 0);
  envScene.add(frontPanel);

  // Soft studio floor bounce
  const floorPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: "#C9C6D4", side: THREE.DoubleSide })
  );
  floorPanel.position.set(0, -5, 0);
  floorPanel.rotation.x = -Math.PI / 2;
  envScene.add(floorPanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Floating frosted pill nameplate sprite texture for personas in the 3D world.
 */
export function createNameplateTexture(
  name: string,
  subtitle?: string,
  accent = "#A8E62E"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 512, 128);

  // Frosted pill background
  const x = 36;
  const y = 18;
  const w = 440;
  const h = 92;
  const r = 46;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  ctx.fillStyle = "rgba(18, 18, 24, 0.78)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.stroke();

  // Glowing accent dot
  ctx.beginPath();
  ctx.arc(x + 42, y + h / 2, 10, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();

  // Name text
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 36px system-ui, -apple-system, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(
    name.slice(0, 18),
    x + 68,
    subtitle ? y + 36 : y + h / 2
  );

  // Optional vibe subtitle
  if (subtitle) {
    ctx.fillStyle = "rgba(235, 235, 245, 0.72)";
    ctx.font = "500 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(subtitle.slice(0, 26), x + 68, y + 68);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
