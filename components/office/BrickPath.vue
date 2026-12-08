<template><span class="room-anchor" aria-hidden="true" /></template>

<script setup lang="ts">
import * as THREE from 'three'
import { disposeRoomGroup, roomBox, roomMaterial, type RoomPosition } from '../../utils/office/room-kit'

const props = defineProps<{ position?: RoomPosition }>()
let parentScene: THREE.Scene | null = null
let root: THREE.Group | null = null

const pathWidth = 9.4
const pathStartZ = 17.4
const pathEndZ = 31.8
const pathLength = pathEndZ - pathStartZ

function attach(scene: THREE.Scene) {
  if (root) return
  parentScene = scene
  root = new THREE.Group()
  root.name = 'BrickPath'
  root.position.set(...(props.position ?? [12, -6.1, 0]))
  scene.add(root)

  const grout = roomMaterial('#927963', 0.98)
  roomBox(root, [pathWidth, 0.1, pathLength], grout,
    [0, 0.005, (pathStartZ + pathEndZ) / 2], false)

  const brickColors = ['#b77c59', '#c18a63', '#a96f52', '#c99a70', '#ac795b']
  const brickMaterials = brickColors.map(color => roomMaterial(color, 0.9))
  const columns = 10
  const columnPitch = 0.85
  const brickWidth = 0.81
  const rows = 14
  const rowPitch = pathLength / rows
  const brickDepth = rowPitch - 0.055
  const firstColumnX = -((columns - 1) * columnPitch) / 2

  for (let row = 0; row < rows; row++) {
    const stagger = row % 2 === 0 ? columnPitch / 2 : -columnPitch / 2
    const rowCenterZ = pathStartZ + rowPitch * (row + 0.5)
    for (let column = 0; column < columns; column++) {
      const material = brickMaterials[(row * 3 + column * 2) % brickMaterials.length]
      roomBox(root, [brickWidth, 0.12, brickDepth], material,
        [firstColumnX + column * columnPitch + stagger, 0.09, rowCenterZ], false)
    }

    // A half brick closes the alternating edge so the path remains rectangular.
    const capX = row % 2 === 0
      ? -(pathWidth / 2 - brickWidth / 2)
      : pathWidth / 2 - brickWidth / 2
    roomBox(root, [brickWidth, 0.12, brickDepth], brickMaterials[(row + 1) % brickMaterials.length],
      [capX, 0.09, rowCenterZ], false)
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
