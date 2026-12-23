import { Component, type ReactNode, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

interface HeroSakuraCanvasProps {
  isNight: boolean
  mouseOffset: { x: number; y: number }
}

interface PetalSeed {
  x: number
  y: number
  z: number
  speedY: number
  driftX: number
  phase: number
  scale: number
  rotSpeedX: number
  rotSpeedY: number
  rotSpeedZ: number
  color: string
}

const PETAL_COLORS_LIGHT = ['#F9C4D6', '#FDE2EC', '#EB86A8', '#F6B8CE', '#FFE9F1']
const PETAL_COLORS_NIGHT = ['#E49AB6', '#C7B8EE', '#D88BA8', '#A5C9F0', '#F0BDD0']

function createSakuraPetalGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.18)
  shape.bezierCurveTo(0.14, -0.1, 0.2, 0.08, 0.08, 0.22)
  shape.quadraticCurveTo(0.03, 0.16, 0, 0.14)
  shape.quadraticCurveTo(-0.03, 0.16, -0.08, 0.22)
  shape.bezierCurveTo(-0.2, 0.08, -0.14, -0.1, 0, -0.18)
  return new THREE.ShapeGeometry(shape, 12)
}

function createHangulTexture(
  glyph: string,
  borderColor: string,
  textColor: string,
): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (ctx) {
    // Transparent background with subtle inner border + centered Hangul glyph
    ctx.clearRect(0, 0, size, size)

    // Delicate rounded-look inner frame
    ctx.strokeStyle = borderColor
    ctx.lineWidth = 6
    ctx.strokeRect(18, 18, size - 36, size - 36)

    // Crisp centered Hangul glyph
    ctx.fillStyle = textColor
    ctx.font = '700 138px "Noto Sans KR", "Be Vietnam Pro", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(glyph, size / 2, size / 2 + 6)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function SakuraPetals({ isNight }: { isNight: boolean }) {
  const groupRef = useRef<THREE.Group>(null)
  const petalGeo = useMemo(() => createSakuraPetalGeometry(), [])

  useEffect(() => {
    return () => {
      petalGeo.dispose()
    }
  }, [petalGeo])

  const seeds = useMemo<PetalSeed[]>(() => {
    const colors = isNight ? PETAL_COLORS_NIGHT : PETAL_COLORS_LIGHT
    return Array.from({ length: 26 }, (_, i) => {
      const s1 = Math.sin(i * 12.9898) * 43758.5453
      const r1 = s1 - Math.floor(s1)
      const s2 = Math.sin(i * 78.233 + 1.5) * 43758.5453
      const r2 = s2 - Math.floor(s2)
      const s3 = Math.sin(i * 39.425 + 4.1) * 43758.5453
      const r3 = s3 - Math.floor(s3)

      return {
        x: (r1 - 0.5) * 12.5,
        y: (r2 - 0.5) * 6.5,
        z: -2.4 + r3 * 2.8,
        speedY: 0.22 + r2 * 0.24,
        driftX: 0.14 + r1 * 0.18,
        phase: r3 * Math.PI * 2,
        scale: 0.65 + r1 * 0.72,
        rotSpeedX: 0.35 + r2 * 0.55,
        rotSpeedY: 0.25 + r3 * 0.55,
        rotSpeedZ: 0.2 + r1 * 0.45,
        color: colors[i % colors.length],
      }
    })
  }, [isNight])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const clampedDelta = Math.min(delta, 0.05)

    groupRef.current.children.forEach((child, idx) => {
      const seed = seeds[idx]
      if (!seed) return
      child.position.y -= seed.speedY * clampedDelta
      child.position.x += Math.sin(t * 0.65 + seed.phase) * seed.driftX * clampedDelta

      if (child.position.y < -3.6) {
        child.position.y = 3.6
        child.position.x = seed.x
      }

      child.rotation.x += seed.rotSpeedX * clampedDelta
      child.rotation.y += seed.rotSpeedY * clampedDelta
      child.rotation.z += seed.rotSpeedZ * clampedDelta
    })
  })

  return (
    <group ref={groupRef}>
      {seeds.map((seed, idx) => (
        <mesh
          key={idx}
          geometry={petalGeo}
          position={[seed.x, seed.y, seed.z]}
          scale={seed.scale}
        >
          <meshStandardMaterial
            color={seed.color}
            roughness={0.55}
            metalness={0.05}
            transparent
            opacity={isNight ? 0.68 : 0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

interface HangulCubeSpec {
  glyph: string
  position: [number, number, number]
  baseRot: [number, number, number]
  bgStartLight: string
  bgEndLight: string
  bgStartNight: string
  bgEndNight: string
  borderLight: string
  borderNight: string
  textLight: string
  textNight: string
  floatSpeed: number
}

const HANGUL_CUBES: HangulCubeSpec[] = [
  {
    glyph: '한',
    position: [-4.75, 1.15, -0.6],
    baseRot: [0.14, 0.3, -0.06],
    bgStartLight: '#FFEBF3',
    bgEndLight: '#FFD5E5',
    bgStartNight: '#4A314C',
    bgEndNight: '#332645',
    borderLight: 'rgba(235, 134, 168, 0.55)',
    borderNight: 'rgba(240, 155, 184, 0.55)',
    textLight: '#C85680',
    textNight: '#F9C6D8',
    floatSpeed: 1.5,
  },
  {
    glyph: '국',
    position: [-4.35, -1.18, -0.9],
    baseRot: [-0.1, 0.26, 0.07],
    bgStartLight: '#EBF5FF',
    bgEndLight: '#D3EAFF',
    bgStartNight: '#2B3E5C',
    bgEndNight: '#24304C',
    borderLight: 'rgba(125, 185, 240, 0.55)',
    borderNight: 'rgba(142, 196, 245, 0.52)',
    textLight: '#4284C4',
    textNight: '#C4E3FF',
    floatSpeed: 1.8,
  },
  {
    glyph: '어',
    position: [4.75, 1.15, -0.65],
    baseRot: [0.14, -0.3, 0.06],
    bgStartLight: '#F3EEFF',
    bgEndLight: '#E2D8FA',
    bgStartNight: '#3C345E',
    bgEndNight: '#2C264A',
    borderLight: 'rgba(181, 168, 230, 0.62)',
    borderNight: 'rgba(195, 183, 238, 0.55)',
    textLight: '#735EB5',
    textNight: '#E2DAFF',
    floatSpeed: 1.65,
  },
  {
    glyph: '5',
    position: [4.35, -1.15, -0.85],
    baseRot: [-0.12, -0.24, -0.07],
    bgStartLight: '#E8FAF2',
    bgEndLight: '#CEEFE1',
    bgStartNight: '#274746',
    bgEndNight: '#21363E',
    borderLight: 'rgba(108, 196, 161, 0.58)',
    borderNight: 'rgba(124, 208, 174, 0.52)',
    textLight: '#3B9673',
    textNight: '#BEF0DC',
    floatSpeed: 1.4,
  },
]

function HangulCube({
  spec,
  isNight,
  mouseOffset,
}: {
  spec: HangulCubeSpec
  isNight: boolean
  mouseOffset: { x: number; y: number }
}) {
  const meshRef = useRef<THREE.Group>(null)

  const texture = useMemo(
    () =>
      createHangulTexture(
        spec.glyph,
        isNight ? spec.borderNight : spec.borderLight,
        isNight ? spec.textNight : spec.textLight,
      ),
    [spec, isNight],
  )

  useEffect(() => {
    return () => {
      texture.dispose()
    }
  }, [texture])

  useFrame((_, delta) => {
    if (!meshRef.current) return
    const targetRotY = spec.baseRot[1] + mouseOffset.x * 0.42
    const targetRotX = spec.baseRot[0] - mouseOffset.y * 0.3
    const speed = Math.min(delta * 3.5, 0.12)
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotY, speed)
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotX, speed)
  })

  return (
    <Float speed={spec.floatSpeed} rotationIntensity={0.2} floatIntensity={0.48}>
      <group ref={meshRef} position={spec.position} rotation={spec.baseRot}>
        <RoundedBox args={[0.84, 0.84, 0.84]} radius={0.16} smoothness={4}>
          <meshPhysicalMaterial
            color={isNight ? spec.bgStartNight : spec.bgStartLight}
            roughness={0.28}
            metalness={0.04}
            transmission={0.22}
            transparent
            opacity={isNight ? 0.82 : 0.84}
            clearcoat={0.65}
            clearcoatRoughness={0.2}
          />
        </RoundedBox>
        {/* Front & back centered Hangul decal planes */}
        <mesh position={[0, 0, 0.425]}>
          <planeGeometry args={[0.72, 0.72]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} />
        </mesh>
        <mesh position={[0, 0, -0.425]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.72, 0.72]} />
          <meshBasicMaterial map={texture} transparent depthWrite={false} />
        </mesh>
      </group>
    </Float>
  )
}

function SakuraScene({ isNight, mouseOffset }: HeroSakuraCanvasProps) {
  return (
    <>
      <ambientLight intensity={isNight ? 0.75 : 1.15} color={isNight ? '#DFD4F8' : '#FFF9FC'} />
      <directionalLight position={[4, 6, 5]} intensity={isNight ? 0.95 : 1.25} color="#FFF0F6" />
      <directionalLight position={[-5, -2, 3]} intensity={0.55} color="#D8ECFF" />
      <SakuraPetals isNight={isNight} />
      {HANGUL_CUBES.map((spec) => (
        <HangulCube key={spec.glyph} spec={spec} isNight={isNight} mouseOffset={mouseOffset} />
      ))}
    </>
  )
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

export function HeroSakuraCanvas({ isNight, mouseOffset }: HeroSakuraCanvasProps) {
  return (
    <CanvasErrorBoundary>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 7.6], fov: 40 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        >
          <SakuraScene isNight={isNight} mouseOffset={mouseOffset} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  )
}
