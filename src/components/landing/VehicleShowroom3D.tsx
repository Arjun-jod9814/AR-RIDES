import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { 
  RotateCcw, 
  Eye, 
  CarFront, 
  Shield,
  Zap,
  Maximize2, 
  Minimize2,
  Sparkles, 
  Check, 
  ArrowRight,
  Sun,
  Volume2,
  VolumeX,
  Sliders,
  Layers,
  ChevronRight
} from 'lucide-react';

export type VehicleType = 'hypercar' | 'sedan' | 'moto' | 'suv';

export interface PaintColor {
  id: string;
  name: string;
  hex: string;
  threeColor: number;
  metalness: number;
  roughness: number;
}

export const PAINT_FINISHES: PaintColor[] = [
  { id: 'obsidian', name: 'Obsidian Black Gloss (Pin Edition)', hex: '#0a0a0c', threeColor: 0x090a0c, metalness: 0.98, roughness: 0.06 },
  { id: 'titanium', name: 'Liquid Titanium Silver', hex: '#CBD5E1', threeColor: 0xcbd5e1, metalness: 0.95, roughness: 0.10 },
  { id: 'crimson', name: 'Himalayan Apex Crimson', hex: '#DC2626', threeColor: 0xdc2626, metalness: 0.90, roughness: 0.12 },
  { id: 'gold', name: 'Kathmandu Solar Gold', hex: '#F59E0B', threeColor: 0xd97706, metalness: 0.92, roughness: 0.12 },
  { id: 'sapphire', name: 'Cyber Sapphire Electric', hex: '#2563EB', threeColor: 0x1d4ed8, metalness: 0.94, roughness: 0.10 },
];

interface VehicleShowroom3DProps {
  onSelectVehicle?: (vehicleType: VehicleType) => void;
  onBookNow?: (vehicleType: VehicleType) => void;
  initialVehicle?: VehicleType;
  compactHero?: boolean;
}

