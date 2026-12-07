<template><span class="room-anchor" aria-hidden="true" /></template>

<script setup lang="ts">
import * as THREE from 'three'
import { disposeRoomGroup, roomBox, roomCylinder, roomMaterial, type RoomPosition } from '../../utils/office/room-kit'

const props = defineProps<{ position?: RoomPosition }>()
let parentScene: THREE.Scene | null = null
let root: THREE.Group | null = null

function attach(scene: THREE.Scene) {
  if (root) return
  parentScene = scene
  root = new THREE.Group()
  root.name = 'Restaurant'
  root.position.set(...(props.position ?? [24, -6, 11]))
  scene.add(root)
  const roomWall = roomMaterial('#f3efe5')
  roomBox(root, [15, 0.3, 11], roomMaterial('#eee9dc'), [0, -0.16, 0], false)
  roomBox(root, [15, 5.8, 0.22], roomWall, [0, 2.88, -5.5])
  roomBox(root, [0.22, 5.8, 11], roomWall, [7.5, 2.88, 0])
  roomBox(root, [15, 0.14, 0.28], roomMaterial('#c8b698'), [0, 0.02, -5.38], false)
  roomBox(root, [0.28, 0.14, 11], roomMaterial('#c8b698'), [7.38, 0.02, 0], false)

  // Long service counter at the rear, with a warm display niche.
  roomBox(root, [11.5, 0.9, 1.05], roomMaterial('#6c8175'), [0, 0.54, -4.22])
  roomBox(root, [11.8, 0.14, 1.22], roomMaterial('#c7a77b'), [0, 1.06, -4.22])
  roomBox(root, [9.7, 1.45, 0.18], roomMaterial('#dfd2bd'), [0, 2.04, -5.02])
  for (let i = 0; i < 5; i++) {
    roomCylinder(root, 0.16, 0.16, 0.42 + (i % 2) * 0.12,
      roomMaterial(['#9dbb9a', '#d9b77d', '#d28e72', '#90adbd', '#8a9b79'][i]),
      [-3.7 + i * 1.82, 1.45 + (i % 2) * 0.06, -4.2], 14)
  }

  const chairMaterial = roomMaterial('#748b7a')
  const chairBackMaterial = roomMaterial('#93a58e')
  const tableMaterial = roomMaterial('#a7805c')
  const seat = (x: number, z: number, rotation: number) => {
    const chair = new THREE.Group()
    chair.position.set(x, 0, z)
    chair.rotation.y = rotation
    root?.add(chair)
    roomBox(chair, [0.78, 0.16, 0.76], chairMaterial, [0, 0.72, 0])
    roomBox(chair, [0.78, 0.8, 0.14], chairBackMaterial, [0, 1.12, 0.31])
    for (const dx of [-0.3, 0.3]) for (const dz of [-0.28, 0.28]) {
      roomBox(chair, [0.08, 0.68, 0.08], roomMaterial('#69796e'), [dx, 0.36, dz])
    }
  }

  const diningTable = (x: number, z: number, size: [number, number]) => {
    const [width, depth] = size
    roomBox(root!, [width, 0.18, depth], tableMaterial, [x, 1.05, z])
    for (const dx of [-width * 0.38, width * 0.38]) for (const dz of [-depth * 0.32, depth * 0.32]) {
      roomBox(root!, [0.12, 0.98, 0.12], roomMaterial('#6a7061'), [x + dx, 0.5, z + dz])
    }
    roomCylinder(root!, 0.18, 0.18, 0.08, roomMaterial('#f0e4cc'), [x, 1.18, z], 18)
    roomCylinder(root!, 0.1, 0.1, 0.04, roomMaterial('#c88f65'), [x, 1.24, z], 18)
    seat(x - width * 0.5 - 0.62, z, Math.PI / 2)
    seat(x + width * 0.5 + 0.62, z, -Math.PI / 2)
    seat(x, z - depth * 0.5 - 0.62, 0)
    seat(x, z + depth * 0.5 + 0.62, Math.PI)
  }
  diningTable(-3.5, -1.8, [2.1, 1.65])
  diningTable(3.5, -1.8, [2.1, 1.65])
  diningTable(0, 2.45, [2.25, 1.7])

  // Sideboard and a few quiet decorative plants.
  roomBox(root, [3.3, 0.82, 0.68], roomMaterial('#8b7358'), [-5.35, 0.43, 2.7])
  roomBox(root, [3.42, 0.12, 0.78], roomMaterial('#c7a77b'), [-5.35, 0.9, 2.7])
  for (const [x, z] of [[-6.1, -3.15], [6.1, -3.15], [6.1, 3.8]] as const) {
    roomCylinder(root, 0.35, 0.42, 0.54, roomMaterial('#bd9a73'), [x, 0.27, z], 18)
    for (let i = 0; i < 5; i++) {
      const angle = i / 5 * Math.PI * 2
      const leaf = roomBox(root, [0.12, 0.74, 0.12], roomMaterial(i % 2 ? '#6e9177' : '#87a282'),
        [x + Math.cos(angle) * 0.2, 0.9, z + Math.sin(angle) * 0.2])
      leaf.rotation.z = Math.cos(angle) * 0.3
    }
  }
}

function detach() {
  if (root && parentScene) {
    parentScene.remove(root)
    disposeRoomGroup(root)
  }
  root = null
  parentScene = null
}

defineExpose({ attach, detach })
</script>

<style scoped>
.room-anchor { display: none; }
</style>
