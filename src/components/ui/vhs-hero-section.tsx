import { gsap } from "gsap"
import { useEffect, useRef, useState, useCallback, useMemo } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import * as THREE from "three"

interface DistortHeroProps {
  onStart: () => void;
}

/* ── WebGL Distortion Background ── */

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  uniform float uTime;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;

    // VHS-style horizontal distortion
    float noise = random(vec2(uv.y * 100.0, uTime * 10.0));
    float distort = sin(uv.y * 50.0 + uTime * 3.0) * 0.003;
    distort += noise * 0.002;
    uv.x += distort;

    // Scanlines
    float scanline = sin(uv.y * uResolution.y * 1.5) * 0.04;

    // Color channels with chromatic aberration
    float r = sin(uv.x * 3.0 + uTime * 0.5) * 0.5 + 0.5;
    float g = sin(uv.y * 2.0 + uTime * 0.3) * 0.5 + 0.5;
    float b = sin((uv.x + uv.y) * 2.5 + uTime * 0.7) * 0.5 + 0.5;

    // Brand purple/pink palette
    vec3 color1 = vec3(0.102, 0.039, 0.180);  // #1a0a2e deep purple
    vec3 color2 = vec3(0.529, 0.357, 0.820);  // #875BD1 brand purple
    vec3 color3 = vec3(0.667, 0.373, 0.549);  // #AA5F8C brand rose
    vec3 color4 = vec3(0.275, 0.098, 0.357);  // #46195B plum

    vec3 col = mix(color1, color4, r);
    col = mix(col, color2, g * 0.4);
    col = mix(col, color3, b * 0.25);

    // Add scanline effect
    col += scanline;

    // VHS noise flicker
    float flicker = random(vec2(uTime * 0.1, 0.0)) * 0.03;
    col += flicker;

    // Vignette
    float vignette = 1.0 - length((vUv - 0.5) * 1.3);
    vignette = smoothstep(0.0, 0.7, vignette);
    col *= vignette;

    gl_FragColor = vec4(col, 1.0);
  }
`

function DistortionBackground() {
  const meshRef = useRef<THREE.Mesh>(null)

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
  }), [])

  useFrame((_, delta) => {
    uniforms.uTime.value += delta
  })

  useEffect(() => {
    const handleResize = () => {
      uniforms.uResolution.value.set(window.innerWidth, window.innerHeight)
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [uniforms])

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}

function NoiseParticles() {
  const pointsRef = useRef<THREE.Points>(null)
  const count = 800

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2
      vel[i * 3] = (Math.random() - 0.5) * 0.002
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.002
      vel[i * 3 + 2] = 0
    }
    return { positions: pos, velocities: vel }
  }, [])

  useFrame(() => {
    if (!pointsRef.current) return
    const pos = pointsRef.current.geometry.attributes.position.array as Float32Array
    for (let i = 0; i < count; i++) {
      pos[i * 3] += velocities[i * 3]
      pos[i * 3 + 1] += velocities[i * 3 + 1]
      if (Math.abs(pos[i * 3]) > 2) velocities[i * 3] *= -1
      if (Math.abs(pos[i * 3 + 1]) > 2) velocities[i * 3 + 1] *= -1
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.008}
        color="#875BD1"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  )
}

/* ── WebGL Canvas Wrapper ── */

function WebGLBackground() {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div style={{
        position: "absolute", inset: 0,
        background: `linear-gradient(135deg,
          #1a0a2e 0%, #2d1654 15%, #46195B 30%, #5a2d7a 45%,
          #875BD1 55%, #AA5F8C 70%, #c97aab 80%, #d4a0c0 90%, #EFF6FE 100%)`,
      }} />
    )
  }

  return (
    <Canvas
      style={{ position: "absolute", inset: 0 }}
      camera={{ position: [0, 0, 1] }}
      gl={{ antialias: false, alpha: false }}
      onError={() => setHasError(true)}
    >
      <DistortionBackground />
      <NoiseParticles />
    </Canvas>
  )
}

/* ── Hero Section ── */

