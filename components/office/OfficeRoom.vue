<template><span class="office-room-anchor" aria-hidden="true" /></template>

<script setup lang="ts">
import * as THREE from 'three'

let parentScene: THREE.Scene | null = null
let roomRoot: THREE.Group | null = null
let coreGroup: THREE.Group | null = null
let core: THREE.Mesh | null = null
let halo: THREE.Mesh | null = null
let halo2: THREE.Mesh | null = null

function attach(target: THREE.Scene) {
  if (roomRoot) return
  parentScene = target
  roomRoot = new THREE.Group()
  roomRoot.name = 'OfficeRoom'
  target.add(roomRoot)
  const scene = roomRoot
  const mat = (color: string, roughness = 0.8, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness })
  const cream = mat('#eee9dc')
  const wall = mat('#e7e5d9')
  const sage = mat('#b9cbc0')
  const dark = mat('#354744')
  const walnut = mat('#8b6348')
  const wood = mat('#bd9470')
  const black = mat('#283534', 0.42)
  const gold = mat('#d4ae73', 0.4, 0.5)
  const glow = new THREE.MeshBasicMaterial({ color: '#78f4d0' })
  const screen = new THREE.MeshBasicMaterial({ color: '#b1ffeb' })

  const box = (parent: THREE.Object3D, size: [number, number, number], material: THREE.Material, pos: [number, number, number], cast = true) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
    mesh.position.set(...pos)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
  const cylinder = (parent: THREE.Object3D, radiusTop: number, radiusBottom: number, height: number, material: THREE.Material, pos: [number, number, number], sides = 12) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, sides), material)
    mesh.position.set(...pos)
    mesh.castShadow = true
    parent.add(mesh)
    return mesh
  }
  const sphere = (parent: THREE.Object3D, radius: number, material: THREE.Material, pos: [number, number, number], detail = 1) => {
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, detail), material)
    mesh.position.set(...pos)
    mesh.castShadow = true
    parent.add(mesh)
    return mesh
  }
  const rod = (parent: THREE.Object3D, start: THREE.Vector3, end: THREE.Vector3, radius: number, material: THREE.Material) => {
    const direction = new THREE.Vector3().subVectors(end, start)
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 8), material)
    mesh.position.copy(start).add(end).multiplyScalar(0.5)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
    mesh.castShadow = true
    parent.add(mesh)
    return mesh
  }

  // Floating architectural shell, open toward the camera.
  box(scene, [15, 0.42, 11], cream, [0, -0.23, 0], false)
  box(scene, [15, 0.12, 11], mat('#d5dfd7'), [0, -0.48, 0], false)
  box(scene, [15, 7, 0.28], wall, [0, 3.25, -5.45])
  box(scene, [0.28, 7, 11], sage, [-7.35, 3.25, 0])
  box(scene, [15, 0.22, 0.28], cream, [0, 6.75, -5.45])
  // Warm inset wall panels.
  for (const x of [-5.7, -2.9, 0, 2.9, 5.7]) {
    box(scene, [2.48, 4.8, 0.08], mat(x === 0 ? '#dce4d7' : '#e5e3d8'), [x, 3.45, -5.28], false)
    box(scene, [0.025, 4.35, 0.035], mat('#d2d5c9'), [x + 1.18, 3.42, -5.21], false)
  }
  // Tall sunlit windows on the side wall.
  for (const z of [-3.65, -0.55, 2.55]) {
    box(scene, [0.11, 4.3, 2.45], mat('#b7d9d0', 0.24), [-7.17, 3.72, z], false)
    box(scene, [0.16, 0.08, 2.6], cream, [-7.06, 3.72, z], false)
    box(scene, [0.16, 0.08, 2.6], cream, [-7.06, 5.82, z], false)
    box(scene, [0.17, 4.2, 0.08], cream, [-7.04, 3.72, z - 1.26], false)
    box(scene, [0.17, 4.2, 0.08], cream, [-7.04, 3.72, z + 1.26], false)
    box(scene, [0.18, 4.2, 0.065], cream, [-7.02, 3.72, z], false)
  }
  // Floor inlay and subtle rug.
  const rug = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.08, 6.5), mat('#d7ddd2'))
  rug.position.set(0.2, 0.02, 0.15)
  rug.receiveShadow = true
  scene.add(rug)
  for (let x = -4.9; x <= 5; x += 0.48) {
    const line = box(scene, [0.022, 0.012, 6.1], mat('#c9d2c7'), [x, 0.069, 0.15], false)
    line.receiveShadow = false
  }

  // Team work benches.
  const desk = (x: number, z: number) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    scene.add(group)
    box(group, [4.5, 0.22, 1.65], walnut, [0, 2.15, 0])
    box(group, [4.58, 0.08, 1.72], wood, [0, 2.3, 0])
    for (const dx of [-1.95, 1.95]) for (const dz of [-0.62, 0.62]) {
      box(group, [0.11, 2.08, 0.11], dark, [dx, 1.08, dz])
    }
    box(group, [1.6, 0.13, 0.9], dark, [0, 1.91, -0.01])
    for (const monitorX of [-1.15, 0, 1.15]) {
      const stand = cylinder(group, 0.08, 0.1, 0.42, gold, [monitorX, 2.55, -0.42], 10)
      stand.rotation.z = Math.PI / 2
      box(group, [1.08, 0.76, 0.12], black, [monitorX, 3.08, -0.42])
      box(group, [0.94, 0.61, 0.025], mat('#254a49', 0.25), [monitorX, 3.09, -0.345], false)
      // Abstract luminous interface shapes, deliberately without glyphs.
      for (let i = 0; i < 4; i++) {
        box(group, [0.1, 0.1 + i * 0.065, 0.018], i === 2 ? screen : glow,
          [monitorX - 0.3 + i * 0.16, 2.91 + (0.1 + i * 0.065) / 2, -0.325], false)
      }
      box(group, [0.4, 0.045, 0.018], screen, [monitorX + 0.23, 3.27, -0.325], false)
      box(group, [0.25, 0.035, 0.018], glow, [monitorX + 0.15, 3.17, -0.325], false)
      const point = sphere(group, 0.047, glow, [monitorX - 0.31, 3.27, -0.31], 1)
      point.scale.set(1, 1, 0.3)
    }
    // A small lamp and a ceramic cup.
    cylinder(group, 0.12, 0.12, 0.06, cream, [-1.68, 2.46, 0.44], 16)
    rod(group, new THREE.Vector3(-1.68, 2.47, 0.44), new THREE.Vector3(-1.68, 3.08, 0.44), 0.035, gold)
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.25, 16), mat('#e7c988'))
    shade.position.set(-1.68, 3.12, 0.44)
    shade.rotation.z = Math.PI
    shade.castShadow = true
    group.add(shade)
    cylinder(group, 0.11, 0.13, 0.2, mat('#d6d0c0'), [1.7, 2.44, 0.35], 16)
    return group
  }
  desk(-2.2, -2.45)
  desk(2.3, -2.45)

  // Swivel chairs with padded seats, backs and five-point bases.
  const chair = (x: number, z: number, rotation = 0) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    group.rotation.y = rotation
    scene.add(group)
    cylinder(group, 0.08, 0.08, 0.5, dark, [0, 0.58, 0], 10)
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.7, 0.24, 24), mat('#708b7c'))
    seat.position.y = 0.95
    seat.castShadow = true
    group.add(seat)
    box(group, [1.12, 1.12, 0.22], mat('#597668'), [0, 1.62, -0.51])
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5
      rod(group, new THREE.Vector3(0, 0.42, 0), new THREE.Vector3(Math.cos(a) * 0.72, 0.16, Math.sin(a) * 0.72), 0.045, dark)
      const caster = sphere(group, 0.1, black, [Math.cos(a) * 0.75, 0.13, Math.sin(a) * 0.75], 1)
      caster.scale.set(1.2, 0.65, 0.8)
    }
    return group
  }
  chair(-2.2, -0.8, Math.PI)
  chair(2.3, -0.8, Math.PI)
  chair(-2.2, -4.05, 0)
  chair(2.3, -4.05, 0)

  // Central AI core hovering above a sculptural plinth.
  coreGroup = new THREE.Group()
  coreGroup.position.set(0, 0, 1.08)
  scene.add(coreGroup)
  cylinder(coreGroup, 1.7, 1.88, 0.28, dark, [0, 0.18, 0], 48)
  cylinder(coreGroup, 1.44, 1.72, 0.12, gold, [0, 0.37, 0], 48)
  cylinder(coreGroup, 1.38, 1.38, 0.08, cream, [0, 0.47, 0], 48)
  const haloMat = new THREE.MeshBasicMaterial({ color: '#62eac2', transparent: true, opacity: 0.62 })
  halo = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.028, 8, 96), haloMat)
  halo.position.y = 2.05
  halo.rotation.x = Math.PI / 2.8
  coreGroup.add(halo)
  halo2 = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.018, 8, 96), new THREE.MeshBasicMaterial({ color: '#d7fff2', transparent: true, opacity: 0.8 }))
  halo2.position.y = 2.05
  halo2.rotation.x = Math.PI / 2.35
  halo2.rotation.z = 0.8
  coreGroup.add(halo2)
  core = sphere(coreGroup, 0.7, new THREE.MeshStandardMaterial({ color: '#8ff5d8', roughness: 0.18, metalness: 0.2, emissive: '#32c99f', emissiveIntensity: 0.75 }), [0, 2.05, 0], 3)
  core.scale.set(1, 1.1, 1)
  const coreLight = new THREE.PointLight('#70f5d0', 5, 8)
  coreLight.position.set(0, 2.1, 0)
  coreGroup.add(coreLight)
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2
    const node = sphere(coreGroup, 0.095, glow, [Math.cos(a) * 1.12, 1.55 + (i % 2) * 0.16, Math.sin(a) * 1.12], 1)
    node.scale.set(1, 1, 0.65)
  }

  // Lounge nook with low sofa and rounded table.
  box(scene, [3.8, 0.52, 1.35], mat('#758e80'), [4.95, 0.55, 2.7])
  box(scene, [3.8, 1.25, 0.42], mat('#809b8b'), [4.95, 1.25, 3.27])
  for (const x of [3.85, 5.1, 6.25]) {
    box(scene, [0.98, 0.45, 0.92], mat(x === 5.1 ? '#b98d70' : '#c5a184'), [x, 0.8, 2.39])
  }
  const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.15, 40), wood)
  tableTop.position.set(4.9, 0.75, 0.3)
  tableTop.castShadow = true
  scene.add(tableTop)
  cylinder(scene, 0.13, 0.23, 0.7, dark, [4.9, 0.37, 0.3], 16)
  cylinder(scene, 0.18, 0.15, 0.55, mat('#e2d9c7'), [4.65, 1.08, 0.3], 20)
  cylinder(scene, 0.14, 0.12, 0.12, mat('#789d83'), [4.65, 1.42, 0.3], 20)
  sphere(scene, 0.17, mat('#d6a36c'), [5.2, 0.94, 0.3], 1)

  // Leafy floor plants, with stems built from tapered leaves.
  const plant = (x: number, z: number, scale = 1) => {
    const group = new THREE.Group()
    group.position.set(x, 0, z)
    group.scale.setScalar(scale)
    scene.add(group)
    cylinder(group, 0.5, 0.4, 0.72, mat('#c8a882'), [0, 0.36, 0], 20)
    cylinder(group, 0.48, 0.48, 0.08, mat('#a9815f'), [0, 0.72, 0], 20)
    const leafMat = mat('#638c70')
    const leafMat2 = mat('#83a786')
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9
      const start = new THREE.Vector3(0, 0.74, 0)
      const end = new THREE.Vector3(Math.cos(a) * (0.65 + (i % 3) * 0.1), 1.5 + (i % 3) * 0.23, Math.sin(a) * (0.65 + (i % 3) * 0.1))
      rod(group, start, end, 0.035, leafMat2)
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.86, 7), i % 2 ? leafMat : leafMat2)
      leaf.position.copy(start).lerp(end, 0.72)
      leaf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize())
      leaf.scale.set(0.8, 1.2, 0.55)
      leaf.castShadow = true
      group.add(leaf)
    }
    return group
  }
  plant(-5.9, -4.4, 1.1)
  plant(6.2, -3.8, 1.2)
  plant(-6.1, 3.7, 1.15)
  plant(6.75, 3.6, 0.85)

  // Small ceiling pendants add a warm pool of light over each workstation.
  for (const [x, z] of [[-2.2, -2.45], [2.3, -2.45]] as const) {
    cylinder(scene, 0.025, 0.025, 0.65, dark, [x, 6.34, z], 8)
    const pendant = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.48, 20, 1, true), gold)
    pendant.position.set(x, 5.98, z)
    pendant.rotation.x = Math.PI
    scene.add(pendant)
    const lamp = new THREE.PointLight('#ffe4b4', 2.2, 7)
    lamp.position.set(x, 5.65, z)
    scene.add(lamp)
  }

}

function update(time: number) {
  if (!coreGroup || !core || !halo || !halo2) return
  coreGroup.position.y = Math.sin(time * 1.2) * 0.06
  core.rotation.y = time * 0.22
  halo.rotation.z = time * 0.18
  halo2.rotation.z = 0.8 - time * 0.14
}

function detach() {
  if (roomRoot && parentScene) {
    parentScene.remove(roomRoot)
    roomRoot.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of materials) material.dispose()
      }
    })
  }
  roomRoot = null
  parentScene = null
  coreGroup = null
  core = null
  halo = null
  halo2 = null
}

defineExpose({ attach, update, detach })
</script>

<style scoped>
.office-room-anchor { display: none; }
</style>