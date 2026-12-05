<template>
  <span class="character-anchor" aria-hidden="true" />
  <div v-if="responseText" ref="bubbleElement" class="character-bubble" role="status" aria-live="polite">{{ responseText }}</div>
</template>

<script setup lang="ts">
import * as THREE from 'three'

type CharacterState = 'idle' | 'working' | 'thinking' | 'reviewing' | 'complete'

const props = defineProps<{ state?: CharacterState }>()
const sceneGroup = shallowRef<THREE.Group | null>(null)
const responseText = ref('')
const bubbleElement = ref<HTMLDivElement | null>(null)
let scene: THREE.Scene | null = null
let eyes: THREE.Mesh[] = []
let leftArm: THREE.Mesh[] = []
let rightArm: THREE.Mesh[] = []
let torso: THREE.Mesh | null = null
let head: THREE.Group | null = null
let book: THREE.Group | null = null
let keyboard: THREE.Group | null = null
let seatedParts: THREE.Object3D[] = []
let standingLegs: THREE.Mesh[] = []
let blinkAt = 2.4
let currentState: CharacterState = 'idle'
let manualState: CharacterState | null = null
let leftHandBaseY = 0
let rightHandBaseY = 0
let lastTime = 0
let stateStartedAt = 0
let transitionFrom = new THREE.Vector3(-3, 0, 4)
let transitionFromYaw = 0
let walkingToSeat = false
let returnPoseApplied = false
const seatedPosition = new THREE.Vector3(-2.2, 0, -0.98)
const idlePosition = new THREE.Vector3(-3, 0, 4)
const thinkingPosition = new THREE.Vector3(-3, 0, 1.15)
const sofaPosition = new THREE.Vector3(4.9, -0.05, 1.75)
const thinkingYaw = -Math.PI * 0.72
const frontFacingYaw = -Math.PI * 0.9
let transitionDuration = 1.15
let reviewingAtSofa = false
let idlePoseAtFront = true
let transitionPath: THREE.Vector3[] = []

const material = (color: string, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
const skin = material('#dca47e')
const sweater = material('#668d7d')
const sweaterLight = material('#83a28f')
const trousers = material('#455858')
const hairMat = material('#493d36')
const eyeMat = new THREE.MeshBasicMaterial({ color: '#263936' })
const paperMat = material('#f2ead7')
const keyMat = material('#b9cbc1')

function addMesh<T extends THREE.Mesh>(parent: THREE.Object3D, mesh: T, position: [number, number, number]) {
  mesh.position.set(...position)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function capsule(radius: number, length: number, mat: THREE.Material) {
  return new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 8), mat)
}

function makeLimb(parent: THREE.Object3D, radius: number, mat: THREE.Material) {
  return addMesh(parent, capsule(radius, 0.4, mat), [0, 0, 0])
}

function between(mesh: THREE.Mesh, start: THREE.Vector3, end: THREE.Vector3) {
  const delta = end.clone().sub(start)
  mesh.position.copy(start).add(end).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.clone().normalize())
  mesh.scale.y = Math.max(0.15, delta.length() / 0.66)
}