export default function DistortHero({ onStart }: DistortHeroProps) {
  const heroRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const subtitleRef = useRef<HTMLParagraphElement>(null)
  const buttonRef = useRef<HTMLDivElement>(null)

  const [isLoaded, setIsLoaded] = useState(false)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!titleRef.current) return
    const x = (e.clientX / window.innerWidth - 0.5) * 30
    const y = (e.clientY / window.innerHeight - 0.5) * 30
    gsap.to(titleRef.current, {
      x: x * 0.1,
      y: y * 0.05,
      duration: 0.3,
      ease: "power2.out",
    })
  }, [])

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [handleMouseMove])

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 300)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isLoaded) return

    const ctx = gsap.context(() => {
      gsap.set([titleRef.current, subtitleRef.current, buttonRef.current], {
        opacity: 0,
        y: 60,
        filter: "blur(10px)",
      })

      const tl = gsap.timeline({ delay: 0.2 })

      tl.to(titleRef.current, {
        opacity: 1, y: 0, filter: "blur(0px)",
        duration: 1.2, ease: "back.out(1.5)",
      })
        .to(subtitleRef.current, {
          opacity: 1, y: 0, filter: "blur(0px)",
          duration: 1, ease: "power3.out",
        }, "-=0.7")
        .to(buttonRef.current, {
          opacity: 1, y: 0, filter: "blur(0px)",
          duration: 0.8, ease: "power3.out",
        }, "-=0.5")

      const glitchTl = gsap.timeline({ repeat: -1, repeatDelay: 3 })
      glitchTl
        .to(heroRef.current, { filter: "hue-rotate(180deg) saturate(2)", duration: 0.1 })
        .to(heroRef.current, { filter: "none", duration: 0.1 })
        .to(heroRef.current, { x: 5, duration: 0.05 })
        .to(heroRef.current, { x: -5, duration: 0.05 })
        .to(heroRef.current, { x: 0, duration: 0.05 })
    }, heroRef)

    return () => ctx.revert()
  }, [isLoaded])

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        overflow: "hidden",
        minHeight: "100vh",
        background: "#0a0a1a",
      }}
    >
      {/* WebGL Three.js Background */}
      <WebGLBackground />

      {/* Noise overlay */}
      <div
        style={{
          position: "absolute", inset: 0, zIndex: 1, opacity: 0.08, pointerEvents: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Hero Content */}
      <div
        ref={heroRef}
        style={{
          position: "relative", zIndex: 10,
          display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center",
          padding: "2rem 1.5rem",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: "64rem", margin: "0 auto" }}>
          <div ref={titleRef}>
            <h1
              style={{
                fontSize: "clamp(2.8rem, 10vw, 7rem)",
                fontFamily: "'Lato', sans-serif",
                fontWeight: 900,
                color: "#EFF6FE",
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
                textShadow: "2px 0 #875BD1, -2px 0 #99CCC3, 0 0 40px rgba(135,91,209,0.5)",
              }}
            >
              Learn Smarter.
              <br />
              <span style={{ color: "#99CCC3" }}>Choose Your Path.</span>
            </h1>
          </div>

          <p
            ref={subtitleRef}
            style={{
              fontFamily: "'Inter', sans-serif",
              color: "rgba(239,246,254,0.85)",
              fontSize: "clamp(1rem, 2vw, 1.4rem)",
              marginTop: "2rem",
              marginBottom: "3rem",
              maxWidth: "40rem",
              marginLeft: "auto",
              marginRight: "auto",
              lineHeight: 1.7,
              letterSpacing: "0.02em",
            }}
          >
            Interactive video training that adapts to your decisions.
            <br />
            Every choice shapes your learning journey.
          </p>

          <div ref={buttonRef}>
            <button
              onClick={onStart}
              style={{
                fontFamily: "'Lato', sans-serif",
                fontSize: "1.1rem",
                fontWeight: 700,
                textTransform: "uppercase" as const,
                letterSpacing: "0.1em",
                color: "#EFF6FE",
                background: "rgba(70, 25, 91, 0.5)",
                border: "2px solid rgba(239,246,254,0.3)",
                borderRadius: "9999px",
                padding: "1rem 3rem",
                cursor: "pointer",
                backdropFilter: "blur(8px)",
                transition: "all 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(135, 91, 209, 0.6)"
                e.currentTarget.style.transform = "scale(1.05)"
                e.currentTarget.style.boxShadow = "0 0 40px rgba(135, 91, 209, 0.5)"
                e.currentTarget.style.borderColor = "#875BD1"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(70, 25, 91, 0.5)"
                e.currentTarget.style.transform = "scale(1)"
                e.currentTarget.style.boxShadow = "none"
                e.currentTarget.style.borderColor = "rgba(239,246,254,0.3)"
              }}
            >
              Start Training
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
