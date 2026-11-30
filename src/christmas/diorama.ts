import * as THREE from "three";
import { buildGift } from "./diorama-gift";
import { buildRoom } from "./diorama-room";

export type Diorama = { refresh(): void; dispose(): void; };
type Playback = { progress: number; paused: boolean };

export function mountDiorama(
  container: HTMLElement, getPlayback: () => Playback, onLoss: () => void,
): Diorama | null {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;
  let renderer: THREE.WebGLRenderer | undefined;
  const scene = new THREE.Scene();
  let observer: ResizeObserver | undefined;
  let intersection: IntersectionObserver | undefined;
  let raf = 0;
  let disposed = false;
  let inView = true;
  let lastFrame = 0;
  let clock = 0;
  let width = 0;
  let height = 0;
  const input = new THREE.Vector2();
  const drift = new THREE.Vector2();
  const host = container.closest<HTMLElement>(".gift-scene") ?? container;
  const textures = new Set<THREE.Texture>();
  const publicArcade = host.hasAttribute("data-public-arcade");
  const lowerPower = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
  const frameInterval = publicArcade && !lowerPower ? 15 : 29;

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    observer?.disconnect();
    intersection?.disconnect();
    document.removeEventListener("visibilitychange", refresh);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("webglcontextlost", lost);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) geometries.add(mesh.geometry);
      if (object instanceof THREE.InstancedMesh) object.dispose();
      if (mesh.material) for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(material);
      if ((object as THREE.DirectionalLight).shadow) (object as THREE.DirectionalLight).shadow.dispose();
    });
    for (const material of materials) {
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
      material.dispose();
    }
    for (const texture of textures) texture.dispose();
    for (const geometry of geometries) geometry.dispose();
    renderer?.dispose();
    if (renderer && !context!.isContextLost()) renderer.forceContextLoss();
    canvas.remove();
  }

  function lost(event: Event) {
    event.preventDefault();
    dispose();
    onLoss();
  }

  function move(event: PointerEvent) {
    if (event.pointerType === "touch" || getPlayback().paused) return;
    const box = container.getBoundingClientRect();
    input.set(THREE.MathUtils.clamp((event.clientX - box.left) / box.width - .5, -.5, .5),
      THREE.MathUtils.clamp((event.clientY - box.top) / box.height - .5, -.5, .5));
  }
  function leave() { input.set(0, 0); }

  function refresh() {
    if (!raf && !disposed && !document.hidden && inView) raf = requestAnimationFrame(frame);
    if ((document.hidden || !inView) && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      lastFrame = 0;
    }
  }

  const camera = new THREE.PerspectiveCamera(43, 1, .1, 75);
  const location = new THREE.Vector3();
  const focus = new THREE.Vector3();
  let paint: (t: number, delta: number) => void;
  function frame(now: number) {
    raf = 0;
    if (disposed || document.hidden || !inView) return;
    const { progress, paused } = getPlayback();
    if (!paused && lastFrame && now - lastFrame < frameInterval) {
      refresh();
      return;
    }
    const delta = !paused && lastFrame ? Math.min((now - lastFrame) / 1000, .065) : 0;
    lastFrame = paused ? 0 : now;
    clock += delta;
    if (width && height) {
      try {
        paint(progress, delta);
      } catch {
        dispose();
        onLoss();
        return;
      }
    }
    if (!paused) refresh();
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    renderer.setClearColor(0x12231d, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.17;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    scene.add(new THREE.HemisphereLight(0xf4e6d1, 0x5a443d, 1.58));
    const fill = new THREE.DirectionalLight(0xa9c4ff, 1.18);
    fill.position.set(-4, 5, -3.5);
    scene.add(fill);
    const golden = new THREE.DirectionalLight(0xffd4ad, 2.08);
    golden.position.set(-2.1, 7, 4.1);
    golden.castShadow = true;
    golden.shadow.mapSize.set(1024, 1024);
    Object.assign(golden.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 18 });
    golden.shadow.camera.updateProjectionMatrix();
    golden.shadow.normalBias = .025;
    golden.shadow.bias = -.00026;
    scene.add(golden);
    const glow = new THREE.PointLight(0xffaa59, 0, 5, 1.7);
    glow.position.set(.24, 1.05, 2.05);
    scene.add(glow);

    const room = buildRoom(scene, publicArcade);
    const gift = buildGift(scene, publicArcade);
    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      if (width && height) {
        const pixelBudget = publicArcade && lowerPower ? 480000 : 750000;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(pixelBudget / (width * height)));
        renderer!.setPixelRatio(dpr);
        renderer!.setSize(width, height, false);
        camera.aspect = width / height;
        camera.fov = camera.aspect < 1.10 ? 49 : 43;
        camera.updateProjectionMatrix();
        refresh();
      }
    };
    let lastShadowStep = -1;
    paint = (t, delta) => {
      // Reuse the expensive shadow pass between several movement frames.
      const shadowStep = Math.floor(t * 18);
      if (shadowStep !== lastShadowStep) renderer!.shadowMap.needsUpdate = true;
      lastShadowStep = shadowStep;
      const approach = THREE.MathUtils.smootherstep(t, .0, .47);
      const reveal = THREE.MathUtils.smootherstep(t, .51, .96);
      drift.lerp(input, delta ? .065 : 0);
      const narrow = camera.aspect < 1.10;
      location.set(4.15 - approach * 2.26 - reveal * .59 + drift.x * .68,
        4.54 - approach * 1.76 + reveal * .65 + drift.y * .38,
        (narrow ? 12.0 : 10.28) - approach * 3.35 + Math.cos(clock * .48) * .075 * (1 - approach));
      focus.set(.02 + approach * .23, (narrow ? 2.22 : 2.08) - approach * .73 + reveal * .76,
        -.60 + approach * 2.05);
      camera.position.copy(location);
      camera.lookAt(focus);
      glow.intensity = 16 * Math.sin(Math.PI * THREE.MathUtils.clamp((t - .25) / .68, 0, 1));
      room.update(delta, clock);
      gift.update(t, clock);
      renderer!.render(scene, camera);
    };
    container.append(canvas);
    canvas.addEventListener("webglcontextlost", lost);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", refresh);
    observer = new ResizeObserver(resize);
    observer.observe(container);
    if (typeof IntersectionObserver === "function") {
      intersection = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        refresh();
      });
      intersection.observe(container);
    }
    resize();
    if (width && height) paint(0, 0);
    return { refresh, dispose };
  } catch {
    dispose();
    return null;
  }
}
