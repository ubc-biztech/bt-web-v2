import {
  AmbientLight,
  CanvasTexture,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Vector2,
  WebGLRenderer,
} from "three";
import { nightShader } from "./shaders";
import { TICKET } from "./ticket-faces";

const UNIT = 100;
const FIELD_OF_VIEW = 28;
const HALF_PI = Math.PI / 2;

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = position.xy / vec2(${(TICKET.width / UNIT).toFixed(2)}, ${(TICKET.height / UNIT).toFixed(2)}) + 0.5;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
varying vec2 vUv;
uniform sampler2D uFace;
uniform vec2 uTilt;
${nightShader
  .replace("void main()", "void night()")
  .replaceAll(
    "gl_FragCoord.xy",
    `(vUv * vec2(${TICKET.width}.0, ${TICKET.height}.0) - vec2(0.0, ${TICKET.height - TICKET.header}.0))`,
  )
  .replaceAll("gl_FragCoord.x", `(vUv.x * ${TICKET.width}.0)`)}
void main() {
  night();
  vec4 face = texture2D(uFace, vUv);
  float hue = vUv.x * 0.9 + vUv.y * 0.7 + uTilt.x * 1.4 + uTilt.y;
  vec3 rainbow = 0.5 + 0.5 * cos(6.2832 * (hue + vec3(0.0, 0.33, 0.67)));
  float glare = (vUv.x + vUv.y * 0.5 - 0.75 - uTilt.x * 2.2) * 3.0;
  float band = exp(-glare * glare);
  vec3 foil = gl_FragColor.rgb + rainbow * (0.08 + band * 0.4);
  vec3 paper = face.rgb - (1.0 - rainbow) * band * 0.1;
  gl_FragColor = vec4(mix(foil, paper, face.a), 1.0);
}
`;

function createShape() {
  const x = TICKET.width / UNIT / 2;
  const y = TICKET.height / UNIT / 2;
  const tear = TICKET.footer / UNIT - y;
  const radius = 0.22;
  const notch = 0.1;

  const shape = new Shape();
  shape.moveTo(x - radius, y);
  shape.absarc(x - radius, y - radius, radius, HALF_PI, 0, true);
  shape.absarc(x, tear, notch, HALF_PI, HALF_PI * 3, false);
  shape.absarc(x - radius, radius - y, radius, 0, -HALF_PI, true);
  shape.absarc(radius - x, radius - y, radius, -HALF_PI, -Math.PI, true);
  shape.absarc(-x, tear, notch, -HALF_PI, HALF_PI, false);
  shape.absarc(radius - x, y - radius, radius, Math.PI, HALF_PI, true);

  const slot = new Path();
  slot.absarc(-0.2, y - 0.16, 0.05, HALF_PI, HALF_PI * 3, false);
  slot.absarc(0.2, y - 0.16, 0.05, -HALF_PI, HALF_PI, false);
  shape.holes.push(slot);
  return shape;
}

export function createTicket(
  container: HTMLElement,
  faces: [HTMLCanvasElement, HTMLCanvasElement],
  onFlip: (showBack: boolean) => void,
) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.className = "absolute inset-0";
  container.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FIELD_OF_VIEW);
  const light = new DirectionalLight("white", 2.5);
  light.position.set(2, 3, 5);
  const ticket = new Group();
  scene.add(new AmbientLight("white", 1.5), light, ticket);

  const shape = createShape();
  const body = new Mesh(
    new ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelOffset: -0.02,
      curveSegments: 24,
    }).translate(0, 0, -0.02),
    new MeshStandardMaterial({ color: "#b9c8ff", roughness: 0.35 }),
  );
  ticket.add(body);

  const faceGeometry = new ShapeGeometry(shape, 24);
  const time = { value: 0 };
  const materials = faces.map((face, index) => {
    const texture = new CanvasTexture(face);
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uFace: { value: texture },
        uTilt: { value: new Vector2() },
        uResolution: { value: new Vector2(TICKET.width, TICKET.header) },
        uPointer: { value: new Vector2() },
        uTime: time,
      },
    });
    const mesh = new Mesh(faceGeometry, material);
    mesh.position.z = index ? -0.042 : 0.042;
    mesh.rotation.y = index * Math.PI;
    ticket.add(mesh);
    return material;
  });

  let halfTurns = 0;
  let angle = -1.4;
  let velocity = 0;
  let dragStart: { x: number; angle: number } | undefined;
  let dragAngle = 0;
  let previous = performance.now();
  let frame = 0;
  const pointer = new Vector2();
  const tilt = new Vector2();

  const render = (now: number) => {
    const delta = Math.min((now - previous) / 1000, 1 / 30);
    previous = now;
    time.value = now / 1000 + 20;

    const target = dragStart ? dragAngle : halfTurns * Math.PI;
    velocity += ((target - angle) * 70 - velocity * 11) * delta;
    angle += velocity * delta;
    tilt.lerp(pointer, 1 - Math.exp(-delta * 6));

    ticket.rotation.y = angle + tilt.x * 0.3 + Math.sin(now / 1700) * 0.05;
    ticket.rotation.x = -tilt.y * 0.16 + Math.sin(now / 2300) * 0.03;
    ticket.position.y = Math.sin(now / 1900) * 0.04;
    materials.forEach(({ uniforms }, index) =>
      uniforms.uTilt.value.set(
        Math.sin(ticket.rotation.y + index * Math.PI),
        ticket.rotation.x,
      ),
    );
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };

  const resize = () => {
    const { clientWidth, clientHeight } = container;
    const aspect = clientWidth / clientHeight;
    const visibleHeight = Math.max(6.5, 3.95 / aspect);
    camera.aspect = aspect;
    camera.position.z =
      visibleHeight / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight);
  };

  const movePointer = ({ clientX, clientY }: PointerEvent) => {
    const { left, top, width, height } = container.getBoundingClientRect();
    pointer
      .set(
        ((clientX - left) / width) * 2 - 1,
        1 - ((clientY - top) / height) * 2,
      )
      .clampScalar(-1, 1);
    if (dragStart) {
      dragAngle =
        dragStart.angle + ((clientX - dragStart.x) / width) * Math.PI * 1.3;
    }
  };
  const startDrag = ({ clientX, pointerId }: PointerEvent) => {
    container.setPointerCapture(pointerId);
    dragAngle = angle;
    dragStart = { x: clientX, angle };
  };
  const endDrag = () => {
    if (!dragStart) return;
    dragStart = undefined;
    halfTurns = Math.round((angle + velocity * 0.15) / Math.PI);
    onFlip(halfTurns % 2 !== 0);
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  container.addEventListener("pointerdown", startDrag);
  container.addEventListener("lostpointercapture", endDrag);
  window.addEventListener("pointermove", movePointer);
  frame = requestAnimationFrame(render);

  return {
    showBack: (back: boolean) => {
      if ((halfTurns % 2 !== 0) !== back) halfTurns += 1;
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", startDrag);
      container.removeEventListener("lostpointercapture", endDrag);
      window.removeEventListener("pointermove", movePointer);
      body.geometry.dispose();
      body.material.dispose();
      faceGeometry.dispose();
      materials.forEach((material) => {
        material.uniforms.uFace.value.dispose();
        material.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
