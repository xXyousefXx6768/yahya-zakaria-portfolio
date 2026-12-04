import gsap from 'gsap';
import {
  ACESFilmicToneMapping, AmbientLight, Box3, BoxGeometry, CatmullRomCurve3, CircleGeometry, CylinderGeometry, DirectionalLight,
  DoubleSide, ExtrudeGeometry, Group, Mesh, OctahedronGeometry,
  OrthographicCamera, PlaneGeometry, Scene, Shape, SphereGeometry, TorusGeometry,
  TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import {brandMaterial as material, disposeBrandSurfaces, studioEnvironment} from './brandSurfaces';

const width = 272;
const height = 162;
const slots = new Map();
let runtime;

function part(group, geometry, paint, x = 0, y = 0, z = 0) {
  const object = new Mesh(geometry, paint);
  object.position.set(x, y, z);
  group.add(object);
  return object;
}

function wedding(group, veil) {
  const silver = material('#e0d7ca', .81, 'steel', .25);
  const gold = material('#d9a95d', .79, 'gold', .25);
  const band = part(group, new TorusGeometry(.47, .074, 10, 40), gold, veil ? 0 : -.31, veil ? .28 : .06);
  band.rotation.set(.28, .61, -.33);
  if (!veil) {
    part(group, new TorusGeometry(.49, .082, 10, 40), silver, .28, -.09, .1).rotation.set(-.4, -.67, .25);
    return;
  }
  const fabric = new PlaneGeometry(1.23, 1.08, 15, 15);
  const vertices = fabric.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    vertices.setXYZ(i, x * (.78 - y * .31), y, .2 * Math.sin(x * 13 + y * 2) - y * .14);
  }
  fabric.computeVertexNormals();
  const lace = material('#f1dfcd', .06, 'lace', .65);
  lace.side = DoubleSide;
  part(group, fabric, lace, 0, -.23, -.23);
  const detail = new SphereGeometry(.045, 8, 6);
  for (let i = -2; i <= 2; i++) part(group, detail, silver, i * .12, .68 - i * i * .014, .02);
}

function pizza(group, slice) {
  const shape = new Shape();
  const radius = .66;
  const start = slice ? -.58 : .31;
  const end = slice ? .93 : Math.PI * 2 - .31;
  shape.moveTo(0, 0);
  for (let i = 0; i <= 30; i++) {
    const angle = start + (end - start) * i / 30;
    shape.lineTo(radius * Math.cos(angle), radius * Math.sin(angle));
  }
  shape.closePath();
  const dough = material('#d99a59', .03, 'bread', .85);
  const cheese = material('#eaab56', .03, 'cheese', .73);
  const topping = material('#bd5737', .02, 'grain', .62);
  const board = new Group();
  board.position.x = slice ? -.25 : 0;
  board.rotation.set(-.43, 0, .13);
  group.add(board);
  const pizzaBase = new ExtrudeGeometry(shape, {depth: .085, steps: 1, bevelEnabled: true, bevelSegments: 1, bevelSize: .022, bevelThickness: .022});
  part(board, pizzaBase, [cheese, dough]);
  const edge = new TorusGeometry(radius - .035, .046, 8, 28, end - start);
  part(board, edge, dough, 0, 0, .093).rotation.z = start;
  const disk = new CircleGeometry(.083, 13);
  const dots = slice ? [[.29, .025],[.46, .13],[.39, -.18],[.54,.01]]
    : [[-.33,-.2],[-.3,.26],[.02,.4],[.25,.24],[.13,-.36],[-.4,.08],[-.07,-.12]];
  dots.forEach(([x,y]) => part(board, disk, topping, x, y, .116));
  const olive = new TorusGeometry(.036, .014, 6, 11);
  const olivePaint = material('#515238', .08, 'grain', .58);
  const olives = slice ? [[.28,.22],[.41,-.08],[.54,.21]] : [[.01,-.39],[.14,.22],[-.26,.36],[-.35,-.38],[.30,-.02]];
  olives.forEach(([x,y]) => part(board, olive, olivePaint, x, y, .117));
}