function attach(target: THREE.Scene) {
  if (sceneGroup.value) return
  scene = target
  const root = new THREE.Group()
  root.name = 'OfficeCharacter'
  // Idle begins at the front of the room, standing and facing the camera.
  root.position.copy(idlePosition)
  root.rotation.y = frontFacingYaw
  transitionFrom.copy(idlePosition)
  transitionFromYaw = frontFacingYaw
  target.add(root)
  sceneGroup.value = root

  // Seated lower body, torso and collar.
  const hip = addMesh(root, new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.43, 0.62), trousers), [0, 1.14, 0.16])
  hip.rotation.x = -0.12
  const thighL = addMesh(root, capsule(0.2, 0.54, trousers), [-0.23, 0.83, -0.04])
  thighL.rotation.x = Math.PI / 2
  thighL.rotation.z = -0.12
  const thighR = addMesh(root, capsule(0.2, 0.54, trousers), [0.23, 0.83, -0.04])
  thighR.rotation.x = Math.PI / 2
  thighR.rotation.z = 0.12
  // Shins extend down and slightly toward the desk; feet rest on the floor.
  const shinL = addMesh(root, capsule(0.14, 0.5, trousers), [-0.23, 0.44, -0.28])
  shinL.rotation.x = -0.13
  const shinR = addMesh(root, capsule(0.14, 0.5, trousers), [0.23, 0.44, -0.28])
  shinR.rotation.x = -0.13
  const shoeMat = material('#eee4d1')
  const shoeL = addMesh(root, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.46), shoeMat), [-0.23, 0.12, -0.42])
  const shoeR = addMesh(root, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.46), shoeMat), [0.23, 0.12, -0.42])
  shoeL.rotation.x = -0.08
  shoeR.rotation.x = -0.08
  seatedParts = [thighL, thighR, shinL, shinR, shoeL, shoeR]
  for (const part of seatedParts) part.visible = false
  standingLegs = [
    addMesh(root, capsule(0.16, 0.75, trousers), [-0.23, 0.58, 0.12]),
    addMesh(root, capsule(0.16, 0.75, trousers), [0.23, 0.58, 0.12]),
  ]
  for (const leg of standingLegs) leg.visible = true
  const standShoeL = addMesh(root, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.43), shoeMat), [-0.23, 0.12, -0.03])
  const standShoeR = addMesh(root, new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.43), shoeMat), [0.23, 0.12, -0.03])
  standingLegs.push(standShoeL, standShoeR)
  standShoeL.visible = true
  standShoeR.visible = true

  torso = addMesh(root, new THREE.Mesh(new THREE.CapsuleGeometry(0.43, 0.67, 6, 12), sweater), [0, 1.76, 0.04])
  torso.rotation.x = -0.08
  const collar = addMesh(root, new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 8, 20), sweaterLight), [0, 2.12, -0.01])
  collar.rotation.x = Math.PI / 2
  // Simple fabric seam and small chest patch.
  const seam = addMesh(root, new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.44, 0.02), sweaterLight), [0, 1.76, -0.389])
  seam.rotation.x = -0.08
  addMesh(root, new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), material('#dfbd84')), [0.23, 1.88, -0.386])

  head = new THREE.Group()
  head.position.set(0, 2.55, 0)
  root.add(head)
  addMesh(head, new THREE.Mesh(new THREE.SphereGeometry(0.43, 20, 16), skin), [0, 0, 0])
  // Hair cap, fringe and side locks.
  const hair = addMesh(head, new THREE.Mesh(new THREE.SphereGeometry(0.445, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat), [0, 0.1, 0.015])
  hair.scale.set(1.02, 1.02, 1.02)
  addMesh(head, new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), hairMat), [-0.25, 0.22, -0.19]).scale.set(1, 0.55, 0.7)
  addMesh(head, new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), hairMat), [0.23, 0.2, -0.2]).scale.set(1, 0.52, 0.7)
  addMesh(head, new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), skin), [-0.43, -0.02, 0])
  addMesh(head, new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), skin), [0.43, -0.02, 0])
  // Face points toward -Z, toward the desktop.
  for (const x of [-0.145, 0.145]) {
    const eye = addMesh(head, new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), eyeMat), [x, 0.015, -0.386])
    eye.scale.set(1, 1, 0.48)
    eyes.push(eye)
  }
  const nose = addMesh(head, new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skin), [0, -0.09, -0.405])
  nose.scale.set(0.75, 0.76, 0.65)
  const smile = addMesh(head, new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 5, 16, Math.PI), hairMat), [0, -0.19, -0.389])
  smile.rotation.z = Math.PI

  leftArm = [makeLimb(root, 0.145, sweater), makeLimb(root, 0.115, sweaterLight), makeLimb(root, 0.09, skin)]
  rightArm = [makeLimb(root, 0.145, sweater), makeLimb(root, 0.115, sweaterLight), makeLimb(root, 0.09, skin)]
  // Keyboard and paper prop live at desktop height, in front of the seated figure.
  keyboard = new THREE.Group()
  keyboard.position.set(0, 0, 0)
  root.add(keyboard)
  addMesh(keyboard, new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.055, 0.3), keyMat), [0, 2.36, -0.69])
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 7; col++) {
      addMesh(keyboard, new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.055), material('#6b8880')),
        [-0.3 + col * 0.1, 2.397, -0.78 + row * 0.08])
    }
  }
  book = new THREE.Group()
  book.position.set(0, 2.43, -0.73)
  root.add(book)
  const cover = addMesh(book, new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.045, 0.46), material('#d7ad77')), [0, 0, 0])
  cover.rotation.x = -0.04
  const pages = addMesh(book, new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.025, 0.39), paperMat), [0, 0.03, 0])
  pages.rotation.x = -0.04
  for (let i = 0; i < 4; i++) {
    const rule = addMesh(book, new THREE.Mesh(new THREE.BoxGeometry(0.35 + (i % 2) * 0.12, 0.006, 0.008), material('#c7c4b4')), [-0.02, 0.047, -0.12 + i * 0.065])
    rule.rotation.x = -0.04
  }
  book.visible = false

  // Hands begin in a relaxed position above the keyboard.
  poseArms('idle')
  currentState = props.state ?? 'idle'
}

