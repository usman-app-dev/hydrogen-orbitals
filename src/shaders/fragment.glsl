uniform float uBrightness;
varying vec3 vColor;
void main() {
  vec2 offset = gl_PointCoord - 0.5;          // −0.5…0.5 across the sprite
  float r2 = dot(offset, offset);
  if (r2 > 0.25) discard;                     // make it round
  float alpha = exp(-r2 * 12.0);              // soft edge
  gl_FragColor = vec4(vColor * alpha * uBrightness, 1.0);
}
