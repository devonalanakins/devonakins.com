import {
  AmbientLight, BufferGeometry, DirectionalLight, Float32BufferAttribute, IcosahedronGeometry,
  InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshLambertMaterial, Object3D, OrthographicCamera,
  PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from "three";

function lines(scene, positions, color, opacity = 1) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  const material = new LineBasicMaterial({color, opacity, transparent: opacity < 1});
  const mesh = new LineSegments(geometry, material);
  scene.add(mesh);
  return mesh;
}

function geometryForHero(scene) {
  const edges = [];
  const nodes = [];
  for (let z = -2; z <= 2; z++) {
    for (let y = -2; y <= 2; y++) {
      for (let x = -2; x <= 2; x++) {
        nodes.push([x, y, z]);
        if (x < 2) edges.push(x, y, z, x + 1, y, z);
        if (y < 2) edges.push(x, y, z, x, y + 1, z);
        if (z < 2) edges.push(x, y, z, x, y, z + 1);
      }
    }
  }
  lines(scene, edges, 0x73c2be, .4);
  const geometry = new IcosahedronGeometry(.065, 1);
  const material = new MeshLambertMaterial({color: 0x8ddbce, emissive: 0x234e45});
  const mesh = new InstancedMesh(geometry, material, nodes.length);
  const template = new Object3D();
  nodes.forEach(([x, y, z], index) => {
    template.position.set(x, y, z);
    template.updateMatrix();
    mesh.setMatrixAt(index, template.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  for (const position of [[0, 0, 2], [2, -2, 1], [1, 2, -1]]) {
    const accent = new Mesh(geometry, new MeshLambertMaterial({color: 0xf5c17f, emissive: 0x7f4a26}));
    accent.position.set(...position);
    accent.scale.setScalar(1.9);
    scene.add(accent);
  }
}

function geometryForResearch(scene) {
  const grid = [];
  for (let x = -12; x <= 12; x++) grid.push(x, -8, 0, x, 8, 0);
  for (let y = -8; y <= 8; y++) grid.push(-12.6, y, 0, 12.6, y, 0);
  lines(scene, grid, 0x72959c, .34);
  lines(scene, [-12.6, 0, 0, 12.6, 0, 0, 0, -8, 0, 0, 8, 0], 0x97bcc3, .7);
  const cell = lines(scene, new Float32Array(24), 0xf0be7c);
  const basis = lines(scene, new Float32Array(12), 0xc5ead9);
  const nodes = new InstancedMesh(new IcosahedronGeometry(.17, 1),
    new MeshLambertMaterial({color: 0x9fdbd0, emissive: 0x29534c}), 128);
  nodes.frustumCulled = false;
  scene.add(nodes);
  const template = new Object3D();
  function updateLines(mesh, positions) {
    const attribute = mesh.geometry.attributes.position;
    attribute.array.set(positions);
    attribute.needsUpdate = true;
    mesh.geometry.computeBoundingSphere();
  }
  const onPlane = ([x, y]) => [x, y, 0];
  return model => {
    const vertices = model.vertices.map(onPlane);
    updateLines(cell, vertices.flatMap((vertex, index) => [...vertex, ...vertices[(index + 1) % 4]]));
    updateLines(basis, [...vertices[0], ...vertices[1], ...vertices[0], ...vertices[3]]);
    nodes.count = model.coordinates.length;
    model.coordinates.forEach(([x, y], index) => {
      template.position.set(x, y, 0);
      template.updateMatrix();
      nodes.setMatrixAt(index, template.matrix);
    });
    nodes.instanceMatrix.needsUpdate = true;
  };
}

export function createRenderer(kind, model) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {alpha: true, antialias: true, powerPreference: "low-power"});
  if (!context) throw new Error("WebGL2 is unavailable");
  const scene = new Scene();
  let renderer;
  function dispose() {
    const resources = new Set();
    scene.traverse(object => {
      if (object.geometry) resources.add(object.geometry);
      if (object.material) resources.add(object.material);
      if (object.isInstancedMesh) object.dispose();
    });
    resources.forEach(resource => resource.dispose());
    scene.clear();
    renderer?.dispose();
    context.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  }
  try {
    renderer = new WebGLRenderer({canvas, context, alpha: true, antialias: true});
    renderer.setClearColor(0x080f1c, 0);
    const research = kind === "research";
    const camera = new PerspectiveCamera(39, 1, .1, 220);
    const plan = new OrthographicCamera(-14, 14, 9, -9, .1, 220);
    plan.position.z = 40;
    const light = new DirectionalLight(0xf8d5a1, 1.9);
    light.position.set(1, 3, 7);
    scene.add(new AmbientLight(0xb5e9f4, 1.25), light);
    const update = research ? geometryForResearch(scene) : null;
    if (update) update(model);
    else geometryForHero(scene);
    const target = new Vector3(0, 0, 0);
    let size = [];
    function draw(view, width, height, pixelRatio) {
      if (size[0] !== width || size[1] !== height || size[2] !== pixelRatio) {
        size = [width, height, pixelRatio];
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      if (view.plan) {
        // The same 560 × 364 view box as the static plot, fitted without stretching.
        const scale = Math.max(280 / 21 / camera.aspect, 182 / 21) / view.zoom;
        plan.left = -scale * camera.aspect;
        plan.right = -plan.left;
        plan.bottom = -scale;
        plan.top = scale;
        plan.updateProjectionMatrix();
        renderer.render(scene, plan);
      } else {
        const distance = (research ? 37 : 10.75) / Math.min(1, camera.aspect * 1.24) / view.zoom;
        const h = distance * Math.cos(view.pitch);
        camera.position.set(h * Math.sin(view.yaw), distance * Math.sin(view.pitch), h * Math.cos(view.yaw));
        camera.lookAt(target);
        renderer.render(scene, camera);
      }
      if (context.isContextLost()) throw new Error("The spatial context was lost");
    }
    return {canvas, draw, update, dispose};
  } catch (error) {
    dispose();
    throw error;
  }
}
