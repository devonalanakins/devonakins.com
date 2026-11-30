import * as THREE from "three";

const tau = 2 * Math.PI;

export function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}

export function surface(color: number, roughness = .78, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function block(parent: THREE.Object3D, material: THREE.Material, size: [number, number, number], x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function paintedTexture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas artwork unavailable");
  paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function timber() {
  const random = randomFrom(93);
  const map = paintedTexture(512, 128, (ctx) => {
    ctx.fillStyle = "#794929";
    ctx.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 230; i++) {
      const y = random() * 128;
      ctx.strokeStyle = random() > .68 ? "#f2a76037" : "#25140332";
      ctx.lineWidth = .4 + random() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(175, y - 10 * random(), 330, y + 11 * random(), 512, y);
      ctx.stroke();
    }
  });
  return new THREE.MeshStandardMaterial({ color: 0xbf9a73, map, roughness: .76 });
}

function floridaWindow(ctx: CanvasRenderingContext2D) {
  const dusk = ctx.createLinearGradient(0, 0, 0, 420);
  dusk.addColorStop(0, "#202254");
  dusk.addColorStop(.67, "#98446d");
  dusk.addColorStop(.72, "#364677");
  dusk.addColorStop(1, "#101e3b");
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, 512, 420);

  // A fictional park skyline and movie-studio globe across the lagoon.
  ctx.fillStyle = "#25314e";
  ctx.strokeStyle = "#fbbd83";
  ctx.lineWidth = 2;
  for (const [x, y, width] of [[196, 241, 26], [243, 199, 35], [286, 227, 25]]) {
    ctx.beginPath();
    ctx.moveTo(x, 306);
    ctx.lineTo(x, y);
    ctx.lineTo(x + width / 2, y - width * 1.25);
    ctx.lineTo(x + width, y);
    ctx.lineTo(x + width, 306);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd6a2";
    ctx.fillRect(x + width / 2 - 2, y + 12, 4, 22);
    ctx.fillStyle = "#25314e";
  }
  const globeX = 387;
  const globeY = 244;
  ctx.strokeStyle = "#a1ecf8";
  ctx.fillStyle = "#233a69";
  ctx.beginPath();
  ctx.arc(globeX, globeY, 34, 0, tau);
  ctx.fill();
  ctx.stroke();
  for (const radius of [12, 26]) {
    ctx.beginPath();
    ctx.ellipse(globeX, globeY, radius, 34, .24, 0, tau);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(globeX, globeY, 33, 14, .24, 0, tau);
  ctx.stroke();
  ctx.fillStyle = "#b4d7ea";
  ctx.fillRect(globeX - 4, 276, 8, 24);

  const random = randomFrom(182);
  for (let i = 0; i < 62; i++) {
    const x = random() * 512;
    const y = 298 + random() * 86;
    ctx.fillStyle = i % 2 ? "#ffc48666" : "#9de4fc59";
    ctx.fillRect(x, y, 2 + random() * 24, 1 + random() * 2);
  }
  for (const [x, top, lean] of [[83, 135, -17], [468, 151, 13]]) {
    ctx.strokeStyle = "#15293a";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x + lean * 2, 385);
    ctx.quadraticCurveTo(x + lean, 215, x, top);
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const dx = (i < 4 ? -1 : 1) * (38 + (i % 4) * 9);
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.quadraticCurveTo(x + dx * .55, top - 54 + (i % 4) * 15, x + dx, top - 12 + (i % 4) * 19);
      ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = ["#fb8f86", "#ffc778", "#89efdb", "#c1a9ff"][i % 4];
      ctx.beginPath();
      ctx.arc(x + i * lean * .12 + (i % 2 ? 4 : -4), top + 15 + i * 15, 2.6, 0, tau);
      ctx.fill();
    }
  }
}

