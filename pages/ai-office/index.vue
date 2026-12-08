<template>
  <main class="office-page">
    <div ref="mount" class="office-canvas" aria-label="3D office scene" />
    <OfficeRoom ref="officeRoom" />
    <OfficeHall ref="hallRoom" />
    <OfficeMeetingRoom ref="meetingRoom" />
    <OfficeLibraryRoom ref="libraryRoom" />
    <OfficeRestaurant ref="restaurantRoom" />
    <OfficeGrass ref="grassRoom" />
    <OfficeBrickPath ref="brickPath" />
    <OfficeTree ref="treeRoom" />
    <OfficeCharacter ref="officeCharacter" />
    <!-- <div class="state-controls" role="group" aria-label="Character states">
      <button
        v-for="state in characterStates"
        :key="state.id"
        class="state-button"
        :class="[`state-${state.id}`, { selected: activeCharacterState === state.id }]"
        type="button"
        :aria-label="state.label"
        :aria-pressed="activeCharacterState === state.id"
        :title="state.label"
        @click="changeCharacterState(state.id)"
      >
        <svg v-if="state.id === 'idle'" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5" /><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2.5 12h2m15 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        <svg v-else-if="state.id === 'working'" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M7 9h.01M10 9h.01M13 9h.01M16 9h.01M8 12h.01M11 12h.01M14 12h.01M9 15h6M8 21h8m-4-4v4" /></svg>
        <svg v-else-if="state.id === 'thinking'" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 18.2h5M10 21h4M8.7 14.7a6 6 0 1 1 6.6 0c-.8.6-1.1 1.2-1.1 2h-4.4c0-.8-.3-1.4-1.1-2Z" /><path d="m8 3-1-1m10 1 1-1" /></svg>
        <svg v-else-if="state.id === 'reviewing'" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5h6a3 3 0 0 1 3 3v12a3 3 0 0 0-3-3H4zM20 4.5h-4a3 3 0 0 0-3 3v12a3 3 0 0 1 3-3h4z" /><path d="M6.5 8h3m-3 3h3m5-3h3m-3 3h3" /></svg>
        <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6l.7-1.4a1.7 1.7 0 0 1 3.2 1v3.2c0 4-2.5 6.2-6.1 6.2h-2.2c-2 0-3.3-.8-4.5-2.4L5.6 15a1.8 1.8 0 0 1 2.7-2.3L11 15" /><path d="M5 3 3 1m16 2 2-2" /></svg>
      </button>
    </div> -->
    <form class="task-composer" @submit.prevent="assignTask">
      <input
        v-model="taskMessage"
        type="text"
        autocomplete="off"
        placeholder="Nhập tin nhắn cho AI..."
        aria-label="Tin nhắn cho AI"
        :disabled="isAssigning"
      />
      <button
        class="task-send"
        type="submit"
        aria-label="Gửi tin nhắn"
        :disabled="isAssigning || !taskMessage.trim()"
      >
        <svg v-if="!isAssigning" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10.8 13.2" /><path d="m21 3-6.5 18-3.7-7.3L3 10z" /></svg>
        <span v-else class="send-spinner" aria-hidden="true" />
      </button>
    </form>
    <div class="ambient ambient-one" />
    <div class="ambient ambient-two" />
    <div class="frame frame-top" />
    <div class="frame frame-bottom" />
    <div class="corner corner-tl" />
    <div class="corner corner-tr" />
    <div class="corner corner-bl" />
    <div class="corner corner-br" />
  </main>
</template>

<script setup lang="ts">
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const mount = ref<HTMLDivElement | null>(null)
const officeRoom = ref<{
  attach: (scene: THREE.Scene) => void
  update: (time: number) => void
  detach: () => void
} | null>(null)
const hallRoom = ref<{ attach: (scene: THREE.Scene) => void; update: (time: number) => void; detach: () => void } | null>(null)
const meetingRoom = ref<{ attach: (scene: THREE.Scene) => void; detach: () => void } | null>(null)
const libraryRoom = ref<{ attach: (scene: THREE.Scene) => void; detach: () => void } | null>(null)
const restaurantRoom = ref<{ attach: (scene: THREE.Scene) => void; detach: () => void } | null>(null)
const grassRoom = ref<{ attach: (scene: THREE.Scene) => void; detach: () => void } | null>(null)
const brickPath = ref<{ attach: (scene: THREE.Scene) => void; detach: () => void } | null>(null)
const treeRoom = ref<{ attach: (scene: THREE.Scene) => void; detach: () => void } | null>(null)
type CharacterState = 'idle' | 'working' | 'thinking' | 'reviewing' | 'complete'
const characterStates: { id: CharacterState; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'working', label: 'Working' },
  { id: 'thinking', label: 'Thinking' },
  { id: 'reviewing', label: 'Reviewing' },
  { id: 'complete', label: 'Complete' },
]
const activeCharacterState = ref<CharacterState>('idle')
const taskMessage = ref('')
const isAssigning = ref(false)
const officeCharacter = ref<{
  attach: (scene: THREE.Scene) => void
  update: (time: number, camera?: THREE.Camera, width?: number, height?: number) => void
  setState: (state: CharacterState) => void
  setResponse: (response: string) => void
  detach: () => void
} | null>(null)
let renderer: THREE.WebGLRenderer | undefined
let controls: OrbitControls | undefined
let frameId = 0
let resizeObserver: ResizeObserver | undefined

