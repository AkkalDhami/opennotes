import { cn } from "cn"
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

const DARK_OPACITY = 0.65
const LIGHT_OPACITY = 0.55

const FRAGMENT = `precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform vec3 u_colour;
uniform float u_light; // 1.0 when the page background is light, 0.0 when dark

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
float grain() {
  return hash(gl_FragCoord.xy * 0.731 + floor(u_time * 12.0) * 1.37) - 0.5;
}

// Returns premultiplied RGBA: only the glow is drawn, everything else is transparent
vec4 scene(vec2 uv, float aspect, float t, vec3 colour) {
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 centre = vec2(aspect * 0.5, -1.2);
  vec2 from = p - centre;
  float edge = length(from) - 1.56;
  float around = atan(from.x, from.y);
  float bright = 0.16 + 0.84 * exp(-pow((around - 0.16 * sin(t * 0.3)) * 2.6, 2.0));

  // Rim colour: pale on dark backgrounds, deeper than the accent on light ones
  vec3 hot = mix(mix(colour, vec3(1.0), 0.75), colour * 0.55, u_light);

  float outside = step(0.0, edge);
  float halo = 0.0;
  halo += exp(-max(edge, 0.0) * 4.2) * outside * 0.6 * bright;
  halo += exp(-max(edge, 0.0) * 14.0) * outside * 0.7 * bright;
  halo += exp(edge * 16.0) * (1.0 - outside) * 0.3 * bright;
  float rim = exp(-abs(edge) * 130.0) * 1.25 * bright;

  float strength = halo + rim;
  vec3 tint = (colour * halo + hot * rim) / max(strength, 0.0001);

  float a = 1.0 - exp(-strength * 1.6);
  a = clamp(a * (1.0 + grain() * 0.35), 0.0, 1.0);
  a *= mix(${DARK_OPACITY.toFixed(2)}, ${LIGHT_OPACITY.toFixed(2)}, u_light);

  return vec4(tint * a, a);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_size;
  gl_FragColor = scene(uv, u_size.x / u_size.y, u_time, u_colour);
}`

const VERTEX =
  "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }"

// Fades the glow out toward the bottom and sides so it never ends in a hard edge
const FADE: CSSProperties = {
  maskImage:
    "linear-gradient(to bottom, #000 70%, transparent 100%), linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)",
  maskComposite: "intersect",
  WebkitMaskImage:
    "linear-gradient(to bottom, #000 70%, transparent 100%), linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)",
  WebkitMaskComposite: "source-in",
}

export interface EclipseProps {
  children?: ReactNode
  canvasClassName?: string
}

export function Eclipse({ children, canvasClassName }: EclipseProps) {
  const ref = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true })
    if (!gl) return

    // Converts any CSS colour (rgb, oklch, color(), ...) to 0-1 sRGB values
    const probe = document.createElement("canvas")
    probe.width = probe.height = 1
    const pctx = probe.getContext("2d", { willReadFrequently: true })
    const toRgb = (css: string): [number, number, number] => {
      if (!pctx) return [0, 0, 0]
      pctx.clearRect(0, 0, 1, 1)
      pctx.fillStyle = "#000"
      pctx.fillStyle = css
      pctx.fillRect(0, 0, 1, 1)
      const d = pctx.getImageData(0, 0, 1, 1).data
      return [d[0] / 255, d[1] / 255, d[2] / 255]
    }

    const compile = (type: number, source: string): WebGLShader => {
      const part = gl.createShader(type)
      if (!part) throw new Error("Could not create shader")
      gl.shaderSource(part, source)
      gl.compileShader(part)
      return part
    }

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    )
    const corner = gl.getAttribLocation(program, "corner")
    gl.enableVertexAttribArray(corner)
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    const size = gl.getUniformLocation(program, "u_size")
    const time = gl.getUniformLocation(program, "u_time")
    const tone = gl.getUniformLocation(program, "u_colour")
    const light = gl.getUniformLocation(program, "u_light")

    const host = canvas.parentElement ?? canvas
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    let frame = 0
    let seen = true

    const draw = (now: number): void => {
      frame = 0
      const [r, g, b] = toRgb(getComputedStyle(canvas).color)
      gl.uniform3f(tone, r, g, b)

      // Pick the light or dark treatment from the section's real background
      const [br, bg, bb] = toRgb(getComputedStyle(host).backgroundColor)
      const luminance = 0.2126 * br + 0.7152 * bg + 0.0722 * bb
      gl.uniform1f(light, luminance > 0.5 ? 1 : 0)

      gl.uniform2f(size, canvas.width, canvas.height)
      gl.uniform1f(time, still ? 8 : now / 1000)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (seen && !still) frame = requestAnimationFrame(draw)
    }
    const start = (): void => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const sized = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth * 1
      canvas.height = canvas.clientHeight * 1
      gl.viewport(0, 0, canvas.width, canvas.height)
      start()
    })
    const watched = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting
      if (seen) start()
    })
    sized.observe(canvas)
    watched.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      sized.disconnect()
      watched.disconnect()
    }
  }, [])

  return (
    <section className="relative grid place-items-center overflow-hidden bg-background">
      <canvas
        ref={ref}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full text-primary",
          canvasClassName
        )}
        style={FADE}
      />
      <div className="relative isolate p-8 text-center">{children}</div>
    </section>
  )
}