function sandwich(group, skewers) {
  const meat = material('#b17355', .04, 'grill', .73);
  const bread = material('#e1a563', .03, 'bread', .82);
  if (skewers) {
    const steel = material('#cec4b7', .63, 'steel', .30);
    part(group, new CylinderGeometry(.63, .51, .085, 26), steel, 0, -.34).rotation.x = .17;
    for (const z of [-.17, .17]) {
      const stick = part(group, new CylinderGeometry(.022, .022, 1.45, 7), bread, 0, -.11, z);
      stick.rotation.z = Math.PI * .5;
      for (let i = -1; i <= 1; i++) {
        part(group, new BoxGeometry(.22,.20,.23), meat, i * .26, -.08, z).rotation.set(.2 * i,.3,.22);
      }
    }
    return;
  }
  part(group, new SphereGeometry(.57, 26, 12, 0, Math.PI * 2, 0, Math.PI * .51), bread, 0, .045).scale.y = .48;
  const sesame = new SphereGeometry(.032, 8, 6);
  const seed = material('#f8dfa2', .03, 'grain', .63);
  for (let i = 0; i < 12; i++) {
    const angle = i * 2.39996;
    const radius = .12 + i * .028;
    const y = .045 + Math.sqrt(.57 ** 2 - radius ** 2) * .48;
    part(group, sesame, seed, Math.cos(angle) * radius, y, Math.sin(angle) * radius).scale.set(1.35,.39,.81);
  }
  part(group, new CylinderGeometry(.58, .54, .095, 24), meat, 0, .003);
  part(group, new TorusGeometry(.49, .057, 7, 29), material('#9da274'), 0, -.066).rotation.x = Math.PI * .5;
  part(group, new CylinderGeometry(.53, .45, .11, 24), bread, 0, -.15);
}

function drink(group) {
  const cup = material('#ffffff', .34, 'can', .38);
  const silver = material('#dce3e0', .84, 'steel', .24);
  part(group, new CylinderGeometry(.29, .26, .94, 22), cup, 0, -.02);
  part(group, new CylinderGeometry(.306, .306, .041, 22), silver, 0, .46);
  part(group, new CylinderGeometry(.269,.269,.034,22), silver, 0, -.49);
  part(group, new TorusGeometry(.062, .021, 7, 16), silver, .02, .483).rotation.x = Math.PI * .5;
  part(group, new CylinderGeometry(.21, .21, .055, 19), material('#c5a073'), .41, -.29, .06).rotation.set(.52,.14,-.3);
}

function jewelry(group) {
  const gold = material('#e2b367', .82, 'gold', .23);
  part(group, new TorusGeometry(.48, .086, 10, 38), gold, 0, -.09).rotation.set(.14,.17,.38);
  part(group, new CylinderGeometry(.154,.109,.117, 10), gold, 0, .48);
  part(group, new OctahedronGeometry(.221), material('#e4edf5', .7, undefined, .14), 0, .64).rotation.z = .3;
}

function apparel(group, hanger) {
  const shape = new Shape();
  const outline = [[-.22,.52],[-.5,.41],[-.71,.17],[-.47,-.04],[-.35,.06],[-.35,-.52],[.35,-.52],
    [.35,.06],[.47,-.04],[.71,.17],[.5,.41],[.22,.52],[.13,.39],[0,.35],[-.13,.39]];
  outline.forEach(([x,y], i) => i === 0 ? shape.moveTo(x,y) : shape.lineTo(x,y));
  shape.closePath();
  part(group, new ExtrudeGeometry(shape, {depth:.1, bevelEnabled:true, bevelThickness:.025, bevelSize:.022, bevelSegments:1}), material(hanger ? '#819e9f' : '#ae846d', .03, 'fabric', .79), 0, -.025);
  const thread = material(hanger ? '#d4d9cf' : '#e5c6a5', .06, 'fabric', .66);
  const neck = new CatmullRomCurve3([[.21,.522,.129],[.13,.401,.129],[0,.352,.129],[-.13,.401,.129],[-.21,.522,.129]].map(point => new Vector3(...point)));
  part(group, new TubeGeometry(neck, 14,.017,5), thread);
  part(group, new BoxGeometry(.132,.114,.015), thread, .15,.08,.112);
  if (hanger) {
    const hook = new CatmullRomCurve3([[.1,.68,0],[.085,.78,0],[-.06,.78,0],[-.085,.66,0],[0,.57,0]].map(point => new Vector3(...point)));
    part(group, new TubeGeometry(hook, 12,.025,6), material('#d7d9d4', .55));
  }
}