function poseArms(state: CharacterState) {
  if (!sceneGroup.value || leftArm.length < 3 || rightArm.length < 3) return
  const shoulderL = new THREE.Vector3(-0.37, 2.04, -0.02)
  const shoulderR = new THREE.Vector3(0.37, 2.04, -0.02)
  let elbowL: THREE.Vector3
  let wristL: THREE.Vector3
  let handL: THREE.Vector3
  let elbowR: THREE.Vector3
  let wristR: THREE.Vector3
  let handR: THREE.Vector3

  if (state === 'thinking') {
    elbowL = new THREE.Vector3(-0.57, 1.72, -0.25); wristL = new THREE.Vector3(-0.4, 2.15, -0.42); handL = new THREE.Vector3(-0.28, 2.4, -0.35)
    elbowR = new THREE.Vector3(0.6, 1.65, -0.25); wristR = new THREE.Vector3(0.46, 2.1, -0.42); handR = new THREE.Vector3(0.31, 2.38, -0.35)
  } else if (state === 'reviewing') {
    if (reviewingAtSofa) {
      elbowL = new THREE.Vector3(-0.55, 1.47, 0.02); wristL = new THREE.Vector3(-0.39, 1.46, -0.22); handL = new THREE.Vector3(-0.27, 1.45, -0.28)
      elbowR = new THREE.Vector3(0.55, 1.47, 0.02); wristR = new THREE.Vector3(0.39, 1.46, -0.22); handR = new THREE.Vector3(0.27, 1.45, -0.28)
    } else {
      elbowL = new THREE.Vector3(-0.56, 1.78, -0.3); wristL = new THREE.Vector3(-0.42, 2.18, -0.57); handL = new THREE.Vector3(-0.29, 2.25, -0.64)
      elbowR = new THREE.Vector3(0.56, 1.78, -0.3); wristR = new THREE.Vector3(0.42, 2.18, -0.57); handR = new THREE.Vector3(0.29, 2.25, -0.64)
    }
  } else if (state === 'complete') {
    elbowL = new THREE.Vector3(-0.68, 2.32, 0.02); wristL = new THREE.Vector3(-0.86, 2.7, -0.02); handL = new THREE.Vector3(-0.92, 2.89, -0.02)
    elbowR = new THREE.Vector3(0.68, 2.32, 0.02); wristR = new THREE.Vector3(0.86, 2.7, -0.02); handR = new THREE.Vector3(0.92, 2.89, -0.02)
  } else if (state === 'working') {
    elbowL = new THREE.Vector3(-0.53, 1.69, -0.25); wristL = new THREE.Vector3(-0.33, 1.95, -0.68); handL = new THREE.Vector3(-0.26, 1.98, -0.83)
    elbowR = new THREE.Vector3(0.53, 1.69, -0.25); wristR = new THREE.Vector3(0.33, 1.95, -0.68); handR = new THREE.Vector3(0.26, 1.98, -0.83)
  } else if (state === 'idle' && idlePoseAtFront) {
    elbowL = new THREE.Vector3(-0.5, 1.62, 0.06); wristL = new THREE.Vector3(-0.53, 1.28, 0.08); handL = new THREE.Vector3(-0.52, 1.14, 0.08)
    elbowR = new THREE.Vector3(0.5, 1.62, 0.06); wristR = new THREE.Vector3(0.53, 1.28, 0.08); handR = new THREE.Vector3(0.52, 1.14, 0.08)
  } else {
    elbowL = new THREE.Vector3(-0.58, 1.65, -0.18); wristL = new THREE.Vector3(-0.44, 1.9, -0.54); handL = new THREE.Vector3(-0.34, 1.94, -0.69)
    elbowR = new THREE.Vector3(0.58, 1.65, -0.18); wristR = new THREE.Vector3(0.44, 1.9, -0.54); handR = new THREE.Vector3(0.34, 1.94, -0.69)
  }
  const poses = [
    [leftArm, shoulderL, elbowL, wristL, handL],
    [rightArm, shoulderR, elbowR, wristR, handR],
  ] as const
  for (const [limbs, shoulder, elbow, wrist, hand] of poses) {
    between(limbs[0], shoulder, elbow)
    between(limbs[1], elbow, wrist)
    between(limbs[2], wrist, hand)
  }
  leftHandBaseY = leftArm[2].position.y
  rightHandBaseY = rightArm[2].position.y
  if (book) {
    book.visible = state === 'reviewing'
    book.position.set(0, reviewingAtSofa ? 1.42 : 2.43, reviewingAtSofa ? -0.22 : -0.73)
  }
  if (keyboard) keyboard.visible = state === 'working' && !reviewingAtSofa
  if (head) {
    head.rotation.x = state === 'reviewing' ? -0.18 : state === 'thinking' ? -0.06 : 0
    head.rotation.z = state === 'thinking' ? 0.04 : 0
    if (state !== 'idle') head.rotation.y = 0
  }
}

