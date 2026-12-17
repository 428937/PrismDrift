export const hueFromScore = score => (0.48 + score / 1800) % 1;

export const hslToCss = (hue, saturation = 90, lightness = 62) =>
  `hsl(${((hue % 1) + 1) % 1 * 360} ${saturation}% ${lightness}%)`;

export const hsvToRgb = (hue, saturation, value) => {
  const h = ((hue % 1) + 1) % 1 * 6;
  const sector = Math.floor(h);
  const fraction = h - sector;
  const p = value * (1 - saturation);
  const q = value * (1 - fraction * saturation);
  const t = value * (1 - (1 - fraction) * saturation);
  const colors = [[value, t, p], [q, value, p], [p, value, t], [p, q, value], [t, p, value], [value, p, q]];
  return colors[sector % 6];
};
