import * as THREE from "three";
import { Persona, WORLD_ZONES } from "./avatar-personas";

export interface WorldEnvironment {
  group: THREE.Group;
  floorMesh: THREE.Mesh;
  zoneRings: Map<string, THREE.Mesh>;
  handbagGroup: THREE.Group;
  clickMarker: THREE.Group;
  updateHeroScreen: (persona: Persona) => void;
  updateWorld: (time: number, activeZoneId: string | null) => void;
  clampPosition: (pos: THREE.Vector3) => void;
  dispose: () => void;
}

function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#DCD9E2";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle polished concrete / terrazzo micro-speckle
  for (let i = 0; i < 2400; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 24634.6345) % 1;
    const px = Math.abs(x) * 512;
    const py = Math.abs(y) * 512;
    const size = 1 + (i % 3);
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.22)" : "rgba(120,115,135,0.12)";
    ctx.fillRect(px, py, size, size);
  }

  // Subtle architectural studio tile grid
  ctx.strokeStyle = "rgba(145, 140, 160, 0.16)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  return tex;
}

function createHeroScreenCanvas(persona: Persona): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 576;
  drawHeroScreen(canvas, persona);
  return canvas;
}

function drawHeroScreen(canvas: HTMLCanvasElement, persona: Persona): void {
  const ctx = canvas.getContext("2d")!;

  // Dreamy lavender-pearl Y2K editorial gradient (echoing ref image 1)
  const bg = ctx.createLinearGradient(0, 0, 1024, 576);
  bg.addColorStop(0, "#BDB2D6");
  bg.addColorStop(0.5, "#CEC4E2");
  bg.addColorStop(1, "#B8D0E4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 576);

  // Soft glossy aura blobs
  const drawAura = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  drawAura(220, 420, 260, "rgba(168, 230, 46, 0.25)");
  drawAura(800, 180, 280, "rgba(255, 255, 255, 0.38)");
  drawAura(512, 300, 320, "rgba(242, 121, 180, 0.18)");

  // Bold editorial display title
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 132px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("persona", 512, 178);

  // Subtitle pill
  ctx.fillStyle = "rgba(18, 18, 24, 0.72)";
  ctx.beginPath();
  ctx.roundRect(242, 276, 540, 74, 37);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(`NOW EXPLORING AS  •  ${persona.name.toUpperCase()}`, 512, 314);

  // Persona vibe & accent badge
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `${persona.vibe}  —  Walk to any glowing pad to explore`,
    512,
    412
  );

  // Color swatch dots showing active persona palette
  const dots = [persona.skinTone, persona.hairColor, persona.eyeColor];
  dots.forEach((hex, idx) => {
    ctx.beginPath();
    ctx.arc(462 + idx * 50, 482, 15, 0, Math.PI * 2);
    ctx.fillStyle = hex;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();
  });
}

