export const barrierVertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const barrierFragmentShader = `
uniform float uTime;
varying vec2 vUv;
void main() {
  float scan = 0.5 + 0.5 * sin(vUv.y * 38.0 - uTime * 5.0);
  float pulse = smoothstep(0.18, 0.95, scan);
  vec3 base = mix(vec3(0.9, 0.01, 0.05), vec3(1., 0.24, 0.31), pulse);
  float edge = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.92, 1.0, vUv.x));
  gl_FragColor = vec4(base * (0.7 + pulse * 1.3), (0.45 + pulse * 0.55) * edge);
}
`;
