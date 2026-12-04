import {
  AdditiveBlending,
  BufferAttribute,
  DynamicDrawUsage,
  CanvasTexture,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix4,
  PerspectiveCamera,
  Plane,
  Mesh,
  NearestFilter,
  PlaneGeometry,
  Ray,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";

export type LogoCloudOptions = {
  /** Transparent artwork split into textured particles. */
  src: string;
  /** Width and height of each particle tile in source texture pixels. */
  tileSize: number;
  /** Element the mark fills, centred and contained, at `fill` of its height. */
  frame: HTMLElement;
  fill: number;
  /** Element whose pointer movement stirs the fluid. */
  pointerTarget: HTMLElement;
  maxPixelRatio?: number;
  /** Called after the live particles have rendered their first frame. */
  onReady: () => void;
};

/** Feel of the cloud, in world units where the mark is 3.1 tall. */
export const DEFAULT_TUNING = {
  // How fast the simulation runs against the clock. The pointer's push is converted, so this
  // changes how quickly the mark swirls and re-forms, not how far a swipe throws it.
  speed: 1.3,
  // Fluid. The pointer drags a narrow band of it, and few pressure iterations keep the solve
  // local: the push dies off within a short distance instead of moving the whole field.
  splatRadius: 0.26,
  splatForce: 0.55,
  pressureIterations: 4,
  vorticity: 2.2,
  fluidDecay: 2.4, // per second
  // Particles fall home under a softened inverse-square pull, so a flung particle slows as it
  // climbs away, arcs over, and whips back through home fast: Kepler orbits that decay.
  gravity: 5,
  softening: 0.4, // inside this radius the pull eases off linearly instead of spiking
  tether: 0.5, // a linear pull on top, so nothing flung hard strays too far
  drag: 0.6, // everywhere, per second
  // Extra drag near home bleeds energy on each close pass, so every loop comes back smaller.
  captureDrag: 6,
  captureRadius: 0.16,
  // Curl bends straight returns into loops; each particle turns its own way, at its own rate.
  curl: 2.5,
  // A push agitates a particle; agitation fades at this rate per second. Curl needs agitation,
  // and calming drag takes over as it fades, so stray orbits die out wherever they are.
  calmRate: 1.1,
  calmDrag: 1.6,
  // The flow can speed a particle up along it, never hold it back: particles slip, then coast.
  push: 14,
  lift: 0.12, // how far stirring throws particles out of the mark's plane
  poke: 5, // a resting pointer parts the particles under it, like a fingertip
};
export type LogoCloudTuning = typeof DEFAULT_TUNING;

const MARK_HALF_HEIGHT = 1.55;
// Render the artwork into a texture at twice its intrinsic size for high-DPI screens.
const TEXTURE_SCALE = 2;

const FOV = 35;
const TAN_HALF_FOV = Math.tan((FOV * Math.PI) / 360);

// Fluid grid: a coarse square centred on the mark, wide enough for anything flung off it.
const GRID = 48;
const FLUID_HALF = 3.6;
const CELL = (FLUID_HALF * 2) / GRID;
const MAX_POINTER_SPEED = 14;
const POKE_RADIUS = 0.32;
// Radians each particle reads the flow askew by, so the cloud scatters instead of shearing.
const SCATTER = 0.35;

// Adaptive quality: if the simulation runs over budget, leave more tiles at home.
const SIM_BUDGET_MS = 4;
const MIN_PARTICLES = 2500;
const SETTLED_EPSILON = 0.0015;

const PARALLAX_X = 0.16;
const PARALLAX_Y = 0.22;

const vertexShader = /* glsl */ `
  attribute vec3 aCenter;
  attribute vec2 aTile;
  uniform vec2 uTileSize;
  uniform vec2 uTileUV;
  varying vec2 vArtworkUV;

  void main() {
    vec4 center = modelViewMatrix * vec4(aCenter, 1.0);
    vec2 offset = position.xy * uTileSize;
    gl_Position = projectionMatrix * (center + vec4(offset, 0.0, 0.0));
    vArtworkUV = aTile + uv * uTileUV;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uArtwork;
  varying vec2 vArtworkUV;

  void main() {
    vec4 art = texture2D(uArtwork, vArtworkUV);
    gl_FragColor = art;
  }
`;

export function createLogoCloud(
  canvas: HTMLCanvasElement,
  options: LogoCloudOptions,
) {
  const { src, frame, fill, pointerTarget, tileSize, onReady } = options;
  const maxPixelRatio = options.maxPixelRatio ?? 1.5;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return { dispose() {} };
  }
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  const group = new Group();
  scene.add(group);

  const tuning: LogoCloudTuning = { ...DEFAULT_TUNING };

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uArtwork: { value: null },
      uTileSize: { value: [0, 0] },
      uTileUV: { value: [0, 0] },
    },
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  // Fluid state, cell (i, j) at index j * GRID + i.
  const cells = GRID * GRID;
  let u = new Float32Array(cells);
  let v = new Float32Array(cells);
  let u0 = new Float32Array(cells);
  let v0 = new Float32Array(cells);
  const pressure = new Float32Array(cells);
  const divergence = new Float32Array(cells);
  const vorticity = new Float32Array(cells);

  // Particle state, filled once the image has loaded. Particles are in random order, so any
  // prefix covers the mark evenly. Dropping quality leaves some tiles at home.
  let particles = 0;
  let active = 0;
  let position = new Float32Array(0);
  let velocity = new Float32Array(0);
  let home = new Float32Array(0);
  let mass = new Float32Array(0);
  let curlRate = new Float32Array(0);
  let push = new Float32Array(0);
  let turnCos = new Float32Array(0);
  let turnSin = new Float32Array(0);
  let lift = new Float32Array(0);
  let agitation = new Float32Array(0);
  let geometry: InstancedBufferGeometry | null = null;
  const textureCanvas = document.createElement("canvas");
  let texture: CanvasTexture | null = null;
  let positionAttribute: BufferAttribute | null = null;

  const pointer = {
    clientX: 0,
    clientY: 0,
    present: false,
    moved: false,
    tracking: false,
    near: false,
    x: 0,
    y: 0,
    previousX: 0,
    previousY: 0,
    vx: 0,
    vy: 0,
    ndcX: 0,
    ndcY: 0,
  };
  const ray = new Ray();
  const plane = new Plane();
  const hit = new Vector3();
  const inverse = new Matrix4();
  const normal = new Vector3();

  let last = 0;
  let frameId = 0;
  let running = false;
  let onScreen = false;
  let fluidActive = false;
  let settled = true;
  let simCost = 0;
  let simSamples = 0;
  let disposed = false;
  let needsRender = true;
  let ready = false;

  // ---------- sampling ----------

  const build = (image: HTMLImageElement) => {
    const artworkWidth = image.naturalWidth * TEXTURE_SCALE;
    const artworkHeight = image.naturalHeight * TEXTURE_SCALE;
    const raster = document.createElement("canvas");
    const rasterWidth = (raster.width =
      Math.ceil(artworkWidth / tileSize) * tileSize);
    const rasterHeight = (raster.height =
      Math.ceil(artworkHeight / tileSize) * tileSize);
    const context = raster.getContext("2d", { willReadFrequently: true });
    if (!context) return false;
    context.drawImage(image, 0, 0, artworkWidth, artworkHeight);
    const { data } = context.getImageData(0, 0, rasterWidth, rasterHeight);

    // Each nonempty tile carries its own patch of the original artwork. At home the
    // patches share their edges and reconstruct the image without random resampling.
    const tiles: { x: number; y: number; coverage: number }[] = [];
    for (let y = 0; y < rasterHeight; y += tileSize) {
      for (let x = 0; x < rasterWidth; x += tileSize) {
        let alpha = 0;
        for (let row = 0; row < tileSize; row++) {
          for (let col = 0; col < tileSize; col++) {
            alpha = Math.max(
              alpha,
              data[((y + row) * rasterWidth + x + col) * 4 + 3],
            );
          }
        }
        if (alpha > 0) tiles.push({ x, y, coverage: alpha / 255 });
      }
    }
    if (!tiles.length) return false;
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }

    const worldPixel = (MARK_HALF_HEIGHT * 2) / artworkHeight;
    material.uniforms.uTileSize.value = [
      tileSize * worldPixel,
      tileSize * worldPixel,
    ];
    material.uniforms.uTileUV.value = [
      tileSize / rasterWidth,
      tileSize / rasterHeight,
    ];

    particles = tiles.length;
    active = particles;
    position = new Float32Array(particles * 3);
    velocity = new Float32Array(particles * 3);
    home = new Float32Array(particles * 3);
    mass = new Float32Array(particles);
    curlRate = new Float32Array(particles);
    push = new Float32Array(particles);
    turnCos = new Float32Array(particles);
    turnSin = new Float32Array(particles);
    lift = new Float32Array(particles);
    agitation = new Float32Array(particles);
    const texcoords = new Float32Array(particles * 2);

    for (let p = 0; p < particles; p++) {
      const { x, y, coverage } = tiles[p];
      const centerOffset = p * 3;
      home[centerOffset] = (x + tileSize / 2 - artworkWidth / 2) * worldPixel;
      home[centerOffset + 1] =
        (artworkHeight / 2 - y - tileSize / 2) * worldPixel;
      texcoords[p * 2] = x / rasterWidth;
      texcoords[p * 2 + 1] = 1 - (y + tileSize) / rasterHeight;

      // Individual tiles still slip, curl and lift at different rates in the fluid.
      mass[p] = (0.75 + 0.5 * Math.random()) * (0.7 + 0.3 * coverage);
      curlRate[p] =
        (Math.random() < 0.5 ? -1 : 1) * (0.6 + 0.8 * Math.random());
      push[p] = 0.6 + 0.8 * Math.random();
      const turn = gaussian() * SCATTER;
      turnCos[p] = Math.cos(turn);
      turnSin[p] = Math.sin(turn);
      lift[p] = gaussian();
    }

    position.set(home);
    const quad = new PlaneGeometry(1, 1);
    geometry = new InstancedBufferGeometry();
    geometry.setIndex(quad.index);
    geometry.setAttribute("position", quad.getAttribute("position"));
    geometry.setAttribute("uv", quad.getAttribute("uv"));
    geometry.instanceCount = particles;
    positionAttribute = new InstancedBufferAttribute(position, 3).setUsage(
      DynamicDrawUsage,
    );
    geometry.setAttribute("aCenter", positionAttribute);
    geometry.setAttribute("aTile", new InstancedBufferAttribute(texcoords, 2));
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    group.add(mesh);
    return true;
  };

  // ---------- fluid ----------

  // Velocity read by sampleFlow, kept here so the hot loops allocate nothing.
  let flowX = 0;
  let flowY = 0;

  /**
   * Bilinear sample of a velocity field at a world position, into flowX and flowY. Outside the
   * grid it reads zero, or the nearest edge with `clampToEdge`.
   */
  const sampleFlow = (
    fu: Float32Array,
    fv: Float32Array,
    x: number,
    y: number,
    clampToEdge: boolean,
  ) => {
    let gx = (x + FLUID_HALF) / CELL - 0.5;
    let gy = (y + FLUID_HALF) / CELL - 0.5;
    if (!clampToEdge && (gx < 0 || gy < 0 || gx > GRID - 1 || gy > GRID - 1)) {
      flowX = flowY = 0;
      return;
    }
    gx = gx < 0 ? 0 : gx > GRID - 1.001 ? GRID - 1.001 : gx;
    gy = gy < 0 ? 0 : gy > GRID - 1.001 ? GRID - 1.001 : gy;
    const i = gx | 0;
    const j = gy | 0;
    const fx = gx - i;
    const fy = gy - j;
    const k = j * GRID + i;
    const w00 = (1 - fx) * (1 - fy);
    const w10 = fx * (1 - fy);
    const w01 = (1 - fx) * fy;
    const w11 = fx * fy;
    flowX =
      fu[k] * w00 +
      fu[k + 1] * w10 +
      fu[k + GRID] * w01 +
      fu[k + GRID + 1] * w11;
    flowY =
      fv[k] * w00 +
      fv[k + 1] * w10 +
      fv[k + GRID] * w01 +
      fv[k + GRID + 1] * w11;
  };

  // Drags the fluid along the segment the pointer just travelled.
  const splat = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    vx: number,
    vy: number,
  ) => {
    const radius = tuning.splatRadius;
    const reach = radius * 2.5;
    const minI = Math.max(
      0,
      Math.floor((Math.min(ax, bx) - reach + FLUID_HALF) / CELL),
    );
    const maxI = Math.min(
      GRID - 1,
      Math.ceil((Math.max(ax, bx) + reach + FLUID_HALF) / CELL),
    );
    const minJ = Math.max(
      0,
      Math.floor((Math.min(ay, by) - reach + FLUID_HALF) / CELL),
    );
    const maxJ = Math.min(
      GRID - 1,
      Math.ceil((Math.max(ay, by) + reach + FLUID_HALF) / CELL),
    );
    const sx = bx - ax;
    const sy = by - ay;
    const length2 = sx * sx + sy * sy || 1;
    const r2 = radius * radius;
    for (let j = minJ; j <= maxJ; j++) {
      const y = -FLUID_HALF + (j + 0.5) * CELL;
      for (let i = minI; i <= maxI; i++) {
        const x = -FLUID_HALF + (i + 0.5) * CELL;
        const t = Math.min(
          1,
          Math.max(0, ((x - ax) * sx + (y - ay) * sy) / length2),
        );
        const dx = x - (ax + sx * t);
        const dy = y - (ay + sy * t);
        const weight = Math.min(
          1,
          Math.exp(-(dx * dx + dy * dy) / r2) * tuning.splatForce,
        );
        if (weight < 0.002) continue;
        const k = j * GRID + i;
        u[k] += (vx - u[k]) * weight;
        v[k] += (vy - v[k]) * weight;
      }
    }
  };

  /** Advances the fluid; returns its peak speed. */
  const stepFluid = (dt: number) => {
    // Vorticity confinement keeps the eddies the pointer leaves behind from smearing out.
    for (let j = 1; j < GRID - 1; j++) {
      for (let i = 1; i < GRID - 1; i++) {
        const k = j * GRID + i;
        vorticity[k] =
          (v[k + 1] - v[k - 1] - u[k + GRID] + u[k - GRID]) / (2 * CELL);
      }
    }
    const confine = tuning.vorticity * CELL * dt;
    for (let j = 2; j < GRID - 2; j++) {
      for (let i = 2; i < GRID - 2; i++) {
        const k = j * GRID + i;
        const nx = Math.abs(vorticity[k + 1]) - Math.abs(vorticity[k - 1]);
        const ny =
          Math.abs(vorticity[k + GRID]) - Math.abs(vorticity[k - GRID]);
        const scale =
          (confine * vorticity[k]) / (Math.sqrt(nx * nx + ny * ny) + 1e-5);
        u[k] += ny * scale;
        v[k] -= nx * scale;
      }
    }

    // Semi-Lagrangian self-advection.
    [u0, u] = [u, u0];
    [v0, v] = [v, v0];
    const decay = Math.exp(-tuning.fluidDecay * dt);
    for (let j = 0; j < GRID; j++) {
      const y = -FLUID_HALF + (j + 0.5) * CELL;
      for (let i = 0; i < GRID; i++) {
        const x = -FLUID_HALF + (i + 0.5) * CELL;
        const k = j * GRID + i;
        const bx = x - u0[k] * dt;
        const by = y - v0[k] * dt;
        sampleFlow(u0, v0, bx, by, true);
        u[k] = flowX * decay;
        v[k] = flowY * decay;
      }
    }

    // A short pressure projection: enough for the flow to curl around itself, local by design.
    for (let j = 0; j < GRID; j++) {
      for (let i = 0; i < GRID; i++) {
        const k = j * GRID + i;
        const r = i < GRID - 1 ? u[k + 1] : 0;
        const l = i > 0 ? u[k - 1] : 0;
        const t = j < GRID - 1 ? v[k + GRID] : 0;
        const b = j > 0 ? v[k - GRID] : 0;
        divergence[k] = ((r - l + t - b) / (2 * CELL)) * CELL * CELL;
      }
    }
    pressure.fill(0);
    for (
      let iteration = 0;
      iteration < tuning.pressureIterations;
      iteration++
    ) {
      for (let j = 0; j < GRID; j++) {
        for (let i = 0; i < GRID; i++) {
          const k = j * GRID + i;
          const l = pressure[i > 0 ? k - 1 : k];
          const r = pressure[i < GRID - 1 ? k + 1 : k];
          const b = pressure[j > 0 ? k - GRID : k];
          const t = pressure[j < GRID - 1 ? k + GRID : k];
          pressure[k] = (l + r + b + t - divergence[k]) * 0.25;
        }
      }
    }
    let peak = 0;
    for (let j = 0; j < GRID; j++) {
      for (let i = 0; i < GRID; i++) {
        const k = j * GRID + i;
        const l = pressure[i > 0 ? k - 1 : k];
        const r = pressure[i < GRID - 1 ? k + 1 : k];
        const b = pressure[j > 0 ? k - GRID : k];
        const t = pressure[j < GRID - 1 ? k + GRID : k];
        u[k] -= (r - l) / (2 * CELL);
        v[k] -= (t - b) / (2 * CELL);
        const speed = Math.abs(u[k]) + Math.abs(v[k]);
        if (speed > peak) peak = speed;
      }
    }
    return peak;
  };

  // ---------- particles ----------

  /** Advances the first `active` particles; returns how restless the most restless one is. */
  const stepParticles = (dt: number) => {
    const {
      gravity,
      tether,
      captureDrag,
      push: pushBase,
      lift: liftBase,
      poke,
    } = tuning;
    const curlBase = tuning.curl;
    const soft2 = tuning.softening * tuning.softening;
    const inverseCapture2 = 1 / (tuning.captureRadius * tuning.captureRadius);
    const calm = Math.exp(-tuning.calmRate * dt);
    const baseDrag = tuning.drag;
    const calmDrag = tuning.calmDrag;
    const poking = pointer.near;
    const px = pointer.x;
    const py = pointer.y;
    const poke2 = POKE_RADIUS * POKE_RADIUS;
    const pokeReach2 = poke2 * 4;
    const sampling = fluidActive;
    let restless = 0;

    for (let p = 0; p < active; p++) {
      const o = p * 3;
      const x = position[o];
      const y = position[o + 1];
      const z = position[o + 2];
      let vx = velocity[o];
      let vy = velocity[o + 1];
      let vz = velocity[o + 2];

      const rx = x - home[o];
      const ry = y - home[o + 1];
      const rz = z - home[o + 2];
      const r2 = rx * rx + ry * ry + rz * rz;
      const d2 = r2 + soft2;
      const pull = (gravity * mass[p]) / (d2 * Math.sqrt(d2)) + tether;
      let agitated = agitation[p];
      // A cheap bump in place of a Gaussian for the capture zone.
      const q = r2 * inverseCapture2;
      const drag =
        baseDrag + calmDrag * (1 - agitated) + captureDrag / (1 + q * q);
      const curl = curlBase * curlRate[p] * agitated;

      let ax = -pull * rx - drag * vx - curl * vy;
      let ay = -pull * ry - drag * vy + curl * vx;
      let az = -pull * rz - drag * vz;

      if (sampling) {
        sampleFlow(u, v, x, y, false);
        const ux = flowX;
        const uy = flowY;
        const flow2 = ux * ux + uy * uy;
        if (flow2 > 0.0025) {
          // Each particle reads the flow a little askew, so the cloud scatters instead of shearing.
          const flow = Math.sqrt(flow2);
          const c = turnCos[p];
          const s = turnSin[p];
          const dx = (ux * c - uy * s) / flow;
          const dy = (ux * s + uy * c) / flow;
          const shortfall = flow - (vx * dx + vy * dy);
          if (shortfall > 0) {
            const kick = Math.min(
              pushBase * push[p] * shortfall,
              shortfall / dt,
            );
            if (shortfall > agitated) agitated = shortfall > 1 ? 1 : shortfall;
            ax += dx * kick;
            ay += dy * kick;
            az += lift[p] * liftBase * kick;
          }
        }
      }

      if (poking) {
        const dx = x - px;
        const dy = y - py;
        const d2p = dx * dx + dy * dy;
        if (d2p < pokeReach2) {
          const t = 1 - d2p / pokeReach2;
          const force = (t * t * poke) / (Math.sqrt(d2p) + 1e-4);
          ax += dx * force;
          ay += dy * force;
        }
      }

      vx += ax * dt;
      vy += ay * dt;
      vz += az * dt;
      position[o] = x + vx * dt;
      position[o + 1] = y + vy * dt;
      position[o + 2] = z + vz * dt;
      velocity[o] = vx;
      velocity[o + 1] = vy;
      velocity[o + 2] = vz;
      agitation[p] = agitated * calm;

      const motion =
        (vx < 0 ? -vx : vx) + (vy < 0 ? -vy : vy) + (rx < 0 ? -rx : rx) * 0.1;
      if (motion > restless) restless = motion;
    }
    if (positionAttribute) {
      positionAttribute.clearUpdateRanges();
      positionAttribute.addUpdateRange(0, active * 3);
      positionAttribute.needsUpdate = true;
    }
    return restless;
  };

  // ---------- pointer ----------

  const onPointerMove = (event: PointerEvent) => {
    pointer.clientX = event.clientX;
    pointer.clientY = event.clientY;
    pointer.present = true;
    pointer.moved = true;
    settled = false;
    wake();
  };
  const onPointerLeave = () => {
    pointer.present = false;
    pointer.tracking = false;
    pointer.near = false;
    // Let anything the pointer was parting flow back.
    settled = false;
    wake();
  };

  /** Projects the pointer onto the mark's plane, in the mark's own coordinates. */
  const trackPointer = (dt: number) => {
    const moved = pointer.moved;
    pointer.moved = false;
    if (!pointer.present) return false;
    const bounds = canvas.getBoundingClientRect();
    pointer.ndcX = ((pointer.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.ndcY = -((pointer.clientY - bounds.top) / bounds.height) * 2 + 1;

    group.updateMatrixWorld();
    normal.set(0, 0, 1);
    plane
      .setFromNormalAndCoplanarPoint(normal, hit.set(0, 0, 0))
      .applyMatrix4(group.matrixWorld);
    ray.origin.setFromMatrixPosition(camera.matrixWorld);
    ray.direction
      .set(pointer.ndcX, pointer.ndcY, 0.5)
      .unproject(camera)
      .sub(ray.origin)
      .normalize();
    if (!ray.intersectPlane(plane, hit)) return false;
    hit.applyMatrix4(inverse.copy(group.matrixWorld).invert());

    pointer.previousX = pointer.tracking ? pointer.x : hit.x;
    pointer.previousY = pointer.tracking ? pointer.y : hit.y;
    pointer.tracking = true;
    pointer.x = hit.x;
    pointer.y = hit.y;
    const vx = (pointer.x - pointer.previousX) / dt;
    const vy = (pointer.y - pointer.previousY) / dt;
    const speed = Math.hypot(vx, vy);
    const scale = speed > MAX_POINTER_SPEED ? MAX_POINTER_SPEED / speed : 1;
    pointer.vx = vx * scale;
    pointer.vy = vy * scale;
    pointer.near =
      Math.abs(hit.x) < FLUID_HALF - 0.5 && Math.abs(hit.y) < FLUID_HALF - 0.5;
    return moved && speed > 0.05;
  };

  // ---------- loop ----------

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(1, bounds.width);
    const height = Math.max(1, bounds.height);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;

    // Size the scene so the mark covers exactly the box the static image did.
    const box = frame.getBoundingClientRect();
    const image = imageAspect || 1;
    const markHeight = Math.max(
      1,
      Math.min(box.height, box.width / image) * fill,
    );
    if (particles > 0) {
      const artworkWidth = sourceImage.naturalWidth * TEXTURE_SCALE;
      const artworkHeight = sourceImage.naturalHeight * TEXTURE_SCALE;
      const textureScale = (markHeight * pixelRatio) / artworkHeight;
      const paddedWidth = Math.ceil(artworkWidth / tileSize) * tileSize;
      const paddedHeight = Math.ceil(artworkHeight / tileSize) * tileSize;
      const textureWidth = Math.max(1, Math.round(paddedWidth * textureScale));
      const textureHeight = Math.max(
        1,
        Math.round(paddedHeight * textureScale),
      );
      if (
        !texture ||
        textureCanvas.width !== textureWidth ||
        textureCanvas.height !== textureHeight
      ) {
        texture?.dispose();
        textureCanvas.width = textureWidth;
        textureCanvas.height = textureHeight;
        const drawWidth = (textureWidth * artworkWidth) / paddedWidth;
        const drawHeight = (textureHeight * artworkHeight) / paddedHeight;
        textureCanvas
          .getContext("2d")
          ?.drawImage(sourceImage, 0, 0, drawWidth, drawHeight);
        texture = new CanvasTexture(textureCanvas);
        texture.premultiplyAlpha = true;
        texture.generateMipmaps = false;
        texture.minFilter = NearestFilter;
        texture.magFilter = NearestFilter;
        material.uniforms.uArtwork.value = texture;
      }
    }
    const halfHeight = (MARK_HALF_HEIGHT * height) / markHeight;
    camera.position.z = halfHeight / TAN_HALF_FOV;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    needsRender = true;
    wake();
  };

  const tick = (now: number) => {
    frameId = 0;
    if (!running) return;
    const frameSeconds = Math.min(0.033, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    const dt = frameSeconds * tuning.speed;

    // Tilt only while the particles are disturbed. At rest, the artwork is flat.
    const targetX = pointer.present
      ? -clamp(pointer.ndcY, -1.5, 1.5) * PARALLAX_X
      : 0;
    const targetY = pointer.present
      ? clamp(pointer.ndcX, -1.5, 1.5) * PARALLAX_Y
      : 0;
    const ease = 1 - Math.exp(-frameSeconds * 2.5);
    group.rotation.x += (targetX - group.rotation.x) * ease;
    group.rotation.y += (targetY - group.rotation.y) * ease;

    // Measured over simulation time, so the pointer's velocity is already in the fluid's units.
    const moving = trackPointer(dt);
    let stepped = false;
    const start = performance.now();
    if (moving && pointer.near) {
      splat(
        pointer.previousX,
        pointer.previousY,
        pointer.x,
        pointer.y,
        pointer.vx,
        pointer.vy,
      );
      fluidActive = true;
    }
    if (fluidActive && stepFluid(dt) < 0.004 && !moving) {
      u.fill(0);
      v.fill(0);
      fluidActive = false;
    }
    if (fluidActive || moving || !settled) {
      settled = stepParticles(dt) < SETTLED_EPSILON && !fluidActive;
      if (settled) {
        position.set(home);
        velocity.fill(0);
        agitation.fill(0);
        group.rotation.set(0, 0, 0);
        positionAttribute?.clearUpdateRanges();
        if (positionAttribute) positionAttribute.needsUpdate = true;
      }
      stepped = true;
    }
    if (stepped && !settled) adapt(performance.now() - start);

    if (stepped || needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
      if (!ready) {
        ready = true;
        onReady();
      }
    }
    if (!settled) frameId = requestAnimationFrame(tick);
  };

  // Preserve all tiles in the rendered mark, and simulate fewer under load.
  const adapt = (ms: number) => {
    simCost = simSamples ? simCost * 0.9 + ms * 0.1 : ms;
    simSamples++;
    if (
      simSamples < 30 ||
      simCost < SIM_BUDGET_MS ||
      active <= MIN_PARTICLES ||
      !geometry
    )
      return;
    // Any particles left behind snap home, since they are no longer simulated.
    const next = Math.max(MIN_PARTICLES, Math.floor(active * 0.7));
    for (let p = next; p < active; p++) {
      const o = p * 3;
      position[o] = home[o];
      position[o + 1] = home[o + 1];
      position[o + 2] = home[o + 2];
    }
    active = next;
    simSamples = 0;
  };

  const wake = () => {
    if (!running || frameId) return;
    last = 0;
    frameId = requestAnimationFrame(tick);
  };

  const setRunning = (next: boolean) => {
    running = next && onScreen && particles > 0 && !document.hidden;
    if (running) wake();
    else if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };

  const onVisibility = () => setRunning(true);
  const intersection = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    setRunning(true);
  });
  const resizeObserver = new ResizeObserver(resize);

  let imageAspect = 0;
  const sourceImage = new Image();
  sourceImage.decoding = "async";
  sourceImage.onload = () => {
    if (disposed) return;
    imageAspect = sourceImage.naturalWidth / sourceImage.naturalHeight;
    if (!build(sourceImage)) return;
    resizeObserver.observe(canvas);
    resizeObserver.observe(frame);
    resize();
    intersection.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    pointerTarget.addEventListener("pointermove", onPointerMove, {
      passive: true,
    });
    pointerTarget.addEventListener("pointerdown", onPointerMove, {
      passive: true,
    });
    pointerTarget.addEventListener("pointerleave", onPointerLeave);
    pointerTarget.addEventListener("pointercancel", onPointerLeave);
  };
  sourceImage.src = src;

  return {
    dispose() {
      disposed = true;
      running = false;
      if (frameId) cancelAnimationFrame(frameId);
      intersection.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      pointerTarget.removeEventListener("pointermove", onPointerMove);
      pointerTarget.removeEventListener("pointerdown", onPointerMove);
      pointerTarget.removeEventListener("pointerleave", onPointerLeave);
      pointerTarget.removeEventListener("pointercancel", onPointerLeave);
      geometry?.dispose();
      texture?.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

function gaussian() {
  return (
    Math.sqrt(-2 * Math.log(1 - Math.random())) *
    Math.cos(2 * Math.PI * Math.random())
  );
}

function clamp(value: number, min: number, max: number) {
  return value < min ? min : value > max ? max : value;
}
