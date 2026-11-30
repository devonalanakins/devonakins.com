import * as THREE from "three";
import { block, paintedTexture, randomFrom, surface } from "./diorama-room";

const clamp = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;
const ease = (start: number, end: number, t: number) => THREE.MathUtils.smootherstep(t, start, end);
const tau = Math.PI * 2;

function bookCover(publicArcade: boolean) {
  return paintedTexture(768, 960, (ctx) => {
    const tint = ctx.createLinearGradient(0, 0, 768, 960);
    tint.addColorStop(0, publicArcade ? "#364d72" : "#a5535c");
    tint.addColorStop(.47, publicArcade ? "#1e314e" : "#713441");
    tint.addColorStop(1, publicArcade ? "#0f1a30" : "#431b26");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 768, 960);
    const random = randomFrom(42);
    for (let i = 0; i < 15000; i++) {
      ctx.fillStyle = i % 2 ? "#ffffff14" : "#140a0c28";
      ctx.fillRect(random() * 768, random() * 960, 1 + random() * 3, 1 + random() * 2);
    }
    for (const inset of [42, 52, 78]) {
      ctx.strokeStyle = inset === 52 ? "#b180456b" : "#d9ac6d";
      ctx.lineWidth = inset === 42 ? 4.2 : 2;
      ctx.strokeRect(inset, inset, 768 - inset * 2, 960 - inset * 2);
    }
    for (const x of [100, 668]) for (const y of [105, 855]) {
      ctx.strokeStyle = "#cca266";
      ctx.beginPath();
      ctx.ellipse(x, y, 22, 9, -Math.PI / 4, 0, tau);
      ctx.ellipse(x, y, 22, 9, Math.PI / 4, 0, tau);
      ctx.stroke();
    }
    ctx.fillStyle = "#e7c18d";
    ctx.textAlign = "center";
    ctx.shadowBlur = 4;
    ctx.shadowColor = "#1f0b10";
    ctx.font = "36px Georgia";
    ctx.fillText("OUR", 384, 337);
    ctx.font = "99px Georgia";
    ctx.fillText("Adventure", 384, 465);
    ctx.font = "italic 106px Georgia";
    ctx.fillText("Book", 384, 583);
    if (publicArcade) {
      ctx.save();
      ctx.translate(384, 207);
      ctx.rotate(-.31);
      ctx.strokeStyle = "#d2a26b";
      for (const size of [29, 52, 83]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, size, size * .42, 0, 0, tau);
        ctx.stroke();
      }
      ctx.restore();
      ctx.font = "18px Georgia";
      ctx.fillText("M87", 384, 273);
    }
    ctx.font = "34px Georgia";
    ctx.fillText("CHRISTMAS ’93", 384, 771);
    ctx.beginPath();
    ctx.moveTo(300, 646);
    ctx.lineTo(359, 646);
    ctx.lineTo(384, 629);
    ctx.lineTo(409, 646);
    ctx.lineTo(468, 646);
    ctx.moveTo(359, 646);
    ctx.lineTo(384, 663);
    ctx.lineTo(409, 646);
    ctx.stroke();
  });
}

function buildBook(root: THREE.Group, publicArcade: boolean) {
  const book = new THREE.Group();
  root.add(book);
  const leather = surface(publicArcade ? 0x20304f : 0x743040, .69);
  const edge = surface(0xe2c69d, .83);
  const lining = surface(0xbc916b, .83);
  const gold = surface(0xbc8e56, .53, .45);
  block(book, leather, [1.94, .084, 2.30], 0, 0, 0);
  for (let i = 0; i < 11; i++) {
    block(book, i % 3 ? edge : lining, [1.78 - (i % 4) * .009, .016, 2.17], .023, .050 + i * .015, 0);
  }
  block(book, leather, [.11, .262, 2.31], -.927, .096, 0);
  for (const z of [-.82, -.46, .57, .89]) {
    block(book, gold, [.118, .264, .025], -.931, .105, z);
  }
  const cover = new THREE.Group();
  cover.position.set(-.94, .222, 0);
  book.add(cover);
  const skin = new THREE.MeshStandardMaterial({ color: 0xffffff, map: bookCover(publicArcade), roughness: .76 });
  // BoxGeometry orders +X, -X, +Y, -Y, +Z, -Z.
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.94, .067, 2.30),
    [leather, leather, skin, leather, leather, leather]);
  top.position.x = .94;
  top.castShadow = true;
  cover.add(top);
  return { book, cover };
}

