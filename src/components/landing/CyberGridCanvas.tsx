import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface CyberGridCanvasProps {
  interactive?: boolean;
}

export function CyberGridCanvas({ interactive = true }: CyberGridCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check WebGL availability
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return; // WebGL not available, gracefully exit
    }

    // Determine initial dimensions
    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(container.clientWidth || window.innerWidth, 320);
    const height = Math.max(container.clientHeight || window.innerHeight, 240);

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070709, 0.032);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 100);
    camera.position.set(0, 3.8, 8.5);
    camera.lookAt(0, 0.8, -4);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0); // Fully transparent background
    container.appendChild(renderer.domElement);

    // --- Cyber Terrain Grid ---
    const segments = isMobile ? 32 : 48;
    const gridWidth = 48;
    const gridDepth = 52;
    const terrainGeo = new THREE.PlaneGeometry(gridWidth, gridDepth, segments, segments);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    const originalY = new Float32Array(pos.count);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distFromCenter = Math.abs(x);

      // Valleys & mountain ridges: higher elevation on flanks, open transit corridor in middle
      const sideElevation = Math.pow(Math.max(0, distFromCenter - 3.2), 1.55) * 0.22;
      const hills = Math.sin(x * 0.45) * Math.cos(z * 0.35) * 0.7 + Math.sin(z * 0.25) * 0.4;
      const elevation = sideElevation + hills;

      pos.setY(i, elevation);
      originalY[i] = elevation;
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1, // Neon indigo
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, -0.9, -5);
    scene.add(terrainMesh);

    // Deep obsidian terrain backing
    const groundMat = new THREE.MeshBasicMaterial({
      color: 0x070709,
      transparent: true,
      opacity: 0.65,
    });
    const groundMesh = new THREE.Mesh(terrainGeo, groundMat);
    groundMesh.position.set(0, -1.22, -6);
    scene.add(groundMesh);

    // --- Kinetic Particle Streams (Highways) ---
    const particleCount = isMobile ? 140 : 260;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);

    const indigo = new THREE.Color(0x6366f1);
    const cyan = new THREE.Color(0x38bdf8);
    const amber = new THREE.Color(0xf59e0b);

    for (let i = 0; i < particleCount; i++) {
      const lane = (Math.random() - 0.5) * 9;
      particlePositions[i * 3 + 0] = lane;
      particlePositions[i * 3 + 1] = -0.7 + Math.random() * 0.7;
      particlePositions[i * 3 + 2] = -22 + Math.random() * 28;

      particleSpeeds[i] = (0.09 + Math.random() * 0.18) * (reducedMotion ? 0.2 : 1);

      const roll = Math.random();
      const col = roll < 0.65 ? indigo : roll < 0.9 ? cyan : amber;
      particleColors[i * 3 + 0] = col.r;
      particleColors[i * 3 + 1] = col.g;
      particleColors[i * 3 + 2] = col.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    // Circle sprite texture via canvas
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 32;
    spriteCanvas.height = 32;
    const ctx = spriteCanvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.3, 'rgba(129, 140, 248, 0.9)');
      gradient.addColorStop(0.7, 'rgba(99, 102, 241, 0.35)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 32, 32);
    }
    const particleTexture = new THREE.CanvasTexture(spriteCanvas);
    const particleMat = new THREE.PointsMaterial({
      size: 0.32,
      map: particleTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // --- Floating Valley Transit Beacons ---
    const beaconLocations = [
      { name: 'Thamel Core', x: -2.8, z: -2.5, color: 0x6366f1 },
      { name: 'Airport VIP Terminal', x: 3.2, z: -7.5, color: 0x38bdf8 },
      { name: 'Patan Durbar', x: -1.2, z: -9.5, color: 0xf59e0b },
      { name: 'Boudhanath Hub', x: 2.4, z: -1.0, color: 0x818cf8 },
    ];

    const beaconGroup = new THREE.Group();
    beaconLocations.forEach((loc) => {
      const ringGeo = new THREE.RingGeometry(0.32, 0.4, 24);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: loc.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(loc.x, -0.65, loc.z);
      ringMesh.userData = { initialScale: 1, pulseSpeed: 2 + Math.random() };
      beaconGroup.add(ringMesh);

      const cylinderGeo = new THREE.CylinderGeometry(0.02, 0.06, 3.2, 12);
      const cylinderMat = new THREE.MeshBasicMaterial({
        color: loc.color,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
      });
      const cylinderMesh = new THREE.Mesh(cylinderGeo, cylinderMat);
      cylinderMesh.position.set(loc.x, 1.1, loc.z);
      beaconGroup.add(cylinderMesh);
    });
    scene.add(beaconGroup);

    // --- Interactive Mouse & Motion State ---
    const pointer = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
    };

    const handlePointerMove = (e: MouseEvent) => {
      if (!interactive) return;
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.targetX = normX * 0.6;
      pointer.targetY = normY * 0.3;
    };
    window.addEventListener('mousemove', handlePointerMove, { passive: true });

    // Robust Resize Handling
    const updateSize = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    };

    const handleWindowResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      updateSize(w, h);
    };
    window.addEventListener('resize', handleWindowResize);

    // Handle tab visibility to pause when inactive
    let isTabVisible = !document.hidden;
    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // --- Animation Loop ---
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (!isTabVisible) return; // Skip work when tab is hidden

      const elapsedTime = clock.getElapsedTime();

      // Smooth pointer parallax damping
      pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 4, 0.016);
      pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 4, 0.016);
      camera.position.x = pointer.x * 1.8;
      camera.position.y = 3.8 + pointer.y * 0.9;
      camera.lookAt(pointer.x * 0.6, 0.8, -4);

      // Kinetic terrain wave
      if (!reducedMotion) {
        const posAttr = terrainGeo.attributes.position;
        for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i);
          const z = posAttr.getZ(i);
          const wave = Math.sin(x * 0.3 + elapsedTime * 1.0) * Math.cos(z * 0.25 + elapsedTime * 0.7) * 0.14;
          posAttr.setY(i, originalY[i] + wave);
        }
        posAttr.needsUpdate = true;
      }

      // Flowing highway particles
      const pPositions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        pPositions[i * 3 + 2] += particleSpeeds[i];
        if (pPositions[i * 3 + 2] > 7) {
          pPositions[i * 3 + 2] = -22;
          pPositions[i * 3 + 0] = (Math.random() - 0.5) * 9;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('resize', handleWindowResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      terrainGeo.dispose();
      terrainMat.dispose();
      groundMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      particleTexture.dispose();
      scene.clear();
      renderer.dispose();
      if (renderer.domElement.parentElement) {
        renderer.domElement.parentElement.removeChild(renderer.domElement);
      }
    };
  }, [interactive]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
}