function createGalleryArtTexture(
  title: string,
  subtitle: string,
  c1: string,
  c2: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 512, 640);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  // Glossy abstract sphere motif
  const orb = ctx.createRadialGradient(220, 240, 20, 256, 280, 175);
  orb.addColorStop(0, "rgba(255,255,255,0.92)");
  orb.addColorStop(0.45, "rgba(255,255,255,0.28)");
  orb.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(256, 280, 175, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(18, 18, 24, 0.82)";
  ctx.font = "800 44px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(title, 44, 520);

  ctx.fillStyle = "rgba(18, 18, 24, 0.62)";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(subtitle, 44, 566);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the Inflatable Glossy Gallery Showroom inspired by the reference images.
 */
export function buildWorldEnvironment(initialPersona: Persona): WorldEnvironment {
  const group = new THREE.Group();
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

  // Glossy inflatable white/pearl vinyl material (signature look of ref 1!)
  const puffyWallMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#F3F2F8",
      roughness: 0.2,
      metalness: 0.04,
      clearcoat: 0.92,
      clearcoatRoughness: 0.14,
    })
  );

  const puffyBenchMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#F7F5FA",
      roughness: 0.16,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    })
  );

  const chromeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#CBE0F4",
      metalness: 0.82,
      roughness: 0.14,
      iridescence: 1.0,
      iridescenceIOR: 1.36,
      clearcoat: 1.0,
    })
  );

  // Floor
  const floorTex = trackTex(createFloorTexture());
  const floorMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: "#FFFFFF",
      map: floorTex,
      roughness: 0.36,
      metalness: 0.05,
      clearcoat: 0.32,
      clearcoatRoughness: 0.25,
    })
  );
  const floorMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(24, 24)),
    floorMat
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  floorMesh.name = "walkable-floor";
  group.add(floorMesh);

  // Soft studio ceiling glow canopy
  const ceiling = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(24, 24)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: "#F6F5FA",
        roughness: 0.85,
        side: THREE.DoubleSide,
      })
    )
  );
  ceiling.position.y = 7.4;
  ceiling.rotation.x = Math.PI / 2;
  group.add(ceiling);

  // =====================
  // INFLATABLE RIBBED GALLERY WALLS
  // =====================
  const buildRibbedWall = (
    x: number,
    z: number,
    rotY: number,
    length: number,
    height: number
  ) => {
    const wallGroup = new THREE.Group();
    wallGroup.position.set(x, 0, z);
    wallGroup.rotation.y = rotY;

    const rows = 7;
    const rowH = height / rows;
    for (let i = 0; i < rows; i++) {
      const puff = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(rowH * 0.56, length - rowH, 10, 18)),
        puffyWallMat
      );
      puff.rotation.z = Math.PI / 2;
      puff.position.set(0, rowH * (i + 0.5), 0);
      puff.receiveShadow = true;
      wallGroup.add(puff);
    }
    group.add(wallGroup);
  };

  buildRibbedWall(0, -9.8, 0, 20, 7.2); // North
  buildRibbedWall(0, 9.8, Math.PI, 20, 7.2); // South
  buildRibbedWall(-9.8, 0, Math.PI / 2, 20, 7.2); // West
  buildRibbedWall(9.8, 0, -Math.PI / 2, 20, 7.2); // East

  // =====================
  // GIANT INFLATABLE HERO SCREEN FRAME (North Wall — Ref Image 1!)
  // =====================
  const heroGroup = new THREE.Group();
  heroGroup.position.set(0, 0, -8.2);
  group.add(heroGroup);

  const frameR = 0.42;
  const frameW = 7.2;
  const frameH = 4.2;
  const frameCenterY = 3.2;

  // Top, bottom, left, right glossy inflatable frame tubes
  const topBar = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(frameR, frameW, 12, 20)),
    puffyBenchMat
  );
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, frameCenterY + frameH / 2, 0);
  topBar.castShadow = true;
  heroGroup.add(topBar);

  const bottomBar = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(frameR, frameW, 12, 20)),
    puffyBenchMat
  );
  bottomBar.rotation.z = Math.PI / 2;
  bottomBar.position.set(0, frameCenterY - frameH / 2, 0);
  bottomBar.castShadow = true;
  heroGroup.add(bottomBar);

  for (const side of [-1, 1] as const) {
    const sideBar = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(frameR, frameH, 12, 20)),
      puffyBenchMat
    );
    sideBar.position.set(side * (frameW / 2), frameCenterY, 0);
    sideBar.castShadow = true;
    heroGroup.add(sideBar);

    // Lower stand pillars
    const pillar = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.36, 1.1, 10, 16)),
      puffyBenchMat
    );
    pillar.position.set(side * 2.2, 0.72, 0);
    pillar.castShadow = true;
    heroGroup.add(pillar);
  }

  // Dynamic Hero Canvas Screen
  const heroCanvas = createHeroScreenCanvas(initialPersona);
  const heroTex = trackTex(new THREE.CanvasTexture(heroCanvas));
  heroTex.colorSpace = THREE.SRGBColorSpace;
  const heroScreenMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(frameW - 0.35, frameH - 0.35)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: heroTex,
      })
    )
  );
  heroScreenMesh.position.set(0, frameCenterY, 0.25);
  heroGroup.add(heroScreenMesh);

  // Twin Ribbed Inflatable Lounge Benches in front of the screen (Ref Image 1!)
  const buildInflatableBench = (x: number, z: number, rotY: number) => {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    bench.rotation.y = rotY;

    const ribs = 6;
    for (let i = 0; i < ribs; i++) {
      const rx = (i - (ribs - 1) / 2) * 0.42;
      // Seat cushion rib
      const seatRib = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.21, 0.82, 10, 16)),
        puffyBenchMat
      );
      seatRib.rotation.x = Math.PI / 2;
      seatRib.position.set(rx, 0.24, 0.16);
      seatRib.castShadow = true;
      seatRib.receiveShadow = true;
      bench.add(seatRib);

      // Curved backrest rib
      const backRib = new THREE.Mesh(
        trackGeo(new THREE.CapsuleGeometry(0.21, 0.95, 10, 16)),
        puffyBenchMat
      );
      backRib.position.set(rx, 0.72, -0.34);
      backRib.rotation.x = -0.18;
      backRib.castShadow = true;
      bench.add(backRib);
    }
    group.add(bench);
  };

  buildInflatableBench(-2.9, -4.4, 0.22);
  buildInflatableBench(2.9, -4.4, -0.22);

  // =====================
  // OVERSIZED IRIDESCENT HANDBAG SCULPTURE (East Lookbook Zone — Ref Image 3!)
  // =====================
  const lookbookPedestal = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.75, 1.9, 0.28, 40)),
    puffyBenchMat
  );
  lookbookPedestal.position.set(6.8, 0.14, -0.8);
  lookbookPedestal.receiveShadow = true;
  lookbookPedestal.castShadow = true;
  group.add(lookbookPedestal);

  const handbagGroup = new THREE.Group();
  handbagGroup.position.set(6.8, 1.25, -0.8);
  group.add(handbagGroup);

  // Sculpted glossy chrome handbag body
  const bagBody = new THREE.Mesh(
    trackGeo(new THREE.CapsuleGeometry(0.56, 1.28, 14, 24)),
    chromeMat
  );
  bagBody.rotation.z = Math.PI / 2;
  bagBody.scale.set(1.0, 1.0, 0.56);
  bagBody.position.y = -0.22;
  bagBody.castShadow = true;
  handbagGroup.add(bagBody);

  // Tall arched chrome shoulder strap
  const strapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.74, -0.05, 0),
    new THREE.Vector3(-0.62, 1.15, 0),
    new THREE.Vector3(0, 1.56, 0),
    new THREE.Vector3(0.62, 1.15, 0),
    new THREE.Vector3(0.74, -0.05, 0),
  ]);
  const bagStrap = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(strapCurve, 32, 0.085, 14, false)),
    chromeMat
  );
  bagStrap.scale.set(1, 1, 0.48);
  bagStrap.castShadow = true;
  handbagGroup.add(bagStrap);

  // Metallic strap buckle detail
  const strapBuckle = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.11, 0.032, 10, 20)),
    chromeMat
  );
  strapBuckle.position.set(-0.64, 0.65, 0.04);
  strapBuckle.rotation.y = Math.PI / 2;
  handbagGroup.add(strapBuckle);

  // =====================
  // FLOATING GLOSSY GALLERY FRAMES (West Work Zone)
  // =====================
  const galleryCards = [
    {
      z: -3.2,
      title: "01 / STUDIO",
      sub: "3D Persona Craft",
      c1: "#E4D7F5",
      c2: "#B9E2F5",
    },
    {
      z: -0.8,
      title: "02 / CHROME",
      sub: "Digital Fashion",
      c1: "#D9F7A6",
      c2: "#CBE6F8",
    },
    {
      z: 1.6,
      title: "03 / WORLDS",
      sub: "Interactive Spaces",
      c1: "#FAD6EA",
      c2: "#D8D0FA",
    },
  ];

  galleryCards.forEach((card) => {
    const cardGroup = new THREE.Group();
    cardGroup.position.set(-8.1, 2.25, card.z);
    cardGroup.rotation.y = Math.PI / 2;

    const frame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.9, 2.35, 0.16)),
      puffyBenchMat
    );
    frame.castShadow = true;
    cardGroup.add(frame);

    const artTex = trackTex(
      createGalleryArtTexture(card.title, card.sub, card.c1, card.c2)
    );
    const art = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.62, 2.04)),
      trackMat(new THREE.MeshBasicMaterial({ map: artTex }))
    );
    art.position.z = 0.09;
    cardGroup.add(art);

    group.add(cardGroup);
  });

  // =====================
  // SOUTH PERSONA LOUNGE PODIUM
  // =====================
  const loungeRug = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.3, 3.4, 0.06, 48)),
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: "#EAE5F6",
        roughness: 0.45,
        clearcoat: 0.25,
      })
    )
  );
  loungeRug.position.set(0, 0.03, 6.2);
  loungeRug.receiveShadow = true;
  group.add(loungeRug);

  // =====================
  // INTERACTIVE FLOOR ZONE RINGS
  // =====================
  const zoneRings = new Map<string, THREE.Mesh>();
  WORLD_ZONES.forEach((zone) => {
    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: zone.accent,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      })
    );
    const ring = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.92, 1.12, 48)),
      ringMat
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(zone.position[0], 0.04, zone.position[2]);
    group.add(ring);
    zoneRings.set(zone.id, ring);

    // Inner soft glowing disc
    const disc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.92, 40)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: zone.accent,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
        })
      )
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(zone.position[0], 0.035, zone.position[2]);
    group.add(disc);
  });

  // Click-to-Walk Target Indicator Ring
  const clickMarker = new THREE.Group();
  clickMarker.visible = false;
  const outerClickRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.28, 0.36, 32)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: "#181820",
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
      })
    )
  );
  outerClickRing.rotation.x = -Math.PI / 2;
  outerClickRing.position.y = 0.045;
  clickMarker.add(outerClickRing);
  group.add(clickMarker);

  // Simple collision obstacles (bounds + benches + pedestal)
  const obstacles = [
    { x: -2.9, z: -4.4, r: 1.45 },
    { x: 2.9, z: -4.4, r: 1.45 },
    { x: 6.8, z: -0.8, r: 2.05 },
  ];

  const clampPosition = (pos: THREE.Vector3) => {
    const limit = 8.4;
    pos.x = THREE.MathUtils.clamp(pos.x, -limit, limit);
    pos.z = THREE.MathUtils.clamp(pos.z, -7.2, limit);

    for (const obs of obstacles) {
      const dx = pos.x - obs.x;
      const dz = pos.z - obs.z;
      const dist = Math.hypot(dx, dz);
      if (dist < obs.r && dist > 0.0001) {
        const push = obs.r / dist;
        pos.x = obs.x + dx * push;
        pos.z = obs.z + dz * push;
      }
    }
  };

  const updateHeroScreen = (persona: Persona) => {
    drawHeroScreen(heroCanvas, persona);
    heroTex.needsUpdate = true;
  };

  const updateWorld = (time: number, activeZoneId: string | null) => {
    // Gently float & rotate the chrome handbag sculpture
    handbagGroup.rotation.y = time * 0.45;
    handbagGroup.position.y = 1.25 + Math.sin(time * 1.6) * 0.08;

    // Pulse interactive floor rings
    zoneRings.forEach((ring, id) => {
      const isActive = id === activeZoneId;
      const scale = isActive
        ? 1.12 + Math.sin(time * 4.5) * 0.06
        : 1.0 + Math.sin(time * 2.2) * 0.03;
      ring.scale.set(scale, scale, 1);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = isActive ? 0.92 : 0.48;
    });

    if (clickMarker.visible) {
      const pulse = 0.85 + Math.sin(time * 8) * 0.18;
      clickMarker.scale.set(pulse, 1, pulse);
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    group,
    floorMesh,
    zoneRings,
    handbagGroup,
    clickMarker,
    updateHeroScreen,
    updateWorld,
    clampPosition,
    dispose,
  };
}
