const createCanvas = (width, height) => {
  const canvas = typeof OffscreenCanvas !== 'undefined'
    ? new OffscreenCanvas(width, height)
    : Object.assign(document.createElement('canvas'), { width, height });
  return canvas;
};

export const createAsteroidTexture = THREE => {
  const canvas = createCanvas(256, 256);
  const context = canvas.getContext('2d');
  context.fillStyle = '#575c70';
  context.fillRect(0, 0, 256, 256);
  for (let index = 0; index < 850; index += 1) {
    const radius = 1 + Math.random() * 12;
    const shade = Math.floor(48 + Math.random() * 100);
    context.fillStyle = `rgba(${shade},${shade + 5},${shade + 17},${Math.random() * 0.34})`;
    context.beginPath();
    context.arc(Math.random() * 256, Math.random() * 256, radius, 0, Math.PI * 2);
    context.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

export const createNebulaTexture = THREE => {
  const canvas = createCanvas(1024, 512);
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 1024, 512);
  gradient.addColorStop(0, '#07112d');
  gradient.addColorStop(0.48, '#32144d');
  gradient.addColorStop(1, '#071b35');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1024, 512);
  for (let index = 0; index < 95; index += 1) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const radius = 18 + Math.random() * 110;
    const glow = context.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, `rgba(92, ${40 + Math.random() * 100}, 190, 0.17)`);
    glow.addColorStop(1, 'rgba(20, 20, 70, 0)');
    context.fillStyle = glow;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};
