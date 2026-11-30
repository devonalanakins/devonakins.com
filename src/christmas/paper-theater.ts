import * as THREE from "three";
import { block, paintedTexture, randomFrom, surface } from "./diorama-room";

const gold = 0xddac56;
const ivory = 0xf4dfaf;
const ink = 0x162641;
const red = 0x883f50;
const pine = 0x27574b;
const tau = 2 * Math.PI;

function mesh(parent: THREE.Group, geometry: THREE.BufferGeometry, color: number, x: number, y: number, z: number) {
  const object = new THREE.Mesh(geometry, surface(color));
  object.position.set(x, y, z);
  object.castShadow = true;
  parent.add(object);
  return object;
}

function tree(parent: THREE.Group, x: number, z: number, height: number) {
  block(parent, surface(0x674732), [.08, .27 * height, .08], x, .14 * height, z);
  for (let level = 0; level < 3; level++) {
    const branch = mesh(parent, new THREE.ConeGeometry(height * (.34 - level * .055), height * .52, 8),
      [pine, 0x337261, 0x407a5d][level], x, height * (.33 + level * .23), z);
    branch.rotation.y = level * .3;
  }
  const random = randomFrom(774);
  for (let i = 0; i < 20; i++) {
    const angle = random() * tau;
    const y = .22 + random() * .58;
    const radius = (.41 - y * .35) * height;
    mesh(parent, new THREE.SphereGeometry(.025, 6, 4), i % 3 ? gold : red,
      x + radius * Math.cos(angle), y * height, z + radius * Math.sin(angle));
  }
  mesh(parent, new THREE.OctahedronGeometry(.082 * height), gold, x, height * 1.09, z);
}

function palm(parent: THREE.Group, x: number, z: number) {
  const branch = block(parent, surface(0x825f41), [.062, .8, .063], x, .39, z);
  branch.rotation.z = -.1;
  const tip = new THREE.Vector3(x + .035, .8, z);
  for (let i = 0; i < 7; i++) {
    const angle = i * tau / 7;
    const end = new THREE.Vector3(tip.x + Math.cos(angle) * .37, .67, z + Math.sin(angle) * .37);
    const leaf = mesh(parent, new THREE.BoxGeometry(.08, .022, tip.distanceTo(end)), i % 2 ? pine : 0x4c8060,
      (tip.x + end.x) / 2, (tip.y + end.y) / 2, (z + end.z) / 2);
    leaf.lookAt(end);
  }
  for (let i = 0; i < 8; i++) mesh(parent, new THREE.SphereGeometry(.021, 6, 4), gold, x + i * .004, .09 + i * .084, z + .039);
}

function gateway(parent: THREE.Group) {
  const wall = surface(0xce9c72);
  for (const [x, y, z] of [[-.56, .73, -.16], [.56, .73, -.16], [0, 1.18, -.65]]) {
    block(parent, wall, [.31, y, .28], x, y / 2, z);
    mesh(parent, new THREE.ConeGeometry(.26, .4, 4), ink, x, y + .16, z).rotation.y = Math.PI / 4;
    block(parent, surface(gold), [.062, .13, .012], x, y * .74, z + .147);
  }
  const arch = mesh(parent, new THREE.TorusGeometry(.36, .092, 8, 26, Math.PI), ivory, 0, .45, -.05);
  arch.scale.set(1, .86, 1);
  for (const x of [-.36, .36]) block(parent, wall, [.16, .45, .16], x, .225, -.05);
  mesh(parent, new THREE.PlaneGeometry(.9, .9), 0x9a6750, 0, .011, .36).rotation.x = -Math.PI / 2;
  palm(parent, -1.08, .02);
  palm(parent, 1.05, -.13);
}

function television(parent: THREE.Group) {
  const wood = surface(0x533936);
  block(parent, wood, [.54, .26, .4], 0, .13, 0);
  block(parent, wood, [.43, .31, .27], 0, .42, -.01);
  block(parent, surface(0x576989), [.31, .215, .015], -.035, .435, .129);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.29, .19), new THREE.MeshBasicMaterial({ map: paintedTexture(192, 128, ctx => {
    ctx.fillStyle = "#282b49";
    ctx.fillRect(0, 0, 192, 128);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff2d7";
    ctx.font = "26px Georgia";
    ctx.fillText("Friends", 96, 71);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = ["#da7184", "#ffc781", "#75c1be"][i % 3];
      ctx.fillRect(68 + i * 13, 82, 3, 3);
    }
  }) }));
  screen.position.set(-.035, .435, .139);
  parent.add(screen);
}

