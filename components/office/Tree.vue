<template><span class="room-anchor" aria-hidden="true" /></template>

<script setup lang="ts">
import * as THREE from 'three'
import {
  disposeRoomGroup,
  roomCylinder,
  roomMaterial,
  roomSphere,
  type RoomPosition,
} from '../../utils/office/room-kit'

const props = defineProps<{ position?: RoomPosition }>()
let parentScene: THREE.Scene | null = null
let root: THREE.Group | null = null

function addTree(parent: THREE.Group, x: number, z: number, foliageColor: string) {
  const tree = new THREE.Group()
  tree.position.set(x, 0, z)
  parent.add(tree)

  const bark = roomMaterial('#76533a')
  const foliage = roomMaterial(foliageColor, 0.96)
  roomCylinder(tree, 0.24, 0.43, 5, bark, [0, 2.5, 0], 8)

  // Low-poly foliage stays toward the lawn perimeter, clear of the house facade.
  roomSphere(tree, 2.35, foliage, [0, 7.1, 0], 1)
  roomSphere(tree, 1.72, foliage, [-1.28, 7.35, 0.08], 1)
  roomSphere(tree, 1.72, foliage, [1.28, 7.35, -0.08], 1)
  roomSphere(tree, 1.82, foliage, [0, 9.45, 0], 1)
}

function attach(scene: THREE.Scene) {
  if (root) return
  parentScene = scene
  root = new THREE.Group()
  root.name = 'LawnTrees'
  root.position.set(...(props.position ?? [12, -6.1, 0]))
  scene.add(root)

  const positions: Array<[number, number, string]> = [
    [-24, -23, '#56834d'],
    [24, -23, '#638d52'],
    [-24, 23, '#638d52'],
    [24, 23, '#56834d'],
  ]
  for (const [x, z, color] of positions) addTree(root, x, z, color)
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
