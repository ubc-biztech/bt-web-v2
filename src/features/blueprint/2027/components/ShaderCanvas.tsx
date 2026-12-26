import { useEffect, useRef } from "react";

const vertexSource = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const MAX_PIXEL_RATIO = 1.5;

function createProgram(gl: WebGLRenderingContext, fragmentSource: string) {
  const program = gl.createProgram();
  if (!program) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(
    gl.getAttribLocation(program, "position"),
    2,
    gl.FLOAT,
    false,
    0,
    0,
  );
  return program;
}

export default function ShaderCanvas({
  shader,
  className,
}: {
  shader: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement("canvas");
    canvas.className = "block size-full";
    const gl = canvas.getContext("webgl", { antialias: false });
    const program = gl && createProgram(gl, shader);
    if (!gl || !program) return;
    container.append(canvas);

    const resolution = gl.getUniformLocation(program, "uResolution");
    const pointer = gl.getUniformLocation(program, "uPointer");
    const time = gl.getUniformLocation(program, "uTime");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;

    const draw = () => {
      current.x += (target.x - current.x) * 0.05;
      current.y += (target.y - current.y) * 0.05;
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform2f(pointer, current.x, current.y);
      gl.uniform1f(time, reducedMotion ? 20 : performance.now() / 1000 + 20);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
      canvas.width = container.clientWidth * ratio;
      canvas.height = container.clientHeight * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };
    const movePointer = ({ clientX, clientY }: PointerEvent) => {
      target.x = (clientX / window.innerWidth) * 2 - 1;
      target.y = 1 - (clientY / window.innerHeight) * 2;
    };

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reducedMotion) loop();
    });
    resizeObserver.observe(container);
    visibilityObserver.observe(container);
    window.addEventListener("pointermove", movePointer);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", movePointer);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [shader]);

  return <div ref={containerRef} aria-hidden className={className} />;
}
