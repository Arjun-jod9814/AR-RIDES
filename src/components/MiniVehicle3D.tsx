import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface MiniVehicle3DProps {
  vehicleType: 'hypercar' | 'sedan' | 'moto' | 'suv';
  colorHex?: number;
  height?: string | number;
  autoRotate?: boolean;
  interactive?: boolean;
  showRings?: boolean;
}

export function MiniVehicle3D({
  vehicleType = 'hypercar',
  colorHex = 0x6366f1, // Default indigo
  height = '200px',
  autoRotate = true,
  interactive = true,
  showRings = true,
}: MiniVehicle3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const vehicleGroupRef = useRef<THREE.Group | null>(null);
  const paintMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const autoRotateRef = useRef(autoRotate);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  // Build Procedural Sedan
  const buildSedan = (paintMat: THREE.MeshPhysicalMaterial) => {
    const group = new THREE.Group();
    // Chassis
    const chassisGeo = new THREE.BoxGeometry(1.9, 0.25, 3.8);
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x0f1115, metalness: 0.3, roughness: 0.75 });
    const chassis = new THREE.Mesh(chassisGeo, chassisMat);
    chassis.position.set(0, 0.35, 0);
    group.add(chassis);

    // Body
    const bodyGeo = new THREE.BoxGeometry(1.8, 0.45, 3.6);
    const body = new THREE.Mesh(bodyGeo, paintMat);
    body.position.set(0, 0.6, 0);
    group.add(body);

    // Cockpit Glass
    const glassGeo = new THREE.BoxGeometry(1.5, 0.42, 2.0);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x05070a,
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.6,
      clearcoat: 1.0,
    });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.set(0, 1.0, -0.15);
    group.add(glass);

    // Headlights & Taillights
    const hlGeo = new THREE.BoxGeometry(1.6, 0.06, 0.1);
    const hlMat = new THREE.MeshBasicMaterial({ color: 0x818cf8 });
    const hl = new THREE.Mesh(hlGeo, hlMat);
    hl.position.set(0, 0.68, 1.82);
    group.add(hl);

    const tlGeo = new THREE.BoxGeometry(1.65, 0.06, 0.1);
    const tlMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const tl = new THREE.Mesh(tlGeo, tlMat);
    tl.position.set(0, 0.7, -1.82);
    group.add(tl);

    // 4 Wheels
    const tireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.24, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xd4d4d8, metalness: 0.95, roughness: 0.1 });

    const wheelPos = [
      { x: -0.92, y: 0.32, z: 1.15 },
      { x: 0.92, y: 0.32, z: 1.15 },
      { x: -0.92, y: 0.32, z: -1.15 },
      { x: 0.92, y: 0.32, z: -1.15 },
    ];
    wheelPos.forEach((p) => {
      const wg = new THREE.Group();
      wg.add(new THREE.Mesh(tireGeo, tireMat));
      wg.add(new THREE.Mesh(rimGeo, rimMat));
      wg.position.set(p.x, p.y, p.z);
      group.add(wg);
    });

    group.position.set(0, 0, 0);
    return group;
  };

  // Build Procedural Moto
  const buildMoto = (paintMat: THREE.MeshPhysicalMaterial) => {
    const group = new THREE.Group();
    // Spine
    const spineGeo = new THREE.BoxGeometry(0.35, 0.42, 1.6);
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.8, roughness: 0.3 });
    const spine = new THREE.Mesh(spineGeo, spineMat);
    spine.position.set(0, 0.58, 0);
    group.add(spine);

    // Tank
    const tankGeo = new THREE.BoxGeometry(0.48, 0.32, 0.8);
    const tank = new THREE.Mesh(tankGeo, paintMat);
    tank.position.set(0, 0.82, 0.2);
    group.add(tank);

    // Visor
    const visorGeo = new THREE.BoxGeometry(0.42, 0.22, 0.05);
    const visorMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transmission: 0.7, roughness: 0.1 });
    const visor = new THREE.Mesh(visorGeo, visorMat);
    visor.position.set(0, 1.08, 0.6);
    group.add(visor);

    // Wheels
    const tireGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.22, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0x6366f1, metalness: 0.9, roughness: 0.15 });

    const fw = new THREE.Group();
    fw.add(new THREE.Mesh(tireGeo, tireMat));
    fw.add(new THREE.Mesh(rimGeo, rimMat));
    fw.position.set(0, 0.4, 0.95);
    group.add(fw);

    const rw = new THREE.Group();
    rw.add(new THREE.Mesh(tireGeo, tireMat));
    rw.add(new THREE.Mesh(rimGeo, rimMat));
    rw.position.set(0, 0.4, -0.9);
    group.add(rw);

    // Headlight
    const hlGeo = new THREE.BoxGeometry(0.2, 0.08, 0.08);
    const hlMat = new THREE.MeshBasicMaterial({ color: 0x818cf8 });
    const hl = new THREE.Mesh(hlGeo, hlMat);
    hl.position.set(0, 0.88, 0.8);
    group.add(hl);

    group.position.set(0, 0, 0);
    return group;
  };

  // Build Procedural Luxury SUV
  const buildSUV = (paintMat: THREE.MeshPhysicalMaterial) => {
    const group = new THREE.Group();
    // Chassis
    const chassisGeo = new THREE.BoxGeometry(2.1, 0.32, 4.2);
    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x0f1115, metalness: 0.4, roughness: 0.7 });
    const chassis = new THREE.Mesh(chassisGeo, chassisMat);
    chassis.position.set(0, 0.44, 0);
    group.add(chassis);

    // Body
    const bodyGeo = new THREE.BoxGeometry(2.0, 0.65, 4.0);
    const body = new THREE.Mesh(bodyGeo, paintMat);
    body.position.set(0, 0.85, 0);
    group.add(body);

    // Tall Cockpit & Cargo Cabin
    const cabinGeo = new THREE.BoxGeometry(1.8, 0.62, 2.7);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x07090e,
      metalness: 0.15,
      roughness: 0.05,
      transmission: 0.6,
      clearcoat: 1.0,
    });
    const cabin = new THREE.Mesh(cabinGeo, glassMat);
    cabin.position.set(0, 1.4, -0.2);
    group.add(cabin);

    // Roof Rails
    const railGeo = new THREE.BoxGeometry(0.06, 0.06, 2.5);
    const railMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.9, roughness: 0.2 });
    const railL = new THREE.Mesh(railGeo, railMat);
    railL.position.set(-0.85, 1.74, -0.2);
    const railR = new THREE.Mesh(railGeo, railMat);
    railR.position.set(0.85, 1.74, -0.2);
    group.add(railL);
    group.add(railR);

    // Wheels (Higher clearance)
    const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
    const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.3, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.1 });

    const wheelPos = [
      { x: -1.05, y: 0.42, z: 1.25 },
      { x: 1.05, y: 0.42, z: 1.25 },
      { x: -1.05, y: 0.42, z: -1.25 },
      { x: 1.05, y: 0.42, z: -1.25 },
    ];
    wheelPos.forEach((p) => {
      const wg = new THREE.Group();
      wg.add(new THREE.Mesh(tireGeo, tireMat));
      wg.add(new THREE.Mesh(rimGeo, rimMat));
      wg.position.set(p.x, p.y, p.z);
      group.add(wg);
    });

    group.position.set(0, 0, 0);
    return group;
  };

  // Build Procedural Apex Hypercar
  const buildApexHypercar = (paintMat: THREE.MeshPhysicalMaterial) => {
    const group = new THREE.Group();
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x090a0d, metalness: 0.85, roughness: 0.45 });

    // Chassis & Splitter
    const chassisGeo = new THREE.BoxGeometry(2.0, 0.2, 4.2);
    const chassis = new THREE.Mesh(chassisGeo, carbonMat);
    chassis.position.set(0, 0.26, 0);
    group.add(chassis);

    const splitterGeo = new THREE.BoxGeometry(2.15, 0.05, 0.55);
    const splitter = new THREE.Mesh(splitterGeo, carbonMat);
    splitter.position.set(0, 0.17, 2.15);
    group.add(splitter);

    // Front Nose & Fenders
    const noseGeo = new THREE.BoxGeometry(1.5, 0.3, 0.7);
    const nose = new THREE.Mesh(noseGeo, paintMat);
    nose.position.set(0, 0.4, 1.9);
    group.add(nose);

    const fenderGeo = new THREE.BoxGeometry(0.42, 0.42, 1.5);
    const fL = new THREE.Mesh(fenderGeo, paintMat);
    fL.position.set(-0.98, 0.52, 1.15);
    group.add(fL);
    const fR = new THREE.Mesh(fenderGeo, paintMat);
    fR.position.set(0.98, 0.52, 1.15);
    group.add(fR);

    // Headlights
    const hlGeo = new THREE.BoxGeometry(0.38, 0.04, 0.1);
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const hlL = new THREE.Mesh(hlGeo, hlMat);
    hlL.position.set(-0.78, 0.5, 1.92);
    hlL.rotation.y = -0.22;
    group.add(hlL);
    const hlR = new THREE.Mesh(hlGeo, hlMat);
    hlR.position.set(0.78, 0.5, 1.92);
    hlR.rotation.y = 0.22;
    group.add(hlR);

    // Cockpit Canopy (Low teardrop)
    const glassGeo = new THREE.BoxGeometry(1.35, 0.38, 1.9);
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x030406, transmission: 0.6, roughness: 0.05, metalness: 0.2 });
    const canopy = new THREE.Mesh(glassGeo, glassMat);
    canopy.position.set(0, 0.82, -0.05);
    group.add(canopy);

    // Midbody & Haunches
    const midGeo = new THREE.BoxGeometry(1.55, 0.38, 1.6);
    const mid = new THREE.Mesh(midGeo, paintMat);
    mid.position.set(0, 0.48, 0.05);
    group.add(mid);

    const haunchGeo = new THREE.BoxGeometry(0.55, 0.48, 1.6);
    const hL = new THREE.Mesh(haunchGeo, paintMat);
    hL.position.set(-1.05, 0.58, -1.1);
    group.add(hL);
    const hR = new THREE.Mesh(haunchGeo, paintMat);
    hR.position.set(1.05, 0.58, -1.1);
    group.add(hR);

    // Ducktail Spoiler & Taillight
    const spoilerGeo = new THREE.BoxGeometry(1.75, 0.07, 0.4);
    const spoiler = new THREE.Mesh(spoilerGeo, carbonMat);
    spoiler.position.set(0, 0.86, -1.98);
    spoiler.rotation.x = -0.2;
    group.add(spoiler);

    const tlGeo = new THREE.BoxGeometry(1.8, 0.05, 0.08);
    const tlMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
    const tl = new THREE.Mesh(tlGeo, tlMat);
    tl.position.set(0, 0.68, -2.05);
    group.add(tl);

    // Deep Dish Wheels
    const tireGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.26, 24);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.88 });
    const rimGeo = new THREE.CylinderGeometry(0.22, 0.19, 0.28, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0x1c1d22, metalness: 0.96, roughness: 0.12 });

    const wPos = [
      { x: -1.02, y: 0.33, z: 1.2 },
      { x: 1.02, y: 0.33, z: 1.2 },
      { x: -1.08, y: 0.35, z: -1.1 },
      { x: 1.08, y: 0.35, z: -1.1 },
    ];
    wPos.forEach((p) => {
      const wg = new THREE.Group();
      wg.add(new THREE.Mesh(tireGeo, tireMat));
      wg.add(new THREE.Mesh(rimGeo, rimMat));
      wg.position.set(p.x, p.y, p.z);
      group.add(wg);
    });

    group.position.set(0, 0, 0);
    return group;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 300;
    const heightVal = container.clientHeight || 200;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / heightVal, 0.1, 50);
    camera.position.set(3.8, 2.0, 4.4);
    camera.lookAt(0, 0.6, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, heightVal);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setClearColor(0x000000, 0); // Transparent background!
    container.appendChild(renderer.domElement);

    // Studio Environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Studio Lights
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 3.2);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0x6366f1, 0x090a10, 1.2);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    rimLight.position.set(-4, 3, -4);
    scene.add(rimLight);

    // Ground Ring
    if (showRings) {
      const ringGeo = new THREE.RingGeometry(2.0, 2.04, 48);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.01;
      scene.add(ring);
    }

    // Material
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.9,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    paintMatRef.current = paintMat;

    // Vehicle Group
    const vehicleGroup = new THREE.Group();
    vehicleGroupRef.current = vehicleGroup;

    let modelMesh: THREE.Group;
    if (vehicleType === 'hypercar') {
      modelMesh = buildApexHypercar(paintMat);
    } else if (vehicleType === 'moto') {
      modelMesh = buildMoto(paintMat);
    } else if (vehicleType === 'suv') {
      modelMesh = buildSUV(paintMat);
    } else {
      modelMesh = buildSedan(paintMat);
    }
    vehicleGroup.add(modelMesh);
    scene.add(vehicleGroup);

    // Interactive Drag
    let isDragging = false;
    let prevMouseX = 0;
    let targetRotY = 0;

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (!interactive) return;
      isDragging = true;
      prevMouseX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    };
    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const deltaX = clientX - prevMouseX;
      prevMouseX = clientX;
      targetRotY += deltaX * 0.012;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    dom.addEventListener('touchstart', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    const updateSize = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 300;
      const h = container.clientHeight || 200;
      updateSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          updateSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      if (vehicleGroupRef.current) {
        if (autoRotateRef.current && !isDragging) {
          targetRotY += delta * 0.55;
        }
        vehicleGroupRef.current.rotation.y = THREE.MathUtils.damp(
          vehicleGroupRef.current.rotation.y,
          targetRotY,
          6,
          delta
        );
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      dom.removeEventListener('touchstart', onPointerDown);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
      window.removeEventListener('resize', onResize);
      resizeObserver.disconnect();

      scene.clear();
      renderer.dispose();
      if (dom.parentElement) {
        dom.parentElement.removeChild(dom);
      }
    };
  }, [vehicleType, showRings, interactive]);

  // Update Color
  useEffect(() => {
    if (paintMatRef.current) {
      paintMatRef.current.color.setHex(colorHex);
    }
  }, [colorHex]);

  return (
    <div
      ref={mountRef}
      style={{ height }}
      className="relative w-full overflow-hidden cursor-grab active:cursor-grabbing select-none"
    />
  );
}
