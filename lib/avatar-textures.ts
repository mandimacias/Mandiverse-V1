import * as THREE from "three";
import { BodyType, EmotionId, FacialHairId, MakeupConfig } from "./avatar-personas";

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

export interface FaceTextureParams {
  skinTone: string;
  bodyType: BodyType;
  eyeColor: string;
  hairColor: string;
  emotion: EmotionId;
  facialHair: FacialHairId;
  makeup: MakeupConfig;
  blinkPhase: 0 | 0.5 | 1; // 0 = open, 0.5 = half-blink, 1 = closed
}

/**
 * Draws a crisp 2D-illustrated Bratz / Y2K doll face (Female) or sleek Pixar-streetwear
 * masculine face (Male, with optional facial hair!) onto a 2048x1024 (exact 2:1)
 * equirectangular CanvasTexture so pixels map 1:1 with ZERO stretching.
 */
export function create2DFaceTexture(
  params: FaceTextureParams
): THREE.CanvasTexture {
  const {
    skinTone,
    bodyType,
    eyeColor,
    hairColor,
    emotion,
    facialHair,
    makeup,
    blinkPhase,
  } = params;

  const W = 2048;
  const H = 1024;
  const cx = 1024; // Exact front +Z meridian
  const cy = 512; // Exact vertical equator
  const isFemale = bodyType === "female";

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // 1. Base Smooth Skin & Soft 2D Beauty Gradient
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, W, H);

  const skinGrad = ctx.createLinearGradient(0, 120, 0, 920);
  skinGrad.addColorStop(0, shiftColor(skinTone, -0.04));
  skinGrad.addColorStop(0.32, shiftColor(skinTone, 0.035));
  skinGrad.addColorStop(0.66, skinTone);
  skinGrad.addColorStop(1, shiftColor(skinTone, -0.08));
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, W, H);

  const drawSoftOval = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
    alpha: number
  ) => {
    ctx.save();
    ctx.translate(x, y);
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

  // Scale the entire 2D Bratz face up so eyes, brows, blush, nose & glossy lips
  // fill the round petite head in iconic Bratz proportions!
  const faceScale = isFemale ? 1.38 : 1.28;
  ctx.save();
  ctx.translate(cx, cy + 20);
  ctx.scale(faceScale, faceScale);
  ctx.translate(-cx, -cy);

  // Subtle facial structure contour
  if (isFemale) {
    const contour = shiftColor(skinTone, -0.11);
    drawSoftOval(cx - 210, cy + 95, 58, 95, contour, 0.2);
    drawSoftOval(cx + 210, cy + 95, 58, 95, contour, 0.2);
  } else {
    // Stronger masculine cheekbone & jaw shadow (Pixar-streetwear look)
    const jawShade = shiftColor(skinTone, -0.14);
    drawSoftOval(cx - 175, cy + 88, 52, 82, jawShade, 0.24);
    drawSoftOval(cx + 175, cy + 88, 52, 82, jawShade, 0.24);
    drawSoftOval(cx, cy + 165, 110, 34, jawShade, 0.16);
  }

  // 2. Custom Blush (High doll cheeks on Female; subtle or none on Male!)
  if (isFemale) {
    const intensityMap = {
      soft: 0.34,
      doll: 0.56,
      editorial: 0.78,
    };
    const blushAlpha = intensityMap[makeup.blushIntensity] ?? 0.52;
    const blendedBlush = mixHex(skinTone, makeup.blushColor, 0.76);

    drawSoftOval(cx - 122, cy + 52, 72, 46, blendedBlush, blushAlpha);
    drawSoftOval(cx + 122, cy + 52, 72, 46, blendedBlush, blushAlpha);
    drawSoftOval(cx, cy + 36, 46, 22, blendedBlush, blushAlpha * 0.58);
  } else if (makeup.blushIntensity !== "soft") {
    const blushAlpha = makeup.blushIntensity === "editorial" ? 0.28 : 0.14;
    const blendedBlush = mixHex(skinTone, makeup.blushColor, 0.55);
    drawSoftOval(cx - 118, cy + 54, 58, 36, blendedBlush, blushAlpha);
    drawSoftOval(cx + 118, cy + 54, 58, 36, blendedBlush, blushAlpha);
  }

  // Dewy 2D highlights (subtle natural light on Male, glass-skin glow on Female)
  const hiColor = shiftColor(skinTone, 0.24);
  if (isFemale) {
    drawSoftOval(cx - 118, cy + 34, 34, 16, hiColor, 0.48);
    drawSoftOval(cx + 118, cy + 34, 34, 16, hiColor, 0.48);
    drawSoftOval(cx, cy - 115, 68, 32, hiColor, 0.24);
  } else {
    drawSoftOval(cx, cy - 112, 74, 30, hiColor, 0.18);
    drawSoftOval(cx, cy + 18, 16, 40, hiColor, 0.18); // Clean masculine nose bridge light
  }

  // 3. Optional Freckles or Beauty Mark
  if (makeup.faceDetail === "freckles") {
    ctx.save();
    ctx.fillStyle = shiftColor(skinTone, -0.28);
    const freckles = [
      [-136, 46, 2.5], [-118, 38, 2.1], [-104, 54, 2.6], [-88, 42, 2.0],
      [-70, 48, 2.2], [-48, 36, 1.9], [-28, 42, 2.1], [-10, 38, 1.9],
      [8, 40, 2.2], [28, 36, 1.9], [48, 43, 2.1], [68, 48, 2.2],
      [86, 40, 2.0], [104, 53, 2.5], [120, 39, 2.2], [136, 48, 2.4],
      [-126, 62, 1.9], [-92, 60, 2.1], [94, 59, 2.0], [126, 61, 1.8],
    ];
    freckles.forEach(([dx, dy, r], idx) => {
      ctx.globalAlpha = 0.36 + (idx % 3) * 0.13;
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  } else if (makeup.faceDetail === "beauty-mark") {
    ctx.save();
    ctx.fillStyle = "#341D18";
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.arc(cx + 98, cy + 62, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Custom Eyeshadow (upper cat-eye sweep + tinted lower lashline halo + sparkles!)
  const eyeOffsetX = isFemale ? 88 : 82;
  const eyeY = cy - 6;

  if (makeup.eyeshadowColor && makeup.eyeshadowColor !== "none") {
    const sh = makeup.eyeshadowColor;
    const shDeep = shiftColor(sh, -0.15);
    const shLight = mixHex(sh, "#FFFFFF", 0.55);

    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      // Upper blended wash
      drawSoftOval(ex + side * 8, eyeY - 22, 68, 36, sh, 0.72);
      // Outer cat-eye crease shadow
      drawSoftOval(ex + side * 34, eyeY - 26, 36, 20, shDeep, 0.5);
      // Delicate lower lashline tint (signature Bratz / Ref Image 3 look!)
      drawSoftOval(ex, eyeY + 24, 52, 15, sh, 0.45);
      // Inner corner & lid shimmer glow
      drawSoftOval(ex - side * 42, eyeY + 4, 20, 14, shLight, 0.75);
      drawSoftOval(ex, eyeY - 20, 28, 12, shLight, 0.52);

      // Tiny crisp 2D sparkle stars on upper lid
      ctx.save();
      ctx.fillStyle = "#FFFFFF";
      const pts = [
        [ex - side * 8, eyeY - 24, 3.2],
        [ex + side * 12, eyeY - 28, 2.2],
        [ex + side * 26, eyeY - 20, 2.6],
        [ex - side * 36, eyeY + 3, 2.5],
      ];
      pts.forEach(([sx, sy, sr]) => {
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  // 5. 2D Illustrated Bratz Almond Eyes (with smooth blinking + emotion lids!)
  const getEyeState = (side: -1 | 1) => {
    // Right eye winks in "flirty" emotion!
    if (emotion === "flirty" && side === 1) {
      return { closed: true, lidCover: 1.0, smileSquint: true };
    }
    if (blinkPhase === 1) {
      return { closed: true, lidCover: 1.0, smileSquint: emotion === "happy" };
    }
    let baseLid = isFemale ? 0.16 : 0.2;
    if (emotion === "baddie") baseLid = 0.24;
    if (emotion === "unbothered") baseLid = 0.4;
    if (emotion === "dreamy") baseLid = 0.22;
    if (emotion === "happy") baseLid = 0.06;
    if (emotion === "surprised") baseLid = 0.0;
    if (emotion === "flirty") baseLid = 0.1;

    if (blinkPhase === 0.5) {
      baseLid = Math.max(baseLid, 0.62);
    }
    return { closed: false, lidCover: baseLid, smileSquint: emotion === "happy" };
  };

  const draw2DEye = (side: -1 | 1) => {
    const ex = cx + side * eyeOffsetX;
    const ey = eyeY;
    const st = getEyeState(side);
    const eyeW = isFemale ? 60 : 48;
    const eyeH = isFemale
      ? emotion === "surprised"
        ? 44
        : 38
      : 28;
    const catTilt = isFemale ? -0.11 : -0.03;

    ctx.save();
    ctx.translate(ex, ey);
    // Mirror horizontally for left vs right so `x > 0` is ALWAYS the outer corner!
    ctx.scale(side, 1);
    ctx.rotate(catTilt);

    if (st.closed) {
      // Closed / Winking cute 2D glossy lash arc!
      ctx.strokeStyle = "#120D14";
      ctx.lineWidth = isFemale ? 9.5 : 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      if (st.smileSquint) {
        // Happy / Flirty upward curved wink arc!
        ctx.moveTo(-eyeW * 0.88, 6);
        ctx.quadraticCurveTo(0, -18, eyeW * 0.92, 2);
      } else {
        // Gentle downward resting blink arc
        ctx.moveTo(-eyeW * 0.9, -2);
        ctx.quadraticCurveTo(0, 22, eyeW * 0.95, -2);
      }
      ctx.stroke();

      // Cute flared outer lashes on closed/winking eye
      if (isFemale) {
        ctx.lineWidth = 4.5;
        const wingY = st.smileSquint ? 2 : -2;
        for (let i = 0; i < 4; i++) {
          const sx = eyeW * (0.48 + i * 0.16);
          const sy = st.smileSquint ? -2 + i * 1.4 : 8 - i * 3;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + 14, sy - 8, sx + 22 + i * 3, wingY - 14 - i * 3);
          ctx.stroke();
        }
      }
      ctx.restore();
      return;
    }

    // Build Almond Eye Path (x < 0 = inner corner, x > 0 = outer corner)
    const traceAlmond = () => {
      ctx.beginPath();
      ctx.moveTo(-eyeW, 6);
      ctx.bezierCurveTo(-eyeW * 0.55, -eyeH * 1.12, eyeW * 0.48, -eyeH * 1.18, eyeW, -4);
      ctx.bezierCurveTo(eyeW * 0.55, eyeH * 0.96, -eyeW * 0.45, eyeH * 0.92, -eyeW, 6);
      ctx.closePath();
    };

    // Clip to Almond Eye Shape
    ctx.save();
    traceAlmond();
    ctx.clip();

    // Sclera gradient
    const scleraGrad = ctx.createLinearGradient(0, -eyeH, 0, eyeH);
    scleraGrad.addColorStop(0, "#E2D9E2");
    scleraGrad.addColorStop(0.28, "#FFFFFF");
    scleraGrad.addColorStop(0.88, "#FBF7FA");
    scleraGrad.addColorStop(1, "#E7DAE2");
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(-eyeW - 10, -eyeH - 10, eyeW * 2 + 20, eyeH * 2 + 20);

    // Subtle pink inner tear duct corner
    drawSoftOval(-eyeW + 6, 6, 14, 10, "#EFA3B2", 0.55);

    // Huge Sparkling 2D Jewel Iris
    const irisX = -2;
    const irisY = emotion === "surprised" ? 0 : -2;
    const irisR = isFemale ? 31 : 23;

    // Deep outer limbal ring
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR + 2.5, 0, Math.PI * 2);
    ctx.fillStyle = shiftColor(eyeColor, -0.38);
    ctx.fill();

    // Multi-layered iris color gradient
    const irisGrad = ctx.createRadialGradient(
      irisX,
      irisY + 8,
      3,
      irisX,
      irisY,
      irisR
    );
    irisGrad.addColorStop(0, shiftColor(eyeColor, 0.25));
    irisGrad.addColorStop(0.5, eyeColor);
    irisGrad.addColorStop(0.88, shiftColor(eyeColor, -0.22));
    irisGrad.addColorStop(1, shiftColor(eyeColor, -0.38));
    ctx.beginPath();
    ctx.arc(irisX, irisY, irisR, 0, Math.PI * 2);
    ctx.fillStyle = irisGrad;
    ctx.fill();

    // Crisp radial crystal iris fibers
    ctx.save();
    ctx.translate(irisX, irisY);
    for (let i = 0; i < 42; i++) {
      ctx.rotate((Math.PI * 2) / 42);
      ctx.strokeStyle =
        i % 2 === 0 ? shiftColor(eyeColor, 0.3) : shiftColor(eyeColor, -0.22);
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.0;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(irisR - 2, 0);
      ctx.stroke();
    }
    ctx.restore();

    // Glowing lower jewel crescent inside iris
    drawSoftOval(irisX, irisY + 13, 18, 9, shiftColor(eyeColor, 0.38), 0.72);

    // Glossy jet-black pupil
    ctx.beginPath();
    ctx.arc(irisX, irisY, isFemale ? 13 : 10, 0, Math.PI * 2);
    ctx.fillStyle = "#09070D";
    ctx.fill();

    // Upper lash cast shadow across top of eye
    const castGrad = ctx.createLinearGradient(0, -eyeH, 0, 6);
    castGrad.addColorStop(0, "rgba(14, 8, 22, 0.56)");
    castGrad.addColorStop(0.6, "rgba(14, 8, 22, 0.14)");
    castGrad.addColorStop(1, "rgba(14, 8, 22, 0)");
    ctx.fillStyle = castGrad;
    ctx.fillRect(-eyeW - 5, -eyeH - 5, eyeW * 2 + 10, eyeH + 14);

    // Crisp bright 2D Bratz studio catchlights!
    ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
    ctx.beginPath();
    ctx.ellipse(irisX - 11 * side, irisY - 10, 9.5, 6.5, -0.35 * side, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.beginPath();
    ctx.arc(irisX + 12 * side, irisY + 11, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.beginPath();
    ctx.arc(irisX - 3 * side, irisY - 17, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Emotion upper eyelid droop overlay (sultry Baddie / cool Unbothered / half-blink!)
    if (st.lidCover > 0.02) {
      const lidBottomY = THREE.MathUtils.lerp(-eyeH, eyeH * 0.72, st.lidCover);
      const lidTone =
        makeup.eyeshadowColor && makeup.eyeshadowColor !== "none"
          ? mixHex(skinTone, makeup.eyeshadowColor, 0.52)
          : shiftColor(skinTone, -0.04);
      ctx.fillStyle = lidTone;
      ctx.fillRect(-eyeW - 10, -eyeH - 15, eyeW * 2 + 20, lidBottomY + eyeH + 15);

      // Crisp dark lashline right along the drooping eyelid edge
      ctx.strokeStyle = "#100B13";
      ctx.lineWidth = isFemale ? 7.5 : 4.5;
      ctx.beginPath();
      ctx.moveTo(-eyeW - 4, lidBottomY + 4);
      ctx.quadraticCurveTo(0, lidBottomY - 5, eyeW + 4, lidBottomY + 1);
      ctx.stroke();
    }

    ctx.restore(); // End almond clip

    // Soft double-eyelid crease line above eye
    ctx.strokeStyle = shiftColor(skinTone, -0.22);
    ctx.globalAlpha = 0.52;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-eyeW * 0.8, -eyeH * 0.55);
    ctx.quadraticCurveTo(0, -eyeH * 1.42, eyeW * 0.9, -eyeH * 0.65);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Dramatic Glossy Winged Upper Eyeliner
    ctx.fillStyle = "#100B13";
    ctx.beginPath();
    ctx.moveTo(-eyeW - 2, 6);
    ctx.bezierCurveTo(
      -eyeW * 0.55,
      -eyeH * 1.24,
      eyeW * 0.52,
      -eyeH * 1.32,
      eyeW + (isFemale ? 24 : 4),
      isFemale ? -22 : -4
    );
    ctx.bezierCurveTo(
      eyeW + (isFemale ? 10 : 2),
      -4,
      eyeW * 0.52,
      -eyeH * 0.86,
      -eyeW * 0.52,
      -eyeH * 0.92
    );
    ctx.closePath();
    ctx.fill();

    // Crisp lower waterline / lash contour
    ctx.strokeStyle = "#1A121D";
    ctx.lineWidth = isFemale ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(-eyeW * 0.92, 6);
    ctx.bezierCurveTo(-eyeW * 0.42, eyeH * 0.94, eyeW * 0.52, eyeH * 0.96, eyeW, -4);
    ctx.stroke();

    // Lush 2D Individually Stroked Bratz Upper & Lower Lashes (Ref Images 1 & 3!)
    if (isFemale) {
      ctx.strokeStyle = "#0D0910";
      ctx.lineCap = "round";

      // 7 fanned gracefully curved upper lashes
      const upperLashes = [
        [-28, -eyeH * 0.88, -36, -eyeH * 1.32, 3.0],
        [-10, -eyeH * 0.96, -12, -eyeH * 1.48, 3.4],
        [8, -eyeH * 0.96, 14, -eyeH * 1.54, 3.8],
        [25, -eyeH * 0.88, 38, -eyeH * 1.48, 4.2],
        [40, -eyeH * 0.72, 62, -eyeH * 1.34, 4.4],
        [52, -eyeH * 0.48, 80, -eyeH * 1.08, 4.4],
        [60, -eyeH * 0.18, 88, -eyeH * 0.72, 4.0],
      ];
      upperLashes.forEach(([x1, y1, x2, y2, lw]) => {
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) * 0.5 + 4, (y1 + y2) * 0.5 + 6, x2, y2);
        ctx.stroke();
      });

      // 5 dainty curved lower Bratz spider-lashes
      const lowerLashes = [
        [-24, eyeH * 0.68, -28, eyeH * 1.06, 2.0],
        [-6, eyeH * 0.78, -5, eyeH * 1.2, 2.2],
        [14, eyeH * 0.76, 20, eyeH * 1.2, 2.4],
        [34, eyeH * 0.62, 44, eyeH * 1.05, 2.4],
        [48, eyeH * 0.36, 62, eyeH * 0.76, 2.2],
      ];
      lowerLashes.forEach(([x1, y1, x2, y2, lw]) => {
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) * 0.5 - 2, (y1 + y2) * 0.5 + 3, x2, y2);
        ctx.stroke();
      });
    }

    ctx.restore();
  };

  draw2DEye(-1);
  draw2DEye(1);

  // 6. Snatched 2D Arched Eyebrows (Emotion-Aware!)
  const browColor = mixHex(hairColor, "#251610", 0.56);
  const draw2DBrow = (side: -1 | 1) => {
    const bx = cx + side * eyeOffsetX;
    let by = eyeY - (isFemale ? 64 : 52);
    let innerY = 10;
    let peakY = isFemale ? -18 : -8;
    let outerY = isFemale ? -4 : 4;

    if (emotion === "baddie") {
      // Snatched fox-eye angled brows (Ref Image 1!)
      innerY = 14;
      peakY = -18;
      outerY = -12;
    } else if (emotion === "happy") {
      by -= 10;
      innerY = 8;
      peakY = -22;
      outerY = 2;
    } else if (emotion === "flirty") {
      if (side === -1) {
        by -= 12;
        innerY = 10;
        peakY = -24;
        outerY = -4;
      } else {
        by += 8;
        innerY = 6;
        peakY = -8;
        outerY = 8;
      }
    } else if (emotion === "dreamy") {
      by -= 4;
      innerY = -6;
      peakY = -12;
      outerY = 10;
    } else if (emotion === "surprised") {
      by -= 22;
      innerY = 10;
      peakY = -26;
      outerY = 6;
    } else if (emotion === "unbothered") {
      by += 8;
      innerY = 4;
      peakY = -4;
      outerY = 0;
    }

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(side, 1);

    const thick = isFemale ? 11 : 19;
    ctx.fillStyle = browColor;
    ctx.globalAlpha = isFemale ? 0.88 : 0.94;
    ctx.beginPath();
    if (isFemale) {
      ctx.moveTo(-58, innerY);
      ctx.quadraticCurveTo(4, peakY - thick * 0.6, 68, outerY);
      ctx.quadraticCurveTo(6, peakY + thick * 0.72, -56, innerY + thick);
    } else {
      // Bold, squared-inner, strong masculine eyebrows (like reference image!)
      const mPeak = peakY * 0.55;
      const mOut = outerY * 0.5 + 2;
      ctx.moveTo(-54, innerY - 6);
      ctx.quadraticCurveTo(6, mPeak - thick * 0.55, 62, mOut - 4);
      ctx.lineTo(66, mOut + 4);
      ctx.quadraticCurveTo(6, mPeak + thick * 0.62, -52, innerY + thick - 4);
    }
    ctx.closePath();
    ctx.fill();

    // Subtle soft brow highlight beneath arch
    if (isFemale) {
      ctx.globalAlpha = 0.35;
      drawSoftOval(16, peakY + 18, 28, 8, hiColor, 0.5);
    }
    ctx.restore();
  };

  draw2DBrow(-1);
  draw2DBrow(1);

  // 7. 2D Nose (Cute Button Nose on Female; Broader Sculpted Masculine Nose on Male!)
  const noseY = cy + 38;
  const noseShadow = shiftColor(skinTone, -0.22);
  ctx.save();
  if (isFemale) {
    ctx.strokeStyle = noseShadow;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, noseY - 2, 13, Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();

    ctx.fillStyle = shiftColor(skinTone, -0.34);
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(cx - 12, noseY + 4, 4.2, 2.4, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 12, noseY + 4, 4.2, 2.4, -0.25, 0, Math.PI * 2);
    ctx.fill();

    drawSoftOval(cx, noseY - 6, 11, 8, "#FFFFFF", 0.78);
  } else {
    // Stronger masculine nose bridge shading & defined wings (like Pixar reference!)
    drawSoftOval(cx - 18, noseY - 12, 9, 26, noseShadow, 0.28);
    drawSoftOval(cx + 18, noseY - 12, 9, 26, noseShadow, 0.28);
    drawSoftOval(cx, noseY + 8, 28, 12, noseShadow, 0.32);

    ctx.strokeStyle = shiftColor(skinTone, -0.3);
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 4.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, noseY - 1, 20, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();

    // Nose wing curves & nostrils
    ctx.fillStyle = shiftColor(skinTone, -0.38);
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(cx - 18, noseY + 6, 6.2, 3.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + 18, noseY + 6, 6.2, 3.2, -0.25, 0, Math.PI * 2);
    ctx.fill();

    drawSoftOval(cx, noseY - 4, 13, 9, hiColor, 0.42);
  }
  ctx.restore();

  // 8. 2D Lips (Glossy Plump Bratz Pout on Female; Natural Matte Masculine Lips on Male!)
  const lipY = cy + 98;
  const lipColor = isFemale
    ? makeup.lipColor || "#E67996"
    : mixHex(skinTone, makeup.lipColor || "#8B5849", 0.42);
  const lipLiner = shiftColor(lipColor, isFemale ? -0.24 : -0.18);
  const lipLight = mixHex(lipColor, "#FFFFFF", isFemale ? 0.36 : 0.14);
  const lipScale = isFemale ? 1.0 : 0.9;

  ctx.save();
  ctx.translate(cx, lipY);
  ctx.scale(lipScale, lipScale);

  // Soft shadow below lower lip
  drawSoftOval(0, 34, 42, 12, shiftColor(skinTone, -0.24), 0.38);

  if (emotion === "surprised") {
    const oGrad = ctx.createRadialGradient(0, -4, 6, 0, 4, 34);
    oGrad.addColorStop(0, lipLight);
    oGrad.addColorStop(0.6, lipColor);
    oGrad.addColorStop(1, lipLiner);

    ctx.fillStyle = oGrad;
    ctx.beginPath();
    ctx.ellipse(0, 4, 28, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2A0C16";
    ctx.beginPath();
    ctx.ellipse(0, 5, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isFemale) {
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.ellipse(-8, 17, 7, 3.2, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(6, -12, 6, 2.6, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const isSmile = emotion === "happy";
    const isSmirk = emotion === "flirty";
    const isDreamy = emotion === "dreamy";
    const w = isSmile ? 68 : isFemale ? 54 : 58;
    const liftL = isSmile ? -14 : isFemale ? 0 : -4;
    const liftR = isSmile ? -14 : isSmirk ? -16 : isFemale ? 0 : -4;
    const lowerDrop = isSmile ? 32 : isFemale ? (isDreamy ? 30 : 27) : 21;

    // Upper Lip
    const upperGrad = ctx.createLinearGradient(0, -24, 0, 6);
    upperGrad.addColorStop(0, lipLiner);
    upperGrad.addColorStop(0.45, lipColor);
    upperGrad.addColorStop(1, shiftColor(lipColor, -0.14));

    ctx.fillStyle = upperGrad;
    ctx.beginPath();
    ctx.moveTo(-w, liftL);
    if (isFemale) {
      ctx.bezierCurveTo(-w * 0.55, -24, -18, -28, 0, -14);
      ctx.bezierCurveTo(18, -28, w * 0.55, -24, w, liftR);
    } else {
      // Natural flatter masculine upper lip
      ctx.bezierCurveTo(-w * 0.5, -15, -14, -15, 0, -10);
      ctx.bezierCurveTo(14, -15, w * 0.5, -15, w, liftR);
    }
    ctx.quadraticCurveTo(0, isSmile ? 2 : 5, -w, liftL);
    ctx.closePath();
    ctx.fill();

    // Lower Lip
    const lowerGrad = ctx.createLinearGradient(0, 0, 0, lowerDrop + 4);
    lowerGrad.addColorStop(0, shiftColor(lipColor, -0.1));
    lowerGrad.addColorStop(0.45, lipColor);
    lowerGrad.addColorStop(0.85, lipLight);
    lowerGrad.addColorStop(1, lipLiner);

    ctx.fillStyle = lowerGrad;
    ctx.beginPath();
    ctx.moveTo(-w, liftL);
    ctx.quadraticCurveTo(0, isSmile ? 10 : 4, w, liftR);
    ctx.bezierCurveTo(w * 0.68, lowerDrop, -w * 0.68, lowerDrop, -w, liftL);
    ctx.closePath();
    ctx.fill();

    if (isFemale) {
      ctx.strokeStyle = lipLiner;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Mouth parting / Pearly smile teeth!
    if (isSmile) {
      ctx.fillStyle = "#FFFDFD";
      ctx.beginPath();
      ctx.moveTo(-w * 0.72, -6);
      ctx.quadraticCurveTo(0, -1, w * 0.72, -6);
      ctx.quadraticCurveTo(0, 14, -w * 0.72, -6);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = shiftColor(lipColor, -0.42);
      ctx.lineWidth = isDreamy ? 5.2 : 3.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-w * 0.92, liftL + 1);
      ctx.quadraticCurveTo(0, isDreamy ? 5 : 4, w * 0.92, liftR + 1);
      ctx.stroke();
    }

    if (isFemale) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.beginPath();
      ctx.ellipse(-12, lowerDrop * 0.56, 13, 4.8, -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.beginPath();
      ctx.ellipse(14, lowerDrop * 0.54, 7.5, 3.6, 0.12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
      ctx.beginPath();
      ctx.ellipse(-14, -14, 7, 2.6, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(14, -14, 7, 2.6, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // End lip transform

  // 9. Facial Hair Layer (5 O'Clock Shadow, Mustache, Mustache + Goatee, Short Beard!)
  if (facialHair && facialHair !== "none") {
    const fhColor = mixHex(hairColor, "#181210", 0.52);
    ctx.save();

    const drawStubbleDots = (
      areaX: number,
      areaY: number,
      rx: number,
      ry: number,
      count: number,
      alpha: number
    ) => {
      ctx.fillStyle = fhColor;
      for (let i = 0; i < count; i++) {
        const a = ((i * 2.39996) % (Math.PI * 2));
        const r = Math.sqrt((i + 0.5) / count);
        const px = areaX + Math.cos(a) * rx * r;
        const py = areaY + Math.sin(a) * ry * r;
        ctx.globalAlpha = alpha * (0.55 + (i % 3) * 0.2);
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawMustache = (thickness = 1.0) => {
      ctx.fillStyle = fhColor;
      ctx.globalAlpha = 0.94;
      // Sleek curved Pixar-streetwear mustache framing upper lip (exact match to reference!)
      ctx.beginPath();
      ctx.moveTo(cx, lipY - 24);
      ctx.bezierCurveTo(cx - 24, lipY - 26 - 4 * thickness, cx - 56, lipY - 12, cx - 64, lipY - 1);
      ctx.quadraticCurveTo(cx - 46, lipY - 2, cx - 32, lipY - 11 + 2 * thickness);
      ctx.quadraticCurveTo(cx - 12, lipY - 16 + 3 * thickness, cx, lipY - 12 + 2 * thickness);
      ctx.quadraticCurveTo(cx + 12, lipY - 16 + 3 * thickness, cx + 32, lipY - 11 + 2 * thickness);
      ctx.quadraticCurveTo(cx + 46, lipY - 2, cx + 64, lipY - 1);
      ctx.bezierCurveTo(cx + 56, lipY - 12, cx + 24, lipY - 26 - 4 * thickness, cx, lipY - 24);
      ctx.closePath();
      ctx.fill();
    };

    if (facialHair === "stubble") {
      // Soft 5 O'Clock Shadow along jaw, chin & upper lip
      drawSoftOval(cx, lipY + 46, 128, 64, fhColor, 0.24);
      drawSoftOval(cx - 116, lipY + 14, 52, 62, fhColor, 0.2);
      drawSoftOval(cx + 116, lipY + 14, 52, 62, fhColor, 0.2);
      drawSoftOval(cx, lipY - 18, 56, 14, fhColor, 0.22);
      drawStubbleDots(cx, lipY + 50, 118, 48, 220, 0.32);
      drawStubbleDots(cx, lipY - 18, 50, 10, 48, 0.34);
    } else if (facialHair === "mustache") {
      drawMustache(1.0);
    } else if (facialHair === "mustache-goatee") {
      // Exact match to reference photo: sculpted mustache + clean chin goatee!
      drawMustache(1.05);

      // Subtle soul patch under lower lip
      ctx.fillStyle = fhColor;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(cx, lipY + 30, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sculpted rounded chin goatee patch
      ctx.globalAlpha = 0.94;
      ctx.beginPath();
      ctx.moveTo(cx - 46, lipY + 48);
      ctx.quadraticCurveTo(cx, lipY + 38, cx + 46, lipY + 48);
      ctx.bezierCurveTo(cx + 52, lipY + 78, cx + 24, lipY + 90, cx, lipY + 90);
      ctx.bezierCurveTo(cx - 24, lipY + 90, cx - 52, lipY + 78, cx - 46, lipY + 48);
      ctx.closePath();
      ctx.fill();
    } else if (facialHair === "full-beard") {
      // Groomed short streetwear beard wrapping cleanly along jawline + mustache!
      drawSoftOval(cx, lipY + 52, 138, 70, fhColor, 0.32);
      ctx.fillStyle = fhColor;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(cx - 165, cy + 28);
      ctx.quadraticCurveTo(cx - 150, lipY + 34, cx - 72, lipY + 42);
      ctx.quadraticCurveTo(cx, lipY + 32, cx + 72, lipY + 42);
      ctx.quadraticCurveTo(cx + 150, lipY + 34, cx + 165, cy + 28);
      ctx.bezierCurveTo(cx + 178, lipY + 66, cx + 108, lipY + 114, cx, lipY + 116);
      ctx.bezierCurveTo(cx - 108, lipY + 114, cx - 178, lipY + 66, cx - 165, cy + 28);
      ctx.closePath();
      ctx.fill();

      drawMustache(1.15);
      drawStubbleDots(cx, lipY + 38, 135, 58, 160, 0.35);
    }

    ctx.restore();
  }

  ctx.restore(); // End faceScale transform

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates ultra-glossy glass-hair strand streaks for silky anisotropic highlights.
 */
export function createHairStrandTextures(hairColor: string): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = hairColor;
  cCtx.fillRect(0, 0, 512, 512);

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 512, 512);

  const lighter = shiftColor(hairColor, 0.16);
  const darker = shiftColor(hairColor, -0.16);

  for (let x = 0; x < 512; x += 2) {
    const wave = Math.sin(x * 0.29) * 0.5 + Math.cos(x * 0.11) * 0.5;
    cCtx.fillStyle = wave > 0 ? lighter : darker;
    cCtx.globalAlpha = 0.2 + Math.abs(wave) * 0.18;
    cCtx.fillRect(x, 0, 1.8, 512);

    const grey = Math.floor(128 + wave * 75);
    bCtx.fillStyle = `rgb(${grey},${grey},${grey})`;
    bCtx.fillRect(x, 0, 1.8, 512);
  }

  const sheenGrad = cCtx.createLinearGradient(0, 0, 0, 512);
  sheenGrad.addColorStop(0, "rgba(0,0,0,0.12)");
  sheenGrad.addColorStop(0.28, "rgba(255,255,255,0.3)");
  sheenGrad.addColorStop(0.38, "rgba(255,255,255,0.05)");
  sheenGrad.addColorStop(0.68, "rgba(255,255,255,0.18)");
  sheenGrad.addColorStop(1, "rgba(0,0,0,0.14)");
  cCtx.globalAlpha = 1;
  cCtx.fillStyle = sheenGrad;
  cCtx.fillRect(0, 0, 512, 512);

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
 * Generates a subtle dark denim fabric texture with streetwear contrast stitching.
 */
export function createDenimTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#16171C";
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = "rgba(255,255,255,0.045)";
  ctx.lineWidth = 1;
  for (let i = -256; i < 512; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }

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
 * Generates an olive & charcoal streetwear camo texture for the male tactical vest & cargo pants.
 */
export function createCamoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#56643F"; // Base olive sage
  ctx.fillRect(0, 0, 256, 256);

  const blobs: [number, number, number, number, number, string][] = [
    [40, 42, 48, 28, 0.3, "#3A462B"],
    [140, 30, 56, 32, -0.4, "#7B875B"],
    [215, 70, 46, 36, 0.5, "#23281E"],
    [82, 118, 62, 34, -0.2, "#8E8764"],
    [188, 148, 52, 30, 0.4, "#3A462B"],
    [32, 185, 58, 34, -0.3, "#23281E"],
    [130, 210, 64, 34, 0.25, "#3A462B"],
    [225, 224, 52, 32, -0.35, "#7B875B"],
    [155, 96, 38, 24, 0.6, "#23281E"],
    [22, 112, 36, 24, -0.5, "#7B875B"],
    [210, 14, 40, 24, 0.2, "#8E8764"],
    [102, 168, 44, 24, -0.25, "#7B875B"],
  ];

  blobs.forEach(([x, y, rx, ry, rot, color]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Subtle woven ripstop fabric crosshatch
  ctx.strokeStyle = "rgba(0,0,0,0.06)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Generates a bright beauty-studio HDR-like reflection environment map.
 */
export function createStudioEnvMap(
  renderer: THREE.WebGLRenderer
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#ECE8F4");

  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: "#FFFFFF", side: THREE.DoubleSide })
  );
  topBox.position.set(0, 9, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  const leftPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: "#DFEEFF", side: THREE.DoubleSide })
  );
  leftPanel.position.set(-10, 3, 4);
  leftPanel.lookAt(0, 1, 0);
  envScene.add(leftPanel);

  const rightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: "#FCE6F6", side: THREE.DoubleSide })
  );
  rightPanel.position.set(10, 3, 4);
  rightPanel.lookAt(0, 1, 0);
  envScene.add(rightPanel);

  const frontPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 8),
    new THREE.MeshBasicMaterial({ color: "#FFFDFB", side: THREE.DoubleSide })
  );
  frontPanel.position.set(0, 4, 11);
  frontPanel.lookAt(0, 1, 0);
  envScene.add(frontPanel);

  const floorPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: "#CFCBD9", side: THREE.DoubleSide })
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

  ctx.beginPath();
  ctx.arc(x + 42, y + h / 2, 10, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 36px system-ui, -apple-system, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(name.slice(0, 18), x + 68, subtitle ? y + 36 : y + h / 2);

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
