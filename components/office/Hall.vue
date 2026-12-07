<template><span class="room-anchor" aria-hidden="true" /></template>

<script setup lang="ts">
import * as THREE from 'three'
import { disposeRoomGroup, roomBox, roomCylinder, roomMaterial, type RoomPosition } from '../../utils/office/room-kit'

const props = defineProps<{ position?: RoomPosition }>()
let parentScene: THREE.Scene | null = null
let root: THREE.Group | null = null
let fountainWater: THREE.Mesh | null = null

function attach(scene: THREE.Scene) {
  if (root) return
  parentScene = scene
  root = new THREE.Group()
  root.name = 'Hall'
  root.position.set(...(props.position ?? [12, 0, 0]))
  scene.add(root)

  const width = 8
  const depth = 11
  // Keep the hall open: only its floor remains, without enclosing walls.
  roomBox(root, [width, 0.3, depth], roomMaterial('#9bd1f6'), [0, -0.16, 0], false)
  const blue = roomMaterial('#83bde7')
  const blueLight = roomMaterial('#d7efff')
  const metal = roomMaterial('#557f99', 0.4, 0.55)
  // Open gathering space with a raised welcome dais and a glowing ceiling ring.
  roomBox(root, [3.5, 0.18, 1.25], blue, [0, 0.12, -3.65])
  roomBox(root, [2.9, 0.12, 0.94], blueLight, [0, 0.27, -3.65])
  roomCylinder(root, 0.58, 0.68, 0.12, blueLight, [0, 0.39, -3.65], 32)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.045, 8, 48), metal)
  ring.position.set(0, 4.95, -1.7)
  ring.rotation.x = Math.PI / 2
  ring.castShadow = true
  root.add(ring)

  // The lower blue court and fountain continue the center bay of the plan.
  const court = new THREE.Group()
  court.position.z = 12
  root.add(court)
  roomBox(court, [width, 0.3, depth], roomMaterial('#9bd1f6'), [0, -0.16, 0], false)

  const basinStone = roomMaterial('#648ca3', 0.48, 0.25)
  const basinInner = roomMaterial('#d6edfa', 0.32, 0.12)
  roomCylinder(court, 1.48, 1.68, 0.3, basinStone, [0, 0.2, 0.2], 40)
  roomCylinder(court, 1.3, 1.38, 0.12, basinInner, [0, 0.4, 0.2], 40)
  fountainWater = roomCylinder(court, 1.17, 1.17, 0.035,
    new THREE.MeshStandardMaterial({ color: '#6ec7e9', roughness: 0.2, metalness: 0.24, emissive: '#298cae', emissiveIntensity: 0.25 }),
    [0, 0.48, 0.2], 40)
  roomCylinder(court, 0.7, 0.92, 0.36, basinStone, [0, 0.62, 0.2], 32)
  roomCylinder(court, 0.56, 0.64, 0.1, basinInner, [0, 0.85, 0.2], 32)
  roomCylinder(court, 0.34, 0.46, 0.34, basinStone, [0, 1.02, 0.2], 24)
  roomCylinder(court, 0.18, 0.23, 0.5, metal, [0, 1.35, 0.2], 16)
  roomCylinder(court, 0.36, 0.08, 0.13, basinInner, [0, 1.66, 0.2], 24)
  const jet = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.52, 12), new THREE.MeshBasicMaterial({ color: '#c8f5ff' }))
  jet.position.set(0, 1.94, 0.2)
  court.add(jet)

  // A short ladder-like bridge connects the hall floor to the fountain court.
  const connector = new THREE.Group()
  root.add(connector)
  const rail = roomMaterial('#3d6178', 0.38, 0.52)
  roomBox(connector, [3.2, 0.12, 1.2], roomMaterial('#83bde7'), [0, 0.02, 6], false)
  for (const x of [-1.25, 1.25]) {
    roomBox(connector, [0.12, 0.14, 1.35], rail, [x, 0.18, 6])
  }
  for (let rung = 0; rung < 5; rung++) {
    roomBox(connector, [2.35, 0.045, 0.075], roomMaterial('#d4eafa'), [0, 0.12, 5.52 + rung * 0.24], false)
  }
}

function update(time: number) {
  if (fountainWater) fountainWater.scale.set(1 + Math.sin(time * 2.2) * 0.025, 1, 1 + Math.cos(time * 1.7) * 0.025)
}

function detach() {
  if (root && parentScene) {
    parentScene.remove(root)
    disposeRoomGroup(root)
  }
  root = null
  parentScene = null
  fountainWater = null
}

defineExpose({ attach, update, detach })
</script>

<style scoped>
.room-anchor { display: none; }
</style>
