<template>
  <main class="tank-page">
    <div ref="stage" class="tank-stage" aria-label="Bể cá 3D tương tác"></div>

    <header class="topbar">
      <NuxtLink class="back-link" to="/">← <span>Quay lại</span></NuxtLink>
      <div class="brand"><span class="brand-mark">◉</span><span>little <b>aquarium</b></span></div>
      <span class="live-pill"><i></i> LIVE TANK</span>
    </header>

    <section class="intro">
      <p class="eyebrow">A LITTLE UNDERWATER WORLD</p>
      <h1>Find your <em>calm.</em></h1>
      <p class="subtitle">Một góc đại dương nhỏ, dành riêng cho bạn.</p>
      <div class="stats">
        <span><b>03</b> chú cá vàng</span><span class="stat-dot">·</span>
        <span><b>01</b> bạch tuộc</span><span class="stat-dot">·</span>
        <span><b>02</b> sao biển</span><span class="stat-dot">·</span>
        <span><b>28°</b> nhiệt độ</span>
      </div>
    </section>

    <div class="hint"><span class="drag-icon">↔</span> Kéo để xoay · Cuộn để thu phóng</div>

    <aside class="tank-card">
      <div class="card-top"><span class="sun-icon">☼</span><span>GÓC THƯ GIÃN</span><span class="card-dots">···</span></div>
      <h2>Chậm lại một chút.</h2>
      <p>Ngắm những chú cá thong dong bơi giữa làn nước xanh trong.</p>
      <button class="sound-button" type="button" @click="toggleMotion">
        <span class="play-icon">{{ isPaused ? '▶' : 'Ⅱ' }}</span>{{ isPaused ? 'Tiếp tục bơi' : 'Tạm dừng' }}
      </button>
    </aside>

    <footer class="bottom-note"><span class="wave-icon">〰</span> BREATHE IN · BREATHE OUT <span class="footer-line"></span> DESIGNED FOR A QUIET MOMENT</footer>
    <div class="watermark">01 <span>/</span> 03</div>
  </main>
</template>

<script setup lang="ts">
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const stage = ref<HTMLElement | null>(null)
const isPaused = ref(false)

function toggleMotion() {
  isPaused.value = !isPaused.value
}

