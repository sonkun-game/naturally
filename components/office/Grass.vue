<template><span class="room-anchor" aria-hidden="true" /></template>

<script setup lang="ts">
import * as THREE from 'three'
import { disposeRoomGroup, roomBox, roomMaterial, type RoomPosition } from '../../utils/office/room-kit'

const props = defineProps<{ position?: RoomPosition }>()
let parentScene: THREE.Scene | null = null
let root: THREE.Group | null = null

const lawnWidth = 60
const lawnDepth = 60

function createGrassBlades() {
  const positions: number[] = []
  const colors: number[] = []
  let seed = 2741
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
  const palette = ['#4e8858', '#5b965f', '#6ca66a', '#80b875', '#91c47d']
  const bladeCount = 900

  for (let i = 0; i < bladeCount; i++) {
    const x = (random() - 0.5) * (lawnWidth - 0.25)
    const z = (random() - 0.5) * (lawnDepth - 0.25)
    const width = 0.025 + random() * 0.035
    const height = 0.05 + random() * 0.12
    const angle = random() * Math.PI
    const dx = Math.cos(angle) * width
    const dz = Math.sin(angle) * width
    const color = new THREE.Color(palette[Math.floor(random() * palette.length)])
    positions.push(x - dx, 0.008, z - dz, x + dx, 0.008, z + dz, x + dx * 0.15, height, z + dz * 0.15)
    for (let vertex = 0; vertex < 3; vertex++) colors.push(color.r, color.g, color.b)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 1,
  }))
}

function attach(scene: THREE.Scene) {
  if (root) return
  parentScene = scene
  root = new THREE.Group()
  root.name = 'Grass'
  // Grass carpet elevation requested for the lower garden area.
  root.position.set(...(props.position ?? [12, -6.1, 0]))
  scene.add(root)

  roomBox(root, [lawnWidth, 0.16, lawnDepth], roomMaterial('#6f9f63'), [0, -0.08, 0], false)
  const blades = createGrassBlades()
  blades.name = 'GrassBlades'
  blades.frustumCulled = false
  root.add(blades)

  const hedgeHeight = 1.8
  const hedgeThickness = 1.8
  const hedgeMaterial = roomMaterial('#56864c', 0.96)
  const hedgeY = hedgeHeight / 2
  const hedgeX = lawnWidth / 2 + hedgeThickness / 2
  const hedgeZ = lawnDepth / 2 + hedgeThickness / 2
  const entranceWidth = 9.4
  const frontHedgeLength = (lawnWidth + hedgeThickness - entranceWidth) / 2
  const frontHedgeX = entranceWidth / 2 + frontHedgeLength / 2
  roomBox(root, [lawnWidth + hedgeThickness, hedgeHeight, hedgeThickness], hedgeMaterial,
    [0, hedgeY, -hedgeZ])
  roomBox(root, [frontHedgeLength, hedgeHeight, hedgeThickness], hedgeMaterial,
    [-frontHedgeX, hedgeY, hedgeZ])
  roomBox(root, [frontHedgeLength, hedgeHeight, hedgeThickness], hedgeMaterial,
    [frontHedgeX, hedgeY, hedgeZ])
  roomBox(root, [hedgeThickness, hedgeHeight, lawnDepth], hedgeMaterial,
    [-hedgeX, hedgeY, 0])
  roomBox(root, [hedgeThickness, hedgeHeight, lawnDepth], hedgeMaterial,
    [hedgeX, hedgeY, 0])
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