function setState(next: CharacterState) {
  manualState = next
  if (next === currentState) return
  const destination = next === 'thinking' ? thinkingPosition : next === 'reviewing' ? sofaPosition : next === 'idle' || next === 'complete' ? idlePosition : seatedPosition
  walkingToSeat = Boolean(sceneGroup.value && sceneGroup.value.position.distanceTo(destination) > 0.1)
  reviewingAtSofa = next === 'reviewing'
  idlePoseAtFront = next === 'idle'
  returnPoseApplied = !walkingToSeat
  if (sceneGroup.value) {
    transitionFrom.copy(sceneGroup.value.position)
    transitionFromYaw = sceneGroup.value.rotation.y
    stateStartedAt = lastTime
    const loungeRoute = next === 'reviewing' || currentState === 'reviewing'
    const frontRoute = next === 'idle' || next === 'complete' || currentState === 'idle' || currentState === 'complete'
    if (walkingToSeat && loungeRoute) {
      if (next === 'reviewing') {
        transitionPath = currentState === 'idle' || currentState === 'complete'
          ? [transitionFrom.clone(), new THREE.Vector3(-3.6, 0, 4.2), new THREE.Vector3(4.9, 0, 4.2), destination.clone()]
          : [
              transitionFrom.clone(),
              new THREE.Vector3(-3.5, transitionFrom.y, Math.min(transitionFrom.z, 1.2)),
              new THREE.Vector3(-3.5, 0, 4.2),
              new THREE.Vector3(4.9, 0, 4.2),
              destination.clone(),
            ]
      } else if (next === 'idle' || next === 'complete') {
        transitionPath = [
          transitionFrom.clone(),
          new THREE.Vector3(5.8, 0, 4.2),
          new THREE.Vector3(-2.4, 0, 4.2),
          destination.clone(),
        ]
      } else {
        transitionPath = [
          transitionFrom.clone(),
          new THREE.Vector3(5.8, 0, 4.2),
          new THREE.Vector3(-3.5, 0, 4.2),
          new THREE.Vector3(-3.5, 0, seatedPosition.z),
          destination.clone(),
        ]
      }
      const routeLength = transitionPath.slice(1).reduce((distance, point, index) => distance + point.distanceTo(transitionPath[index]), 0)
      transitionDuration = Math.max(2.4, routeLength / 5.5)
    } else if (walkingToSeat && frontRoute) {
      if (next === 'idle' || next === 'complete') {
        transitionPath = [
          transitionFrom.clone(),
          new THREE.Vector3(-3.6, 0, transitionFrom.z),
          new THREE.Vector3(-3.6, 0, 4.2),
          destination.clone(),
        ]
      } else if (next === 'thinking') {
        transitionPath = [
          transitionFrom.clone(),
          new THREE.Vector3(-3.6, 0, 3.8),
          new THREE.Vector3(-3.6, 0, 1.15),
          destination.clone(),
        ]
      } else {
        transitionPath = [
          transitionFrom.clone(),
          new THREE.Vector3(-3.6, 0, 3.8),
          new THREE.Vector3(-3.6, 0, -0.98),
          destination.clone(),
        ]
      }
      const routeLength = transitionPath.slice(1).reduce((distance, point, index) => distance + point.distanceTo(transitionPath[index]), 0)
      transitionDuration = Math.max(2.4, routeLength / 5.5)
    } else {
      transitionPath = []
      transitionDuration = Math.max(1.15, transitionFrom.distanceTo(destination) * 0.28)
    }
  }
  currentState = next
  poseArms(walkingToSeat ? 'idle' : next)
  if (walkingToSeat && keyboard) keyboard.visible = false
  if (next === 'thinking' || walkingToSeat) {
    for (const part of seatedParts) part.visible = false
    for (const part of standingLegs) part.visible = true
  }
}