const objects = {
  'wedding-editorial': group => wedding(group, false),
  'bridal-portraits': group => wedding(group, true),
  'el-sharkawy': group => sandwich(group, false),
  'over-pizza': group => pizza(group, true),
  'pizza-and-sides': group => pizza(group, false),
  eskimo: drink,
  'oriental-food': group => sandwich(group, true),
  jewelry,
  fashion: group => apparel(group, false),
  'clothes-outlet': group => apparel(group, true),
};

function disposeScene(scene) {
  const resources = new Set();
  scene.traverse(object => {
    if (object.geometry) resources.add(object.geometry);
    if (Array.isArray(object.material)) object.material.forEach(item => resources.add(item));
    else if (object.material) resources.add(object.material);
  });
  resources.forEach(resource => resource.dispose());
}

function build(item) {
  const scene = new Scene();
  const sculpture = new Group();
  const artwork = new Group();
  objects[item.kind](artwork);
  const bounds = new Box3().setFromObject(artwork);
  const size = bounds.getSize(new Vector3());
  artwork.position.sub(bounds.getCenter(new Vector3()));
  sculpture.add(artwork);
  scene.environment = studioEnvironment();
  scene.environmentIntensity = .92;
  scene.add(sculpture, new AmbientLight('#faf2e7', .62));
  const front = new DirectionalLight('#ffffff', 2.35);
  front.position.set(-2, 3, 4);
  const back = new DirectionalLight('#aeb5c4', 1.35);
  back.position.set(1, 0, -3);
  scene.add(front, back);
  const halfHeight = Math.max(size.y * .66, Math.hypot(size.x, size.z) * .43, .42);
  const halfWidth = halfHeight * width / height;
  const camera = new OrthographicCamera(-halfWidth, halfWidth, halfHeight, -halfHeight, .1, 10);
  camera.position.set(0, .11, 4);
  camera.lookAt(0, 0, 0);
  sculpture.rotation.set(.11, -.48, -.1);
  const rotation = gsap.to(sculpture.rotation, {y: '-=' + Math.PI * 2, duration: 9, repeat: -1, ease: 'none', paused: true});
  Object.assign(item, {scene, camera, rotation});
}

function setup() {
  let renderer;
  try {
    renderer = new WebGLRenderer({alpha: true, antialias: true, powerPreference: 'low-power'});
  } catch {
    return null;
  }
  renderer.setSize(width, height);
  renderer.toneMapping = ACESFilmicToneMapping;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0;

  function draw(item) {
    if (!item.scene) build(item);
    renderer.render(item.scene, item.camera);
    item.paint.clearRect(0, 0, width, height);
    item.paint.drawImage(renderer.domElement, 0, 0);
    item.host.dataset.symbolReady = 'true';
  }

  function tick(time) {
    if (time - last < .042) return;
    last = time;
    slots.forEach(item => { if (item.visible) draw(item); });
  }

  function sync() {
    gsap.ticker.remove(tick);
    let running = false;
    slots.forEach(item => {
      if (item.visible && !document.hidden) {
        draw(item);
        if (!motion.matches) {
          item.rotation.play();
          running = true;
        } else item.rotation.pause();
      } else item.rotation?.pause();
    });
    if (running) gsap.ticker.add(tick);
  }

  const visibility = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      const item = slots.get(target);
      if (item) item.visible = isIntersecting;
    });
    sync();
  }, {threshold: .32});

  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  return {visibility, sync, stop() {
    gsap.ticker.remove(tick);
    visibility.disconnect();
    document.removeEventListener('visibilitychange', sync);
    motion.removeEventListener('change', sync);
    disposeBrandSurfaces();
    renderer.dispose();
    renderer.forceContextLoss();
  }};
}

export function mountBrandSymbol(host, kind) {
  if (!objects[kind]) return undefined;
  runtime ??= setup() || false;
  if (!runtime) return undefined;
  const canvas = host.querySelector('canvas');
  const paint = canvas.getContext('2d');
  if (!paint) return undefined;
  const item = {host, kind, paint, visible: false};
  slots.set(host, item);
  runtime.visibility.observe(host);
  return () => {
    runtime.visibility.unobserve(host);
    item.rotation?.kill();
    if (item.scene) disposeScene(item.scene);
    slots.delete(host);
    delete host.dataset.symbolReady;
    if (slots.size) runtime.sync();
    else { runtime.stop(); runtime = undefined; }
  };
}