onMounted(() => {
  if (!stage.value) return

  const host = stage.value
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#c9e8e6')
  scene.fog = new THREE.Fog('#c9e8e6', 13, 27)

  const camera = new THREE.PerspectiveCamera(36, host.clientWidth / host.clientHeight, 0.1, 100)
  camera.position.set(7.6, 5.4, 9.8)
  camera.lookAt(0, 1.8, 0)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(host.clientWidth, host.clientHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  host.appendChild(renderer.domElement)

  scene.add(new THREE.HemisphereLight('#eaffff', '#927852', 2.15))
  const sun = new THREE.DirectionalLight('#fff4d8', 3.1)
  sun.position.set(-4, 9, 6)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  scene.add(sun)
  const fill = new THREE.PointLight('#72d8d1', 14, 18)
  fill.position.set(2, 4, -4)
  scene.add(fill)

  const tank = new THREE.Group()
  scene.add(tank)
  const sandMaterial = new THREE.MeshStandardMaterial({ color: '#e8cf9c', roughness: 0.92 })
  const sand = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.42, 5.2), sandMaterial)
  sand.position.y = 0.22
  sand.receiveShadow = true
  tank.add(sand)

  // A slim wooden plinth gives the clear aquarium a warm, grounded finish.
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.3, 5.5), new THREE.MeshStandardMaterial({ color: '#947653', roughness: 0.62 }))
  plinth.position.y = -0.13
  plinth.castShadow = true
  tank.add(plinth)

  const water = new THREE.Mesh(
    new THREE.BoxGeometry(8.18, 5.15, 4.88),
    new THREE.MeshPhysicalMaterial({ color: '#78d4d1', transparent: true, opacity: 0.17, roughness: 0.12, metalness: 0.05, transmission: 0.35, side: THREE.DoubleSide })
  )
  water.position.y = 2.78
  tank.add(water)

  // Delicate glass edges hint at the tank without obscuring the scene.
  const glassMaterial = new THREE.MeshPhysicalMaterial({ color: '#efffff', transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0.08, side: THREE.DoubleSide })
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(8.18, 5.1), glassMaterial)
  frontGlass.position.set(0, 2.78, 2.46)
  tank.add(frontGlass)
  const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(4.88, 5.1), glassMaterial)
  sideGlass.rotation.y = Math.PI / 2
  sideGlass.position.set(-4.1, 2.78, 0)
  tank.add(sideGlass)

  const edgeMaterial = new THREE.MeshStandardMaterial({ color: '#d5f4ed', transparent: true, opacity: 0.72, roughness: 0.22, metalness: 0.08 })
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(8.3, 5.15, 5)), new THREE.LineBasicMaterial({ color: '#dffff8', transparent: true, opacity: 0.5 }))
  edges.position.y = 2.78
  tank.add(edges)
  const rim = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.09, 5.1), edgeMaterial)
  rim.position.y = 5.35
  tank.add(rim)

  // Sand grains and smooth river pebbles add detail near the aquarium floor.
  const pebbleColors = ['#c7ab7b', '#bda27c', '#e9d9b2', '#9caa9b', '#d0bd99']
  for (let i = 0; i < 95; i++) {
    const radius = 0.025 + Math.random() * 0.045
    const pebble = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 8, 6),
      new THREE.MeshStandardMaterial({ color: pebbleColors[i % pebbleColors.length], roughness: 0.94 })
    )
    pebble.scale.set(1.3, 0.48, 1)
    pebble.position.set((Math.random() - 0.5) * 7.9, 0.45 + Math.random() * 0.025, (Math.random() - 0.5) * 4.6)
    pebble.castShadow = true
    tank.add(pebble)
  }

  // Curved leaf blades wave gently with the water.
  const plants: THREE.Group[] = []
  const leafMaterial = [
    new THREE.MeshStandardMaterial({ color: '#34876d', roughness: 0.66, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: '#55a779', roughness: 0.66, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: '#78b887', roughness: 0.68, side: THREE.DoubleSide }),
  ]
  for (let p = 0; p < 6; p++) {
    const root = new THREE.Group()
    root.position.set(-3.35 + p * 1.34, 0.42, p % 2 === 0 ? -1.45 : 1.45)
    tank.add(root)
    plants.push(root)
    for (let j = 0; j < 4; j++) {
      const height = 1.1 + Math.random() * 1.55
      const sway = (Math.random() - 0.5) * 0.5
      const points = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(sway * 0.25, height * 0.33, 0),
        new THREE.Vector3(sway, height * 0.7, 0),
        new THREE.Vector3(sway * 0.8, height, 0),
      ]
      const curve = new THREE.CatmullRomCurve3(points)
      const leaf = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.035 + Math.random() * 0.025, 5, false), leafMaterial[(p + j) % leafMaterial.length]!)
      leaf.position.x = (j - 1.5) * 0.16
      root.add(leaf)
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.22, height * 0.72, 1, 6), leafMaterial[(p + j + 1) % leafMaterial.length]!)
      blade.position.set((j - 1.5) * 0.16 + sway * 0.28, height * 0.37, 0.025)
      blade.rotation.z = -sway * 0.3
      root.add(blade)
    }
    const gravel = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshStandardMaterial({ color: '#b5a17b', roughness: 0.9 }))
    gravel.scale.set(1.35, 0.45, 1)
    gravel.position.y = 0.02
    root.add(gravel)
  }

  // A friendly little octopus rests between the plants; each arm has its own sway.
  const octopus = new THREE.Group()
  octopus.position.set(-2.75, 0.49, -0.55)
  octopus.scale.setScalar(0.83)
  tank.add(octopus)
  const octopusMat = new THREE.MeshStandardMaterial({ color: '#c97891', roughness: 0.58 })
  const octopusLight = new THREE.MeshStandardMaterial({ color: '#e59bad', roughness: 0.58 })
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.43, 24, 18), octopusMat)
  head.scale.set(0.9, 1.13, 0.82)
  head.position.y = 0.78
  head.castShadow = true
  octopus.add(head)
  const octopusEyes: THREE.Mesh[] = []
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshStandardMaterial({ color: '#263d45', roughness: 0.25 }))
    eye.position.set(side * 0.15, 0.82, 0.34)
    octopus.add(eye)
    octopusEyes.push(eye)
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: '#fffaf3' }))
    shine.position.set(side * 0.15 - 0.02, 0.85, 0.396)
    octopus.add(shine)
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 18, Math.PI), new THREE.MeshStandardMaterial({ color: '#8b4e63' }))
  smile.position.set(0, 0.65, 0.355)
  smile.rotation.z = Math.PI
  octopus.add(smile)
  const tentacles: THREE.Mesh[] = []
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const length = 0.72 + (i % 3) * 0.1
    const points = [
      new THREE.Vector3(Math.cos(angle) * 0.18, 0.52, Math.sin(angle) * 0.12),
      new THREE.Vector3(Math.cos(angle) * 0.37, 0.38, Math.sin(angle) * 0.2),
      new THREE.Vector3(Math.cos(angle) * 0.46, 0.18, Math.sin(angle) * 0.28),
      new THREE.Vector3(Math.cos(angle) * length, 0.12, Math.sin(angle) * 0.34),
    ]
    const arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 16, 0.075, 8, false), i % 2 ? octopusMat : octopusLight)
    arm.castShadow = true
    octopus.add(arm)
    tentacles.push(arm)
    // Tiny raised dots suggest the suckers along the visible arms.
    for (let sucker = 1; sucker <= 3; sucker++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshStandardMaterial({ color: '#f3c1c2', roughness: 0.7 }))
      const point = points[sucker]!
      dot.position.set(point.x, point.y - 0.06, point.z + 0.045)
      octopus.add(dot)
    }
  }

  // Starfish lie flat on the sand, with softly rounded arms and a dotted texture.
  const starfishGroups: THREE.Group[] = []
  const starColors = ['#e5a75d', '#d98269']
  for (let i = 0; i < 2; i++) {
    const star = new THREE.Group()
    star.position.set(i === 0 ? 2.95 : -0.65, 0.47, i === 0 ? 1.55 : -1.8)
    star.rotation.y = i * 1.1
    star.scale.setScalar(i === 0 ? 0.72 : 0.57)
    tank.add(star)
    starfishGroups.push(star)
    const starMat = new THREE.MeshStandardMaterial({ color: starColors[i]!, roughness: 0.76, side: THREE.DoubleSide })
    const starShape = new THREE.Shape()
    for (let arm = 0; arm < 10; arm++) {
      const angle = (arm / 10) * Math.PI * 2 - Math.PI / 2
      const radius = arm % 2 === 0 ? 0.68 : 0.27
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (arm === 0) starShape.moveTo(x, y)
      else starShape.quadraticCurveTo(Math.cos(angle - 0.22) * 0.34, Math.sin(angle - 0.22) * 0.34, x, y)
    }
    starShape.closePath()
    const starMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.1, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.045, bevelThickness: 0.045 }), starMat)
    starMesh.rotation.x = -Math.PI / 2
    starMesh.position.y = 0.02
    starMesh.castShadow = true
    star.add(starMesh)
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), new THREE.MeshStandardMaterial({ color: '#f4cd88', roughness: 0.75 }))
    center.position.set(0, 0.13, 0)
    star.add(center)
    for (let dot = 0; dot < 15; dot++) {
      const angle = dot * 2.399
      const radius = 0.12 + (dot % 4) * 0.095
      const bump = new THREE.Mesh(new THREE.SphereGeometry(0.022, 7, 5), new THREE.MeshStandardMaterial({ color: '#f2c681', roughness: 0.72 }))
      bump.position.set(Math.cos(angle) * radius, 0.135, Math.sin(angle) * radius)
      star.add(bump)
    }
  }

  // Rounded goldfish with flowing fins, built entirely from Three.js meshes.
  type Fish = { group: THREE.Group; tail: THREE.Group; fin: THREE.Mesh; phase: number; speed: number; radius: number; centerX: number; centerZ: number; height: number }
  const fish: Fish[] = []
  const bodyGeometry = new THREE.SphereGeometry(0.48, 24, 18)
  const eyeGeometry = new THREE.SphereGeometry(0.065, 12, 10)
  const eyeHighlightGeometry = new THREE.SphereGeometry(0.022, 8, 6)
  const finShape = new THREE.Shape()
  finShape.moveTo(0, 0)
  finShape.quadraticCurveTo(0.32, 0.38, 0.57, 0.32)
  finShape.quadraticCurveTo(0.47, 0.06, 0.68, -0.18)
  finShape.quadraticCurveTo(0.27, -0.12, 0, 0)
  const fishConfigs = [
    { x: -1.8, z: 0.4, y: 2.35, scale: 1.12, color: '#f48a32', speed: 0.55, phase: 0 },
    { x: 0.45, z: -0.9, y: 3.15, scale: 0.82, color: '#ffad45', speed: -0.42, phase: 2.4 },
    { x: 2.0, z: 0.2, y: 2.2, scale: 0.69, color: '#e8782d', speed: 0.68, phase: 4.2 },
  ]
  for (const [index, config] of fishConfigs.entries()) {
    const group = new THREE.Group()
    group.scale.setScalar(config.scale)
    tank.add(group)
    const orange = new THREE.MeshStandardMaterial({ color: config.color, roughness: 0.4, metalness: 0.02 })
    const cream = new THREE.MeshStandardMaterial({ color: index === 1 ? '#fff0c8' : '#ffd9a0', roughness: 0.45, side: THREE.DoubleSide })
    const body = new THREE.Mesh(bodyGeometry, orange)
    body.scale.set(1.15, 0.74, 0.68)
    body.castShadow = true
    group.add(body)

    const tail = new THREE.Group()
    tail.position.x = -0.48
    group.add(tail)
    const tailTop = new THREE.Mesh(new THREE.ShapeGeometry(finShape), cream)
    tailTop.position.x = -0.54
    tailTop.position.z = 0
    tail.add(tailTop)
    const tailBottom = tailTop.clone()
    tailBottom.scale.y = -1
    tail.add(tailBottom)

    const dorsalShape = new THREE.Shape()
    dorsalShape.moveTo(-0.27, 0); dorsalShape.quadraticCurveTo(0, 0.37, 0.3, 0.16); dorsalShape.quadraticCurveTo(0.08, 0.07, -0.27, 0)
    const dorsal = new THREE.Mesh(new THREE.ShapeGeometry(dorsalShape), cream)
    dorsal.position.set(-0.08, 0.35, 0)
    group.add(dorsal)

    const pectoral = new THREE.Mesh(new THREE.ShapeGeometry(finShape), cream)
    pectoral.scale.set(0.52, 0.48, 0.52)
    pectoral.position.set(0.08, -0.03, 0.36)
    pectoral.rotation.z = -0.45
    group.add(pectoral)

    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(eyeGeometry, new THREE.MeshStandardMaterial({ color: '#202727', roughness: 0.22 }))
      eye.position.set(0.32, 0.12, side * 0.34)
      group.add(eye)
      const glint = new THREE.Mesh(eyeHighlightGeometry, new THREE.MeshBasicMaterial({ color: '#ffffff' }))
      glint.position.set(0.34, 0.145, side * 0.39)
      group.add(glint)
    }

    const gill = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 16, Math.PI), new THREE.MeshStandardMaterial({ color: '#c85b35' }))
    gill.position.set(0.17, -0.02, 0.31)
    gill.rotation.z = Math.PI / 2
    group.add(gill)

    fish.push({ group, tail, fin: pectoral, phase: config.phase, speed: config.speed, radius: 1.15 + index * 0.42, centerX: config.x, centerZ: config.z, height: config.y })
  }

  const bubbles: { mesh: THREE.Mesh; speed: number; baseX: number; baseZ: number; phase: number }[] = []
  for (let i = 0; i < 17; i++) {
    const material = new THREE.MeshPhysicalMaterial({ color: '#edffff', transparent: true, opacity: 0.52, roughness: 0.04, metalness: 0, transmission: 0.8 })
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.035 + Math.random() * 0.045, 12, 10), material)
    const baseX = -3.4 + Math.random() * 6.8
    const baseZ = (Math.random() - 0.5) * 3.8
    bubble.position.set(baseX, 0.7 + Math.random() * 4, baseZ)
    tank.add(bubble)
    bubbles.push({ mesh: bubble, speed: 0.42 + Math.random() * 0.46, baseX, baseZ, phase: Math.random() * 8 })
  }

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(0, 2.5, 0)
  controls.enableDamping = true
  controls.dampingFactor = 0.055
  controls.minDistance = 7.5
  controls.maxDistance = 19
  controls.maxPolarAngle = Math.PI * 0.49
  controls.minPolarAngle = 0.22
  controls.enablePan = false

  let frame = 0
  let elapsed = 0
  const clock = new THREE.Clock()
  const resize = () => {
    if (!host.clientWidth || !host.clientHeight) return
    camera.aspect = host.clientWidth / host.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(host.clientWidth, host.clientHeight)
  }
  window.addEventListener('resize', resize)
  const animate = () => {
    frame = requestAnimationFrame(animate)
    const dt = Math.min(clock.getDelta(), 0.05)
    if (!isPaused.value) elapsed += dt
    const t = elapsed
    for (const [index, swimmer] of fish.entries()) {
      const angle = t * swimmer.speed + swimmer.phase
      const x = swimmer.centerX + Math.cos(angle) * swimmer.radius
      const z = swimmer.centerZ + Math.sin(angle * 0.72) * 0.78
      swimmer.group.position.set(x, swimmer.height + Math.sin(t * 2.1 + swimmer.phase) * 0.13, z)
      const velocityX = -Math.sin(angle) * swimmer.radius * swimmer.speed
      const velocityZ = Math.cos(angle * 0.72) * 0.78 * 0.72 * swimmer.speed
      swimmer.group.rotation.y = Math.atan2(-velocityZ, velocityX)
      swimmer.group.rotation.z = Math.sin(t * 1.6 + swimmer.phase) * 0.055
      swimmer.tail.rotation.y = Math.sin(t * 8 + swimmer.phase) * 0.48
      swimmer.fin.rotation.x = Math.sin(t * 6 + index) * 0.22
    }
    plants.forEach((plant, index) => { plant.rotation.z = Math.sin(t * 1.2 + index * 1.7) * 0.055 })
    octopus.position.y = 0.49 + Math.sin(t * 1.6) * 0.035
    tentacles.forEach((arm, index) => {
      arm.rotation.x = Math.sin(t * 1.8 + index * 0.82) * 0.11
      arm.rotation.z = Math.cos(t * 1.5 + index * 0.82) * 0.09
    })
    starfishGroups.forEach((star, index) => { star.rotation.y = index * 1.1 + Math.sin(t * 0.35 + index) * 0.035 })
    bubbles.forEach(({ mesh, speed, baseX, baseZ, phase }) => {
      mesh.position.y = 0.55 + ((t * speed + phase) % 4.45)
      mesh.position.x = baseX + Math.sin(t * 1.4 + phase) * 0.11
      mesh.position.z = baseZ + Math.cos(t * 1.1 + phase) * 0.07
    })
    controls.update()
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(animate)

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    controls.dispose()
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
        object.geometry.dispose()
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        materials.forEach(material => material.dispose())
      }
    })
    renderer.dispose()
    renderer.domElement.remove()
  })
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap');
.tank-page{position:relative;width:100%;height:100vh;min-height:640px;overflow:hidden;background:linear-gradient(145deg,#dff2e9 0%,#d4ebeb 48%,#b9deda 100%);color:#204e4a;font-family:'DM Sans',sans-serif}.tank-stage{position:absolute;inset:0}.tank-stage :deep(canvas){display:block;width:100%;height:100%}.topbar{position:absolute;top:0;left:0;right:0;height:82px;padding:0 6.2%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff70}.back-link{color:#476b64;text-decoration:none;font-size:13px;display:flex;gap:9px;align-items:center}.back-link:first-letter{font-size:20px}.brand{position:absolute;left:50%;transform:translateX(-50%);font-family:'Playfair Display',serif;font-size:21px;letter-spacing:-.5px;color:#2a6159}.brand b{font-weight:600;color:#183f3b}.brand-mark{font-family:sans-serif;font-size:19px;margin-right:9px;color:#69a88c}.live-pill{display:flex;align-items:center;gap:8px;border:1px solid #a8cec3;background:#e9f5eea8;border-radius:30px;padding:8px 13px;font-size:9px;letter-spacing:1.3px;color:#51766c}.live-pill i{width:6px;height:6px;background:#70ad79;border-radius:50%;box-shadow:0 0 0 3px #70ad7920}.intro{position:absolute;top:20%;left:8.5%;z-index:1;pointer-events:none}.eyebrow{font-size:9px;letter-spacing:2.5px;font-weight:700;color:#648a7e;margin:0 0 16px}.intro h1{font-family:'Playfair Display',serif;font-weight:500;letter-spacing:-1.9px;font-size:clamp(44px,5vw,70px);line-height:1.04;margin:0;color:#244b48}.intro h1 em{color:#638f7c;font-weight:500}.subtitle{font-size:14px;color:#5d7d74;margin:16px 0 24px}.stats{display:flex;align-items:center;gap:13px;color:#6b877d;font-size:11px}.stats b{color:#34675c;font-size:12px}.stat-dot{color:#9bbab0}.hint{position:absolute;bottom:12%;left:50%;transform:translateX(-50%);color:#537d73;font-size:10px;letter-spacing:.3px;padding:10px 16px;border:1px solid #ffffffa1;background:#e6f4ed82;border-radius:30px;backdrop-filter:blur(8px);white-space:nowrap}.drag-icon{font-size:16px;vertical-align:-1px;margin-right:7px}.tank-card{position:absolute;right:7%;bottom:16%;width:246px;padding:21px 22px 19px;border:1px solid #ffffffb0;border-radius:14px;background:#eff8efa8;box-shadow:0 12px 35px #41695b12;backdrop-filter:blur(14px)}.card-top{display:flex;align-items:center;gap:8px;color:#77958a;font-size:8px;font-weight:700;letter-spacing:1.5px}.sun-icon{font-size:16px;color:#dfa65f}.card-dots{margin-left:auto;letter-spacing:3px;font-size:14px}.tank-card h2{font-family:'Playfair Display',serif;font-size:21px;font-weight:500;letter-spacing:-.4px;color:#315a50;margin:17px 0 7px}.tank-card p{font-size:11px;line-height:1.7;color:#6f8980;margin:0 0 18px}.sound-button{display:flex;align-items:center;gap:9px;background:#427c6c;color:#f6fff8;border:0;border-radius:7px;padding:10px 13px;font:500 11px 'DM Sans',sans-serif;cursor:pointer;box-shadow:0 4px 10px #336d5a20}.sound-button:hover{background:#356b5d}.play-icon{font-size:10px}.bottom-note{position:absolute;bottom:35px;left:6.2%;right:6.2%;display:flex;align-items:center;gap:13px;color:#78968a;font-size:8px;letter-spacing:1.5px}.wave-icon{font-size:18px;color:#79a995}.footer-line{height:1px;width:35px;background:#a5c3b6}.watermark{position:absolute;right:6.3%;top:50%;font-size:10px;letter-spacing:1.5px;color:#75978b}.watermark span{color:#acc8ba;margin:0 5px}@media(max-width:760px){.tank-page{min-height:600px}.topbar{height:66px;padding:0 20px}.brand{font-size:18px}.back-link span{display:none}.intro{top:14%;left:7%}.intro h1{font-size:48px}.subtitle{font-size:12px;margin:10px 0 18px}.stats{gap:7px;font-size:9px}.tank-card{right:6%;bottom:11%;width:min(240px,78vw);padding:16px 17px}.tank-card h2{font-size:18px;margin-top:12px}.tank-card p{font-size:10px;margin-bottom:12px}.hint{bottom:6%;font-size:9px}.bottom-note{bottom:15px;left:20px;right:20px;font-size:7px;letter-spacing:1px}.footer-line{width:18px}.watermark{display:none}}
</style>
