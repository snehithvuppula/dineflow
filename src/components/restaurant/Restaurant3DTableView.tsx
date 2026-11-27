/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { DiningTable, Restaurant } from '../../types/index.ts';
import { resolveRestaurantThemeConfig } from '../../data/venueThemes.ts';
import {
  buildMultiVenueRestaurantScene,
  Table3DEntry
} from './multiVenueSceneBuilder.ts';
import {
  RotateCcw,
  Eye,
  Lock,
  Compass,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Users,
  Cpu,
  ArrowLeft
} from 'lucide-react';

interface Restaurant3DTableViewProps {
  restaurant: Restaurant;
  selectedTableId: string | null;
  onSelectTable: (table: DiningTable) => void;
  onBlockedTableClick?: (table: DiningTable) => void;
  waitingQueueCount?: number;
  selectedSection?: string;
  guestCount?: number;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _projVec = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _seatLookDir = new THREE.Vector3();

export const Restaurant3DTableView: React.FC<Restaurant3DTableViewProps> = ({
  restaurant,
  selectedTableId,
  onSelectTable,
  onBlockedTableClick,
  waitingQueueCount = 0
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pipCanvasRef = useRef<HTMLCanvasElement>(null);
  const labelContainerRef = useRef<HTMLDivElement>(null);

  const theme = useMemo(() => resolveRestaurantThemeConfig(restaurant), [restaurant]);

  const [activeCameraPreset, setActiveCameraPreset] = useState<'overview' | 'focal' | 'lounge' | 'chef'>('overview');
  const [lightingMode, setLightingMode] = useState<'primary' | 'secondary'>('primary');
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [seatIndex, setSeatIndex] = useState(0);
  const [isSeatViewMode, setIsSeatViewMode] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoveredTableId, setHoveredTableId] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{ text: string; tone: 'info' | 'warning' | 'success' } | null>(null);

  // Synced refs so React UI updates never tear down WebGL unnecessarily
  const restaurantRef = useRef<Restaurant>(restaurant);
  restaurantRef.current = restaurant;

  const tablesRef = useRef<DiningTable[]>(restaurant.tables);
  tablesRef.current = restaurant.tables;

  const selectedTableIdRef = useRef<string | null>(selectedTableId);
  selectedTableIdRef.current = selectedTableId;

  const seatIndexRef = useRef<number>(seatIndex);
  seatIndexRef.current = seatIndex;

  const isSeatViewModeRef = useRef<boolean>(isSeatViewMode);
  isSeatViewModeRef.current = isSeatViewMode;

  const onSelectTableRef = useRef(onSelectTable);
  onSelectTableRef.current = onSelectTable;

  const onBlockedTableClickRef = useRef(onBlockedTableClick);
  onBlockedTableClickRef.current = onBlockedTableClick;

  const transitionRef = useRef<{ active: boolean; pos: THREE.Vector3; target: THREE.Vector3 }>({
    active: false,
    pos: new THREE.Vector3(0, 14.5, 16.5),
    target: new THREE.Vector3(0, 0.8, -3.5)
  });

  const tableEntriesRef = useRef<Table3DEntry[]>([]);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const presetsRef = useRef<Record<'overview' | 'focal' | 'lounge' | 'chef', { pos: [number, number, number]; target: [number, number, number]; label: string }>>({
    overview: { pos: [0, 14.5, 16.5], target: [0, 0.8, -3.5], label: 'Floor Overview' },
    focal: { pos: [0, 5.2, 3.8], target: [0, 1.5, -18], label: theme.focalViewType },
    lounge: { pos: [14, 6.2, 9.5], target: [8, 1.2, -5.0], label: 'Lounge Area' },
    chef: { pos: [-3, 5.5, -1.5], target: [-3, 1.2, 7.6], label: 'Stage / Counter' }
  });

  const availableTablesCount = useMemo(
    () =>
      restaurant.tables.filter(
        t => t.status === 'Available' && (!t.lockedByUserId || t.lockedByUserId === 'You_Guest')
      ).length,
    [restaurant.tables]
  );

  const activeTable = useMemo(() => {
    if (selectedTableId) {
      return restaurant.tables.find(t => t.id === selectedTableId) || null;
    }
    return (
      restaurant.tables.find(t => t.has3DView && t.status === 'Available' && !t.lockedByUserId) ||
      restaurant.tables[0] ||
      null
    );
  }, [restaurant.tables, selectedTableId]);

  const activeSeatLabel = useMemo(() => {
    const entry = tableEntriesRef.current.find(e => e.table.id === activeTable?.id);
    if (!entry || entry.seatCameras.length === 0) return 'Chair Eye-Level';
    return entry.seatCameras[seatIndex % entry.seatCameras.length]?.label || 'Chair Perspective';
  }, [activeTable, seatIndex]);

  const showNotice = useCallback((text: string, tone: 'info' | 'warning' | 'success' = 'info') => {
    setFeedbackBanner({ text, tone });
  }, []);

  useEffect(() => {
    if (!feedbackBanner) return;
    const t = setTimeout(() => setFeedbackBanner(null), 3600);
    return () => clearTimeout(t);
  }, [feedbackBanner]);

  // Reset seat view and seat index cleanly when switching venues
  useEffect(() => {
    setSeatIndex(0);
    setIsSeatViewMode(false);
    setActiveCameraPreset('overview');
  }, [restaurant.id]);

  // Helper to animate camera directly into chair-level 360° look-around mode
  const enterChairSeatView = useCallback((tableId: string, chairIdx: number = 0) => {
    const entry = tableEntriesRef.current.find(e => e.table.id === tableId);
    const controls = controlsRef.current;
    if (!entry || entry.seatCameras.length === 0 || !controls) return;

    const chosenSeat = entry.seatCameras[chairIdx % entry.seatCameras.length];
    _seatLookDir.copy(chosenSeat.lookTarget).sub(chosenSeat.eyePos).normalize();

    // Orbit around a tight 0.25m look-ahead pivot from the chair's exact eye coordinates for 360° look-around!
    transitionRef.current.pos.copy(chosenSeat.eyePos);
    transitionRef.current.target.copy(chosenSeat.eyePos).addScaledVector(_seatLookDir, 0.25);
    transitionRef.current.active = true;

    controls.minDistance = 0.05;
    controls.maxDistance = 0.45;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.78;

    setIsSeatViewMode(true);
  }, []);

  const returnToFloorPlan = useCallback((presetKey: 'overview' | 'focal' | 'lounge' | 'chef' = 'overview') => {
    const controls = controlsRef.current;
    const cfg = presetsRef.current[presetKey];
    if (controls) {
      controls.minDistance = 4;
      controls.maxDistance = 38;
      controls.minPolarAngle = 0.1;
      controls.maxPolarAngle = Math.PI / 2.08;
    }
    transitionRef.current.pos.set(...cfg.pos);
    transitionRef.current.target.set(...cfg.target);
    transitionRef.current.active = true;
    setActiveCameraPreset(presetKey);
    setIsSeatViewMode(false);
  }, []);

  // Trigger chair camera glide when seatIndex changes while in 360° Seat View Mode
  useEffect(() => {
    if (isSeatViewMode && activeTable) {
      enterChairSeatView(activeTable.id, seatIndex);
    }
  }, [isSeatViewMode, seatIndex, activeTable, enterChairSeatView]);

  const tableSignature = useMemo(
    () =>
      restaurant.tables
        .map(t => `${t.id}:${t.status}:${t.lockedByUserId || ''}:${t.id === selectedTableId ? '1' : '0'}`)
        .join('|'),
    [restaurant.tables, selectedTableId]
  );

  // Main WebGL Scene Lifecycle — cleanly tears down & rebuilds when switching restaurants
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch {
      setWebglError('WebGL hardware acceleration unavailable. Switched to fallback preview.');
      return;
    }

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 560;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = lightingMode === 'primary' ? 1.12 : 1.04;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio Environment Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const sceneAssets = buildMultiVenueRestaurantScene(
      scene,
      restaurantRef.current,
      selectedTableIdRef.current,
      lightingMode,
      maxAnisotropy,
      isSoftwareGl
    );
    tableEntriesRef.current = sceneAssets.tableEntries;
    presetsRef.current = sceneAssets.cameraPresets;

    // Main Camera + Seat PiP Camera
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.12, 320);
    cameraRef.current = camera;

