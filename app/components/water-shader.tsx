'use client';

import { useEffect, useRef } from 'react';

const vertexShader = `#version 300 es
layout(location = 0) in vec4 a_position;
void main() { gl_Position = a_position; }`;

// Sunlit water seen at a low angle: a wave height field, its normals, and a
// sharp sun reflection that breaks into glints. u_light moves the sun.
const fragmentShader = `#version 300 es
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_light;
uniform float u_dim;

out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}

float waves(vec2 p, float t) {
  float h = .45 * sin(dot(p, vec2(.8, .6)) * 1.1 + t * .8);
  h += .3 * sin(dot(p, vec2(-.5, 1.)) * 1.9 - t * 1.05);
  float a = .55;
  vec2 q = p;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    h += a * (noise(q + vec2(.45 * t, .3 * t)) * 2. - 1.);
    q = m * q;
    a *= .5;
  }
  return h;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  float t = u_time;

  // Flatten the far water (top of the screen) so it reads as a surface at an angle.
  float depth = mix(1., 3.4, pow(uv.y, 1.25));
  vec2 p = vec2((uv.x - .5) * aspect * depth, depth * 2.4) * 2.6;

  float e = .03 * depth;
  float dx = waves(p + vec2(e, 0.), t) - waves(p - vec2(e, 0.), t);
  float dz = waves(p + vec2(0., e), t) - waves(p - vec2(0., e), t);
  vec3 n = normalize(vec3(-dx / (2. * e) * .32, 1., -dz / (2. * e) * .32));

  vec3 eye = normalize(vec3((uv.x - .5) * aspect * .9, -mix(.85, .22, uv.y), 1.));
  vec3 r = reflect(eye, n);
  vec3 sun = normalize(vec3((u_light.x - .5) * 1.6, .22 + .3 * u_light.y, 1.));

  float fresnel = .04 + .96 * pow(1. - max(dot(-eye, n), 0.), 5.);
  vec3 deep = vec3(.09, .12, .15);
  vec3 sky = mix(vec3(.38, .43, .48), vec3(.74, .77, .8), clamp(r.y * 1.6, 0., 1.));
  vec3 color = mix(deep, sky, clamp(fresnel * 1.4, 0., 1.));

  float facing = max(dot(r, sun), 0.);
  float sheen = pow(facing, 12.) * .45;
  float twinkle = .55 + .45 * noise(p * 9. + vec2(t * 2.3, -t * 1.7));
  float glint = pow(facing, 480.) * 8. * twinkle;
  color += vec3(1., .97, .9) * (sheen + glint);

  color = 1. - exp(-color * 1.6);
  color *= mix(1., .38, u_dim);
  color += 1. / 256. * (hash(gl_FragCoord.xy) - .5);
  fragColor = vec4(color, 1.);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function WaterShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return;

    const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
    const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vertex || !fragment) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    const activateProgram = gl.useProgram.bind(gl);
    activateProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);

    // The wave field is heavier than a gradient, so cap the drawing buffer.
    const maxPixels = 2_600_000;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      const limitedRatio = Math.min(pixelRatio, Math.sqrt(maxPixels / Math.max(1, rect.width * rect.height)));
      const width = Math.max(1, Math.round(rect.width * limitedRatio));
      const height = Math.max(1, Math.round(rect.height * limitedRatio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uniform('u_resolution'), width, height);
      }
    };

    // The sun's reflection drifts toward the pointer.
    const light = { x: .62, y: .55 };
    const target = { ...light };
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (event.clientY > rect.bottom) return;
      target.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      target.y = Math.min(1, Math.max(0, 1 - (event.clientY - rect.top) / rect.height));
    };

    // The hero is pinned, so scroll distance dims the water and, once the
    // opaque sections fully cover it, stops drawing.
    let dim = 0;
    let covered = false;
    const onScroll = () => {
      dim = Math.min(1, window.scrollY / window.innerHeight);
      const wasCovered = covered;
      covered = window.scrollY > window.innerHeight * 1.8;
      if (wasCovered && !covered) refresh();
      else if (motion.matches) refresh();
    };

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    let frame: number | null = null;
    const start = performance.now();
    const render = (now: number) => {
      frame = null;
      if (!visible || covered || document.hidden) return;
      gl.uniform1f(uniform('u_dim'), dim);
      light.x += (target.x - light.x) * .04;
      light.y += (target.y - light.y) * .04;
      gl.uniform2f(uniform('u_light'), light.x, light.y);
      gl.uniform1f(uniform('u_time'), motion.matches ? 0 : 1.5 * (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!motion.matches) frame = requestAnimationFrame(render);
    };
    const refresh = () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      resize();
      render(performance.now());
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    visibility.observe(canvas);
    motion.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    refresh();

    return () => {
      observer.disconnect();
      visibility.disconnect();
      motion.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-shader" aria-hidden="true" />;
}
