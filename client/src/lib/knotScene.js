// Plain Three.js scene for the hero: glossy teal torus knot (emerald gradient) wrapped by two thin orbital
// rings, one carrying a small glowing cube. Motion is deliberately slow and ambient (~30s per full turn).
// Framework-free so it can be unit-tested / reused; the React hook only calls create + dispose.

const KNOT_LIGHT = 0x2bb39e // highlights
const KNOT_DEEP = 0x0d4a42 // shadows
const RING_COLOR = 0x5fd4e0 // cyan-teal
const TAU = Math.PI * 2
const CYCLE = 30 // seconds for one full turn of the knot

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
  renderer.toneMappingExposure = 0.85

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
  const knotGeo = new THREE.TorusKnotGeometry(1, 0.34, 320, 48, 2, 3)
  // Paint a #0D4A42 -> #2BB39E gradient along the tube so the loop has depth even before lighting.
  const deep = new THREE.Color(KNOT_DEEP), light = new THREE.Color(KNOT_LIGHT), tmp = new THREE.Color()
  const pos = knotGeo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const k = THREE.MathUtils.clamp((pos.getY(i) + pos.getX(i) * 0.35 + 1.6) / 3.2, 0, 1)
    tmp.copy(deep).lerp(light, k)
    colors.set([tmp.r, tmp.g, tmp.b], i * 3)
  }
  knotGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const knotMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true, metalness: 0.1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06,
    specularIntensity: 1, envMapIntensity: 0.55,
  })
  const knotGroup = new THREE.Group() // floats; the mesh inside tumbles slowly
  const knot = new THREE.Mesh(knotGeo, knotMat)
  knot.scale.setScalar(1.15)
  knotGroup.add(knot)
  scene.add(knotGroup)

  // --- Two thin orbital rings (different tilts/speeds); the first carries a small glowing cube --
  const ringMat = new THREE.MeshBasicMaterial({ color: RING_COLOR, transparent: true, opacity: 0.32, depthWrite: false })
  const makeRing = (radius, tiltX, tiltZ) => {
    const pivot = new THREE.Group()
    pivot.rotation.set(tiltX, 0, tiltZ)
    const spin = new THREE.Group()
    pivot.add(spin)
    const geo = new THREE.TorusGeometry(radius, 0.008, 8, 240)
    spin.add(new THREE.Mesh(geo, ringMat))
    scene.add(pivot)
    return { pivot, spin, geo, radius }
  }
  const ringA = makeRing(2.3, 1.15, -0.35)
  const ringB = makeRing(2.65, 0.55, 0.5)

  const cubeGeo = new THREE.BoxGeometry(0.15, 0.15, 0.15)
  const cubeMat = new THREE.MeshStandardMaterial({ color: KNOT_LIGHT, emissive: KNOT_LIGHT, emissiveIntensity: 1.1, roughness: 0.3, metalness: 0.2 })
  const cube = new THREE.Mesh(cubeGeo, cubeMat)
  cube.position.set(ringA.radius, 0, 0)
  ringA.spin.add(cube)
  const glowMat = new THREE.MeshBasicMaterial({ color: KNOT_LIGHT, transparent: true, opacity: 0.18, depthWrite: false })
  const glowGeo = new THREE.SphereGeometry(0.2, 16, 16)
  const glow = new THREE.Mesh(glowGeo, glowMat)
  cube.add(glow)

  // --- Rendering ----------------------------------------------------------------------------
  const pose = (t) => {
    // One full turn of the knot every CYCLE seconds, with a gentle float and a slow tilt sway.
    knot.rotation.y = (t / CYCLE) * TAU
    knot.rotation.x = 0.35 + Math.sin((t / CYCLE) * TAU) * 0.18
    knot.rotation.z = Math.sin((t / (CYCLE * 0.7)) * TAU) * 0.1
    knotGroup.position.y = Math.sin((t / 9) * TAU) * 0.09
    ringA.spin.rotation.z = (t / 34) * TAU
    ringB.spin.rotation.z = -(t / 46) * TAU
    ringA.pivot.rotation.y = Math.sin((t / 40) * TAU) * 0.25
    ringB.pivot.rotation.y = Math.sin((t / 52) * TAU + 1) * 0.2
    cube.rotation.set(t * 0.4, t * 0.3, 0)
    glowMat.opacity = 0.14 + Math.sin((t / 3.5) * TAU) * 0.06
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
    ;[knotGeo, ringA.geo, ringB.geo, cubeGeo, glowGeo, knotMat, ringMat, cubeMat, glowMat, envMap].forEach((r) => r.dispose())
    pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss()
  }
}