function room(parent: THREE.Group) {
  const rug = surface(0x8a5063);
  block(parent, rug, [2.2, .022, 1.12], 0, .011, 0);
  const walls = surface(0x80616b);
  block(parent, walls, [2.35, .96, .055], 0, .48, -.57);
  block(parent, surface(0x485470), [1.02, .48, .035], .08, .64, -.533);
  for (const x of [-.44, .08, .6]) block(parent, surface(ivory), [.03, .51, .03], x, .64, -.507);
  block(parent, surface(ivory), [1.06, .034, .029], .08, .64, -.505);
  const tv = new THREE.Group();
  tv.position.set(.63, 0, .02);
  tv.rotation.y = -.26;
  parent.add(tv);
  television(tv);
  block(parent, surface(0x3c694e), [.65, .24, .4], -.2, .12, .26);
  block(parent, surface(0x3c694e), [.65, .32, .14], -.2, .23, .1);
  tree(parent, -.82, -.24, .89);
  block(parent, surface(red), [.21, .17, .19], -.7, .085, .37);
  block(parent, surface(gold), [.045, .174, .194], -.7, .085, .37);
}

function recordPlayer(parent: THREE.Group) {
  const wood = surface(0x71463c);
  block(parent, wood, [1.75, .18, 1.06], 0, .09, 0);
  block(parent, surface(0xc39163), [1.65, .027, .98], 0, .19, 0);
  const record = new THREE.Group();
  record.position.set(-.24, .211, 0);
  parent.add(record);
  mesh(record, new THREE.CylinderGeometry(.45, .45, .019, 48), 0x242639, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    mesh(record, new THREE.TorusGeometry(.22 + .031 * i, .0025, 4, 48), 0x494356, 0, .013, 0).rotation.x = -Math.PI / 2;
  }
  mesh(record, new THREE.CylinderGeometry(.13, .13, .025, 30), red, 0, 0, 0);
  block(record, surface(ivory), [.034, .028, .19], 0, .015, 0);
  mesh(parent, new THREE.CylinderGeometry(.1, .1, .13, 12), gold, .63, .24, -.33);
  block(parent, surface(ivory), [.045, .042, .64], .47, .31, -.06).rotation.y = -.52;
  block(parent, surface(ink), [.084, .07, .1], .32, .28, .22);
  return (time: number) => { record.rotation.y = time * 1.65; };
}

function islands(parent: THREE.Group) {
  const water = surface(0x477d82);
  block(parent, water, [2.66, .03, 1.53], 0, .015, 0);
  for (const [index, [x, z, size]] of [[-.76, -.26, .52], [.13, .28, .44], [.74, -.39, .39]].entries()) {
    const land = mesh(parent, new THREE.CylinderGeometry(size, size * 1.1, .14, 7), index % 2 ? 0xa5a26d : 0xb5ae77, x, .08, z);
    land.scale.z = .68;
    mesh(parent, new THREE.ConeGeometry(size * .51, size * .85, 5), pine, x - .13, size * .42, z);
    block(parent, surface(gold), [.038, .37, .038], x + .13, .31, z + .1);
    block(parent, surface(red), [.15, .091, .027], x + .194, .44, z + .1);
  }
}