function windowScene(room: THREE.Group, frame: THREE.Material, publicArcade: boolean) {
  const scene = new THREE.Group();
  scene.position.set(-1.46, 3.05, -3.28);
  room.add(scene);
  const winter = paintedTexture(512, 420, publicArcade ? floridaWindow : (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, "#101d37");
    sky.addColorStop(.66, "#375978");
    sky.addColorStop(1, "#879fa8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 420);
    ctx.fillStyle = "#f1d7a9";
    ctx.beginPath();
    ctx.arc(365, 103, 31, 0, tau);
    ctx.fill();
    const random = randomFrom(413);
    for (let i = 0; i < 58; i++) {
      const x = random() * 535 - 10;
      const y = 245 + random() * 98;
      const h = 24 + random() * 164;
      ctx.fillStyle = y < 290 ? "#31485c" : "#223d50";
      for (let tier = 0; tier < 4; tier++) {
        const top = y - h * (1 - tier * .135);
        const w = h * (.11 + tier * .022);
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x + w, top + h * .47);
        ctx.lineTo(x - w, top + h * .47);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#a2b7bd";
    ctx.beginPath();
    ctx.moveTo(0, 355);
    ctx.bezierCurveTo(160, 306, 322, 395, 512, 327);
    ctx.lineTo(512, 420);
    ctx.lineTo(0, 420);
    ctx.fill();
    for (let i = 0; i < 125; i++) {
      ctx.fillStyle = i % 3 ? "#e7f5ee78" : "#fff1d6bd";
      const size = .7 + random() * 2.1;
      ctx.beginPath();
      ctx.arc(random() * 512, random() * 394, size, 0, tau);
      ctx.fill();
    }
  });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(3.22, 2.68),
    new THREE.MeshBasicMaterial({ map: winter, color: 0xc5d9ee }));
  scene.add(backdrop);
  for (const y of [-1.36, -.45, .47, 1.36]) block(scene, frame, [3.48, .10, .16], 0, y, .06);
  for (const x of [-1.65, -.55, .55, 1.65]) block(scene, frame, [.095, 2.74, .16], x, 0, .06);
  block(scene, frame, [3.78, .14, .40], 0, -1.43, .11);

  const snow = new Float32Array(66 * 3);
  const random = randomFrom(126);
  for (let i = 0; i < snow.length; i += 3) {
    snow[i] = (random() - .5) * 3.18;
    snow[i + 1] = (random() - .5) * 2.62;
    snow[i + 2] = .04;
  }
  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute("position", new THREE.BufferAttribute(snow, 3));
  const flakes = new THREE.Points(snowGeometry, new THREE.PointsMaterial({
    color: 0xe9f8ff, size: .027, transparent: true, opacity: .82, depthWrite: false,
  }));
  scene.add(flakes);
  return (elapsed: number) => {
    for (let i = 1; i < snow.length; i += 3) {
      if (elapsed === 0) continue;
      snow[i] -= elapsed * (.26 + (i % 9) * .039);
      if (snow[i] < -1.31) snow[i] += 2.62;
    }
    snowGeometry.attributes.position.needsUpdate = true;
  };
}

