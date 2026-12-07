import * as THREE from 'three'

export type RoomPosition = [number, number, number]

export const roomMaterial = (color: string, roughness = 0.82, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness })

export function roomBox(
  parent: THREE.Object3D,
  size: [number, number, number],
  material: THREE.Material,
  position: [number, number, number],
  castShadow = true,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material)
  mesh.position.set(...position)
  mesh.castShadow = castShadow
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function roomCylinder(
  parent: THREE.Object3D,
  radiusTop: number,
  radiusBottom: number,
  height: number,
  material: THREE.Material,
  position: [number, number, number],
  sides = 16,
) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, sides), material)
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function roomSphere(
  parent: THREE.Object3D,
  radius: number,
  material: THREE.Material,
  position: [number, number, number],
  detail = 1,
) {
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, detail), material)
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function addRoomShell(
  group: THREE.Group,
  width: number,
  depth: number,
  floorColor: string,
  wallColor: string,
  trimColor: string,
) {
  const floor = roomMaterial(floorColor)
  const wall = roomMaterial(wallColor)
  const trim = roomMaterial(trimColor)
  const height = 5.8
  roomBox(group, [width, 0.3, depth], floor, [0, -0.16, 0], false)
  roomBox(group, [width, height, 0.22], wall, [0, height / 2 - 0.02, -depth / 2])
  roomBox(group, [0.22, height, depth], wall, [-width / 2, height / 2 - 0.02, 0])
  roomBox(group, [0.22, height, depth], wall, [width / 2, height / 2 - 0.02, 0])
  roomBox(group, [width, 0.14, 0.28], trim, [0, 0.02, -depth / 2 + 0.12], false)
  roomBox(group, [0.28, 0.14, depth], trim, [-width / 2 + 0.12, 0.02, 0], false)
  roomBox(group, [0.28, 0.14, depth], trim, [width / 2 - 0.12, 0.02, 0], false)
}

export function disposeRoomGroup(group: THREE.Group) {
  const disposedMaterials = new Set<THREE.Material>()
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    object.geometry.dispose()
    const materials = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of materials) {
      if (disposedMaterials.has(material)) continue
      material.dispose()
      disposedMaterials.add(material)
    }
  })
}
