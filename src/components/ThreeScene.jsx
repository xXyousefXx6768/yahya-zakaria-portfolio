import React, {useEffect, useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {
  AdditiveBlending, AmbientLight, BackSide, BufferGeometry, DirectionalLight, Float32BufferAttribute,
  Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, Points, PointsMaterial,
  Scene, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
} from 'three';

const vertex = `
  varying vec3 n;
  varying vec3 point;
  varying vec3 eye;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position,1.0);
    n = normalize(normalMatrix * normal);
    eye = vec3(0.,0.,1.);
    point = position;
    gl_Position = projectionMatrix * mv;
  }
`;

const surface = `
  varying vec3 n;
  varying vec3 point;
  varying vec3 eye;
  uniform float phase;
  float hash(vec3 p){return fract(sin(dot(p,vec3(41.3,93.9,137.4)))*17342.53);}
  float noise(vec3 p) {
    vec3 j=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(mix(hash(j),hash(j+vec3(1,0,0)),f.x),mix(hash(j+vec3(0,1,0)),hash(j+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(j+vec3(0,0,1)),hash(j+vec3(1,0,1)),f.x),mix(hash(j+vec3(0,1,1)),hash(j+vec3(1,1,1)),f.x),f.y),f.z);
  }
  void main(){
    vec3 unit = normalize(n);
    vec3 p = normalize(point);
    float angle = atan(unit.y,unit.x);
    float shimmer = 0.32 + 0.55 * pow(0.5 + 0.5 * cos(angle - phase), 3.0);
    float facing = max(0.,dot(unit,eye));
    float rim = pow(1.-facing,5.3);
    float moon = noise(p*6. + noise(p*3.)*1.9)*0.64 + noise(p*29.)*.25 + noise(p*98.)*.11;
    float contours = .5+.5*sin(moon*18. + p.y*2.);
    float soil = mix(.028,.158,moon*.72+contours*.16);
    vec3 oblique = normalize(vec3(.8,.45,-.35));
    float shaded = .40 + .66*pow(max(0.,dot(unit,oblique)),1.7);
    float silver = mix(.54,1.,shimmer);
    gl_FragColor = vec4(vec3(soil*shaded + silver * rim * (.44 + shimmer*.56)),1.);
  }
`;

const atmosphere = `
  varying vec3 n;
  varying vec3 eye;
  uniform float phase;
  void main(){
    vec3 unit = normalize(n);
    float facing = abs(dot(unit,eye));
    float angle = atan(unit.y,unit.x);
    float impulse = pow(.5+.5*cos(angle-phase),2.4);
    float glow = pow(1.-facing,6.)*smoothstep(.0,.19,facing)*(.23+.56*impulse);
    gl_FragColor = vec4(mix(vec3(.59),vec3(1.),impulse),glow);
  }
`;

function makePlanet(group, mobile) {
  const uniforms = {phase: {value: 0}};
  const geometry = new SphereGeometry(1.23, mobile ? 40 : 64, mobile ? 24 : 40);
  const face = new Mesh(geometry, new ShaderMaterial({vertexShader: vertex, fragmentShader: surface, uniforms}));
  const glow = new Mesh(geometry, new ShaderMaterial({
    vertexShader: vertex, fragmentShader: atmosphere, uniforms, side: BackSide,
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  }));
  glow.scale.setScalar(1.021);
  group.add(face, glow);
  return {face, uniforms};
}

function makeStars(scene, mobile, monochrome) {
  const positions = [];
  const random = index => {
    const value = Math.sin(index * 78.233 + 16.71) * 43758.5453;
    return value - Math.floor(value);
  };
  const count = mobile ? 66 : 140;
  const spread = monochrome ? 13 : 8;
  for (let index = 0; index < count; index += 1) {
    positions.push((random(index * 3) - .52) * spread, (random(index * 3 + 1) - .5) * 6, -2 - random(index * 3 + 2) * 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  const stars = new Points(geometry, new PointsMaterial({
    color: monochrome ? '#ffffff' : '#bcb5a0', size: .019, transparent: true, opacity: .7,
    depthWrite: false,
  }));
  scene.add(stars);
  return stars;
}

function makeMoons(scene) {
  scene.add(new AmbientLight('#ffffff', .34));
  const key = new DirectionalLight('#ffffff', 2.5);
  key.position.set(-2.6, 1.6, 2.3);
  scene.add(key);

  const geometry = new SphereGeometry(1, 24, 14);
  const silver = new MeshStandardMaterial({color: '#a5a5a5', roughness: .7, metalness: .18});
  const orbitGeo = new TorusGeometry(1.5, .021, 5, 48);
  const orbitMat = new MeshBasicMaterial({color: '#e6e6e6', transparent: true, opacity: .44});
  const spots = [
    {left: .147, top: .133, radius: .125, ring: true, phase: .70},
    {left: .365, top: .805, radius: .081, phase: 1.4},
    {left: .91, top: .23, radius: .133, ring: true, phase: -.57},
    {left: .895, top: .705, radius: .082, phase: 1.5},
  ];
  return spots.map((spot, index) => {
    const object = new Group();
    const orbit = new Group();
    orbit.rotation.set(.61 + index * .17, .22 * index, spot.phase);
    const moon = new Mesh(geometry, silver);
    moon.scale.setScalar(spot.radius);
    orbit.add(moon);
    if (spot.ring) {
      const ring = new Mesh(orbitGeo, orbitMat);
      ring.scale.setScalar(spot.radius);
      ring.rotation.x = .84 + index * .1;
      orbit.add(ring);
    }
    object.add(orbit);
    scene.add(object);
    return {...spot, object, orbit};
  });
}

function makeFragments(scene, group) {
  scene.add(new AmbientLight('#769082', 1.1));
  const warm = new DirectionalLight('#ffc68b', 3.1);
  warm.position.set(1.4, 3, 1);
  scene.add(warm);
  const cold = new DirectionalLight('#88a394', 1.9);
  cold.position.set(-3, -1, -3);
  scene.add(cold);
  const geometry = new IcosahedronGeometry(1, 0);
  const material = new MeshStandardMaterial({color: '#565347', roughness: .52, metalness: .55, flatShading: true});
  const specs = [[.07, 0, .05, .64], [-1.06, .63, -.7, .26], [.86, -.67, .2, .23], [.65, .75, -.2, .13], [-.74, -.88, -.45, .1]];
  return specs.map(([x, y, z, size], index) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(size * .78, size * 1.42, size);
    mesh.rotation.set(index * .8, index * .43, index * .9);
    group.add(mesh);
    return mesh;
  });
}

export default function ThreeScene({kind}) {
  const ref = useRef(null);
  useEffect(() => {
    const host = ref.current;
    const mobile = matchMedia('(max-width: 760px)').matches;
    const cosmic = kind === 'planet';
    let moons = [];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const scene = new Scene();
    const group = new Group();
    const pointer = new Vector3();
    scene.add(group);
    const camera = new OrthographicCamera(-2, 2, 2, -2, .1, 24);
    camera.position.z = 7;
    let renderer;
    let inView = false;
    let lastFrame = 0;
    let scroll;
    let motionTimeline;
    let toX;
    let toY;
    let observing = true;
    const lifecycle = gsap.context(() => {});
    let observer;
    let resizeObserver;

    function draw() {
      if (renderer && observing) renderer.render(scene, camera);
    }

    function size() {
      if (!renderer) return;
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      const aspect = width / height;
      const style = getComputedStyle(host.closest('.hero') || host);
      const start = parseFloat(style.getPropertyValue('--hero-center-x')) / 100 || .5;
      const top = parseFloat(style.getPropertyValue('--hero-planet-y')) / 100 || .5;
      const compact = innerWidth <= 860 && innerHeight >= innerWidth;
      const frame = cosmic ? (compact ? 1.48 : 1.78) : 1.36;
      const vertical = Math.max(frame, (cosmic && !compact ? 1.4 : frame) / aspect);
      camera.left = -vertical * aspect;
      camera.right = vertical * aspect;
      camera.top = vertical;
      camera.bottom = -vertical;
      if (cosmic) {
        const halfWidth = vertical * aspect;
        camera.position.x = (1 - 2 * start) * halfWidth;
        camera.position.y = (2 * top - 1) * vertical;
        moons.forEach((item, index) => {
          const x = compact ? [.142, .115, .88, .9][index] : item.left;
          const y = compact ? [.25, .78, .19, .66][index] : item.top;
          item.object.position.set(camera.position.x + (x * 2 - 1) * halfWidth,
            camera.position.y + (1 - y * 2) * vertical, -.14 - index * .17);
          item.object.scale.setScalar(compact ? .79 : 1);
        });
      }
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      draw();
    }

    function render(time) {
      if (time - lastFrame >= (mobile ? .032 : .023)) {
        lastFrame = time;
        group.rotation.x = pointer.x;
        group.rotation.y = pointer.y;
        draw();
      }
    }

    function active() {
      gsap.ticker.remove(render);
      const animate = inView && !document.hidden && !motion.matches;
      motionTimeline?.paused(!animate);
      if (animate) gsap.ticker.add(render);
      else if (inView) draw();
    }

    function create() {
      if (renderer || !observing) return;
      try {
        renderer = new WebGLRenderer({alpha: true, antialias: !mobile, powerPreference: 'low-power'});
      } catch {
        observing = false;
        observer?.disconnect();
        return;
      }
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1 : 1.4));
      renderer.setClearColor(0x000000, 0);
      host.append(renderer.domElement);
      const stars = makeStars(scene, mobile, cosmic);
      const fragments = cosmic ? [] : makeFragments(scene, group);
      const planet = cosmic ? makePlanet(group, mobile) : null;
      if (cosmic) moons = makeMoons(scene);
      lifecycle.add(() => {
        motionTimeline = gsap.timeline({repeat: -1, paused: true});
        if (planet) {
          motionTimeline.to(planet.uniforms.phase, {value: Math.PI * 2, duration: 14, ease: 'none'}, 0);
          motionTimeline.to(planet.face.rotation, {y: Math.PI * 2, duration: 70, ease: 'none'}, 0);
          moons.forEach(({orbit}, index) => {
            motionTimeline.to(orbit.rotation, {z: '+=' + Math.PI * (index % 2 ? -2 : 2),
              y: '+=' + Math.PI * 2, duration: index % 2 ? 35 : 70, repeat: index % 2, ease: 'none'}, 0);
          });
        }
        motionTimeline.to(stars.rotation, {z: Math.PI * 2, duration: 70, ease: 'none'}, 0);
        fragments.forEach((fragment, index) => {
          motionTimeline.to(fragment.rotation, {x: '+=' + Math.PI * (index % 2 ? 2 : -2), y: '+=' + Math.PI * 2, duration: 70, ease: 'none'}, 0);
        });
        if (!motion.matches && kind !== 'planet') {
          scroll = gsap.fromTo(group.position, {y: -.43, x: .18}, {y: .37, x: -.12, ease: 'none',
            scrollTrigger: {trigger: host.closest('section'), start: 'top bottom', end: 'bottom top', scrub: 1.1}});
        }
        if (!motion.matches && !mobile) {
          toX = gsap.quickTo(pointer, 'x', {duration: .85, ease: 'power3.out'});
          toY = gsap.quickTo(pointer, 'y', {duration: .85, ease: 'power3.out'});
        }
        gsap.fromTo(host, {opacity: 0}, {opacity: 1, duration: motion.matches ? 0 : .55});
      });
      host.parentElement.dataset.webgl = 'true';
      resizeObserver = new ResizeObserver(size);
      resizeObserver.observe(host);
      size();
    }

    const onMove = event => {
      if (motion.matches || !toX) return;
      const rect = host.getBoundingClientRect();
      toX((.5 - (event.clientY - rect.top) / rect.height) * .19);
      toY(((event.clientX - rect.left) / rect.width - .5) * .26);
    };
    const onLeave = () => { toX?.(0); toY?.(0); };
    const section = host.closest('section');
    observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) create();
      active();
    }, {rootMargin: '36px'});
    observer.observe(host);
    document.addEventListener('visibilitychange', active);
    motion.addEventListener('change', active);
    section?.addEventListener('pointermove', onMove);
    section?.addEventListener('pointerleave', onLeave);

    return () => {
      observing = false;
      observer.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', active);
      motion.removeEventListener('change', active);
      section?.removeEventListener('pointermove', onMove);
      section?.removeEventListener('pointerleave', onLeave);
      gsap.ticker.remove(render);
      scroll?.scrollTrigger?.kill();
      lifecycle.revert();
      const geometry = new Set();
      const materials = new Set();
      scene.traverse(object => {
        if (object.geometry) geometry.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      geometry.forEach(item => item.dispose());
      materials.forEach(item => item.dispose());
      renderer?.dispose();
      renderer?.domElement.remove();
      delete host.parentElement?.dataset.webgl;
    };
  }, [kind]);

  return <div className="three-host" ref={ref}/>;
}
