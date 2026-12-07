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
  root.name = 'LibraryRoom'
  // update library position
  root.position.set(...(props.position ?? [0, -6, 11]))
  scene.add(root)
  const wallColor = roomMaterial('#fbefbc')
  const trimColor = roomMaterial('#d7bd69')
  roomBox(root, [15, 0.3, 11], roomMaterial('#f7e69d'), [0, -0.16, 0], false)
  roomBox(root, [15, 5.8, 0.22], wallColor, [0, 2.88, -5.5])
  roomBox(root, [0.22, 5.8, 11], wallColor, [-7.5, 2.88, 0])
  roomBox(root, [15, 0.14, 0.28], trimColor, [0, 0.02, -5.38], false)
  roomBox(root, [0.28, 0.14, 11], trimColor, [-7.38, 0.02, 0], false)

  const shelfWood = roomMaterial('#927052')
  const shelfTrim = roomMaterial('#b68d60')
  const bookColors = ['#547d70', '#b96f56', '#d9ad62', '#617fa0', '#8e7198', '#e6d9b6', '#4a665c', '#c27d61']
  const bookMaterials = bookColors.map(color => roomMaterial(color, 0.72))

  const bookshelf = (x: number, z: number, width: number, rotation = 0) => {
    const caseGroup = new THREE.Group()
    caseGroup.position.set(x, 0, z)
    caseGroup.rotation.y = rotation
    root?.add(caseGroup)
    roomBox(caseGroup, [width, 3.55, 0.54], shelfWood, [0, 1.78, 0])
    roomBox(caseGroup, [width + 0.12, 0.12, 0.67], shelfTrim, [0, 3.56, 0])
    for (let row = 0; row < 4; row++) {
      const y = 0.72 + row * 0.82
      roomBox(caseGroup, [width - 0.18, 0.09, 0.62], shelfTrim, [0, y, 0])
      const count = Math.floor((width - 0.34) / 0.28)
      for (let i = 0; i < count; i++) {
        const bookWidth = 0.17 + ((i + row) % 3) * 0.035
        const bookHeight = 0.42 + ((i * 3 + row) % 4) * 0.075
        roomBox(caseGroup, [bookWidth, bookHeight, 0.34], bookMaterials[(i * 3 + row) % bookMaterials.length],
          [-width / 2 + 0.24 + i * 0.28, y + 0.045 + bookHeight / 2, -0.015])
      }
    }
  }

  bookshelf(0, -5.04, 12.8)
  bookshelf(-7.02, -0.1, 8.8, Math.PI / 2)

  // Two warm reading tables with small lamps and cushioned chairs.
  const table = (x: number, z: number) => {
    roomBox(root!, [3.2, 0.16, 1.75], shelfTrim, [x, 1.3, z])
    for (const dx of [-1.36, 1.36]) for (const dz of [-0.68, 0.68]) {
      roomBox(root!, [0.12, 1.2, 0.12], shelfWood, [x + dx, 0.66, z + dz])
    }
    roomCylinder(root!, 0.14, 0.14, 0.08, roomMaterial('#f4d47e'), [x, 1.43, z], 16)
    roomCylinder(root!, 0.035, 0.035, 0.42, shelfWood, [x, 1.68, z], 10)
    roomCylinder(root!, 0.23, 0.1, 0.19, roomMaterial('#f7e6ad'), [x, 1.96, z], 16)
    for (const side of [-1, 1]) {
      roomCylinder(root!, 0.34, 0.34, 0.14, roomMaterial('#758777'), [x + side * 2.25, 0.72, z], 18)
      roomBox(root!, [0.68, 0.78, 0.15], roomMaterial('#8ba08a'), [x + side * 2.25, 1.12, z + 0.31])
      roomCylinder(root!, 0.075, 0.09, 0.46, shelfWood, [x + side * 2.25, 0.37, z], 10)
    }
  }
  table(-2.6, 1.65)
  table(2.6, 1.65)

  // A low shared return desk and a potted leafy accent.
  roomBox(root, [4.2, 0.82, 0.72], shelfWood, [0, 0.43, -3.35])
  roomBox(root, [4.35, 0.1, 0.84], shelfTrim, [0, 0.89, -3.35])
  roomCylinder(root, 0.42, 0.36, 0.58, roomMaterial('#b28a62'), [-5.1, 0.29, 2.35], 18)
  for (let i = 0; i < 6; i++) {
    const angle = i / 6 * Math.PI * 2
    const leaf = roomBox(root, [0.13, 0.84, 0.12], roomMaterial(i % 2 ? '#769376' : '#8aa477'),
      [-5.1 + Math.cos(angle) * 0.25, 0.98, 2.35 + Math.sin(angle) * 0.25])
    leaf.rotation.z = Math.cos(angle) * 0.28
    leaf.rotation.x = Math.sin(angle) * 0.28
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