    const seatCamera = new THREE.PerspectiveCamera(58, 16 / 10, 0.12, 320);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controlsRef.current = controls;

    // Restore current camera pose if in Seat View or Overview
    if (isSeatViewModeRef.current && selectedTableIdRef.current) {
      const entry = sceneAssets.tableEntries.find(e => e.table.id === selectedTableIdRef.current);
      if (entry && entry.seatCameras.length > 0) {
        const chosenSeat = entry.seatCameras[seatIndexRef.current % entry.seatCameras.length];
        _seatLookDir.copy(chosenSeat.lookTarget).sub(chosenSeat.eyePos).normalize();
        camera.position.copy(chosenSeat.eyePos);
        controls.target.copy(chosenSeat.eyePos).addScaledVector(_seatLookDir, 0.25);
        controls.minDistance = 0.05;
        controls.maxDistance = 0.45;
        controls.minPolarAngle = Math.PI * 0.22;
        controls.maxPolarAngle = Math.PI * 0.78;
      }
    } else {
      const ov = sceneAssets.cameraPresets.overview;
      camera.position.set(...ov.pos);
      controls.target.set(...ov.target);
      controls.minDistance = 4;
      controls.maxDistance = 38;
      controls.minPolarAngle = 0.1;
      controls.maxPolarAngle = Math.PI / 2.08;
    }
    controls.update();