export function VehicleShowroom3D({ 
  onSelectVehicle, 
  onBookNow, 
  initialVehicle = 'hypercar',
  compactHero = false 
}: VehicleShowroom3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>(initialVehicle);
  const [selectedColor, setSelectedColor] = useState<PaintColor>(PAINT_FINISHES[0]);
  const [autoRotate, setAutoRotate] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<'hero' | 'side' | 'top' | 'front'>('hero');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [headlightsOn, setHeadlightsOn] = useState(true);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  
  // DRAG TO REVEAL state (0 = fully draped in silky cover, 1 = fully unveiled car)
  const [revealProgress, setRevealProgress] = useState(1); // Default unveiled so users see the car immediately, but can drag/toggle
  const [isDraggingArc, setIsDraggingArc] = useState(false);

  // References for live 3D updates
  const sceneRef = useRef<THREE.Scene | null>(null);
  const vehicleGroupRef = useRef<THREE.Group | null>(null);
  const carCoverMeshRef = useRef<THREE.Mesh | null>(null);
  const leftDoorRef = useRef<THREE.Group | null>(null);
  const rightDoorRef = useRef<THREE.Group | null>(null);
  const currentPaintMaterialRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const headlightBulbsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const headlightBeamsRef = useRef<THREE.SpotLight[]>([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const targetCameraPosRef = useRef<THREE.Vector3>(new THREE.Vector3(4.8, 1.6, 5.2));
  const autoRotateRef = useRef(false);
  const revealProgressRef = useRef(1);
  const doorsOpenRef = useRef(false);

  // Web Audio Context for Hypercar Engine & Unveil FX
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playCarSound = useCallback((type: 'hum' | 'reveal' | 'lights') => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;

      if (type === 'reveal') {
        // Silky whoosh & turbine spool
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.6);
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.8);
      } else if (type === 'lights') {
        // Xenon relay click + high frequency spark
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.15);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
      }
    } catch {
      // Audio context might be restricted
    }
  }, [soundEnabled]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    revealProgressRef.current = revealProgress;
    if (carCoverMeshRef.current) {
      // Slide cover backwards and dissolve opacity as reveal increases
      const p = revealProgress;
      carCoverMeshRef.current.position.z = -p * 3.8;
      carCoverMeshRef.current.scale.set(1 - p * 0.25, 1 - p * 0.45, 1);
      const mat = carCoverMeshRef.current.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.opacity = Math.max(0, 1 - p * 1.1);
        carCoverMeshRef.current.visible = mat.opacity > 0.01;
      }
    }
  }, [revealProgress]);

  useEffect(() => {
    doorsOpenRef.current = doorsOpen;
  }, [doorsOpen]);

  // --- PROCEDURAL 3D PIN 1 HYPERCAR MODEL ---
  // High fidelity obsidian Le Mans prototype aerodynamic hypercar
  const buildApexHypercar = (paintMat: THREE.MeshPhysicalMaterial) => {
    const group = new THREE.Group();
    group.name = 'hypercar';
    headlightBulbsRef.current = [];
    headlightBeamsRef.current = [];

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x0a0c10,
      roughness: 0.35,
      metalness: 0.88,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x050810,
      metalness: 0.95,
      roughness: 0.05,
      transmission: 0.82,
      thickness: 0.6,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04
    });

    // 1. Carbon Monocoque Chassis Skidplate
    const chassisGeo = new THREE.BoxGeometry(2.18, 0.16, 4.75);
    const chassis = new THREE.Mesh(chassisGeo, carbonMat);
    chassis.position.set(0, 0.24, 0);
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    group.add(chassis);

    // 2. Sculpted Aggressive Front Carbon Splitter (Pin 1 front)
    const splitterGeo = new THREE.BoxGeometry(2.32, 0.06, 0.7);
    const splitter = new THREE.Mesh(splitterGeo, carbonMat);
    splitter.position.set(0, 0.16, 2.38);
    group.add(splitter);

    // Front Splitter Winglets
    const wingletGeo = new THREE.BoxGeometry(0.06, 0.26, 0.5);
    const wingletL = new THREE.Mesh(wingletGeo, carbonMat);
    wingletL.position.set(-1.18, 0.26, 2.4);
    wingletL.rotation.z = -0.15;
    group.add(wingletL);

    const wingletR = new THREE.Mesh(wingletGeo, carbonMat);
    wingletR.position.set(1.18, 0.26, 2.4);
    wingletR.rotation.z = 0.15;
    group.add(wingletR);

    // 3. Low-Slung Sharknose Front Bumper & Center Intake
    const noseGeo = new THREE.BoxGeometry(1.65, 0.35, 0.85);
    const nose = new THREE.Mesh(noseGeo, paintMat);
    nose.position.set(0, 0.38, 2.1);
    nose.castShadow = true;
    group.add(nose);

    // Center Radiator Honeycomb Intake
    const intakeGeo = new THREE.BoxGeometry(1.4, 0.18, 0.1);
    const intakeMat = new THREE.MeshBasicMaterial({ color: 0x030304 });
    const intake = new THREE.Mesh(intakeGeo, intakeMat);
    intake.position.set(0, 0.28, 2.42);
    group.add(intake);

    // Front Emblem Badge (AURA / AR)
    const badgeGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16);
    badgeGeo.rotateX(Math.PI / 2);
    const badgeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.98, roughness: 0.1 });
    const badge = new THREE.Mesh(badgeGeo, badgeMat);
    badge.position.set(0, 0.49, 2.38);
    group.add(badge);

    // 4. Curved Sweeping Hood with Sunken S-Duct (Pin 1 Hood)
    const hoodRidgeL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 1.7), paintMat);
    hoodRidgeL.position.set(-0.64, 0.53, 1.18);
    hoodRidgeL.rotation.y = -0.06;
    group.add(hoodRidgeL);

    const hoodRidgeR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 1.7), paintMat);
    hoodRidgeR.position.set(0.64, 0.53, 1.18);
    hoodRidgeR.rotation.y = 0.06;
    group.add(hoodRidgeR);

    // Sunken Central S-Duct Vent
    const sDuct = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 1.45), carbonMat);
    sDuct.position.set(0, 0.46, 1.18);
    group.add(sDuct);

    // 5. Razor-Sharp LED Headlight Clusters (Pin 1 distinctive headlights)
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: headlightsOn ? 0xfef08a : 0x111111,
      emissiveIntensity: headlightsOn ? 3.5 : 0,
      roughness: 0.1,
    });
    headlightBulbsRef.current.push(bulbMat);

    // Left Angular Headlight Housing
    const hlHousingL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.45), carbonMat);
    hlHousingL.position.set(-0.76, 0.49, 2.22);
    hlHousingL.rotation.y = 0.26;
    hlHousingL.rotation.z = -0.08;
    group.add(hlHousingL);

    const hlBulbL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.05), bulbMat);
    hlBulbL.position.set(-0.76, 0.49, 2.38);
    hlBulbL.rotation.y = 0.26;
    group.add(hlBulbL);

    // Right Angular Headlight Housing
    const hlHousingR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.45), carbonMat);
    hlHousingR.position.set(0.76, 0.49, 2.22);
    hlHousingR.rotation.y = -0.26;
    hlHousingR.rotation.z = 0.08;
    group.add(hlHousingR);

    const hlBulbR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.05), bulbMat);
    hlBulbR.position.set(0.76, 0.49, 2.38);
    hlBulbR.rotation.y = -0.26;
    group.add(hlBulbR);

    // Real-Time Studio Headlight Beam Spotlights
    const spotL = new THREE.SpotLight(0xfffbeb, headlightsOn ? 3.2 : 0, 18, Math.PI / 6, 0.4, 1.2);
    spotL.position.set(-0.76, 0.49, 2.4);
    spotL.target.position.set(-1.2, 0, 7.5);
    group.add(spotL);
    group.add(spotL.target);
    headlightBeamsRef.current.push(spotL);

    const spotR = new THREE.SpotLight(0xfffbeb, headlightsOn ? 3.2 : 0, 18, Math.PI / 6, 0.4, 1.2);
    spotR.position.set(0.76, 0.49, 2.4);
    spotR.target.position.set(1.2, 0, 7.5);
    group.add(spotR);
    group.add(spotR.target);
    headlightBeamsRef.current.push(spotR);

    // 6. Muscular Front Wheel Arches (Le Mans prototype curved arches)
    const archGeo = new THREE.BoxGeometry(0.45, 0.48, 1.8);
    const archL = new THREE.Mesh(archGeo, paintMat);
    archL.position.set(-1.02, 0.58, 1.35);
    archL.castShadow = true;
    group.add(archL);

    const archR = new THREE.Mesh(archGeo, paintMat);
    archR.position.set(1.02, 0.58, 1.35);
    archR.castShadow = true;
    group.add(archR);

    // 7. Sculpted Cockpit & Panoramic Bubble Canopy Glass (Pin 1)
    const canopyRoofGeo = new THREE.BoxGeometry(1.36, 0.45, 1.95);
    const canopyRoof = new THREE.Mesh(canopyRoofGeo, paintMat);
    canopyRoof.position.set(0, 0.98, -0.15);
    group.add(canopyRoof);

    // Windshield & Glass Greenhouse
    const windshieldGeo = new THREE.BoxGeometry(1.34, 0.48, 1.25);
    const windshield = new THREE.Mesh(windshieldGeo, glassMat);
    windshield.position.set(0, 0.88, 0.55);
    windshield.rotation.x = -0.42;
    group.add(windshield);

    // Rear Engine Glass Hatch
    const rearGlassGeo = new THREE.BoxGeometry(1.24, 0.42, 1.2);
    const rearGlass = new THREE.Mesh(rearGlassGeo, glassMat);
    rearGlass.position.set(0, 0.86, -0.85);
    rearGlass.rotation.x = 0.38;
    group.add(rearGlass);

    // 8. Dihedral Butterfly Doors (Animated Groups)
    // Left Door
    const doorGroupL = new THREE.Group();
    doorGroupL.position.set(-0.95, 0.72, 0.45); // Hinge location
    const doorPanelL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.58, 1.45), paintMat);
    doorPanelL.position.set(0, -0.1, -0.6);
    doorGroupL.add(doorPanelL);

    // Left Aero Mirror on Door Stalk
    const mirrorStalkL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.16), carbonMat);
    mirrorStalkL.position.set(-0.16, 0.18, 0.1);
    mirrorStalkL.rotation.z = Math.PI / 4;
    doorGroupL.add(mirrorStalkL);

    const mirrorCapL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.1), paintMat);
    mirrorCapL.position.set(-0.25, 0.25, 0.1);
    doorGroupL.add(mirrorCapL);

    group.add(doorGroupL);
    leftDoorRef.current = doorGroupL;

    // Right Door
    const doorGroupR = new THREE.Group();
    doorGroupR.position.set(0.95, 0.72, 0.45); // Hinge location
    const doorPanelR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.58, 1.45), paintMat);
    doorPanelR.position.set(0, -0.1, -0.6);
    doorGroupR.add(doorPanelR);

    // Right Aero Mirror on Door Stalk
    const mirrorStalkR = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.16), carbonMat);
    mirrorStalkR.position.set(0.16, 0.18, 0.1);
    mirrorStalkR.rotation.z = -Math.PI / 4;
    doorGroupR.add(mirrorStalkR);

    const mirrorCapR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.1), paintMat);
    mirrorCapR.position.set(0.25, 0.25, 0.1);
    doorGroupR.add(mirrorCapR);

    group.add(doorGroupR);
    rightDoorRef.current = doorGroupR;

    // 9. Side Air Scoops / Venturi Radiator Tunnels
    const scoopL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.38, 0.9), carbonMat);
    scoopL.position.set(-0.95, 0.48, -0.55);
    group.add(scoopL);

    const scoopR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.38, 0.9), carbonMat);
    scoopR.position.set(0.95, 0.48, -0.55);
    group.add(scoopR);

    // 10. Flared Rear Fender Haunches (Pin 1 wide muscular stance)
    const rearFenderL = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 1.95), paintMat);
    rearFenderL.position.set(-1.05, 0.65, -1.35);
    rearFenderL.castShadow = true;
    group.add(rearFenderL);

    const rearFenderR = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 1.95), paintMat);
    rearFenderR.position.set(1.05, 0.65, -1.35);
    rearFenderR.castShadow = true;
    group.add(rearFenderR);

    // 11. Sculpted Rear Deck & Integrated Carbon Active Aero Wing
    const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.32, 1.25), paintMat);
    rearDeck.position.set(0, 0.68, -1.65);
    group.add(rearDeck);

    // Active Aero Wing Blade
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.05, 0.45), carbonMat);
    wingBlade.position.set(0, 0.96, -2.15);
    wingBlade.rotation.x = -0.08;
    group.add(wingBlade);

    // Wing Stanchions (Carbon Pylons)
    const pylonL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.25), carbonMat);
    pylonL.position.set(-0.65, 0.82, -2.05);
    group.add(pylonL);

    const pylonR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.25), carbonMat);
    pylonR.position.set(0.65, 0.82, -2.05);
    group.add(pylonR);

    // 12. Full-Width Continuous Red LED Neon Light Bar
    const tailLightGeo = new THREE.BoxGeometry(2.0, 0.05, 0.06);
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff1e27 });
    const tailLight = new THREE.Mesh(tailLightGeo, tailLightMat);
    tailLight.position.set(0, 0.65, -2.35);
    group.add(tailLight);

    // 13. Aggressive Rear Carbon Venturi Diffuser & Titanium Exhausts
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.25, 0.75), carbonMat);
    diffuser.position.set(0, 0.22, -2.25);
    group.add(diffuser);

    // 4 Vertical Diffuser Strakes
    [-0.75, -0.25, 0.25, 0.75].forEach((pos) => {
      const strake = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.7), carbonMat);
      strake.position.set(pos, 0.2, -2.25);
      group.add(strake);
    });

    // Dual Center Titanium Exhaust Tips
    [-0.14, 0.14].forEach((pos) => {
      const pipeGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.25, 16);
      pipeGeo.rotateX(Math.PI / 2);
      const pipeMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.95, roughness: 0.2 });
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.position.set(pos, 0.44, -2.36);
      group.add(pipe);
    });

    // 14. 4 Forged Concave Wheels & Drilled Brakes (Pin 1 alloy wheels)
    const buildWheel = (isLeft: boolean) => {
      const wheel = new THREE.Group();

      // Tire Tread Rubber
      const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.32, 32);
      tireGeo.rotateZ(Math.PI / 2);
      const tireMat = new THREE.MeshStandardMaterial({
        color: 0x14151a,
        roughness: 0.85,
        metalness: 0.12,
      });
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.castShadow = true;
      wheel.add(tire);

      // Deep Concave Alloy Rim
      const rimGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.325, 24);
      rimGeo.rotateZ(Math.PI / 2);
      const rimMat = new THREE.MeshStandardMaterial({
        color: 0x1c1e24,
        metalness: 0.95,
        roughness: 0.15,
      });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheel.add(rim);

      // 10 Spokes
      const spokeGeo = new THREE.BoxGeometry(0.05, 0.58, 0.03);
      for (let i = 0; i < 5; i++) {
        const spoke = new THREE.Mesh(spokeGeo, rimMat);
        spoke.rotation.x = (i * Math.PI) / 5;
        spoke.position.x = isLeft ? -0.1 : 0.1;
        wheel.add(spoke);
      }

      // Red Brembo-Style Performance Caliper
      const caliperGeo = new THREE.BoxGeometry(0.12, 0.2, 0.12);
      const caliperMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.8, roughness: 0.2 });
      const caliper = new THREE.Mesh(caliperGeo, caliperMat);
      caliper.position.set(isLeft ? -0.06 : 0.06, 0.18, 0);
      wheel.add(caliper);

      return wheel;
    };

    // Front Left & Right Wheels
    const wFL = buildWheel(true);
    wFL.position.set(-1.14, 0.42, 1.45);
    group.add(wFL);

    const wFR = buildWheel(false);
    wFR.position.set(1.14, 0.42, 1.45);
    group.add(wFR);

    // Rear Left & Right Wheels
    const wRL = buildWheel(true);
    wRL.position.set(-1.16, 0.43, -1.45);
    group.add(wRL);

    const wRR = buildWheel(false);
    wRR.position.set(1.16, 0.43, -1.45);
    group.add(wRR);

    return group;
  };

  // Car Cover Fabric Drape Mesh (for the iconic Drag-To-Reveal from the video)
  const buildCarCover = () => {
    // Form a sculpted silky sheet envelope over the car
    const coverGeo = new THREE.SphereGeometry(2.35, 32, 24);
    coverGeo.scale(0.92, 0.48, 1.85);

    const coverMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.2,
      roughness: 0.65,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide
    });

    const coverMesh = new THREE.Mesh(coverGeo, coverMat);
    coverMesh.position.set(0, 0.62, 0);
    coverMesh.castShadow = true;
    return coverMesh;
  };

  // --- ALTERNATIVE VEHICLE MODELS (For Fleet Configurator) ---
  const buildCyberMoto = (paintMat: THREE.MeshPhysicalMaterial) => {
    const group = new THREE.Group();
    group.name = 'moto';
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.4, metalness: 0.85 });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 1.8), darkMat);
    frame.position.set(0, 0.65, 0);
    group.add(frame);

    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.35, 1.1), paintMat);
    tank.position.set(0, 0.95, 0.2);
    group.add(tank);

    const wheelGeo = new THREE.TorusGeometry(0.46, 0.12, 16, 32);
    wheelGeo.rotateY(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f1115, roughness: 0.8 });

    const fWheel = new THREE.Mesh(wheelGeo, wheelMat);
    fWheel.position.set(0, 0.5, 1.25);
    group.add(fWheel);

    const rWheel = new THREE.Mesh(wheelGeo, wheelMat);
    rWheel.position.set(0, 0.5, -1.25);
    group.add(rWheel);

    return group;
  };

  const buildExecutiveSedan = (paintMat: THREE.MeshPhysicalMaterial) => {
    const group = new THREE.Group();
    group.name = 'sedan';
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.65, 4.6), paintMat);
    body.position.set(0, 0.55, 0);
    group.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 2.3), paintMat);
    cabin.position.set(0, 1.1, -0.2);
    group.add(cabin);

    return group;
  };

  const buildLuxurySUV = (paintMat: THREE.MeshPhysicalMaterial) => {
    const group = new THREE.Group();
    group.name = 'suv';
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 4.8), paintMat);
    body.position.set(0, 0.75, 0);
    group.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.78, 2.9), paintMat);
    cabin.position.set(0, 1.45, -0.3);
    group.add(cabin);

    return group;
  };

  // --- THREE.JS INITIALIZATION & SCENE SETUP ---
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x06070a); // Dark architectural studio tone

    // Atmospheric Studio Fog
    scene.fog = new THREE.FogExp2(0x06070a, 0.045);

    const initialWidth = container.clientWidth || 800;
    const initialHeight = container.clientHeight || 560;

    const camera = new THREE.PerspectiveCamera(38, initialWidth / initialHeight, 0.1, 100);
    camera.position.copy(targetCameraPosRef.current);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    rendererRef.current = renderer;
    renderer.setSize(initialWidth, initialHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio Environment Reflections
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      pmremGenerator.compileEquirectangularShader();
      const roomEnv = new RoomEnvironment();
      scene.environment = pmremGenerator.fromScene(roomEnv).texture;
      roomEnv.dispose();
      pmremGenerator.dispose();
    } catch {
      // Fallback ambient
    }

    // --- CEILING SUSPENDED NEON LIGHT TUBES (Exact inspiration from Pinterest Video) ---
    // Floating criss-crossing fluorescent light tubes overhead
    const tubeGroup = new THREE.Group();

    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    const createLightTube = (x: number, y: number, z: number, length: number, rotY: number, rotZ: number) => {
      const tubeGeo = new THREE.CylinderGeometry(0.045, 0.045, length, 16);
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      tubeMesh.position.set(x, y, z);
      tubeMesh.rotation.y = rotY;
      tubeMesh.rotation.z = rotZ;
      tubeGroup.add(tubeMesh);

      // Pointlight radiating down
      const tubeLight = new THREE.PointLight(0xffffff, 2.2, 14);
      tubeLight.position.set(x, y - 0.2, z);
      tubeGroup.add(tubeLight);

      // Hanging Suspension Wires
      const wireMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
      const wireL = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 3.5), wireMat);
      wireL.position.set(x - 0.8, y + 1.75, z);
      tubeGroup.add(wireL);

      const wireR = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 3.5), wireMat);
      wireR.position.set(x + 0.8, y + 1.75, z);
      tubeGroup.add(wireR);
    };

    // Criss-crossing diagonal luminous tubes overhead (like in the video)
    createLightTube(0, 3.8, 0.8, 4.8, Math.PI / 4, Math.PI / 2);
    createLightTube(0.5, 4.1, -0.6, 5.2, -Math.PI / 5, Math.PI / 2);
    createLightTube(-1.8, 3.5, 0.2, 3.6, Math.PI / 3, Math.PI / 2);

    scene.add(tubeGroup);

    // Key Studio Spotlights
    const mainSpot = new THREE.SpotLight(0xfff7ed, 4.5, 25, Math.PI / 5, 0.45, 1.2);
    mainSpot.position.set(4, 7.5, 4);
    mainSpot.castShadow = true;
    mainSpot.shadow.bias = -0.0001;
    mainSpot.shadow.mapSize.width = 2048;
    mainSpot.shadow.mapSize.height = 2048;
    scene.add(mainSpot);

    const rimSpot = new THREE.SpotLight(0x93c5fd, 3.5, 22, Math.PI / 4, 0.6, 1.0);
    rimSpot.position.set(-5, 6, -5);
    scene.add(rimSpot);

    const ambientLight = new THREE.AmbientLight(0x0f172a, 1.6);
    scene.add(ambientLight);

    // Wet Reflective Dark Studio Concrete Floor
    const floorGeo = new THREE.CircleGeometry(16, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090a0f,
      metalness: 0.92,
      roughness: 0.22,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    scene.add(floor);

    // Circular Studio Turntable Ring
    const ringGeo = new THREE.RingGeometry(3.6, 3.64, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.005;
    scene.add(ring);

    // Floating Atmospheric Studio Spark/Dust Particles
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 12;
      particlePositions[i + 1] = Math.random() * 4.5;
      particlePositions[i + 2] = (Math.random() - 0.5) * 12;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.035,
      transparent: true,
      opacity: 0.45,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // Soft Radial Contact Shadow under the car
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 12, 64, 64, 60);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.45)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 5.6).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.9, depthWrite: false })
    );
    shadowMesh.position.y = 0.002;
    scene.add(shadowMesh);

    // Vehicle Assembly Group
    const vehicleGroup = new THREE.Group();
    vehicleGroupRef.current = vehicleGroup;

    // Paint Material
    const paintMat = new THREE.MeshPhysicalMaterial({
      color: selectedColor.threeColor,
      metalness: selectedColor.metalness,
      roughness: selectedColor.roughness,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.96,
    });
    currentPaintMaterialRef.current = paintMat;

    let initialMesh: THREE.Group;
    if (selectedVehicle === 'hypercar') {
      initialMesh = buildApexHypercar(paintMat);
    } else if (selectedVehicle === 'moto') {
      initialMesh = buildCyberMoto(paintMat);
    } else if (selectedVehicle === 'suv') {
      initialMesh = buildLuxurySUV(paintMat);
    } else {
      initialMesh = buildExecutiveSedan(paintMat);
    }
    vehicleGroup.add(initialMesh);

    // Add Car Cover Drape
    const carCover = buildCarCover();
    carCoverMeshRef.current = carCover;
    vehicleGroup.add(carCover);
    // Sync initial reveal position
    carCover.position.z = -revealProgressRef.current * 3.8;
    carCover.scale.set(1 - revealProgressRef.current * 0.25, 1 - revealProgressRef.current * 0.45, 1);
    (carCover.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 1 - revealProgressRef.current * 1.1);
    carCover.visible = (carCover.material as THREE.MeshStandardMaterial).opacity > 0.01;

    scene.add(vehicleGroup);

    // --- INTERACTIVE DRAGGING / ORBIT ---
    let isDragging = false;
    let prevMouseX = 0;
    let targetRotationY = 0;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      prevMouseX = clientX;
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const deltaX = clientX - prevMouseX;
      prevMouseX = clientX;
      targetRotationY += deltaX * 0.007;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    dom.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchend', handlePointerUp);

    // Resize handling
    const updateSize = (w: number, h: number) => {
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
      updateSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          updateSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Render Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      // Camera Damped Interpolation
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCameraPosRef.current.x, 3.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCameraPosRef.current.y, 3.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCameraPosRef.current.z, 3.5, delta);
      camera.lookAt(0, 0.65, 0);

      // Vehicle Rotation
      if (vehicleGroupRef.current) {
        if (autoRotateRef.current && !isDragging) {
          targetRotationY += delta * 0.45;
        }
        vehicleGroupRef.current.rotation.y = THREE.MathUtils.damp(
          vehicleGroupRef.current.rotation.y,
          targetRotationY,
          6,
          delta
        );
      }

      // Animated Butterfly Doors
      const targetDoorAngle = doorsOpenRef.current ? Math.PI / 3.2 : 0;
      if (leftDoorRef.current) {
        leftDoorRef.current.rotation.z = THREE.MathUtils.damp(leftDoorRef.current.rotation.z, -targetDoorAngle, 5, delta);
        leftDoorRef.current.rotation.y = THREE.MathUtils.damp(leftDoorRef.current.rotation.y, targetDoorAngle * 0.4, 5, delta);
      }
      if (rightDoorRef.current) {
        rightDoorRef.current.rotation.z = THREE.MathUtils.damp(rightDoorRef.current.rotation.z, targetDoorAngle, 5, delta);
        rightDoorRef.current.rotation.y = THREE.MathUtils.damp(rightDoorRef.current.rotation.y, -targetDoorAngle * 0.4, 5, delta);
      }

      // Drift floating studio dust particles
      const positions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] += delta * 0.08;
        if (positions[i] > 4.5) {
          positions[i] = 0.1;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      dom.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      dom.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();

      scene.clear();
      renderer.dispose();
      if (dom.parentElement) {
        dom.parentElement.removeChild(dom);
      }
    };
  }, []);

  // Update Mesh on Vehicle Change
  useEffect(() => {
    if (!vehicleGroupRef.current || !currentPaintMaterialRef.current) return;
    const group = vehicleGroupRef.current;

    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    let newMesh: THREE.Group;
    if (selectedVehicle === 'hypercar') {
      newMesh = buildApexHypercar(currentPaintMaterialRef.current);
    } else if (selectedVehicle === 'moto') {
      newMesh = buildCyberMoto(currentPaintMaterialRef.current);
    } else if (selectedVehicle === 'suv') {
      newMesh = buildLuxurySUV(currentPaintMaterialRef.current);
    } else {
      newMesh = buildExecutiveSedan(currentPaintMaterialRef.current);
    }
    group.add(newMesh);

    // Re-add car cover
    const carCover = buildCarCover();
    carCoverMeshRef.current = carCover;
    group.add(carCover);
    carCover.position.z = -revealProgressRef.current * 3.8;
    carCover.scale.set(1 - revealProgressRef.current * 0.25, 1 - revealProgressRef.current * 0.45, 1);
    (carCover.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 1 - revealProgressRef.current * 1.1);
    carCover.visible = (carCover.material as THREE.MeshStandardMaterial).opacity > 0.01;

    onSelectVehicle?.(selectedVehicle);
  }, [selectedVehicle]);

  // Update Paint Material
  useEffect(() => {
    if (!currentPaintMaterialRef.current) return;
    const mat = currentPaintMaterialRef.current;
    mat.color.setHex(selectedColor.threeColor);
    mat.metalness = selectedColor.metalness;
    mat.roughness = selectedColor.roughness;
    mat.needsUpdate = true;
  }, [selectedColor]);

  // Update Headlights
  useEffect(() => {
    headlightBulbsRef.current.forEach((mat) => {
      mat.emissive.setHex(headlightsOn ? 0xfef08a : 0x111111);
      mat.emissiveIntensity = headlightsOn ? 3.5 : 0;
      mat.needsUpdate = true;
    });
    headlightBeamsRef.current.forEach((spot) => {
      spot.intensity = headlightsOn ? 3.2 : 0;
    });
    if (headlightsOn) {
      playCarSound('lights');
    }
  }, [headlightsOn, playCarSound]);

  // Camera Presets
  const handleSelectCameraPreset = (preset: 'hero' | 'side' | 'top' | 'front') => {
    setCameraPreset(preset);
    switch (preset) {
      case 'hero':
        // Pin 1 3/4 front dynamic angle
        targetCameraPosRef.current.set(4.8, 1.6, 5.2);
        break;
      case 'side':
        targetCameraPosRef.current.set(5.8, 1.2, 0);
        break;
      case 'top':
        targetCameraPosRef.current.set(0.1, 7.2, 0.4);
        break;
      case 'front':
        targetCameraPosRef.current.set(0, 1.1, 5.2);
        break;
    }
  };

  // Drag Arc logic (from Pinterest video: a circular dial with "DRAG TO REVEAL")
  const handleArcPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    setIsDraggingArc(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleArcPointerMove = (e: React.PointerEvent) => {
    if (!isDraggingArc) return;
    e.stopPropagation();
    const rect = e.currentTarget.parentElement?.getBoundingClientRect();
    if (!rect) return;
    // Calculate progress based on horizontal and vertical displacement
    const x = (e.clientX - rect.left) / rect.width;
    const clamped = Math.max(0, Math.min(1, x));
    setRevealProgress(clamped);
  };

  const handleArcPointerUp = (e: React.PointerEvent) => {
    if (isDraggingArc) {
      setIsDraggingArc(false);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      playCarSound('reveal');
    }
  };

  const containerHeightClass = isFullscreen
    ? 'fixed inset-0 z-[5000] w-screen h-screen'
    : compactHero 
      ? 'relative w-full h-[460px] sm:h-[540px] lg:h-[620px]' 
      : 'relative w-full h-[520px] sm:h-[600px] lg:h-[680px]';

  return (
    <div className={`${containerHeightClass} rounded-3xl bg-[#06070a] border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.95)] overflow-hidden select-none transition-all duration-300 font-sans`}>
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Editorial Navigation Bar (Inspired by Pinterest video header) */}
      <div className="absolute top-0 inset-x-0 z-20 px-4 sm:px-8 py-3.5 flex items-center justify-between border-b border-white/5 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-auto">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black tracking-widest text-white uppercase">AURA</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-xs font-mono text-slate-400 tracking-wider">APEX·EV</span>
          </div>
          <span className="hidden md:inline text-white/20">|</span>
          <span className="hidden md:inline text-[11px] text-slate-300/80 font-serif italic">
            Pinnacle aerodynamic performance engineered for Nepal's high-velocity corridors
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              playCarSound('reveal');
            }}
            className={`p-2 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 ${
              soundEnabled
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                : 'bg-black/50 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Toggle Electric Turbine Sound FX"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden lg:inline">{soundEnabled ? 'Audio ON' : 'Audio'}</span>
          </button>

          <button
            type="button"
            onClick={() => setHeadlightsOn(!headlightsOn)}
            className={`p-2 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 ${
              headlightsOn 
                ? 'bg-amber-400/20 border-amber-400/40 text-amber-200 shadow-[0_0_15px_rgba(251,191,36,0.3)]' 
                : 'bg-black/50 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Ignite Headlight Projectors"
          >
            <Sun className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Beam</span>
          </button>

          <button
            type="button"
            onClick={() => setDoorsOpen(!doorsOpen)}
            className={`p-2 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 ${
              doorsOpen 
                ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-200' 
                : 'bg-black/50 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Toggle Dihedral Butterfly Doors"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Doors</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-2 rounded-xl border text-xs font-semibold backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5 ${
              autoRotate 
                ? 'bg-indigo-600/30 border-indigo-500/50 text-indigo-200 shadow-md' 
                : 'bg-black/50 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="360° Studio Turntable"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin-slow' : ''}`} />
            <span className="hidden sm:inline">360°</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-black/50 border border-white/10 text-slate-400 hover:text-white text-xs font-semibold backdrop-blur-md transition-all cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Full Screen Studio'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Editorial Hero Headline (Matching Pinterest Video Left Layout) */}
      <div className="absolute top-16 sm:top-20 left-4 sm:left-8 z-10 pointer-events-none max-w-sm sm:max-w-md text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] sm:text-xs font-mono text-amber-300 uppercase tracking-widest mb-2">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Flagship Showroom Edition</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase leading-[0.95]">
          REDISCOVER
          <span className="block font-serif italic lowercase font-normal text-slate-300 text-3xl sm:text-4xl lg:text-5xl tracking-normal mt-0.5">
            the future
          </span>
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-300/80 font-normal leading-relaxed max-w-xs sm:max-w-sm">
          It's an aerodynamic form engineered across generations, perfected for the Himalayan horizon — an electric hypercar masterpiece.
        </p>

        {/* Real-time Telemetry Specs Strip */}
        <div className="mt-4 flex items-center gap-4 text-left font-mono">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest block">0-100 KM/H</span>
            <span className="text-lg sm:text-xl font-black text-white">1.9<span className="text-xs text-amber-400">s</span></span>
          </div>
          <div className="w-px h-6 bg-white/10" />
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest block">POWER</span>
            <span className="text-lg sm:text-xl font-black text-white">1,150<span className="text-xs text-indigo-400">HP</span></span>
          </div>
          <div className="w-px h-6 bg-white/10" />
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest block">RANGE</span>
            <span className="text-lg sm:text-xl font-black text-emerald-400">750<span className="text-xs text-slate-400">KM</span></span>
          </div>
        </div>
      </div>

      {/* --- THE ICONIC "DRAG TO REVEAL" INTERACTIVE ARC (From Pinterest Video) --- */}
      <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
        {/* Interactive Arc Overlay */}
        <div 
          className="relative w-[310px] sm:w-[480px] lg:w-[620px] h-[310px] sm:h-[480px] lg:h-[620px] pointer-events-auto cursor-pointer"
          onPointerDown={handleArcPointerDown}
          onPointerMove={handleArcPointerMove}
          onPointerUp={handleArcPointerUp}
        >
          {/* SVG Circular Arc Guide */}
          <svg className="w-full h-full overflow-visible" viewBox="0 0 400 400">
            {/* Background Faint Track */}
            <path
              d="M 50,260 A 170,170 0 1,1 350,260"
              fill="none"
              stroke="rgba(255, 255, 255, 0.12)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Active Reveal Arc */}
            <path
              d="M 50,260 A 170,170 0 1,1 350,260"
              fill="none"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="2.5"
              strokeDasharray="800"
              strokeDashoffset={800 * (1 - revealProgress * 0.75)}
              className="transition-all duration-75"
            />
          </svg>

          {/* Draggable Knob along the Arc */}
          <div
            style={{
              left: `${15 + revealProgress * 70}%`,
              top: `${68 - Math.sin(revealProgress * Math.PI) * 45}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 text-black shadow-[0_0_25px_rgba(255,255,255,0.8)] backdrop-blur-md cursor-grab active:cursor-grabbing hover:scale-105 transition-transform"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
            <span className="text-[10px] sm:text-xs font-bold font-mono tracking-wider uppercase">
              {revealProgress < 0.95 ? 'DRAG TO REVEAL' : 'DRAG TO ROTATE 360°'}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-black" />
          </div>
        </div>
      </div>

      {/* Quick Unveil / Cover Toggle Pill */}
      <div className="absolute top-20 right-4 sm:right-8 z-20 flex flex-col items-end gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            const next = revealProgress < 0.5 ? 1 : 0;
            setRevealProgress(next);
            playCarSound('reveal');
          }}
          className="px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/20 text-white text-[11px] font-mono uppercase tracking-wider backdrop-blur-md transition-all flex items-center gap-1.5 shadow-lg cursor-pointer"
        >
          <Sliders className="w-3 h-3 text-amber-400" />
          <span>{revealProgress > 0.5 ? 'Cover Vehicle' : 'Unveil Masterpiece'}</span>
        </button>

        {/* Camera Views Quick Switch */}
        <div className="flex items-center gap-1 bg-black/60 p-1 rounded-xl border border-white/10 backdrop-blur-md text-[10px] font-mono text-slate-400">
          <button
            type="button"
            onClick={() => handleSelectCameraPreset('hero')}
            className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
              cameraPreset === 'hero' ? 'bg-white/20 text-white font-bold' : 'hover:text-white'
            }`}
          >
            3/4 Hero
          </button>
          <button
            type="button"
            onClick={() => handleSelectCameraPreset('side')}
            className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
              cameraPreset === 'side' ? 'bg-white/20 text-white font-bold' : 'hover:text-white'
            }`}
          >
            Profile
          </button>
          <button
            type="button"
            onClick={() => handleSelectCameraPreset('front')}
            className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
              cameraPreset === 'front' ? 'bg-white/20 text-white font-bold' : 'hover:text-white'
            }`}
          >
            Front
          </button>
        </div>
      </div>

      {/* Interactive Bottom Control Bar */}
      <div className="absolute bottom-3 sm:bottom-4 inset-x-3 sm:inset-x-8 z-20 pointer-events-auto flex flex-col md:flex-row items-center justify-between gap-3 bg-black/75 backdrop-blur-xl border border-white/10 rounded-2xl p-2.5 sm:p-3 shadow-2xl">
        {/* 1. Vehicle Selection (Hypercar, Sedan, Moto, SUV) */}
        <div className="flex items-center bg-white/5 p-1 rounded-xl border border-white/5 w-full md:w-auto justify-center overflow-x-auto">
          <button
            type="button"
            onClick={() => setSelectedVehicle('hypercar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedVehicle === 'hypercar'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Pin Hypercar</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedVehicle('sedan')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedVehicle === 'sedan'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CarFront className="w-3.5 h-3.5" />
            <span>Sedan</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedVehicle('suv')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedVehicle === 'suv'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>SUV</span>
          </button>
        </div>

        {/* 2. Paint Finish Color Swatches */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider hidden lg:inline mr-1">
            Finish:
          </span>
          {PAINT_FINISHES.map((color) => {
            const isSelected = selectedColor.id === color.id;
            return (
              <button
                key={color.id}
                type="button"
                onClick={() => setSelectedColor(color)}
                style={{ backgroundColor: color.hex }}
                className={`relative w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 transition-transform cursor-pointer shadow-md flex items-center justify-center ${
                  isSelected
                    ? 'border-amber-400 scale-110 ring-2 ring-amber-400/40'
                    : 'border-white/20 hover:scale-105 opacity-80 hover:opacity-100'
                }`}
                title={color.name}
              >
                {isSelected && <Check className="w-3 h-3 text-white drop-shadow" />}
              </button>
            );
          })}
        </div>

        {/* 3. Book Now CTA */}
        <div className="w-full md:w-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => onBookNow?.(selectedVehicle)}
            className="w-full md:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-xs font-black uppercase tracking-wider shadow-[0_0_20px_rgba(245,158,11,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Request This Ride</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
