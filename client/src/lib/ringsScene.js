// Plain Three.js scene for the marketing section: concentric glossy tubular rings around a 3D centre sphere.
// Each ring drifts on its own slow axis so the set breathes like an armillary sphere; the group turns gently.

const TAU = Math.PI * 2

// [radius, tube radius, colour, (period in seconds for the tilt wobble), phase]
const RINGS = [
  { r: 2.85, tube: 0.13, color: 0x13867a, period: 26, phase: 0.0 },
  { r: 2.45, tube: 0.1, color: 0xa7c4c0, period: 31, phase: 1.3 }, // slate-teal
  { r: 2.02, tube: 0.12, color: 0x159a8a, period: 23, phase: 2.1 },
  { r: 1.62, tube: 0.085, color: 0x93b5b0, period: 34, phase: 0.7 },
  { r: 1.24, tube: 0.115, color: 0x23ad9b, period: 28, phase: 3.0 },
  { r: 0.88, tube: 0.075, color: 0x6fcabc, period: 21, phase: 1.9 },
]

/**
 * @param {object} deps { THREE, RoomEnvironment } - passed in so the heavy modules can be lazy-loaded.
 * @param {HTMLCanvasElement} canvas
 * @returns {() => void} dispose
 */
export function createRingsScene({ THREE, RoomEnvironment }, canvas) {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envMap

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
  camera.position.set(0, 0, 10.4)

  const key = new THREE.DirectionalLight(0xffffff, 1.2)
  key.position.set(3, 4, 5)
  const fill = new THREE.PointLight(0x7fe3d2, 14, 16)
  fill.position.set(-4, -2, 3)
  scene.add(key, fill)

  const group = new THREE.Group()
  group.rotation.set(0.62, 0, -0.66) // the same -38deg lean the flat graphic had, now with depth
  scene.add(group)

  const disposables = []
  const rings = RINGS.map((spec) => {
    const geo = new THREE.TorusGeometry(spec.r, spec.tube, 40, 200)
    const mat = new THREE.MeshPhysicalMaterial({
      color: spec.color, metalness: 0.15, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8,
    })
    const mesh = new THREE.Mesh(geo, mat)
    group.add(mesh)
    disposables.push(geo, mat)
    return { mesh, spec }
  })

  const coreGeo = new THREE.SphereGeometry(0.46, 48, 48)
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x8fe0d2, metalness: 0.05, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1,
    emissive: 0x2bb39e, emissiveIntensity: 0.25,
  })
  const core = new THREE.Mesh(coreGeo, coreMat)
  group.add(core)
  disposables.push(coreGeo, coreMat)

  const pose = (t) => {
    // Rings stay concentric but each one tips and turns on its own slow cycle, so the depth is always changing.
    for (const { mesh, spec } of rings) {
      const w = (t / spec.period) * TAU + spec.phase
      mesh.rotation.x = Math.sin(w) * 0.22
      mesh.rotation.y = Math.cos(w * 0.8) * 0.22
      mesh.rotation.z = (t / (spec.period * 2.2)) * TAU * (spec.phase > 1.5 ? -1 : 1)
    }
    group.rotation.z = -0.66 + Math.sin((t / 40) * TAU) * 0.12
    group.rotation.x = 0.62 + Math.sin((t / 33) * TAU + 1) * 0.1
    core.position.y = Math.sin((t / 7) * TAU) * 0.05
  }
  const draw = (t) => { pose(t); renderer.render(scene, camera) }

  const STATIC_TIME = 4 // flattering still pose for reduced motion
  const clock = new THREE.Clock()
  let raf = 0, looping = false, visible = true

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    if (!looping) draw(STATIC_TIME)
  }
  const frame = () => { draw(clock.getElapsedTime()); raf = requestAnimationFrame(frame) }
  const sync = () => {
    const shouldLoop = visible && !motionQuery.matches && !document.hidden
    if (shouldLoop && !looping) { looping = true; clock.start(); raf = requestAnimationFrame(frame) }
    else if (!shouldLoop && looping) { looping = false; cancelAnimationFrame(raf); draw(STATIC_TIME) }
    else if (!looping) draw(STATIC_TIME)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
  io.observe(canvas)
  motionQuery.addEventListener('change', sync)
  document.addEventListener('visibilitychange', sync)
  resize(); sync()

  return () => {
    cancelAnimationFrame(raf); looping = false
    ro.disconnect(); io.disconnect()
    motionQuery.removeEventListener('change', sync)
    document.removeEventListener('visibilitychange', sync)
    ;[...disposables, envMap].forEach((r) => r.dispose())
    pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss()
  }
}