function changeCharacterState(state: CharacterState) {
  activeCharacterState.value = state
  officeCharacter.value?.setState(state)
}

async function assignTask() {
  const task = taskMessage.value.trim()
  if (!task || isAssigning.value) return

  isAssigning.value = true
  officeCharacter.value?.setResponse('')
  activeCharacterState.value = 'working'
  officeCharacter.value?.setState('working')
  try {
    const response = await $fetch<{ threadId: string; status: string; result: string }>('/api/codex/test', {
      method: 'POST',
      body: { task },
    })
    console.log(response)
    officeCharacter.value?.setResponse(response.result ?? '')
    const nextState: CharacterState = response.status === 'completed' ? 'complete' : 'working'
    activeCharacterState.value = nextState
    officeCharacter.value?.setState(nextState)
    taskMessage.value = ''
  } catch (error) {
    console.error('assignTask failed:', error)
    activeCharacterState.value = 'idle'
    officeCharacter.value?.setState('idle')
  } finally {
    isAssigning.value = false
  }
}

onMounted(() => {
  const host = mount.value
  if (!host) return

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#dce8e3')
  // scene.fog = new THREE.Fog('#dce8e3', 35, 70)

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 300)
  // Front-facing, slightly elevated view that frames the full room layout.
  camera.position.set(12, 18, 46)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.18
  host.appendChild(renderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.target.set(12, 0, 8)
  controls.enableDamping = true
  controls.dampingFactor = 0.055
  controls.minDistance = 28
  controls.maxDistance = 96
  controls.minPolarAngle = 0.35
  controls.maxPolarAngle = Math.PI * 0.48
  controls.minAzimuthAngle = -Math.PI * 0.38
  controls.maxAzimuthAngle = Math.PI * 0.38
  controls.update()

  scene.add(new THREE.HemisphereLight('#f3fff7', '#899c99', 2.15))
  const sun = new THREE.DirectionalLight('#fff1d8', 3.6)
  sun.position.set(-7, 13, 8)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.left = -13
  sun.shadow.camera.right = 13
  sun.shadow.camera.top = 15
  sun.shadow.camera.bottom = -12
  sun.shadow.bias = -0.0002
  scene.add(sun)

  officeRoom.value?.attach(scene)
  hallRoom.value?.attach(scene)
  meetingRoom.value?.attach(scene)
  libraryRoom.value?.attach(scene)
  restaurantRoom.value?.attach(scene)
  grassRoom.value?.attach(scene)
  brickPath.value?.attach(scene)
  treeRoom.value?.attach(scene)

  const clock = new THREE.Clock()
  const animate = () => {
    frameId = requestAnimationFrame(animate)
    const t = clock.getElapsedTime()
    officeCharacter.value?.update(t, camera, host.clientWidth, host.clientHeight)
    officeRoom.value?.update(t)
    hallRoom.value?.update(t)
    controls?.update()
    renderer?.render(scene, camera)
  }
  const resize = () => {
    if (!renderer) return
    const width = host.clientWidth
    const height = host.clientHeight
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
  }
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(host)
  officeCharacter.value?.attach(scene)
  resize()
  animate()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
  officeCharacter.value?.detach()
  officeRoom.value?.detach()
  hallRoom.value?.detach()
  meetingRoom.value?.detach()
  libraryRoom.value?.detach()
  restaurantRoom.value?.detach()
  grassRoom.value?.detach()
  brickPath.value?.detach()
  treeRoom.value?.detach()
  resizeObserver?.disconnect()
  controls?.dispose()
  if (renderer) {
    renderer.dispose()
    renderer.domElement.remove()
  }
})
</script>

