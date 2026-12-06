import * as THREE from 'three';

/**
 * Generates a tileable warm oak herringbone parquet floor texture.
 */
export function createHerringboneTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = isDark ? '#5a3a22' : '#8d6240';
    ctx.fillRect(0, 0, 512, 512);

    const tones = isDark
      ? ['#6b462a', '#5f3c23', '#754e30', '#54351e']
      : ['#9a6d48', '#8c603d', '#a67953', '#7f5636'];

    const plankW = 64;
    const plankH = 22;

    for (let row = -2; row < 28; row += 1) {
      for (let col = -2; col < 14; col += 1) {
        const tone = tones[Math.abs(row * 7 + col * 3) % tones.length];
        const x = col * plankW + (row % 2) * (plankW / 2);
        const y = row * plankH;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((col + row) % 2 === 0 ? Math.PI / 4 : -Math.PI / 4);
        ctx.fillStyle = tone;
        ctx.fillRect(-plankW / 2, -plankH / 2, plankW - 2, plankH - 2);
        ctx.strokeStyle = 'rgba(20, 12, 6, 0.25)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-plankW / 2, -plankH / 2, plankW - 2, plankH - 2);
        ctx.restore();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates a woven neutral grey-blue rug texture matching the floor rug under the chair.
 */
export function createRugTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = isDark ? '#5d656f' : '#96a0ab';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = isDark ? 'rgba(180, 175, 160, 0.16)' : 'rgba(255, 255, 255, 0.22)';
    for (let i = 0; i < 256; i += 6) {
      ctx.fillRect(0, i, 256, 2);
    }

    // Subtle geometric color-block bands like the reference rug
    ctx.fillStyle = isDark ? 'rgba(130, 120, 100, 0.25)' : 'rgba(120, 110, 95, 0.18)';
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.lineTo(140, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates the left framed botanical print texture.
 */
export function createBotanicalArtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#e6e1d5';
    ctx.fillRect(0, 0, 256, 320);

    ctx.strokeStyle = '#c8c0b0';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 216, 280);

    // Stem & branches
    ctx.strokeStyle = '#4e4234';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 225);
    ctx.lineTo(128, 120);
    ctx.stroke();

    // Stylized botanical leaf cluster
    const leaves = [
      [128, 78, 26, 34],
      [98, 102, 24, 28],
      [158, 102, 24, 28],
      [88, 138, 22, 26],
      [168, 138, 22, 26],
      [112, 130, 22, 26],
      [144, 130, 22, 26],
      [128, 152, 22, 22],
    ];
    leaves.forEach(([x, y, rx, ry], idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#3f5a3c' : '#53714d';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Caption strokes
    ctx.fillStyle = '#5c5548';
    ctx.fillRect(72, 248, 112, 4);
    ctx.fillRect(88, 260, 80, 3);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates the right framed vintage world map texture above the desk.
 */
export function createWorldMapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#e7e0cf';
    ctx.fillRect(0, 0, 512, 320);

    ctx.strokeStyle = '#c2b69f';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 472, 280);

    // Subtle map grid lines
    ctx.strokeStyle = 'rgba(130, 118, 98, 0.22)';
    ctx.lineWidth = 1;
    for (let x = 60; x < 480; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, 296);
      ctx.stroke();
    }
    for (let y = 60; y < 290; y += 56) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(488, y);
      ctx.stroke();
    }

    // Simplified vintage continents
    const landmasses: Array<{ pts: [number, number][]; color: string }> = [
      // North America
      {
        pts: [
          [75, 72],
          [165, 68],
          [182, 110],
          [145, 148],
          [112, 152],
          [82, 118],
        ],
        color: '#8c6943',
      },
      // South America
      {
        pts: [
          [142, 165],
          [184, 178],
          [175, 245],
          [148, 268],
          [135, 212],
        ],
        color: '#4e6b66',
      },
      // Europe + Asia
      {
        pts: [
          [232, 65],
          [418, 72],
          [438, 128],
          [384, 168],
          [315, 162],
          [242, 125],
        ],
        color: '#a37b47',
      },
      // Africa
      {
        pts: [
          [238, 138],
          [298, 145],
          [312, 195],
          [282, 248],
          [250, 215],
        ],
        color: '#5c7258',
      },
      // Australia
      {
        pts: [
          [378, 205],
          [432, 208],
          [434, 248],
          [385, 246],
        ],
        color: '#9e6b43',
      },
    ];

    landmasses.forEach(({ pts, color }) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates the hazy city skyline backdrop seen outside the tall paned window.
 */
export function createCityViewTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    if (isDark) {
      sky.addColorStop(0, '#8ba0ad');
      sky.addColorStop(0.55, '#d9d4c7');
      sky.addColorStop(1, '#e8dfd1');
    } else {
      sky.addColorStop(0, '#96c2e6');
      sky.addColorStop(0.6, '#dbeaf7');
      sky.addColorStop(1, '#f4f0e6');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 512);

    // Distant hazy skyscrapers
    const buildings = [
      { x: 10, w: 46, h: 310, color: 'rgba(120, 128, 136, 0.55)' },
      { x: 64, w: 38, h: 255, color: 'rgba(135, 140, 146, 0.48)' },
      { x: 112, w: 30, h: 220, color: 'rgba(148, 152, 156, 0.42)' },
      { x: 148, w: 36, h: 340, color: 'rgba(118, 125, 132, 0.52)' },
      { x: 192, w: 54, h: 270, color: 'rgba(130, 136, 142, 0.45)' },
    ];
    buildings.forEach((b) => {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, 512 - b.h, b.w, b.h);
    });

    // Spire silhouette
    ctx.fillStyle = 'rgba(118, 125, 132, 0.52)';
    ctx.fillRect(163, 132, 6, 40);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates the workstation monitor display showing a portfolio / data science UI.
 */
export function createMonitorScreenTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = isDark ? '#0B1020' : '#151B33';
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#1E274A';
    ctx.fillRect(18, 16, 476, 26);

    ctx.fillStyle = '#FFB86B';
    ctx.beginPath();
    ctx.arc(34, 29, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6C8CFF';
    ctx.beginPath();
    ctx.arc(52, 29, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(108, 140, 255, 0.16)';
    ctx.fillRect(18, 56, 210, 180);

    const lineWidths = [120, 155, 95, 168, 140, 110, 160];
    lineWidths.forEach((w, idx) => {
      ctx.fillStyle = idx % 3 === 0 ? '#FFB86B' : '#6C8CFF';
      ctx.fillRect(34, 74 + idx * 22, w, 9);
    });

    ctx.fillStyle = 'rgba(108, 140, 255, 0.12)';
    ctx.fillRect(244, 56, 250, 180);

    const bars = [58, 92, 74, 126, 108, 142];
    bars.forEach((height, idx) => {
      ctx.fillStyle = idx === bars.length - 1 ? '#FFB86B' : '#6C8CFF';
      ctx.fillRect(268 + idx * 36, 214 - height, 22, height);
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
