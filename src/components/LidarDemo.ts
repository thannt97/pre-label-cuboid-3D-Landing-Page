// Demo 3D LiDAR: point cloud theo frame và hai lớp cuboid tính sẵn.
// Chỉ được nạp động từ LidarDemo.astro khi khung demo vào màn hình, để Three.js nằm trong chunk riêng.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

type Layer = 'gt' | 'tool';

interface Box {
  track: string;
  label: string;
  c: [number, number, number];
  r: number;
  s: [number, number, number];
}

interface BoxFile {
  source: Layer;
  frameCount: number;
  frames: Box[][];
}

export interface DemoElements {
  root: HTMLElement;
  stage: HTMLElement;
  preview: HTMLElement;
  status: HTMLElement;
  play: HTMLButtonElement;
  frame: HTMLElement;
  toggle: HTMLButtonElement;
  layerButtons: Record<Layer, HTMLButtonElement>;
  caption: HTMLElement;
  captions: Record<Layer, string>;
}

// Nhãn nuScenes (scripts/export_nuscenes_demo.py); cùng màu với ảnh preview.
const LABEL_COLORS: Record<string, number> = {
  car: 0x22d3ee,
  truck: 0xf59e0b,
  bus: 0xfb923c,
  trailer: 0xeab308,
  construction_vehicle: 0xfacc15,
  pedestrian: 0xf472b6,
  motorcycle: 0x4ade80,
  bicycle: 0x86efac,
  barrier: 0x94a3b8,
  traffic_cone: 0xf87171,
};
// Keyframe nuScenes cách nhau 0,5 s.
const FRAME_MS = 500;

/** points.bin: Uint32 số frame, Uint32 số điểm mỗi frame, rồi Int16 x,y,z (cm). */
function parsePoints(buf: ArrayBuffer): Float32Array[] {
  const view = new DataView(buf);
  const frameCount = view.getUint32(0, true);
  const counts = Array.from({ length: frameCount }, (_, i) => view.getUint32(4 + i * 4, true));
  let offset = 4 * (1 + frameCount);
  return counts.map((n) => {
    const ints = new Int16Array(buf, offset, n * 3);
    offset += n * 3 * 2;
    return Float32Array.from(ints, (v) => v / 100);
  });
}

function heightColors(positions: Float32Array, zMin: number, zMax: number): Float32Array {
  const colors = new Float32Array(positions.length);
  const low = new THREE.Color(0x1e3a5f);
  const high = new THREE.Color(0xa5f3fc);
  const tmp = new THREE.Color();
  for (let i = 0; i < positions.length; i += 3) {
    const t = Math.min(1, Math.max(0, (positions[i + 2] - zMin) / (zMax - zMin || 1)));
    tmp.lerpColors(low, high, t);
    colors[i] = tmp.r;
    colors[i + 1] = tmp.g;
    colors[i + 2] = tmp.b;
  }
  return colors;
}

async function fetchBoxes(url: string): Promise<BoxFile | null> {
  const res = await fetch(url);
  if (!res.ok) return null;
  return (await res.json()) as BoxFile;
}

