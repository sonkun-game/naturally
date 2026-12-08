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

  const width = 9
  const depth = 11
  const courtCenterZ = 12
  const fountainStartZ = courtCenterZ - depth / 2
  const stairWidth = width
  const stairRise = 0.75
  const stairRunStart = 0.3
  const stairDepth = (fountainStartZ - stairRunStart) / 8
  const foundationY = -6.75
  // Leave a center opening for the descending block staircase.
  const hallFloor = roomMaterial('#9bd1f6')
  const hallLandingDepth = stairRunStart + depth / 2
  roomBox(root, [width, 0.3, hallLandingDepth], hallFloor,
    [0, -0.16, (stairRunStart - depth / 2) / 2], false)
  // Back wall bridges the gap between the neighboring office and meeting room walls.
  roomBox(root, [width, 7, 0.22], roomMaterial('#b6ddf6'), [0, 3.25, -depth / 2])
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
  court.position.set(0, -6, courtCenterZ)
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

  // Stacked rectangular blocks form stairs down to the lowered fountain court.
  const connector = new THREE.Group()
  root.add(connector)
  const firstStepZ = stairRunStart + stairDepth / 2
  const stepColors = ['#77b7dc', '#83c2e5', '#70afd5', '#8ac8e8']
  for (let step = 0; step < 8; step++) {
    const topY = -step * stairRise
    const blockHeight = topY - foundationY
    const centerY = foundationY + blockHeight / 2
    const centerZ = firstStepZ + step * stairDepth
    roomBox(connector, [stairWidth, blockHeight, stairDepth],
      roomMaterial(stepColors[step % stepColors.length]), [0, centerY, centerZ])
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
