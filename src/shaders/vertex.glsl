attribute vec3 aColor;
uniform float uSize;
uniform float uPixelRatio;
varying vec3 vColor;
void main() {
  vColor = aColor;
  vec4 modelPosition = modelMatrix * vec4(position, 1.0);
  vec4 viewPosition = viewMatrix * modelPosition;
  vec4 projectionPositon = projectionMatrix * viewPosition;
  gl_Position = projectionPositon;
  gl_PointSize = uSize * uPixelRatio / -viewPosition.z;   // perspective: smaller when further away
}