<style>
html, body, #__nuxt { width: 100%; height: 100%; margin: 0; overflow: hidden; }
body { background: #dce8e3; }
</style>

<style scoped>
.office-page { position: relative; width: 100vw; height: 100dvh; overflow: hidden; background: #dce8e3; isolation: isolate; }
.office-canvas { position: absolute; inset: 0; }
.office-canvas :deep(canvas) { display: block; width: 100%; height: 100%; cursor: grab; outline: none; }
.office-canvas :deep(canvas:active) { cursor: grabbing; }
.state-controls { position: absolute; z-index: 4; left: 14%; bottom: max(5.5vh, 28px); display: flex; align-items: center; gap: 13px; padding: 12px 16px; transform: translateX(-50%); border: 1px solid rgba(255,255,255,.82); border-radius: 24px; background: rgba(248,250,246,.78); box-shadow: 0 12px 38px rgba(42,63,55,.2), inset 0 1px rgba(255,255,255,.9); backdrop-filter: blur(18px); }
.state-button { display: grid; width: 52px; height: 52px; flex: 0 0 52px; place-items: center; border: 1px solid rgba(255,255,255,.84); border-radius: 18px; color: #fff; cursor: pointer; box-shadow: 0 5px 14px rgba(40,55,49,.16), inset 0 1px rgba(255,255,255,.32); transition: transform .18s ease, box-shadow .18s ease, filter .18s ease; }
.state-button svg { width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.state-button:hover { transform: translateY(-4px); filter: saturate(1.16) brightness(1.06); box-shadow: 0 10px 20px rgba(40,55,49,.23), inset 0 1px rgba(255,255,255,.35); }
.state-button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.state-button.selected { transform: translateY(-3px); box-shadow: 0 0 0 3px rgba(255,255,255,.94), 0 9px 22px rgba(40,55,49,.28); }
.state-idle { background: linear-gradient(145deg, #7aa48d, #456b5a); }
.state-working { background: linear-gradient(145deg, #63a9bc, #377285); }
.state-thinking { background: linear-gradient(145deg, #a88ed0, #75609e); }
.state-reviewing { background: linear-gradient(145deg, #d9a66b, #a86f3b); }
.state-complete { background: linear-gradient(145deg, #e5a66f, #c66c55); }
.task-composer { position: absolute; z-index: 4; right: 4.5vw; bottom: 34px; display: flex; align-items: center; gap: 10px; width: min(390px, calc(100vw - 36px)); padding: 8px 9px 8px 20px; border: 1px solid rgba(255,255,255,.9); border-radius: 24px; background: rgba(248,250,246,.88); box-shadow: 0 12px 38px rgba(42,63,55,.2), inset 0 1px rgba(255,255,255,.92); backdrop-filter: blur(18px); }
.task-composer input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: #33453e; font: 500 14px/1.4 Inter, sans-serif; }
.task-composer input::placeholder { color: #788a81; opacity: 1; }
.task-composer input:disabled { opacity: .65; }
.task-send { display: grid; width: 42px; height: 42px; flex: 0 0 42px; place-items: center; border: 0; border-radius: 16px; color: #fff; background: linear-gradient(145deg, #6da68b, #3d725b); box-shadow: 0 4px 12px rgba(54,103,79,.22); cursor: pointer; transition: transform .18s ease, filter .18s ease; }
.task-send:hover:not(:disabled) { transform: translateY(-2px); filter: brightness(1.08); }
.task-send:disabled { opacity: .48; cursor: not-allowed; }
.task-send svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.send-spinner { width: 17px; height: 17px; border: 2px solid rgba(255,255,255,.45); border-top-color: white; border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.ambient { position: absolute; z-index: 1; border-radius: 50%; pointer-events: none; filter: blur(80px); opacity: .35; }
.ambient-one { width: 30vw; height: 28vw; top: -17vw; right: -5vw; background: #e8c998; }
.ambient-two { width: 25vw; height: 25vw; left: -15vw; bottom: -14vw; background: #91c9b6; }
.frame { position: absolute; z-index: 2; pointer-events: none; background: rgba(255,255,255,.45); }
.frame-top, .frame-bottom { left: 4.5vw; right: 4.5vw; height: 1px; }
.frame-top { top: 4.5vh; } .frame-bottom { bottom: 4.5vh; }
.corner { position: absolute; z-index: 2; width: 18px; height: 18px; pointer-events: none; }
.corner-tl { top: 4.5vh; left: 4.5vw; border-top: 1px solid rgba(255,255,255,.8); border-left: 1px solid rgba(255,255,255,.8); }
.corner-tr { top: 4.5vh; right: 4.5vw; border-top: 1px solid rgba(255,255,255,.8); border-right: 1px solid rgba(255,255,255,.8); }
.corner-bl { bottom: 4.5vh; left: 4.5vw; border-bottom: 1px solid rgba(255,255,255,.8); border-left: 1px solid rgba(255,255,255,.8); }
.corner-br { bottom: 4.5vh; right: 4.5vw; border-bottom: 1px solid rgba(255,255,255,.8); border-right: 1px solid rgba(255,255,255,.8); }
@media (max-width: 700px) { .office-page { height: 100dvh; } .office-canvas :deep(canvas) { touch-action: pan-y; } .task-composer { right: 50%; bottom: 112px; transform: translateX(50%); } }
@media (max-width: 420px) { .state-controls { gap: 7px; padding: 9px 10px; border-radius: 19px; } .state-button { width: 46px; height: 46px; flex-basis: 46px; border-radius: 15px; } }
</style>
