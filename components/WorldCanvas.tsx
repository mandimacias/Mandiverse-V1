"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Persona, WORLD_ZONES, WorldZone } from "@/lib/avatar-personas";
import { AvatarRig, buildAvatarRig } from "@/lib/avatar-mesh";
import { createStudioEnvMap } from "@/lib/avatar-textures";
import { buildWorldEnvironment, WorldEnvironment } from "@/lib/world-scene";

interface WorldCanvasProps {
  activePersona: Persona;
  otherPersonas: Persona[];
  onActiveZoneChange: (zone: WorldZone | null) => void;
  walkToPosition: [number, number, number] | null;
  onWalkTargetConsumed: () => void;
  waveTrigger: number;
  mobileInputRef: React.MutableRefObject<{ x: number; z: number }>;
}

export default function WorldCanvas({
  activePersona,
  otherPersonas,
  onActiveZoneChange,
  walkToPosition,
  onWalkTargetConsumed,
  waveTrigger,
  mobileInputRef,
}: WorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const worldRef = useRef<WorldEnvironment | null>(null);
  const playerRigRef = useRef<AvatarRig | null>(null);
  const npcRigsRef = useRef<AvatarRig[]>([]);
  const playerPosRef = useRef(new THREE.Vector3(0, 0, 1.4));
  const playerYawRef = useRef(Math.PI); // Start facing the Hero Screen (-Z)
  const clickTargetRef = useRef<THREE.Vector3 | null>(null);
  const activeZoneIdRef = useRef<string | null>(null);
  const waveTimeRef = useRef(0);
  const onZoneChangeRef = useRef(onActiveZoneChange);

  useEffect(() => {
    onZoneChangeRef.current = onActiveZoneChange;
  }, [onActiveZoneChange]);

  // Trigger wave emote from HUD button
  useEffect(() => {
    if (waveTrigger > 0) {
      waveTimeRef.current = 1.8;
    }
  }, [waveTrigger]);

  // Walk to a zone requested from HUD quick navigation
  useEffect(() => {
    if (!walkToPosition) return;
    clickTargetRef.current = new THREE.Vector3(
      walkToPosition[0],
      0,
      walkToPosition[2]
    );
    if (worldRef.current) {
      worldRef.current.clickMarker.position.set(
        walkToPosition[0],
        0,
        walkToPosition[2]
      );
      worldRef.current.clickMarker.visible = true;
    }
    onWalkTargetConsumed();
  }, [walkToPosition, onWalkTargetConsumed]);

  // Initialize 3D World Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#EAE7F2");
    scene.fog = new THREE.Fog("#EAE7F2", 14, 30);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      80
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const envMap = createStudioEnvMap(renderer);
    scene.environment = envMap;

    // Gallery Studio Lighting
    const hemi = new THREE.HemisphereLight("#FFFFFF", "#CFC9DE", 1.0);
    scene.add(hemi);

    const mainLight = new THREE.DirectionalLight("#FFF9F5", 1.45);
    mainLight.position.set(5, 11, 6);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(2048, 2048);
    mainLight.shadow.camera.left = -12;
    mainLight.shadow.camera.right = 12;
    mainLight.shadow.camera.top = 12;
    mainLight.shadow.camera.bottom = -12;
    mainLight.shadow.bias = -0.0004;
    scene.add(mainLight);

    const coolAccent = new THREE.PointLight("#CCE6FF", 1.2, 22);
    coolAccent.position.set(-6, 4.5, -2);
    scene.add(coolAccent);

    const warmAccent = new THREE.PointLight("#FBE0F4", 1.1, 22);
    warmAccent.position.set(6, 4.5, 2);
    scene.add(warmAccent);

    // Build Inflatable Gallery Showroom
    const world = buildWorldEnvironment(activePersona);
    scene.add(world.group);
    worldRef.current = world;

    // Input State
    const keys = new Set<string>();
    let camYaw = 0; // Camera behind player facing -Z initially
    let camPitch = 0.28;
    let camDist = 4.9;

    // Jump physics state
    let jumpVel = 0;
    let jumpY = 0;
    let isJumping = false;

    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore keyboard movement when typing in an input
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      const k = e.key.toLowerCase();
      keys.add(k);

      if (
        ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)
      ) {
        clickTargetRef.current = null;
        world.clickMarker.visible = false;
      }
      if (k === " " && !isJumping) {
        e.preventDefault();
        isJumping = true;
        jumpVel = 5.4;
      }
      if (k === "e") {
        waveTimeRef.current = 1.8;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    // Pointer Orbit + Click-to-Walk Raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isPointerDown = false;
    let dragged = false;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      dragged = false;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isPointerDown) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
        dragged = true;
      }
      if (dragged) {
        camYaw -= dx * 0.0065;
        camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.0045, 0.12, 0.72);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isPointerDown) return;
      isPointerDown = false;

      // Short click without drag => Click-to-Walk on the floor!
      if (!dragged) {
        const rect = container.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObject(world.floorMesh, false);
        if (hits.length > 0) {
          const pt = hits[0].point.clone();
          pt.y = 0;
          world.clampPosition(pt);
          clickTargetRef.current = pt;
          world.clickMarker.position.set(pt.x, 0, pt.z);
          world.clickMarker.visible = true;
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.003, 2.8, 8.2);
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    container.addEventListener("wheel", onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);
    // Foldables and mobile browser chrome can resize the container without a window resize event.
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    // Main Game / Walk Loop
    const clock = new THREE.Clock();
    const moveDir = new THREE.Vector3();
    const camPosDesired = new THREE.Vector3();
    const camLookAt = new THREE.Vector3();
    let currentSpeed = 0;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Gather directional input (Keyboard + Mobile Joystick)
      let inX = mobileInputRef.current.x;
      let inZ = mobileInputRef.current.z;
      if (keys.has("w") || keys.has("arrowup")) inZ -= 1;
      if (keys.has("s") || keys.has("arrowdown")) inZ += 1;
      if (keys.has("a") || keys.has("arrowleft")) inX -= 1;
      if (keys.has("d") || keys.has("arrowright")) inX += 1;

      const isSprinting = keys.has("shift");
      const maxSpeed = isSprinting ? 5.6 : 3.7;
      let desiredSpeed = 0;

      if (Math.hypot(inX, inZ) > 0.05) {
        // Cancel click target if using manual directional controls
        clickTargetRef.current = null;
        world.clickMarker.visible = false;

        // Rotate input relative to camera yaw
        const cosY = Math.cos(camYaw);
        const sinY = Math.sin(camYaw);
        moveDir.set(inX * cosY + inZ * sinY, 0, -inX * sinY + inZ * cosY);
        if (moveDir.lengthSq() > 0.0001) {
          moveDir.normalize();
          desiredSpeed = maxSpeed;
        }
      } else if (clickTargetRef.current) {
        const toTarget = clickTargetRef.current.clone().sub(playerPosRef.current);
        toTarget.y = 0;
        const dist = toTarget.length();
        if (dist > 0.18) {
          moveDir.copy(toTarget.normalize());
          desiredSpeed = Math.min(maxSpeed, Math.max(1.8, dist * 2.5));
        } else {
          clickTargetRef.current = null;
          world.clickMarker.visible = false;
        }
      }

      // Smooth acceleration / deceleration
      currentSpeed = THREE.MathUtils.lerp(currentSpeed, desiredSpeed, 1 - Math.exp(-10 * dt));

      if (currentSpeed > 0.05) {
        playerPosRef.current.addScaledVector(moveDir, currentSpeed * dt);
        world.clampPosition(playerPosRef.current);

        // Smoothly rotate avatar toward walking direction
        const targetYaw = Math.atan2(moveDir.x, moveDir.z);
        let diff = targetYaw - playerYawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerYawRef.current += diff * Math.min(1, dt * 11);
      }

      // Jump arc physics
      if (isJumping) {
        jumpY += jumpVel * dt;
        jumpVel -= 15.5 * dt;
        if (jumpY <= 0) {
          jumpY = 0;
          jumpVel = 0;
          isJumping = false;
        }
      }

      // Wave emote timer
      let waveAmount = 0;
      if (waveTimeRef.current > 0) {
        waveTimeRef.current = Math.max(0, waveTimeRef.current - dt);
        waveAmount = Math.min(1, waveTimeRef.current * 2.5);
      }

      // Update player avatar transform & walk animation
      if (playerRigRef.current) {
        playerRigRef.current.root.position.copy(playerPosRef.current);
        playerRigRef.current.root.rotation.y = playerYawRef.current;
        playerRigRef.current.updateAnimation(elapsed, currentSpeed, {
          isJumping,
          jumpOffset: jumpY,
          waveAmount,
        });
      }

      // Idle-animate other saved personas hanging out in the Persona Lounge
      npcRigsRef.current.forEach((npc, idx) => {
        npc.updateAnimation(elapsed + idx * 1.15, 0);
      });

      // Proximity Zone Detection
      let foundZone: WorldZone | null = null;
      for (const zone of WORLD_ZONES) {
        const d = Math.hypot(
          playerPosRef.current.x - zone.position[0],
          playerPosRef.current.z - zone.position[2]
        );
        if (d <= zone.radius) {
          foundZone = zone;
          break;
        }
      }
      const nextZoneId = foundZone ? foundZone.id : null;
      if (nextZoneId !== activeZoneIdRef.current) {
        activeZoneIdRef.current = nextZoneId;
        onZoneChangeRef.current(foundZone);
      }

      // Update world animations
      world.updateWorld(elapsed, activeZoneIdRef.current);

      // Smooth third-person follow camera
      const horizDist = Math.cos(camPitch) * camDist;
      const vertDist = Math.sin(camPitch) * camDist + 1.45;
      camPosDesired.set(
        playerPosRef.current.x + Math.sin(camYaw) * horizDist,
        vertDist,
        playerPosRef.current.z + Math.cos(camYaw) * horizDist
      );
      // Keep camera neatly inside room walls
      camPosDesired.x = THREE.MathUtils.clamp(camPosDesired.x, -8.8, 8.8);
      camPosDesired.z = THREE.MathUtils.clamp(camPosDesired.z, -8.5, 8.8);

      camera.position.lerp(camPosDesired, 1 - Math.exp(-7 * dt));
      camLookAt.set(
        playerPosRef.current.x,
        1.28 + jumpY * 0.35,
        playerPosRef.current.z
      );
      camera.lookAt(camLookAt);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      resizeObserver.disconnect();

      if (playerRigRef.current) {
        scene.remove(playerRigRef.current.root);
        playerRigRef.current.dispose();
        playerRigRef.current = null;
      }
      npcRigsRef.current.forEach((npc) => {
        scene.remove(npc.root);
        npc.dispose();
      });
      npcRigsRef.current = [];
      world.dispose();
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild Player Avatar & update Hero Screen when activePersona changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (playerRigRef.current) {
      scene.remove(playerRigRef.current.root);
      playerRigRef.current.dispose();
      playerRigRef.current = null;
    }

    const rig = buildAvatarRig(activePersona, { showNameplate: true });
    rig.root.position.copy(playerPosRef.current);
    rig.root.rotation.y = playerYawRef.current;
    scene.add(rig.root);
    playerRigRef.current = rig;

    worldRef.current?.updateHeroScreen(activePersona);
  }, [activePersona]);

  // Spawn other saved personas in the South Persona Lounge!
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    npcRigsRef.current.forEach((npc) => {
      scene.remove(npc.root);
      npc.dispose();
    });
    npcRigsRef.current = [];

    const visibleOthers = otherPersonas.slice(0, 6);
    visibleOthers.forEach((p, idx) => {
      const angle =
        ((idx - (visibleOthers.length - 1) / 2) * 0.52) + Math.PI;
      const radius = 2.25;
      const x = Math.sin(angle) * radius;
      const z = 6.35 - Math.cos(angle) * 1.15;

      const npcRig = buildAvatarRig(p, { showNameplate: true });
      npcRig.root.position.set(x, 0, z);
      // Face toward center of the room
      npcRig.root.rotation.y = Math.atan2(-x, -z);
      scene.add(npcRig.root);
      npcRigsRef.current.push(npcRig);
    });
  }, [otherPersonas]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-crosshair select-none touch-none"
      aria-label="3D Walkable Website World"
    />
  );
}