export function buildGift(scene: THREE.Scene, publicArcade: boolean) {
  const root = new THREE.Group();
  root.position.set(.26, 0, 2.03);
  root.rotation.y = -.11;
  scene.add(root);
  const random = randomFrom(441);
  const paper = paintedTexture(192, 192, (ctx) => {
    ctx.fillStyle = "#833e45";
    ctx.fillRect(0, 0, 192, 192);
    for (let x = 0; x < 192; x += 24) for (let y = 0; y < 192; y += 24) {
      ctx.strokeStyle = "#e2b77986";
      ctx.beginPath();
      const dx = x + 12;
      const dy = y + 12;
      ctx.moveTo(dx - 4, dy); ctx.lineTo(dx + 4, dy);
      ctx.moveTo(dx, dy - 4); ctx.lineTo(dx, dy + 4);
      ctx.stroke();
    }
    for (let i = 0; i < 770; i++) {
      ctx.fillStyle = i % 2 ? "#51273370" : "#da9a842c";
      ctx.fillRect(random() * 192, random() * 192, 1, 1.4);
    }
  });
  const red = new THREE.MeshStandardMaterial({ color: 0xe1ae9c, map: paper, roughness: .8 });
  const foldMaterial = surface(0xc5a185, .91);
  const ribbon = surface(0xd6ae65, .39, .37);

  block(root, red, [1.80, .12, 1.54], 0, .06);
  block(root, foldMaterial, [1.43, .055, 1.23], 0, .133);
  const flaps: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const side = new THREE.Group();
    side.rotation.y = i * Math.PI / 2;
    root.add(side);
    const hinge = new THREE.Group();
    const short = i % 2 !== 0;
    hinge.position.set(0, .12, short ? .825 : .71);
    side.add(hinge);
    block(hinge, red, [short ? 1.48 : 1.78, .79, .091], 0, .395, .031);
    block(hinge, ribbon, [.22, .79, .018], 0, .395, .086);
    block(hinge, foldMaterial, [short ? 1.48 : 1.78, .014, .095], 0, .791, .027);
    flaps.push(hinge);
  }

  const lid = new THREE.Group();
  lid.position.y = .923;
  root.add(lid);
  block(lid, red, [1.94, .161, 1.65]);
  block(lid, ribbon, [.23, .168, 1.655]);
  block(lid, ribbon, [1.945, .172, .25]);
  const bow = new THREE.Group();
  bow.position.set(0, 1.02, 0);
  root.add(bow);
  for (const direction of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(.23, .036, 8, 26), ribbon);
    loop.rotation.set(-.35, 0, direction * .35);
    loop.scale.set(1.12, .61, 1);
    loop.position.set(direction * .21, .13, 0);
    bow.add(loop);
    block(bow, ribbon, [.32, .025, .084], direction * .19, .022, .10).rotation.y = direction * .45;
  }
  block(bow, ribbon, [.137, .103, .15], 0, .050);

  const { book, cover } = buildBook(root, publicArcade);
  const dustGeometry = new THREE.BufferGeometry();
  const dust = new Float32Array(82 * 3);
  const paths = Array.from({ length: 82 }, () => ({
    angle: random() * tau, spread: .43 + random() * 2.45, lift: .88 + random() * 2.1,
  }));
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dustMaterial = new THREE.PointsMaterial({ color: 0xffd49b, size: .051, depthWrite: false,
    transparent: true, blending: THREE.AdditiveBlending });
  const stars = new THREE.Points(dustGeometry, dustMaterial);
  stars.frustumCulled = false;
  root.add(stars);

  return {
    update(t: number, clock: number) {
      const pull = ease(.05, .38, t);
      const tearing = ease(.24, .64, t);
      bow.position.set(pull * 1.45, 1.02 + Math.sin(pull * Math.PI) * .50, pull * .66);
      bow.rotation.z = -1.4 * pull;
      bow.scale.setScalar(1 - pull * .46);
      lid.position.set(-tearing * .92, .923 + Math.sin(tearing * Math.PI) * 1.05 - tearing * .66, tearing * .79);
      lid.rotation.set(.95 * tearing, -.15 * tearing, 1.25 * tearing);
      for (const [index, flap] of flaps.entries()) flap.rotation.x = ease(.22 + index * .024, .63 + index * .028, t) * 1.35;

      const lift = ease(.40, .76, t);
      const open = ease(.754, .913, t);
      book.visible = t > .40;
      book.position.set(.14 * open, .25 + lift * 1.92 + Math.sin(clock * 3) * .024 * lift, -.04 + lift * .63);
      book.rotation.set(mix(.10, 1.26, lift) - open * .23, -.23 + lift * .13, -.12 + lift * .15);
      book.scale.setScalar(.33 + lift * .65);
      cover.rotation.z = open * 2.34;

      const burst = clamp((t - .35) / .55, 0, 1);
      stars.visible = burst > 0 && burst < 1;
      dustMaterial.opacity = Math.sin(burst * Math.PI) * .9;
      for (const [i, ray] of paths.entries()) {
        const distance = Math.pow(burst, .64) * ray.spread;
        dust[i * 3] = Math.cos(ray.angle) * distance;
        dust[i * 3 + 1] = .68 + ray.lift * burst * 2.5 - 1.33 * burst * burst;
        dust[i * 3 + 2] = Math.sin(ray.angle) * distance;
      }
      dustGeometry.attributes.position.needsUpdate = true;
    },
  };
}
