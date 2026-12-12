// Plain Three.js scene for the hero: glossy teal torus knot + tilted orbit ring with two cube markers.
// Framework-free so it can be unit-tested / reused; the React hook only calls create + dispose.

const KNOT_COLOR = 0x1f8f82
const RING_COLOR = 0x6fd8c6

/**
 * @param {object} deps  { THREE, RoomEnvironment } — passed in so the heavy modules can be lazy-loaded.
 * @param {HTMLCanvasElement} canvas
 * @returns {() => void} dispose
 */
export function createKnotScene({ THREE, RoomEnvironment }, canvas) {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envMap

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50)
  camera.position.set(0, 0, 8.4)

  const key = new THREE.DirectionalLight(0xffffff, 1.1)
  key.position.set(3, 4, 5)
  const rim = new THREE.PointLight(0x4fe0c8, 18, 14)
  rim.position.set(-3.5, -1.5, 2.5)
  scene.add(key, rim)

  // --- Torus knot ---------------------------------------------------------------------------
  const knotGeo = new THREE.TorusKnotGeometry(1, 0.34, 260, 36, 2, 3)
  const knotMat = new THREE.MeshPhysicalMaterial({
    color: KNOT_COLOR, metalness: 0.15, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.85,
  })
  const knot = new THREE.Mesh(knotGeo, knotMat)
  knot.scale.setScalar(1.15)
  scene.add(knot)

  // --- Orbit ring (tilted pivot → spinning ring → cube markers) ------------------------------
  const pivot = new THREE.Group()
  pivot.rotation.set(1.15, 0, -0.35)
  const spin = new THREE.Group()
  pivot.add(spin)
  const ringGeo = new THREE.TorusGeometry(2.25, 0.012, 8, 220)
  const ringMat = new THREE.MeshBasicMaterial({ color: RING_COLOR, transparent: true, opacity: 0.85 })
  spin.add(new THREE.Mesh(ringGeo, ringMat))

  const cubeGeo = new THREE.BoxGeometry(0.17, 0.17, 0.17)
  const cubeMat = new THREE.MeshStandardMaterial({ color: KNOT_COLOR, emissive: 0x1f8f80, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.2 })
  for (const angle of [0.35 * Math.PI, 1.3 * Math.PI]) {
    const cube = new THREE.Mesh(cubeGeo, cubeMat)
    cube.position.set(Math.cos(angle) * 2.25, Math.sin(angle) * 2.25, 0)
    cube.rotation.set(0.6, 0.4, 0.2)
    spin.add(cube)
  }
  scene.add(pivot)

  // --- Rendering ----------------------------------------------------------------------------
  const pose = (t) => {
    knot.rotation.set(t * 0.22, t * 0.34, t * 0.1)
    spin.rotation.z = t * 0.45
    pivot.rotation.y = Math.sin(t * 0.18) * 0.5
  }
  const draw = (t) => { pose(t); renderer.render(scene, camera) }

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    if (!looping) draw(STATIC_TIME)
  }

  const STATIC_TIME = 2.2 // a flattering still pose for reduced motion
  const clock = new THREE.Clock()
  let raf = 0, looping = false, visible = true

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
    ;[knotGeo, ringGeo, cubeGeo, knotMat, ringMat, cubeMat, envMap].forEach((r) => r.dispose())
    pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss()
  }
}
