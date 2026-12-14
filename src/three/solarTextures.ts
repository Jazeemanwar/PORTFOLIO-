import * as THREE from 'three';

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function configureTexture(canvas: HTMLCanvasElement, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a deep-space Milky Way nebula & cosmic dust panorama texture (1024x512).
 */
export function createSpaceBackdropTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 512);
  if (ctx) {
    ctx.fillStyle = '#02040a';
    ctx.fillRect(0, 0, 1024, 512);

    // Diagonal Milky Way galactic dust band
    ctx.save();
    ctx.translate(512, 256);
    ctx.rotate(-0.34);
    const band = ctx.createLinearGradient(0, -140, 0, 140);
    band.addColorStop(0, 'rgba(12, 22, 48, 0)');
    band.addColorStop(0.32, 'rgba(34, 58, 112, 0.24)');
    band.addColorStop(0.5, 'rgba(92, 114, 168, 0.34)');
    band.addColorStop(0.68, 'rgba(42, 54, 96, 0.2)');
    band.addColorStop(1, 'rgba(10, 14, 30, 0)');
    ctx.fillStyle = band;
    ctx.fillRect(-700, -160, 1400, 320);

    // Warm galactic core haze + dark interstellar dust lanes
    const core = ctx.createRadialGradient(-80, 0, 10, -80, 0, 220);
    core.addColorStop(0, 'rgba(255, 198, 130, 0.22)');
    core.addColorStop(0.45, 'rgba(108, 140, 255, 0.14)');
    core.addColorStop(1, 'rgba(2, 4, 10, 0)');
    ctx.fillStyle = core;
    ctx.fillRect(-400, -220, 640, 440);

    for (let i = 0; i < 65; i += 1) {
      const dx = -560 + ((i * 97) % 1120);
      const dy = -95 + ((i * 53) % 190);
      const r = 18 + (i % 34);
      ctx.fillStyle = i % 4 === 0 ? 'rgba(108, 140, 255, 0.06)' : 'rgba(2, 4, 10, 0.16)';
      ctx.beginPath();
      ctx.ellipse(dx, dy, r * 2.2, r * 0.7, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Multi-spectral distant star dust specks
    for (let i = 0; i < 4200; i += 1) {
      const sx = (i * 359 + ((i * i) % 97)) % 1024;
      const sy = (i * 211 + ((i * 37) % 131)) % 512;
      const alpha = 0.14 + (i % 6) * 0.13;
      ctx.fillStyle =
        i % 7 === 0
          ? `rgba(255, 212, 160, ${alpha})`
          : i % 5 === 0
            ? `rgba(170, 210, 255, ${alpha})`
            : `rgba(255, 255, 255, ${alpha})`;
      const size = i % 23 === 0 ? 2 : 1;
      ctx.fillRect(sx, sy, size, size);
    }
  }
  return configureTexture(canvas, true);
}

/**
 * Generates an animated solar photosphere texture with plasma granulation and sunspots.
 */
export function createSunTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#ff8e1c');
    grad.addColorStop(0.5, '#ffb83d');
    grad.addColorStop(1, '#ff7b14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 480; i += 1) {
      const x = (i * 73) % 512;
      const y = (i * 41) % 256;
      const r = 4 + (i % 14);
      ctx.fillStyle =
        i % 5 === 0
          ? 'rgba(255, 246, 200, 0.42)'
          : i % 3 === 0
            ? 'rgba(255, 198, 86, 0.35)'
            : 'rgba(210, 62, 12, 0.28)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle dark active sunspot clusters
    const spots: Array<[number, number, number]> = [
      [142, 112, 10],
      [158, 118, 6],
      [348, 146, 12],
      [366, 140, 7],
    ];
    spots.forEach(([sx, sy, sr]) => {
      ctx.fillStyle = 'rgba(92, 22, 4, 0.55)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  return configureTexture(canvas, true);
}

/**
 * Generates a realistic radial solar corona + diffraction glow sprite texture.
 */
export function createSunCoronaTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 28, 256, 256, 252);
    grad.addColorStop(0, 'rgba(255, 250, 225, 0.98)');
    grad.addColorStop(0.18, 'rgba(255, 206, 112, 0.85)');
    grad.addColorStop(0.4, 'rgba(255, 134, 42, 0.36)');
    grad.addColorStop(0.7, 'rgba(255, 92, 18, 0.1)');
    grad.addColorStop(1, 'rgba(255, 80, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle radial solar corona streamers
    ctx.save();
    ctx.translate(256, 256);
    for (let i = 0; i < 24; i += 1) {
      ctx.rotate((Math.PI * 2) / 24);
      const ray = ctx.createLinearGradient(50, 0, 220, 0);
      ray.addColorStop(0, 'rgba(255, 218, 138, 0.22)');
      ray.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(48, -6);
      ctx.lineTo(220, 0);
      ctx.lineTo(48, 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates realistic bathymetric Earth texture (oceans, layered continents, deserts, polar caps).
 */
export function createRealisticEarthTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 512);
  if (ctx) {
    const ocean = ctx.createLinearGradient(0, 0, 0, 512);
    ocean.addColorStop(0, '#133a6b');
    ocean.addColorStop(0.2, '#0d3b75');
    ocean.addColorStop(0.5, '#0b4a8c');
    ocean.addColorStop(0.8, '#0d3b75');
    ocean.addColorStop(1, '#123763');
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, 1024, 512);

    // Shallow coastal shelf glow + continent clusters
    const landmasses: Array<{
      pts: [number, number][];
      fill: string;
      arid?: [number, number, number];
    }> = [
      // North America
      {
        pts: [
          [165, 92],
          [275, 86],
          [325, 138],
          [295, 198],
          [242, 234],
          [210, 218],
          [182, 165],
        ],
        fill: '#2f7245',
        arid: [224, 178, 28],
      },
      // South America
      {
        pts: [
          [268, 256],
          [342, 285],
          [358, 345],
          [318, 428],
          [292, 434],
          [278, 342],
        ],
        fill: '#296b3d',
      },
      // Europe + Asia
      {
        pts: [
          [472, 92],
          [790, 84],
          [870, 148],
          [832, 224],
          [745, 258],
          [662, 242],
          [562, 208],
          [485, 172],
        ],
        fill: '#377647',
        arid: [652, 186, 54],
      },
      // Africa
      {
        pts: [
          [486, 198],
          [594, 214],
          [622, 286],
          [582, 396],
          [536, 405],
          [498, 314],
        ],
        fill: '#3b7542',
        arid: [544, 246, 42],
      },
      // Australia
      {
        pts: [
          [782, 336],
          [874, 342],
          [888, 406],
          [812, 412],
        ],
        fill: '#7c6b42',
        arid: [835, 375, 28],
      },
    ];

    landmasses.forEach(({ pts, fill, arid }) => {
      // Coastal shelf tint
      ctx.strokeStyle = 'rgba(42, 148, 196, 0.45)';
      ctx.lineWidth = 14;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();

      // Main forest/terrain fill
      ctx.fillStyle = fill;
      ctx.fill();

      if (arid) {
        const [ax, ay, ar] = arid;
        const desert = ctx.createRadialGradient(ax, ay, 4, ax, ay, ar);
        desert.addColorStop(0, 'rgba(182, 148, 92, 0.85)');
        desert.addColorStop(1, 'rgba(182, 148, 92, 0)');
        ctx.fillStyle = desert;
        ctx.beginPath();
        ctx.arc(ax, ay, ar, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Polar ice caps
    ctx.fillStyle = '#e8f1fa';
    ctx.fillRect(0, 0, 1024, 26);
    ctx.fillRect(0, 484, 1024, 28);
  }
  return configureTexture(canvas, true);
}

/**
 * Generates swirling semi-transparent Earth cloud bands.
 */
export function createEarthCloudsTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  if (ctx) {
    ctx.clearRect(0, 0, 512, 256);
    for (let i = 0; i < 90; i += 1) {
      const cx = (i * 67) % 512;
      const cy = 24 + ((i * 43) % 208);
      const rx = 20 + (i % 34);
      const ry = 4 + (i % 7);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.18 + (i % 4) * 0.09})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, (i % 5) * 0.08 - 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return configureTexture(canvas, true);
}

/**
 * Generates cratered rocky surface + height bump map for Mercury / Mars / Moons.
 */
export function createRockyPlanetTexture(
  baseHex: string,
  accentHex: string,
  craterAlpha = 0.28,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 120; i += 1) {
      const x = (i * 89) % 512;
      const y = (i * 53) % 256;
      const r = 8 + (i % 26);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = craterAlpha * (0.5 + (i % 3) * 0.25);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Impact craters with shadowed rims
    for (let i = 0; i < 55; i += 1) {
      const cx = (i * 113) % 512;
      const cy = 18 + ((i * 71) % 220);
      const cr = 3 + (i % 10);
      ctx.globalAlpha = 0.38;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(10, 8, 8, 0.35)';
      ctx.beginPath();
      ctx.arc(cx + 1, cy + 1, cr * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return configureTexture(canvas, true);
}

/**
 * Generates banded gas-giant cloud belts (Jupiter / Saturn / Ice Giant).
 */
export function createGasGiantTexture(
  bands: readonly string[],
  hasStorm = false,
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    bands.forEach((color, idx) => {
      grad.addColorStop(idx / Math.max(1, bands.length - 1), color);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle turbulent zonal shear waves
    for (let i = 0; i < 36; i += 1) {
      const y = (i / 36) * 256;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.08)' : 'rgba(30, 18, 8, 0.1)';
      ctx.lineWidth = 2 + (i % 3);
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 24) {
        const wy = y + Math.sin(x * 0.03 + i) * 3;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    if (hasStorm) {
      ctx.fillStyle = 'rgba(196, 86, 52, 0.78)';
      ctx.beginPath();
      ctx.ellipse(310, 152, 28, 15, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(248, 214, 178, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  return configureTexture(canvas, true);
}

/**
 * Generates a realistic radial planetary ring texture with Cassini Division gap.
 */
export function createPlanetaryRingTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 32);
  if (ctx) {
    for (let x = 0; x < 256; x += 1) {
      const t = x / 255;
      let alpha = 0;
      let tone = '#d9c6a3';

      if (t > 0.12 && t < 0.28) {
        alpha = 0.25;
        tone = '#9e8f77';
      } else if (t >= 0.28 && t < 0.62) {
        alpha = 0.85 - Math.sin(t * 48) * 0.12;
        tone = '#e8d8b9';
      } else if (t >= 0.62 && t < 0.68) {
        // Cassini Division gap
        alpha = 0.06;
        tone = '#423c33';
      } else if (t >= 0.68 && t < 0.94) {
        alpha = 0.62 - Math.cos(t * 64) * 0.1;
        tone = '#cbb896';
      }

      ctx.fillStyle = tone;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillRect(x, 0, 1, 32);
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a cratered basalt/regolith rock surface texture (256x256) for realistic asteroids.
 */
export function createAsteroidRockTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  if (ctx) {
    ctx.fillStyle = '#c8c4be';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 160; i += 1) {
      const x = (i * 79) % 256;
      const y = (i * 53) % 256;
      const r = 4 + (i % 16);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(70, 66, 62, 0.24)' : 'rgba(235, 232, 226, 0.2)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 42; i += 1) {
      const cx = (i * 97) % 256;
      const cy = (i * 61) % 256;
      const cr = 3 + (i % 8);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(35, 32, 30, 0.36)';
      ctx.beginPath();
      ctx.arc(cx + 0.8, cy + 0.8, cr * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return configureTexture(canvas, true);
}
