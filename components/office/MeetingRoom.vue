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
  root.name = 'MeetingRoom'
  root.position.set(...(props.position ?? [24, 0, 0]))
  scene.add(root)
  const roomWall = roomMaterial('#cef3d2')
  roomBox(root, [15, 0.3, 11], roomMaterial('#a8e9b4'), [0, -0.16, 0], false)
  roomBox(root, [15, 5.8, 0.22], roomWall, [0, 2.88, -5.5])
  roomBox(root, [0.22, 5.8, 11], roomWall, [7.5, 2.88, 0])
  roomBox(root, [15, 0.14, 0.28], roomMaterial('#7ac58d'), [0, 0.02, -5.38], false)
  roomBox(root, [0.28, 0.14, 11], roomMaterial('#7ac58d'), [7.38, 0.02, 0], false)

  // Long conference table with a soft inset and a central presentation surface.
  roomBox(root, [9.4, 0.24, 2.9], roomMaterial('#765c48'), [0, 1.04, -0.6])
  roomBox(root, [9.1, 0.1, 2.65], roomMaterial('#c39a70'), [0, 1.21, -0.6])
  for (const x of [-4.25, 4.25]) {
    for (const z of [-1.62, 0.42]) {
      roomBox(root, [0.18, 1.04, 0.18], roomMaterial('#5b6759'), [x, 0.55, z])
    }
  }
  roomBox(root, [3.2, 0.08, 1.25], roomMaterial('#37544c', 0.36, 0.16), [0, 1.29, -0.6])
  roomBox(root, [2.84, 0.025, 0.89], new THREE.MeshBasicMaterial({ color: '#a4f3d0' }), [0, 1.35, -0.6], false)

  const chair = (x: number, z: number, rotation = 0) => {
    const seatGroup = new THREE.Group()
    seatGroup.position.set(x, 0, z)
    seatGroup.rotation.y = rotation
    root?.add(seatGroup)
    roomCylinder(seatGroup, 0.43, 0.46, 0.18, roomMaterial('#557866'), [0, 0.74, 0], 20)
    roomBox(seatGroup, [0.76, 0.74, 0.15], roomMaterial('#72947a'), [0, 1.14, 0.34])
    roomCylinder(seatGroup, 0.09, 0.12, 0.56, roomMaterial('#596a60', 0.42, 0.4), [0, 0.39, 0], 12)
    roomBox(seatGroup, [0.78, 0.08, 0.78], roomMaterial('#52655b'), [0, 0.08, 0])
  }
  for (const x of [-3.3, 0, 3.3]) {
    chair(x, -2.7, 0)
    chair(x, 1.45, Math.PI)
  }

  // Rear presentation wall: luminous board and abstract, text-free marks.
  roomBox(root, [7.2, 2.6, 0.18], roomMaterial('#456b5d'), [0, 3.65, -5.17])
  roomBox(root, [6.75, 2.17, 0.05], new THREE.MeshBasicMaterial({ color: '#253f3b' }), [0, 3.67, -5.05], false)
  roomBox(root, [2.4, 0.07, 0.025], new THREE.MeshBasicMaterial({ color: '#a9f6cd' }), [-1.25, 4.2, -5.015], false)
  roomBox(root, [1.3, 0.05, 0.025], new THREE.MeshBasicMaterial({ color: '#8ee2b8' }), [-1.8, 3.9, -5.015], false)
  for (let i = 0; i < 5; i++) {
    roomBox(root, [0.24, 0.35 + i * 0.14, 0.025], new THREE.MeshBasicMaterial({ color: i === 3 ? '#caf8d5' : '#77c8a0' }),
      [1.1 + i * 0.36, 3.25 + (0.35 + i * 0.14) / 2, -5.015], false)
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