function tree(room: THREE.Group, random: () => number) {
  const group = new THREE.Group();
  group.position.set(2.17, 0, -.84);
  room.add(group);
  block(group, surface(0x513521), [.36, 1.3, .36], 0, .65, 0);
  const branch = new THREE.ConeGeometry(1, 1, 7);
  const greenery = new THREE.InstancedMesh(branch, surface(0x508964, .94), 147);
  const pose = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < 147; i++) {
    const tier = Math.floor(i / 21);
    const t = tier / 7;
    const angle = (i % 21) / 21 * tau + tier * .41;
    const radius = (1.09 - t * .94) * (.8 + random() * .24);
    pose.position.set(Math.cos(angle) * radius, .78 + tier * .46 + random() * .14, Math.sin(angle) * radius);
    pose.scale.setScalar(1);
    pose.scale.set(.58 - t * .31, 1.18 - t * .55, .54 - t * .29);
    pose.rotation.set(Math.sin(angle) * .50, angle, -Math.cos(angle) * .50);
    pose.updateMatrix();
    greenery.setMatrixAt(i, pose.matrix);
    greenery.setColorAt(i, color.setHSL(.40 + random() * .075, .51, .19 + random() * .15));
  }
  greenery.castShadow = true;
  greenery.receiveShadow = true;
  group.add(greenery);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.37, 1.03, 9), surface(0x326144));
  tip.position.y = 4.02;
  tip.castShadow = true;
  group.add(tip);

  const ornaments = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 9), surface(0xffffff, .31, .27), 35);
  const lights = [];
  const lightColors = [];
  const bulbs = [0x70f8d6, 0xed76ab, 0x94a5fb, 0xffce77, 0x82e1ff];
  const wire = [];
  const palette = [0xdc3f69, 0xffc557, 0x3bc8cc, 0x9970e4, 0xfa9261];
  for (let i = 0; i < 102; i++) {
    const t = i / 101;
    const a = i * .407;
    const radius = 1.52 * (1 - t) + .105;
    const x = Math.cos(a) * radius;
    const y = .70 + t * 3.59;
    const z = Math.sin(a) * radius;
    wire.push(new THREE.Vector3(x, y, z));
    lights.push(x, y, z);
    color.setHex(bulbs[(i + Math.floor(t * 7)) % bulbs.length]);
    lightColors.push(color.r, color.g, color.b);
    if (i % 3 === 0) {
      pose.position.set(x * 1.03, y - .11, z * 1.03);
      pose.rotation.set(0, 0, 0);
      pose.scale.setScalar(.077 + random() * .041);
      pose.updateMatrix();
      ornaments.setMatrixAt(i / 3, pose.matrix);
      ornaments.setColorAt(i / 3, color.setHex(palette[(i / 3) % palette.length]));
    }
  }
  group.add(ornaments);
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({ color: 0x87673b })));
  const glow = paintedTexture(32, 32, (ctx) => {
    const spread = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    spread.addColorStop(0, "#ffffff"); spread.addColorStop(.25, "#ffffffa8"); spread.addColorStop(1, "#ffffff00");
    ctx.fillStyle = spread;
    ctx.fillRect(0, 0, 32, 32);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(lights, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(lightColors, 3));
  const shimmer = new THREE.PointsMaterial({ vertexColors: true, map: glow, size: .26, transparent: true,
    blending: THREE.AdditiveBlending, depthWrite: false, opacity: .93 });
  group.add(new THREE.Points(geometry, shimmer));
  group.add(new THREE.Points(geometry, new THREE.PointsMaterial({ vertexColors: true, size: .049 })));

  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + tau * i / 10;
    const r = i % 2 === 0 ? .41 : .16;
    if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  star.closePath();
  const topper = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: .055, bevelSize: .019, bevelThickness: .014, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: 0xf1cc83, emissive: 0xffb743, emissiveIntensity: .48, metalness: .55, roughness: .38 }));
  topper.position.set(0, 4.69, 0);
  topper.rotation.y = .22;
  group.add(topper);
  return shimmer;
}