function starfield(parent: THREE.Group, finale: boolean) {
  const stars = new THREE.Group();
  stars.position.y = finale ? .75 : .57;
  stars.rotation.set(-.21, -.24, -.125);
  parent.add(stars);
  const random = randomFrom(873);
  const count = finale ? 1600 : 77;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const radius = finale ? Math.pow(random(), .72) * 1.22 + .16 : Math.sqrt(random()) * 1.38;
    const angle = finale ? (i % 3) * tau / 3 + radius * 4.8 + (random() - .5) * 1.44 : random() * tau;
    positions.set([Math.cos(angle) * radius, finale ? (random() - .5) * .21 : .08 + random() * .65,
      Math.sin(angle) * radius * .65], i * 3);
    color.set(finale && radius < .61 ? 0xffa454 : i % 4 ? 0xb9bbfe : 0xffe9c1).multiplyScalar(.64 + .36 * random());
    colors.set([color.r, color.g, color.b], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const glow = paintedTexture(32, 32, ctx => {
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, "white");
    gradient.addColorStop(.27, "#ffffffd0");
    gradient.addColorStop(1, "#ffffff00");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
  });
  stars.add(new THREE.Points(geometry, new THREE.PointsMaterial({
    map: glow, size: finale ? .037 : .048, transparent: true, vertexColors: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
  })));
  if (finale) {
    const shadow = new THREE.Mesh(new THREE.SphereGeometry(.167, 32, 16), new THREE.MeshBasicMaterial({ color: 0x080918 }));
    stars.add(shadow);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.234, .031, 10, 60), new THREE.MeshBasicMaterial({ color: 0xf9ac5c }));
    ring.rotation.x = Math.PI / 2;
    ring.scale.y = .87;
    stars.add(ring);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, color: 0xd88258, transparent: true, opacity: .32,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    halo.scale.set(1.25, .7, 1);
    stars.add(halo);
    const jet = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, .12, 0), new THREE.Vector3(.07, .64, -.03), new THREE.Vector3(.1, .94, -.07),
    ]), new THREE.LineBasicMaterial({ color: 0x9aa9f3, transparent: true, opacity: .36 }));
    stars.add(jet);
  } else {
    const nodes = [[-.84, .4, .08], [-.5, .68, -.13], [-.1, .59, -.16], [.29, .91, .02], [.69, .57, .14]]
      .map(([x, y, z]) => new THREE.Vector3(x, y - .57, z));
    stars.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(nodes),
      new THREE.LineBasicMaterial({ color: gold, transparent: true, opacity: .66 })));
    for (const point of nodes) mesh(stars, new THREE.OctahedronGeometry(.053), gold, point.x, point.y, point.z);
    block(parent, surface(pine), [.36, .021, .32], -.65, .012, .08);
    tree(parent, .9, -.22, .53);
  }
  return (time: number, rotation = 0) => { stars.rotation.y = time * (finale ? .2 : .08) - .24 + rotation; };
}

const builders = {
  constellation: (group: THREE.Group) => starfield(group, false),
  gate: gateway,
  home: room,
  record: recordPlayer,
  islands,
  galaxy: (group: THREE.Group) => starfield(group, true),
};
type SceneId = keyof typeof builders;