export async function startDemo(el: DemoElements): Promise<void> {
  const [pointsRes, gt, tool] = await Promise.all([
    fetch('/demo/points.bin'),
    fetchBoxes('/demo/boxes-gt.json'),
    fetchBoxes('/demo/boxes-tool.json'),
  ]);
  if (!pointsRes.ok || !gt || !tool) throw new Error('Thiếu dữ liệu demo');
  const frames = parsePoints(await pointsRes.arrayBuffer());
  const layers: Record<Layer, BoxFile> = { gt, tool };

  // Cảnh: LiDAR dùng z hướng lên, Three.js dùng y hướng lên → xoay cả nhóm −90° quanh X.
  const scene = new THREE.Scene();
  const world = new THREE.Group();
  world.rotation.x = -Math.PI / 2;
  scene.add(world);

  let zMin = Infinity;
  let zMax = -Infinity;
  for (const f of frames) {
    for (let i = 2; i < f.length; i += 3) {
      if (f[i] < zMin) zMin = f[i];
      if (f[i] > zMax) zMax = f[i];
    }
  }

  const pointMaterial = new THREE.PointsMaterial({ size: 0.12, vertexColors: true, sizeAttenuation: true });
  const clouds = frames.map((positions) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(heightColors(positions, zMin, zMax), 3));
    const cloud = new THREE.Points(geometry, pointMaterial);
    cloud.visible = false;
    world.add(cloud);
    return cloud;
  });

  const boxEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
  const boxMaterials = new Map<string, THREE.LineBasicMaterial>();
  const materialFor = (label: string) => {
    let m = boxMaterials.get(label);
    if (!m) {
      m = new THREE.LineBasicMaterial({ color: LABEL_COLORS[label] ?? 0xe2e8f0 });
      boxMaterials.set(label, m);
    }
    return m;
  };
  const boxGroup = new THREE.Group();
  world.add(boxGroup);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x020617, 1);
  renderer.domElement.className = 'block h-full w-full touch-none';
  el.stage.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.5, 500);
  camera.position.set(0, 55, 60);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxDistance = 180;
  controls.minDistance = 5;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.target.set(0, 0, 0);
  controls.update();

  let frame = 0;
  let layer: Layer = 'tool';
  let showBoxes = true;
  let playing = true;
  let timer: number | undefined;
  let visible = true;
  let needsRender = true;
  let looping = false;

  const renderBoxes = () => {
    boxGroup.clear();
    const boxes = layers[layer].frames[frame] ?? [];
    for (const b of boxes) {
      const line = new THREE.LineSegments(boxEdges, materialFor(b.label));
      line.position.set(b.c[0], b.c[1], b.c[2]);
      line.scale.set(b.s[0], b.s[1], b.s[2]);
      line.rotation.z = b.r;
      boxGroup.add(line);
    }
    boxGroup.visible = showBoxes;
  };

  const showFrame = (n: number) => {
    clouds[frame].visible = false;
    frame = n;
    clouds[frame].visible = true;
    el.frame.textContent = `Frame ${frame + 1}/${frames.length}`;
    renderBoxes();
    needsRender = true;
  };

  const setPlaying = (on: boolean) => {
    playing = on;
    el.play.textContent = on ? 'Dừng' : 'Phát';
    el.play.setAttribute('aria-pressed', String(on));
    window.clearInterval(timer);
    if (on) timer = window.setInterval(() => {
      if (visible) showFrame((frame + 1) % frames.length);
    }, FRAME_MS);
  };

  const setLayer = (next: Layer) => {
    layer = next;
    for (const key of ['tool', 'gt'] as Layer[]) {
      el.layerButtons[key].setAttribute('aria-pressed', String(key === layer));
    }
    el.caption.textContent = el.captions[layer];
    renderBoxes();
    needsRender = true;
  };

  el.play.addEventListener('click', () => setPlaying(!playing));
  el.toggle.addEventListener('click', () => {
    showBoxes = !showBoxes;
    boxGroup.visible = showBoxes;
    el.toggle.setAttribute('aria-pressed', String(showBoxes));
    el.toggle.textContent = showBoxes ? 'Ẩn cuboid' : 'Hiện cuboid';
    needsRender = true;
  });
  el.layerButtons.tool.addEventListener('click', () => setLayer('tool'));
  el.layerButtons.gt.addEventListener('click', () => setLayer('gt'));
  controls.addEventListener('change', () => (needsRender = true));

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el.stage;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    needsRender = true;
  };
  new ResizeObserver(resize).observe(el.stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) startLoop();
  }).observe(el.root);

  function startLoop() {
    if (looping) return;
    looping = true;
    requestAnimationFrame(loop);
  }

  function loop() {
    if (!visible) {
      looping = false;
      return;
    }
    controls.update();
    if (needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
    }
    requestAnimationFrame(loop);
  }

  resize();
  showFrame(0);
  setLayer('tool');
  setPlaying(true);
  el.preview.hidden = true;
  el.play.disabled = false;
  el.toggle.disabled = false;
  el.layerButtons.tool.disabled = false;
  el.layerButtons.gt.disabled = false;
  startLoop();
}