function arcadeCorner(room: THREE.Group, wood: THREE.Material) {
  const setup = new THREE.Group();
  setup.position.set(-2.78, 0, 1.04);
  setup.rotation.y = -.09;
  room.add(setup);
  const purple = surface(0x796bb2, .67);
  const charcoal = surface(0x20304a, .76);
  const mint = surface(0x6ae1cf, .63);
  const peach = surface(0xf07c93, .62);
  block(setup, wood, [1.91, .13, .86], 0, .73);
  for (const x of [-.76, .76]) block(setup, wood, [.19, .66, .62], x, .34, 0);
  block(setup, charcoal, [1.28, .88, .61], -.20, 1.24, -.14).rotation.x = -.04;
  block(setup, purple, [1.39, .91, .11], -.20, 1.25, .20);
  block(setup, charcoal, [1.16, .71, .042], -.20, 1.27, .267);
  const pixels = paintedTexture(160, 110, (ctx) => {
    ctx.fillStyle = "#151f44";
    ctx.fillRect(0, 0, 160, 110);
    ctx.fillStyle = "#6e5487";
    ctx.fillRect(0, 83, 160, 27);
    ctx.fillStyle = "#ffcc79";
    ctx.fillRect(126, 13, 11, 11);
    ctx.fillStyle = "#222c5c";
    for (let i = 0; i < 11; i++) ctx.fillRect(i * 16, 51 + (i % 3) * 9, 13, 34);
    const ledges = [[8, 84, 122], [24, 64, 64], [80, 47, 66], [30, 29, 64]];
    ledges.forEach(([x, y, width], index) => {
      ctx.fillStyle = ["#e886a5", "#ad92ff", "#70edcf", "#ffd184"][index];
      ctx.fillRect(x, y, width, 5);
      ctx.fillStyle = "#332c57";
      for (let offset = 2; offset < width - 4; offset += 9) ctx.fillRect(x + offset, y + 3, 4, 2);
    });
    ctx.strokeStyle = "#b4ddfb";
    ctx.lineWidth = 2;
    for (const [x, y, bottom] of [[43, 65, 84], [85, 48, 65], [87, 30, 48]]) {
      ctx.strokeRect(x, y, 8, bottom - y);
      for (let step = y + 4; step < bottom; step += 5) ctx.fillRect(x, step, 9, 1);
    }
    for (const [x, y] of [[35, 21], [77, 19], [116, 39], [128, 39], [109, 76]]) {
      ctx.fillStyle = "#ffe7a0";
      ctx.fillRect(x, y, 4, 4);
      ctx.fillRect(x + 1, y - 1, 2, 6);
    }
    ctx.fillStyle = "#14203b40";
    for (let y = 0; y < 110; y += 3) ctx.fillRect(0, y, 160, 1);
  });
  pixels.magFilter = THREE.NearestFilter;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.06, .664), new THREE.MeshBasicMaterial({
    map: pixels, toneMapped: false,
  }));
  screen.position.set(-.20, 1.27, .293);
  setup.add(screen);
  block(setup, mint, [.055, .026, .025], .35, .857, .268);

  const controller = new THREE.Group();
  controller.position.set(.02, .815, .66);
  controller.rotation.y = .22;
  setup.add(controller);
  block(controller, mint, [.53, .080, .25]);
  block(controller, charcoal, [.11, .025, .049], -.13, .045);
  block(controller, charcoal, [.049, .027, .119], -.13, .045);
  for (const x of [.10, .18]) {
    const key = new THREE.Mesh(new THREE.CylinderGeometry(.032, .032, .028, 10), peach);
    key.position.set(x, .05, .012);
    controller.add(key);
  }
  const die = new THREE.Mesh(new THREE.IcosahedronGeometry(.173), surface(0xb268f9, .42, .20));
  die.position.set(.64, .941, .04);
  die.rotation.set(.4, .88, .25);
  setup.add(die);
  const lines = new THREE.LineSegments(new THREE.EdgesGeometry(die.geometry), new THREE.LineBasicMaterial({ color: 0xf0c4ff }));
  die.add(lines);
  for (const [x, color] of [[-.78, peach], [.39, mint]] as const) {
    block(setup, color, [.25, .048, .29], x, .805, .21).rotation.y = -.18;
    block(setup, charcoal, [.19, .009, .13], x, .836, .22).rotation.y = -.18;
  }

  const blueprint = paintedTexture(240, 180, (ctx) => {
    ctx.fillStyle = "#273f6c";
    ctx.fillRect(0, 0, 240, 180);
    ctx.strokeStyle = "#6fadd24c";
    for (let i = 10; i < 240; i += 12) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 180); ctx.stroke(); }
    for (let i = 6; i < 180; i += 12) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(240, i); ctx.stroke(); }
    ctx.strokeStyle = "#81eed8";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(44, 113); ctx.lineTo(111, 137); ctx.lineTo(199, 99);
    ctx.lineTo(129, 71); ctx.closePath();
    ctx.moveTo(44, 113); ctx.lineTo(44, 65); ctx.lineTo(129, 27); ctx.lineTo(199, 55); ctx.lineTo(199, 99);
    ctx.moveTo(129, 27); ctx.lineTo(129, 71);
    ctx.moveTo(111, 137); ctx.lineTo(111, 90); ctx.lineTo(44, 65);
    ctx.moveTo(111, 90); ctx.lineTo(199, 55); ctx.stroke();
    ctx.strokeStyle = "#f9b0d6";
    ctx.strokeRect(12, 12, 216, 156);
  });
  block(room, wood, [1.56, 1.22, .09], -3.91, 3.01, -3.28);
  const framedPlan = new THREE.Mesh(new THREE.PlaneGeometry(1.39, 1.04), new THREE.MeshBasicMaterial({ map: blueprint, toneMapped: false }));
  framedPlan.position.set(-3.91, 3.01, -3.22);
  room.add(framedPlan);

  const glow = new THREE.PointLight(0xa094fb, 6, 3.9, 1.8);
  glow.position.set(-2.95, 1.36, 1.57);
  room.add(glow);
}