export function mountPaperTheater(root: HTMLElement) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  if (typeof ResizeObserver !== "function" || typeof IntersectionObserver !== "function") return null;
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.23;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2, 2, 1.25, -1.25, .1, 30);
  const key = new THREE.DirectionalLight(0xffdfad, 2.65);
  key.position.set(-3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  key.shadow.normalBias = .028;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 2.5, bottom: -2.5, far: 12 });
  key.shadow.camera.updateProjectionMatrix();
  scene.add(key, new THREE.HemisphereLight(0xc7d5ff, 0x57423c, 1.7));
  const volume = new THREE.Group();
  scene.add(volume);

  block(volume, surface(ink), [3.8, .1, 1.93], 0, -.25, 0);
  block(volume, surface(gold, .38, .39), [.12, .13, 1.95], 0, -.24, 0);
  const edge = surface(0xb4996d);
  const sheet = surface(ivory);
  for (let i = 0; i < 7; i++) {
    for (const side of [-1, 1]) block(volume, i % 2 ? edge : sheet, [1.8 - i * .014, .013, 1.8], side * .9, -.193 + i * .014, 0);
  }
  block(volume, sheet, [1.82, .026, 1.8], -.918, -.091, 0).rotation.z = .023;
  block(volume, sheet, [1.82, .026, 1.8], .918, -.091, 0).rotation.z = -.023;
  block(volume, surface(red), [.085, .021, .44], -.026, -.113, .94).rotation.y = .22;

  const leaf = new THREE.Mesh(new THREE.PlaneGeometry(1.79, 1.79, 36, 14),
    new THREE.MeshStandardMaterial({ color: 0xe1c99c, roughness: .94, side: THREE.DoubleSide }));
  const vertices = leaf.geometry.attributes.position;
  const flat = Float32Array.from(vertices.array);
  leaf.castShadow = true;
  leaf.receiveShadow = true;
  volume.add(leaf);
  const popups = new Map<SceneId, { group: THREE.Group; animate: ((time: number, rotation?: number) => void) | void }>();
  let current: ReturnType<typeof popups.get>;
  let host: HTMLElement | null = null;
  let button: HTMLButtonElement | null = null;
  let observed = false;
  let disposed = false;
  let frame = 0;
  let entered = 0;
  let direction = 0;
  let galaxy = false;
  let from = 0;
  let target = 0;
  let angle = 0;
  let spun = 0;
  let time = 0;
  let lastFrame = 0;

  function refresh() {
    if (!frame && observed && !document.hidden && !disposed) frame = requestAnimationFrame(paint);
  }

  function paint(now: number) {
    frame = 0;
    if (!observed || document.hidden || disposed) return;
    const still = reduced.matches;
    const turn = still || !direction ? 1 : THREE.MathUtils.clamp((now - entered) / 630, 0, 1);
    const lift = still ? 1 : THREE.MathUtils.smootherstep(now - entered, direction ? 230 : 0, direction ? 980 : 570);
    const spin = still ? 1 : THREE.MathUtils.smootherstep(now - spun, 0, 650);
    if (!still && lift === 1 && spin === 1 && lastFrame && now - lastFrame < 28) {
      refresh();
      return;
    }
    angle = THREE.MathUtils.lerp(from, target, spin);
    volume.rotation.y = galaxy ? 0 : angle;
    leaf.visible = turn < 1;
    if (leaf.visible) {
      for (let i = 0; i < vertices.count; i++) {
        const u = (flat[i * 3] + .895) / 1.79;
        const bend = Math.sin(turn * Math.PI) * (.25 + u * .86);
        const sweep = (direction === 1 ? turn : 1 - turn) * Math.PI + bend - .022;
        vertices.setXYZ(i, 1.79 * u * Math.cos(sweep), .028 + 1.79 * u * Math.sin(sweep), flat[i * 3 + 1]);
      }
      vertices.needsUpdate = true;
      leaf.geometry.computeVertexNormals();
      leaf.geometry.computeBoundingSphere();
    }
    if (current) {
      current.group.scale.y = Math.max(.004, lift);
      if (current.animate) {
        if (!still && lastFrame) time += Math.min((now - lastFrame) / 1000, .06);
        current.animate(time, galaxy ? angle : 0);
      }
    }
    renderer.render(scene, camera);
    lastFrame = now;
    if (!still && (lift < 1 || spin < 1 || current?.animate)) refresh();
  }

  const resize = new ResizeObserver(() => {
    if (!host?.clientWidth || !host.clientHeight) return;
    const width = host.clientWidth;
    const height = host.clientHeight;
    const half = Math.max(1.27, 2.14 * height / width);
    camera.left = -half * width / height;
    camera.right = -camera.left;
    camera.top = half;
    camera.bottom = -half;
    camera.position.set(1.6, 3.7, 6.4);
    camera.lookAt(0, .29, 0);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
    renderer.setSize(width, height, false);
    refresh();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.target !== host) return;
    observed = entry.isIntersecting;
    lastFrame = 0;
    refresh();
  });

  function rotate() {
    from = angle;
    target += Math.PI * .5;
    spun = performance.now();
    refresh();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    visibility.disconnect();
    document.removeEventListener("visibilitychange", wake);
    reduced.removeEventListener("change", refresh);
    button?.removeEventListener("click", rotate);
    if (button) button.hidden = true;
    host?.parentElement?.removeAttribute("data-rendered");
    key.shadow.dispose();
    scene.traverse(object => {
      if (!(object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line || object instanceof THREE.Sprite)) return;
      if (!(object instanceof THREE.Sprite)) object.geometry.dispose();
      if (object.material.map instanceof THREE.Texture) object.material.map.dispose();
      object.material.dispose();
    });
    renderer.dispose();
    canvas.remove();
  }

  function wake() { lastFrame = 0; refresh(); }
  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", refresh);
  canvas.addEventListener("webglcontextlost", dispose, { once: true });
  window.addEventListener("pagehide", event => { if (!event.persisted) dispose(); });

  return (chapter: HTMLElement, pageDirection: number) => {
    const theater = chapter.querySelector<HTMLElement>(".paper-theater");
    const stage = theater?.querySelector<HTMLElement>(".paper-scene");
    const id = theater?.dataset.scene as SceneId | undefined;
    if (disposed || !id || !stage || stage === host) return;
    if (!theater?.closest(".book-main")?.isSameNode(root)) return;
    if (current) current.group.visible = false;
    current = popups.get(id);
    if (!current) {
      const group = new THREE.Group();
      group.position.y = -.066;
      current = { group, animate: builders[id](group) };
      popups.set(id, current);
      volume.add(group);
    }
    current.group.visible = true;
    current.animate?.(0);
    if (host) {
      resize.unobserve(host);
      visibility.unobserve(host);
      host.parentElement?.removeAttribute("data-rendered");
    }
    button?.removeEventListener("click", rotate);
    if (button) button.hidden = true;
    button = theater.querySelector("[data-theater-turn]");
    if (button) {
      button.hidden = false;
      button.addEventListener("click", rotate);
    }
    host = stage;
    host.append(canvas);
    theater.dataset.rendered = "";
    resize.observe(host);
    visibility.observe(host);
    observed = true;
    entered = performance.now();
    direction = pageDirection;
    galaxy = id === "galaxy";
    lastFrame = time = angle = from = target = 0;
    refresh();
  };
}
