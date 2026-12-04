import {CanvasTexture, EquirectangularReflectionMapping, MeshStandardMaterial, SRGBColorSpace} from 'three';

const maps = new Map();

function randomFor(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function canvasMap(key, width, height, paint) {
  if (maps.has(key)) return maps.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  paint(context, width, height);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  maps.set(key, map);
  return map;
}

function stampedSurface(kind) {
  return canvasMap(kind, 128, 128, (ctx, width, height) => {
    const random = randomFor(31);
    ctx.fillStyle = '#f1eee8';
    ctx.fillRect(0, 0, width, height);
    const dots = (count, radius, opacity) => {
      for (let index = 0; index < count; index++) {
        ctx.fillStyle = `rgba(59,39,28,${random() * opacity})`;
        ctx.beginPath();
        ctx.ellipse(random() * width, random() * height, .4 + random() * radius,
          .3 + random() * radius * .76, random() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (kind === 'gold' || kind === 'steel') {
      for (let y = 0; y < height; y++) {
        ctx.fillStyle = y % 4 === 0 ? '#fff' : `rgba(75,78,83,${.04 + random() * .22})`;
        ctx.fillRect(0, y, width, 1);
      }
      return;
    }

    if (kind === 'fabric' || kind === 'lace') {
      for (let index = 1; index < width; index += 4) {
        ctx.fillStyle = '#989693';
        ctx.fillRect(index, 0, 1, height);
        ctx.fillStyle = '#bcb9b1';
        ctx.fillRect(0, index, width, 1);
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, index + 1, width, 1);
      }
      if (kind === 'lace') {
        ctx.strokeStyle = '#857e72';
        ctx.lineWidth = 1.5;
        for (let y = 15; y < height; y += 32) {
          for (let x = 15; x < width; x += 32) {
            for (let petal = 0; petal < 4; petal++) {
              ctx.beginPath();
              ctx.ellipse(x, y, 9, 3, petal * Math.PI / 4, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }
      }
      return;
    }

    if (kind === 'cheese') {
      ctx.fillStyle = '#ffdda0';
      ctx.fillRect(0, 0, width, height);
      dots(190, 5.4, .28);
    } else if (kind === 'bread') {
      dots(300, 3.7, .31);
      dots(55, 5.4, .34);
    } else if (kind === 'grill') {
      dots(200, 5.5, .39);
      ctx.strokeStyle = '#754530';
      ctx.lineWidth = 8;
      for (let x = -128; x < 256; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 105, height);
        ctx.stroke();
      }
    } else {
      dots(220, 2.7, .31);
    }
  });
}

function drinkWrap() {
  return canvasMap('drink-wrap', 256, 128, (ctx, width, height) => {
    const band = ctx.createLinearGradient(0, 0, 0, height);
    band.addColorStop(0, '#102825');
    band.addColorStop(.43, '#406d5d');
    band.addColorStop(1, '#16332e');
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#bdcec1';
    ctx.lineWidth = 2;
    for (const center of [64, 192]) {
      for (let arm = 0; arm < 6; arm++) {
        const angle = arm * Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(center, 38);
        ctx.lineTo(center + Math.cos(angle) * 14, 38 + Math.sin(angle) * 14);
        ctx.stroke();
      }
      ctx.fillStyle = '#f3e9d8';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ESKIMO', center, 77);
      ctx.fillStyle = '#abc6b4';
      ctx.fillRect(center - 29, 84, 58, 1.5);
    }
    const random = randomFor(97);
    for (let i = 0; i < 118; i++) {
      ctx.fillStyle = 'rgba(240,247,240,.2)';
      ctx.beginPath();
      ctx.arc(random() * width, 6 + random() * (height - 12), .4 + random() * 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function studioEnvironment() {
  const map = canvasMap('studio', 128, 64, (ctx, width, height) => {
    const fill = ctx.createLinearGradient(0, 0, 0, height);
    fill.addColorStop(0, '#929eac');
    fill.addColorStop(.38, '#4b4b4c');
    fill.addColorStop(.65, '#262729');
    fill.addColorStop(1, '#151518');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#fef6e8';
    ctx.fillRect(5, 12, 26, 18);
    ctx.fillRect(68, 8, 17, 22);
    ctx.fillStyle = '#d2dce9';
    ctx.fillRect(110, 15, 6, 29);
  });
  map.mapping = EquirectangularReflectionMapping;
  return map;
}

export function brandMaterial(color, metalness = .18, texture, roughness = .42) {
  const map = texture === 'can' ? drinkWrap() : texture ? stampedSurface(texture) : null;
  const bumpMap = texture === 'can' ? null : map;
  return new MeshStandardMaterial({color, metalness, roughness, map, bumpMap, bumpScale: .018});
}

export function disposeBrandSurfaces() {
  maps.forEach(map => map.dispose());
  maps.clear();
}