export function buildRoom(scene: THREE.Scene, publicArcade: boolean) {
  const random = randomFrom(16);
  const room = new THREE.Group();
  scene.add(room);
  const wood = timber();
  const panel = surface(0x445683);
  const edge = surface(0x60432f);
  block(room, edge, [10.7, .21, 7.37], 0, -.16, -.10);
  for (let i = 0; i < 16; i++) {
    const plank = block(room, wood, [10.64, .08, .451], 0, -.032, -3.51 + i * .453);
    if (i % 2) plank.rotation.y = Math.PI;
  }
  block(room, panel, [10.73, 5.35, .17], 0, 2.6, -3.52);
  block(room, panel, [.15, 5.35, 3.70], -5.30, 2.6, -1.63);
  for (let i = 0; i < 18; i++) {
    block(room, edge, [.037, 5.19, .05], -5.10 + i * .60, 2.58, -3.405);
  }
  block(room, edge, [10.6, .18, .16], 0, .13, -3.34);
  block(room, edge, [10.6, .13, .16], 0, 1.33, -3.355);
  block(room, wood, [10.75, .14, .26], 0, 5.06, -3.37);
  block(room, wood, [.26, .14, 3.84], -5.26, 5.06, -1.62);
  const snow = windowScene(room, wood, publicArcade);

  // Bookcase and lamp have silhouettes legible from the opening camera.
  const shelf = new THREE.Group();
  shelf.position.set(4.38, .12, -3.03);
  room.add(shelf);
  block(shelf, edge, [1.57, 3.84, .17], 0, 1.91, -.23);
  for (const x of [-.79, .79]) block(shelf, wood, [.13, 3.84, .65], x, 1.91, 0);
  for (const y of [.05, 1.02, 1.95, 2.85, 3.83]) block(shelf, wood, [1.63, .10, .68], 0, y, 0);
  const bookColors = [0x793844, 0x6b7b55, 0xb17746, 0x365369, 0x9e774a, 0x3d5646].map((value) => surface(value));
  const brass = surface(0xc39552, .42, .54);
  for (let row = 0; row < 4; row++) {
    let x = -.69;
    for (let column = 0; column < 7; column++) {
      const width = .11 + random() * .10;
      const height = .43 + random() * .40;
      const position = x + width / 2;
      const y = .1 + row * .94 + height / 2;
      const color = bookColors[(column + row * 3) % bookColors.length];
      block(shelf, color, [width, height, .33], position, y, .14);
      block(shelf, brass, [width * .76, .016, .018], position, y + height * .29, .315);
      x += width + .021;
    }
  }
  block(room, wood, [1.18, .15, .9], -3.70, 1.01, -1.84);
  for (const dx of [-.47, .47]) for (const dz of [-.32, .32]) {
    block(room, wood, [.12, .94, .12], -3.70 + dx, .50, -1.84 + dz);
  }
  const lamp = new THREE.Group();
  lamp.position.set(-3.70, 1.10, -1.84);
  room.add(lamp);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(.057, .13, .76, 12), brass);
  post.position.y = .39;
  lamp.add(post);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.25, .49, .55, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xecc491, emissive: 0xff952d, emissiveIntensity: .41, roughness: .88, side: THREE.DoubleSide }));
  shade.position.y = .91;
  lamp.add(shade);
  const lampLight = new THREE.PointLight(0xffb16e, 27, 8, 1.8);
  lampLight.position.y = .70;
  lamp.add(lampLight);
  const treeLights = tree(room, random);
  const chair = new THREE.Group();
  chair.position.set(-4.03, 0, -.52);
  chair.rotation.y = .16;
  room.add(chair);
  const velvet = surface(0x8c3d67, .97);
  const cushion = surface(0x894f4c, .95);
  block(chair, velvet, [1.42, .25, 1.24], 0, .44);
  block(chair, cushion, [1.08, .23, 1.06], 0, .65, .025);
  block(chair, velvet, [1.37, 1.32, .21], 0, 1.02, -.49).rotation.x = -.09;
  for (const dx of [-.61, .61]) {
    block(chair, velvet, [.22, .47, 1.15], dx, .75, .035);
    for (const dz of [-.45, .43]) block(chair, wood, [.14, .32, .14], dx, .16, dz);
  }
  block(chair, surface(0xb08b58), [.56, .49, .16], -.18, 1.02, -.33).rotation.z = -.22;

  arcadeCorner(room, wood);

  const garland = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), surface(0x58784d), 53);
  const berries = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), surface(0xbc5340, .50), 18);
  const sprig = new THREE.Object3D();
  for (let i = 0; i < 53; i++) {
    const along = i / 52;
    const x = -4.65 + along * 8.89;
    const sag = Math.sin(along * 3.2 * Math.PI) * .15;
    const y = 4.58 + sag - random() * .08;
    sprig.position.set(x, y, -3.18 + random() * .11);
    sprig.scale.set(.13 + random() * .13, .13 + random() * .08, .12);
    sprig.rotation.z = Math.sin(i) * .59;
    sprig.updateMatrix();
    garland.setMatrixAt(i, sprig.matrix);
    if (i % 3 === 0) {
      sprig.position.set(x, y - .055, -3.01);
      sprig.scale.setScalar(.048);
      sprig.updateMatrix();
      berries.setMatrixAt(i / 3, sprig.matrix);
    }
  }
  room.add(garland, berries);

  const motesGeometry = new THREE.BufferGeometry();
  const motes = new Float32Array(108);
  for (let i = 0; i < motes.length; i += 3) {
    motes[i] = (random() - .5) * 10;
    motes[i + 1] = .4 + random() * 5.1;
    motes[i + 2] = -2.9 + random() * 6;
  }
  motesGeometry.setAttribute("position", new THREE.BufferAttribute(motes, 3));
  const motesMaterial = new THREE.PointsMaterial({
    color: 0xf9c78e, size: .024, transparent: true, opacity: .55, depthWrite: false,
  });
  room.add(new THREE.Points(motesGeometry, motesMaterial));

  const rug = paintedTexture(512, 400, (ctx) => {
    ctx.fillStyle = "#614871";
    ctx.fillRect(0, 0, 512, 400);
    for (const margin of [6, 15, 29, 36]) {
      ctx.strokeStyle = margin % 2 ? "#b4935e" : "#422b29";
      ctx.lineWidth = 3;
      ctx.strokeRect(margin, margin, 512 - margin * 2, 400 - margin * 2);
    }
    for (let x = 48; x < 480; x += 22) for (let y = 47; y < 366; y += 22) {
      ctx.strokeStyle = (x + y) % 3 ? "#d8ae6d47" : "#e8c89475";
      ctx.strokeRect(x, y, 5, 5);
    }
  });
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 4.65), new THREE.MeshStandardMaterial({ map: rug, roughness: 1 }));
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(.40, .019, 1.10);
  carpet.receiveShadow = true;
  room.add(carpet);

  for (const [x, z, width, shade] of [[2.65, .68, .59, 0xd85783], [3.48, .19, .77, 0x37a492], [1.63, .12, .46, 0xe3ae53]]) {
    block(room, surface(shade), [width, width * .69, width], x, width * .35, z).rotation.y = .32;
    block(room, brass, [width * .19, .013, width], x, width * .70, z).rotation.y = .32;
    block(room, brass, [width, .013, width * .19], x, width * .71, z).rotation.y = .32;
  }

  return {
    update(delta: number, clock: number) {
      snow(delta);
      treeLights.opacity = .82 + Math.sin(clock * 2.1) * .09 + Math.sin(clock * 3.31) * .06;
      lampLight.intensity = 25 + Math.sin(clock * 2.6) * 2;
      motesMaterial.opacity = .47 + Math.sin(clock * .92) * .10;
      if (delta > 0) {
        for (let i = 1; i < motes.length; i += 3) {
          motes[i] += delta * (.035 + (i % 7) * .008);
          if (motes[i] > 5.5) motes[i] = .4;
        }
        motesGeometry.attributes.position.needsUpdate = true;
      }
    },
  };
}