function update(time: number, camera?: THREE.Camera, width = 0, height = 0) {
  if (!sceneGroup.value) return
  lastTime = time
  if (props.state) {
    if (currentState !== props.state) setState(props.state)
  } else if (manualState) {
    if (currentState !== manualState) setState(manualState)
  }
  const phase = time % 7
  // Walk to the front for thinking or to the lounge sofa for reading.
  const movingToThinking = currentState === 'thinking'
  const travel = THREE.MathUtils.clamp((time - stateStartedAt) / transitionDuration, 0, 1)
  const easedTravel = travel * travel * (3 - 2 * travel)
  const targetPosition = movingToThinking ? thinkingPosition : currentState === 'reviewing' ? sofaPosition : currentState === 'idle' || currentState === 'complete' ? idlePosition : seatedPosition
  const targetYaw = movingToThinking || currentState === 'idle' || currentState === 'complete' ? frontFacingYaw : 0
  if (transitionPath.length > 1 && travel < 1) {
    const segments = transitionPath.slice(1).map((point, index) => ({
      start: transitionPath[index],
      end: point,
      length: transitionPath[index].distanceTo(point),
    }))
    const totalLength = segments.reduce((sum, segment) => sum + segment.length, 0)
    let remaining = easedTravel * totalLength
    let selected = segments[segments.length - 1]
    for (const segment of segments) {
      if (remaining <= segment.length) {
        selected = segment
        break
      }
      remaining -= segment.length
    }
    sceneGroup.value.position.lerpVectors(selected.start, selected.end, selected.length ? remaining / selected.length : 1)
  } else {
    sceneGroup.value.position.lerpVectors(transitionFrom, targetPosition, easedTravel)
  }
  sceneGroup.value.rotation.y = THREE.MathUtils.lerp(transitionFromYaw, targetYaw, easedTravel)
  if ((movingToThinking || walkingToSeat) && travel < 1) {
    const stride = Math.sin((time - stateStartedAt) * 12) * 0.22 * (1 - travel)
    standingLegs[0].rotation.x = stride
    standingLegs[1].rotation.x = -stride
  } else {
    standingLegs[0].rotation.x = 0
    standingLegs[1].rotation.x = 0
  }
  if (!movingToThinking && travel >= 1) {
    const didWalkToSeat = walkingToSeat
    const staysStanding = currentState === 'idle' || currentState === 'complete'
    for (const part of seatedParts) part.visible = !staysStanding
    for (const part of standingLegs) part.visible = staysStanding
    if (didWalkToSeat && !returnPoseApplied) {
      poseArms(currentState)
      returnPoseApplied = true
    }
    walkingToSeat = false
  }
  if (currentState === 'working') {
    const tap = Math.sin(time * 10) * 0.035
    leftArm[2].position.y = leftHandBaseY + tap
    rightArm[2].position.y = rightHandBaseY - tap
  } else if (currentState === 'complete') {
    const cheer = Math.sin(time * 5) * 0.055
    leftArm[2].position.y = leftHandBaseY + cheer
    rightArm[2].position.y = rightHandBaseY + cheer
  } else {
    leftArm[2].position.y = leftHandBaseY
    rightArm[2].position.y = rightHandBaseY
  }
  if (torso) torso.position.y = 1.76 + Math.sin(time * 1.7) * 0.018
  if (head && currentState === 'idle') head.rotation.y = Math.sin(time * 0.48) * 0.055
  if (eyes.length) {
    const blinking = phase > blinkAt && phase < blinkAt + 0.16
    for (const eye of eyes) eye.scale.y = blinking ? 0.08 : 1
    if (phase > blinkAt + 0.8) blinkAt = (blinkAt + 2.3) % 6.2
  }
  if (responseText.value && bubbleElement.value && camera && width > 0 && height > 0) {
    const bubbleAnchor = sceneGroup.value.localToWorld(new THREE.Vector3(0, 3.35, 0))
    bubbleAnchor.project(camera)
    const left = THREE.MathUtils.clamp((bubbleAnchor.x + 1) * width / 2, 18, width - 18)
    const top = THREE.MathUtils.clamp((1 - bubbleAnchor.y) * height / 2, 24, height - 24)
    bubbleElement.value.style.left = `${left}px`
    bubbleElement.value.style.top = `${top}px`
  }
}

