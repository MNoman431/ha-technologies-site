// Plain Three.js scene for the dark "creative" band: a smooth, glossy mint knot with one thin tilted ring.
// Slow and ambient (one full turn of the knot every ~36s); a still pose for prefers-reduced-motion.

const MINT = 0xa8ecdc // highlight
const TEAL = 0x2f9a8a // shadow side
const RING = 0x9fe6d8
const TAU = Math.PI * 2
const CYCLE = 36

/**
 * @param {object} deps { THREE, RoomEnvironment }
 * @param {HTMLCanvasElement} canvas
 * @returns {() => void} dispose
 */
export function createCreativeScene({ THREE, RoomEnvironment }, canvas) {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envMap

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50)
  camera.position.set(0, 0, 9)

  const key = new THREE.DirectionalLight(0xffffff, 1.1)
  key.position.set(3, 4, 5)
  const rim = new THREE.PointLight(0x6fe8d2, 16, 14)
  rim.position.set(-3.5, -1.5, 2.5)
  scene.add(key, rim)

  // Smooth knot: many segments + a fat, round tube so the curves read as soft glass, not a thin trefoil outline.
  const knotGeo = new THREE.TorusKnotGeometry(1, 0.38, 360, 56, 2, 3)
  const light = new THREE.Color(MINT), deep = new THREE.Color(TEAL), tmp = new THREE.Color()
  const pos = knotGeo.attributes.position
  const colors = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const k = THREE.MathUtils.clamp((pos.getY(i) * 0.7 - pos.getX(i) * 0.3 + 1.5) / 3, 0, 1)
    tmp.copy(deep).lerp(light, k)
    colors.set([tmp.r, tmp.g, tmp.b], i * 3)
  }
  knotGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const knotMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true, metalness: 0.05, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.7,
  })
  const knotGroup = new THREE.Group()
  const knot = new THREE.Mesh(knotGeo, knotMat)
  knot.scale.setScalar(1.2)
  knotGroup.add(knot)
  scene.add(knotGroup)

  // One thin ring, tilted like the reference.
  const pivot = new THREE.Group()
  pivot.rotation.set(1.2, 0, -0.32)
  const spin = new THREE.Group()
  pivot.add(spin)
  const ringGeo = new THREE.TorusGeometry(2.9, 0.012, 8, 260)
  const ringMat = new THREE.MeshBasicMaterial({ color: RING, transparent: true, opacity: 0.55, depthWrite: false })
  spin.add(new THREE.Mesh(ringGeo, ringMat))
  scene.add(pivot)

  const pose = (t) => {
    knot.rotation.y = (t / CYCLE) * TAU
    knot.rotation.x = 0.4 + Math.sin((t / CYCLE) * TAU) * 0.2
    knot.rotation.z = Math.sin((t / (CYCLE * 0.65)) * TAU) * 0.12
    knotGroup.position.y = Math.sin((t / 8) * TAU) * 0.1
    spin.rotation.z = (t / 40) * TAU
    pivot.rotation.y = Math.sin((t / 44) * TAU) * 0.22
  }
  const draw = (t) => { pose(t); renderer.render(scene, camera) }

  const STATIC_TIME = 5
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
    ;[knotGeo, ringGeo, knotMat, ringMat, envMap].forEach((r) => r.dispose())
    pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss()
  }
}