    // Subtle Post-Processing Bloom on hardware GPUs (bypassed cleanly on Software WebGL)
    let composer: EffectComposer | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.34, // subtle strength
        0.35, // radius
        0.86  // high luminance threshold so only flames, beacons & rim highlights bloom
      );
      composer.addPass(bloomPass);
      renderer.compile(scene, camera);
    }

    const handleControlsStart = () => {
      transitionRef.current.active = false;
    };
    controls.addEventListener('start', handleControlsStart);

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError('3D Viewport context suspended. Click Reset Perspective to restore.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Raycasting for table hover and click
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let lastMoveTime = 0;

    const handlePointerMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastMoveTime < 35) return;
      lastMoveTime = now;

      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const hitTargets = sceneAssets.tableEntries.map(t => t.hitMesh);
      const hits = raycaster.intersectObjects(hitTargets, false);

      if (hits.length > 0) {
        const table = hits[0].object.userData.table as DiningTable;
        setHoveredTableId(table.id);
        const isLocked = Boolean(table.lockedByUserId && table.lockedByUserId !== 'You_Guest');
        renderer.domElement.style.cursor = table.status === 'Available' && !isLocked ? 'pointer' : 'not-allowed';
      } else {
        setHoveredTableId(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (isSeatViewModeRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const hitTargets = sceneAssets.tableEntries.map(t => t.hitMesh);
      const hits = raycaster.intersectObjects(hitTargets, false);

      if (hits.length > 0) {
        const table = hits[0].object.userData.table as DiningTable;
        if (table.lockedByUserId && table.lockedByUserId !== 'You_Guest') {
          showNotice(
            `Table ${table.tableNumber} is LOCKED FOR PREVIEW by ${table.lockedByUserId}. Mutex prevents concurrent selection.`,
            'warning'
          );
          onBlockedTableClickRef.current?.(table);
          return;
        }
        if (table.status !== 'Available') {
          showNotice(`Table ${table.tableNumber} is ${table.status}. Choose an emerald available table.`, 'warning');
          return;
        }
        onSelectTableRef.current(table);
        enterChairSeatView(table.id, 0);
        showNotice(
          `Mutex Lock Acquired for Table ${table.tableNumber}. Drag to look 360° from seat.`,
          'success'
        );
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const updateProjectedDOMLabels = (w: number, h: number, activeCam: THREE.Camera) => {
      const labelRoot = labelContainerRef.current;
      if (!labelRoot) return;
      const children = labelRoot.children;

      for (let i = 0; i < sceneAssets.tableEntries.length; i++) {
        const entry = sceneAssets.tableEntries[i];
        const el = children[i] as HTMLElement | undefined;
        if (!el) continue;

        _projVec.set(entry.position.x, 1.52, entry.position.z);
        _projVec.project(activeCam);

        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;

        if (sx < 30 || sx > w - 30 || sy < 30 || sy > h - 30) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      sceneAssets.update(elapsed, delta);

      // Exponential Damping Camera Transitions (Floor Overview <-> Chair Eye-Level)
      if (transitionRef.current.active) {
        const lambda = 6.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, transitionRef.current.pos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, transitionRef.current.pos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, transitionRef.current.pos.z, lambda, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, transitionRef.current.target.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, transitionRef.current.target.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, transitionRef.current.target.z, lambda, delta);

        if (
          camera.position.distanceTo(transitionRef.current.pos) < 0.04 &&
          controls.target.distanceTo(transitionRef.current.target) < 0.04
        ) {
          transitionRef.current.active = false;
        }
      }

      controls.update();

      const w = container.clientWidth || width;
      const h = container.clientHeight || height;

      // Update live PiP Seat Preview Canvas when in Floor Plan mode
      if (!isSeatViewModeRef.current) {
        const previewEntry =
          sceneAssets.tableEntries.find(e => e.table.id === selectedTableIdRef.current) ||
          sceneAssets.tableEntries.find(e => e.table.has3DView && e.table.status === 'Available' && !e.table.lockedByUserId) ||
          sceneAssets.tableEntries[0];

        const pipCanvas = pipCanvasRef.current;
        if (pipCanvas && previewEntry && previewEntry.seatCameras.length > 0) {
          const chosenSeat = previewEntry.seatCameras[seatIndexRef.current % previewEntry.seatCameras.length];
          _camGoalPos.copy(chosenSeat.eyePos);
          _camGoalTarget.copy(chosenSeat.lookTarget);
          seatCamera.position.lerp(_camGoalPos, 0.35);
          seatCamera.lookAt(_camGoalTarget);

          const pipCtx = pipCanvas.getContext('2d');
          if (pipCtx) {
            seatCamera.aspect = pipCanvas.width / pipCanvas.height;
            seatCamera.updateProjectionMatrix();
            renderer.render(scene, seatCamera);
            pipCtx.drawImage(
              renderer.domElement,
              0,
              0,
              renderer.domElement.width,
              renderer.domElement.height,
              0,
              0,
              pipCanvas.width,
              pipCanvas.height
            );
          }
        }
      }

      // Render Main Interactive Scene (with subtle Bloom on GPU, direct render on Software WebGL)
      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (!isSeatViewModeRef.current) {
        updateProjectedDOMLabels(w, h, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('click', handleClick);
      domEl.removeEventListener('webglcontextlost', handleContextLost);
      domEl.removeEventListener('webglcontextrestored', handleContextRestored);

      sceneAssets.disposables.forEach(d => d.dispose());
      envTarget.dispose();
      if (composer) composer.dispose();
      scene.clear();
      controls.dispose();
      renderer.dispose();
      if (domEl.parentElement) {
        domEl.parentElement.removeChild(domEl);
      }
    };
  }, [restaurant.id, tableSignature, lightingMode, showNotice, enterChairSeatView]);

  const lightingLabels =
    theme.themeId === 'rooftop-skyline'
      ? { primary: 'Twilight Skyline', secondary: 'Midnight City' }
      : theme.themeId === 'botanica-glasshouse'
      ? { primary: 'Golden Afternoon', secondary: 'Evening Lanterns' }
      : theme.themeId === 'onyx-flame'
      ? { primary: 'Culinary Stage', secondary: 'Ember Glow' }
      : { primary: 'Late-Afternoon Sun', secondary: 'Twilight Bistro' };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-[#C7A879]/25 bg-[#121614] shadow-2xl">
      {/* Main 3D WebGL Mount Container */}
      <div
        ref={containerRef}
        className="relative h-[500px] sm:h-[580px] lg:h-[640px] w-full cursor-grab active:cursor-grabbing select-none"
      />

      {/* WebGL Fallback */}
      {webglError && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#141816] p-6 text-center">
          <AlertTriangle className="h-8 w-8 text-[#C7A879] mb-2" />
          <p className="text-sm font-medium text-[#EEE6D9]">{webglError}</p>
        </div>
      )}

      {/* Top-Right Live OS Synchronization HUD (No backdrop-blur over WebGL, No pulsing dots) */}
      <div className="absolute top-4 right-4 z-20 flex flex-col items-end gap-2">
        <div className="flex items-center gap-3 rounded-xl bg-[#151917] border border-neutral-700/80 px-3.5 py-2 text-xs shadow-xl">
          <div className="flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5" style={{ color: theme.accentHex }} />
            <span className="text-neutral-400">Available Tables:</span>
            <span className="font-mono tabular-nums font-bold text-emerald-400">
              {availableTablesCount} / {restaurant.tables.length}
            </span>
          </div>
          <span aria-hidden="true" className="text-neutral-700">|</span>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-neutral-400">Priority Queue:</span>
            <span className="font-mono tabular-nums font-bold text-white">
              {waitingQueueCount}
            </span>
          </div>
        </div>

        {/* Return to Floor Plan button when inside Chair-Level 360° Seat View */}
        {isSeatViewMode && (
          <button
            type="button"
            onClick={() => returnToFloorPlan('overview')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C7A879] hover:bg-[#DFCAA7] text-[#141816] text-xs font-bold shadow-xl transition-transform active:scale-95"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Floor Plan</span>
          </button>
        )}

        {/* Feedback Toast inside 3D Canvas */}
        {feedbackBanner && (
          <div
            className={`max-w-xs px-3.5 py-2.5 rounded-xl border text-xs shadow-xl flex items-start gap-2 ${
              feedbackBanner.tone === 'warning'
                ? 'bg-[#2a1616] border-rose-500/60 text-rose-100'
                : feedbackBanner.tone === 'success'
                ? 'bg-[#15241c] border-emerald-500/50 text-emerald-100'
                : 'bg-[#181d1a] border-[#C7A879]/50 text-[#EEE6D9]'
            }`}
          >
            {feedbackBanner.tone === 'warning' ? (
              <Lock className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <span className="leading-snug">{feedbackBanner.text}</span>
          </div>
        )}
      </div>

      {/* Projected Floating Glassmorphic Table Pins ("Preview Seat View" / Mutex / Occupied) */}
      {!isSeatViewMode && (
        <div
          ref={labelContainerRef}
          className="absolute inset-0 z-10 pointer-events-none overflow-hidden"
        >
          {restaurant.tables.map(tbl => {
            const isSelected = tbl.id === selectedTableId;
            const isLocked = Boolean(tbl.lockedByUserId);
            const isLockedByOther = Boolean(tbl.lockedByUserId && tbl.lockedByUserId !== 'You_Guest');
            const isAvail = tbl.status === 'Available' && !isLockedByOther;
            const isHovered = hoveredTableId === tbl.id;

            return (
              <div
                key={tbl.id}
                style={{ willChange: 'transform', opacity: 0 }}
                className="absolute top-0 left-0 pointer-events-auto"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isLockedByOther) {
                      showNotice(
                        `Table ${tbl.tableNumber} is Locked for Preview by ${tbl.lockedByUserId}.`,
                        'warning'
                      );
                      onBlockedTableClick?.(tbl);
                      return;
                    }
                    if (tbl.status !== 'Available') {
                      showNotice(`Table ${tbl.tableNumber} is ${tbl.status}.`, 'warning');
                      return;
                    }
                    onSelectTable(tbl);
                    enterChairSeatView(tbl.id, 0);
                  }}
                  className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-transform duration-150 shadow-lg border ${
                    isSelected
                      ? 'bg-[#2a2114] text-amber-200 border-amber-400 font-bold scale-105'
                      : isLocked
                      ? 'bg-[#2a1f10] text-amber-200 border-amber-500/80'
                      : isAvail
                      ? 'bg-[#131d18]/95 text-[#EEE6D9] border-emerald-400/70 hover:border-emerald-300'
                      : 'bg-[#241317]/95 text-rose-200 border-rose-500/60'
                  } ${isHovered ? 'scale-105' : ''}`}
                >
                  {isLocked ? (
                    <Lock className="h-3 w-3 text-amber-400 shrink-0" />
                  ) : isAvail ? (
                    <Eye className="h-3 w-3 text-emerald-400 shrink-0" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
                  )}

                  <span className="font-mono tabular-nums font-bold">{tbl.tableNumber}</span>

                  {isLocked ? (
                    <span className="text-[10px] text-amber-300 border-l border-amber-500/40 pl-1.5 whitespace-nowrap">
                      Locked · {tbl.lockedByUserId}
                    </span>
                  ) : isAvail ? (
                    <span className="text-[10px] text-emerald-300 border-l border-emerald-500/30 pl-1.5 whitespace-nowrap">
                      Preview Seat View
                    </span>
                  ) : (
                    <span className="text-[10px] text-rose-300 border-l border-rose-500/40 pl-1.5 whitespace-nowrap">
                      {tbl.status}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Picture-in-Picture & Active Seat POV Controls (Top-Left) */}
      {activeTable && (
        <div
          className={`z-20 overflow-hidden rounded-xl border bg-[#121614] shadow-2xl transition-all duration-200 ${
            isSeatViewMode
              ? 'absolute top-4 left-4 w-[280px] sm:w-[320px] border-amber-400/70'
              : 'absolute top-4 left-4 w-[240px] sm:w-[300px] border-[#C7A879]/50'
          }`}
        >
          <div className="flex items-center justify-between px-3 py-2 bg-[#181D1A] border-b border-neutral-800">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: theme.accentHex }}>
                <Eye className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {isSeatViewMode ? `360° Seat POV · ${activeTable.tableNumber}` : `Seat Preview · ${activeTable.tableNumber}`}
                </span>
              </div>
              <div className="text-[10px] text-neutral-400 truncate">
                {activeSeatLabel} · {activeTable.experienceTag || theme.focalViewType}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (isSeatViewMode) {
                  returnToFloorPlan('overview');
                } else {
                  if (activeTable.status === 'Available' && (!activeTable.lockedByUserId || activeTable.lockedByUserId === 'You_Guest')) {
                    onSelectTable(activeTable);
                  }
                  enterChairSeatView(activeTable.id, seatIndex);
                }
              }}
              title={isSeatViewMode ? 'Return to Floor Plan' : 'Enter 360° Chair Seat View'}
              className="p-1.5 rounded-md bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700 shrink-0"
            >
              {isSeatViewMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* PiP Canvas when viewing Floor Plan */}
          {!isSeatViewMode && (
            <div className="relative bg-[#0f1316]">
              <canvas
                ref={pipCanvasRef}
                width={300}
                height={176}
                className="w-full h-[142px] sm:h-[176px] block"
              />
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] text-white bg-[#121614]/90 px-2 py-1 rounded border border-white/10">
                <span className="truncate">{theme.focalViewType}</span>
                <span className="font-mono tabular-nums" style={{ color: theme.accentHex }}>
                  {activeTable.capacity} Seats
                </span>
              </div>
            </div>
          )}

          {/* Chair Perspective Switcher & Mode Action */}
          <div className="flex items-center justify-between gap-1 px-2.5 py-2 bg-[#151917] border-t border-neutral-800/80">
            <span className="text-[10px] text-neutral-400">Chair:</span>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(activeTable.capacity, 4) }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSeatIndex(idx)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono tabular-nums transition-colors ${
                    seatIndex % Math.min(activeTable.capacity, 4) === idx
                      ? 'bg-[#C7A879] text-[#141816] font-bold'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                  }`}
                >
                  S{idx + 1}
                </button>
              ))}
            </div>
          </div>

          {isSeatViewMode && (
            <div className="px-2.5 pb-2 bg-[#151917] text-[10px] text-neutral-400">
              Drag anywhere in the viewport to look around 360° from chair {seatIndex + 1}.
            </div>
          )}
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[94%] pointer-events-none">
        <button
          type="button"
          onClick={() => setHudCollapsed(prev => !prev)}
          className="pointer-events-auto mb-1.5 px-3 py-1 rounded-t-lg bg-[#151917] border border-b-0 border-neutral-700/80 text-[10px] font-medium text-neutral-300 hover:text-white flex items-center gap-1"
        >
          {hudCollapsed ? (
            <>
              <ChevronUp className="h-3 w-3 text-[#C7A879]" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3 text-[#C7A879]" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!hudCollapsed && (
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#151917] border border-neutral-700/80 shadow-2xl text-xs">
            <div className="flex items-center gap-1">
              {(['overview', 'focal', 'lounge', 'chef'] as const).map(key => (
                <button
                  key={key}
                  type="button"
                  onClick={() => returnToFloorPlan(key)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                    activeCameraPreset === key && !isSeatViewMode
                      ? 'bg-[#C7A879] text-[#141816] font-bold'
                      : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
                  }`}
                >
                  {key === 'overview' && <Compass className="h-3 w-3" />}
                  <span>{presetsRef.current[key].label}</span>
                </button>
              ))}
            </div>

            <div className="h-4 w-px bg-neutral-700 hidden sm:block" />

            <button
              type="button"
              onClick={() => setLightingMode(prev => (prev === 'primary' ? 'secondary' : 'primary'))}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 flex items-center gap-1.5 whitespace-nowrap"
            >
              {lightingMode === 'primary' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                  <span>{lightingLabels.primary}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#C7A879]" />
                  <span>{lightingLabels.secondary}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => returnToFloorPlan('overview')}
              title="Reset Perspective"
              className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