function setResponse(response: string) {
  responseText.value = response
}

function detach() {
  if (sceneGroup.value && scene) {
    scene.remove(sceneGroup.value)
    sceneGroup.value.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose()
        const materials = Array.isArray(object.material) ? object.material : [object.material]
        for (const mat of materials) mat.dispose()
      }
    })
  }
  sceneGroup.value = null
  scene = null
  eyes = []
  leftArm = []
  rightArm = []
  torso = null
  head = null
  book = null
  keyboard = null
  transitionPath = []
  seatedParts = []
  standingLegs = []
  manualState = null
}

defineExpose({ attach, update, setState, setResponse, detach })
</script>

<style>
.character-anchor { display: none; }
.character-bubble { position: absolute; z-index: 6; max-width: min(360px, calc(100vw - 36px)); min-width: 92px; padding: 14px 18px; transform: translate(-50%, -100%); border: 1px solid rgba(255,255,255,.95); border-radius: 18px 18px 18px 5px; background: rgba(255,253,246,.96); box-shadow: 0 12px 32px rgba(35,58,48,.2), inset 0 1px rgba(255,255,255,.9); color: #344941; font: 500 14px/1.55 Inter, sans-serif; white-space: pre-wrap; overflow-wrap: anywhere; pointer-events: none; backdrop-filter: blur(14px); }
.character-bubble-comment::after { position: absolute; left: 0; bottom: -7px; width: 13px; height: 13px; border-right: 1px solid rgba(255,255,255,.95); border-bottom: 1px solid rgba(255,255,255,.95); background: #fffdf6; content: ''; transform: skewY(35deg) rotate(20deg); }
</style>
