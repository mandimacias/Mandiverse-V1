"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Persona } from "@/lib/avatar-personas";
import { AvatarRig, buildAvatarRig } from "@/lib/avatar-mesh";
import { createStudioEnvMap } from "@/lib/avatar-textures";

interface StudioCanvasProps {
  persona: Persona;
  cameraPreset: "full" | "face";
  walkPreview: boolean;
}

export default function StudioCanvas({
  persona,
  cameraPreset,
  walkPreview,
}: StudioCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rigRef = useRef<AvatarRig | null>(null);
  const presetRef = useRef(cameraPreset);
  const walkPreviewRef = useRef(walkPreview);
  const targetRotYRef = useRef(0.18);
  const currentRotYRef = useRef(0.18);

  useEffect(() => {
    presetRef.current = cameraPreset;
  }, [cameraPreset]);

  useEffect(() => {
    walkPreviewRef.current = walkPreview;
  }, [walkPreview]);

  // Initialize Three.js Studio Scene once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#EFEBF6");
    scene.fog = new THREE.Fog("#EFEBF6", 7.5, 16);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 1.32, 3.35);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // Glossy studio environment reflections
    const envMap = createStudioEnvMap(renderer);
    scene.environment = envMap;

    // 3-Point Editorial Beauty Lighting (Key + Cool Rim + Warm Fill)
    const hemiLight = new THREE.HemisphereLight("#FFFFFF", "#D8CEE8", 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#FFF8F2", 1.75);
    keyLight.position.set(2.4, 3.8, 3.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#CBE4FF", 1.35);
    rimLight.position.set(-2.8, 2.8, -2.4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight("#FFE2F2", 0.75);
    fillLight.position.set(-2.2, 1.5, 2.5);
    scene.add(fillLight);

    // Glossy Inflatable Turntable Pedestal
    const pedestalGeo = new THREE.CylinderGeometry(0.88, 0.96, 0.14, 48);
    const pedestalMat = new THREE.MeshPhysicalMaterial({
      color: "#F8F6FC",
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.07;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    // Iridescent accent ring around turntable
    const ringGeo = new THREE.TorusGeometry(0.91, 0.024, 14, 56);
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: "#D0E2F8",
      metalness: 0.82,
      roughness: 0.16,
      iridescence: 1.0,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.01;
    scene.add(ring);

    // Soft seamless floor shadow catcher
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#EBE7F3",
      roughness: 0.65,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.14;
    floor.receiveShadow = true;
    scene.add(floor);

    // Pointer Drag-to-Orbit interaction
    let isDragging = false;
    let lastX = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      container.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      targetRotYRef.current += dx * 0.011;
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (container.hasPointerCapture(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    // Foldables and mobile browser chrome can resize the container without a window resize event.
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation loop
    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3(0, 1.05, 0);
    const desiredCamPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (presetRef.current === "face") {
        desiredCamPos.set(0, 1.54, 1.34);
        desiredLook.set(0, 1.51, 0);
      } else {
        desiredCamPos.set(0, 1.14, 3.85);
        desiredLook.set(0, 0.96, 0);
      }

      camera.position.lerp(desiredCamPos, 0.08);
      lookTarget.lerp(desiredLook, 0.08);
      camera.lookAt(lookTarget);

      currentRotYRef.current = THREE.MathUtils.lerp(
        currentRotYRef.current,
        targetRotYRef.current,
        0.12
      );

      if (rigRef.current) {
        rigRef.current.root.rotation.y = currentRotYRef.current;
        rigRef.current.updateAnimation(t, walkPreviewRef.current ? 3.2 : 0);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      if (rigRef.current) {
        scene.remove(rigRef.current.root);
        rigRef.current.dispose();
        rigRef.current = null;
      }
      pedestalGeo.dispose();
      pedestalMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  // Rebuild avatar rig whenever persona appearance changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (rigRef.current) {
      scene.remove(rigRef.current.root);
      rigRef.current.dispose();
      rigRef.current = null;
    }

    const newRig = buildAvatarRig(persona, { showNameplate: false });
    newRig.root.rotation.y = currentRotYRef.current;
    scene.add(newRig.root);
    rigRef.current = newRig;
  }, [
    persona.bodyType,
    persona.skinTone,
    persona.eyeColor,
    persona.hairstyle,
    persona.hairColor,
    persona.outfit,
    persona.emotion,
    persona.makeup.lipColor,
    persona.makeup.blushColor,
    persona.makeup.blushIntensity,
    persona.makeup.eyeshadowColor,
    persona.makeup.faceDetail,
  ]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-grab active:cursor-grabbing select-none touch-none"
      aria-label="3D Avatar Customization Studio"
    />
  );
}
