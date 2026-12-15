<template>
  <div ref="containerRef" class="character-viewer relative h-full w-full overflow-hidden">
    <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center text-white bg-black/50 z-10">
      Đang tải nhân vật 3D...
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'

const containerRef = ref<HTMLElement | null>(null)
const isLoading = ref(true)

type FbxEntry = { id: string; link: string }
const props = defineProps<{
  listFbx: FbxEntry[]
  currentStatus?: string
}>()

if (!Array.isArray(props.listFbx) || props.listFbx.length <= 0) {
  throw new Error('CharacterFbx requires listFbx to contain at least one FBX file.')
}

const emit = defineEmits<{
  listStatus: [statuses: string[]]
}>()

const ListStatus = computed(() => props.listFbx
  .slice(1)
  .map(({ link }) => link.split('/').pop()?.replace(/\.fbx$/i, '') ?? '')
  .filter(Boolean))

let scene: THREE.Scene
let camera: THREE.PerspectiveCamera
let renderer: THREE.WebGLRenderer
let controls: OrbitControls
let mixer: THREE.AnimationMixer | null = null
let currentModel: THREE.Group | null = null
let loadVersion = 0
const clock = new THREE.Clock()
let animationFrameId: number

const initThree = () => {
  if (!containerRef.value) return
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight

  // 1. Scene & Camera
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0xffffff)

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)

  // 2. Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  containerRef.value.appendChild(renderer.domElement)

  // 3. Ánh sáng
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5)
  hemiLight.position.set(0, 20, 0)
  scene.add(hemiLight)

  const dirLight = new THREE.DirectionalLight(0xffffff, 2)
  dirLight.position.set(3, 10, 5)
  dirLight.castShadow = true
  scene.add(dirLight)

  // 4. Controls xoay góc nhìn
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.target.set(0, 0, 0)

}

const disposeModel = (model: THREE.Group) => {
  model.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return
    const mesh = child as THREE.Mesh
    mesh.geometry.dispose()
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    materials.forEach((material) => material.dispose())
  })
}

const loadFbx = (link: string) => {
  if (!scene || !camera || !controls) return
  const version = ++loadVersion
  isLoading.value = true
  const loader = new FBXLoader()
  loader.load(
    link,
    (fbx) => {
      if (version !== loadVersion) {
        disposeModel(fbx)
        return
      }

      // QUAN TRỌNG: Thu nhỏ 100 lần để chuyển từ cm (Mixamo) sang mét (Three.js)
      fbx.scale.setScalar(0.01)

      fbx.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })

      if (mixer) {
        mixer.stopAllAction()
        mixer = null
      }
      if (currentModel) {
        scene.remove(currentModel)
        disposeModel(currentModel)
      }
      currentModel = fbx
      scene.add(fbx)

      // Canh camera vào giữa nhân vật và đặt thẳng trước mặt theo trục Z.
      const bounds = new THREE.Box3().setFromObject(fbx)
      const center = bounds.getCenter(new THREE.Vector3())
      const size = bounds.getSize(new THREE.Vector3())
      const verticalFov = THREE.MathUtils.degToRad(camera.fov)
      const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect)
      const distance = Math.max(
        size.y / 2 / Math.tan(verticalFov / 2),
        size.x / 2 / Math.tan(horizontalFov / 2),
        size.z,
      ) * 1.35

      controls.target.copy(center)
      camera.position.set(center.x, center.y, center.z + distance)
      camera.lookAt(center)
      controls.update()

      // Kích hoạt Animation nếu file FBX có kèm chuyển động
      if (fbx.animations && fbx.animations.length > 0) {
        mixer = new THREE.AnimationMixer(fbx)
        const action = mixer.clipAction(fbx.animations[0])
        action.play()
      }

      isLoading.value = false
    },
    undefined,
    (error) => {
      if (version !== loadVersion) return
      console.error('Lỗi tải file FBX:', error)
      isLoading.value = false
    }
  )
}

const resolveCurrentLink = () => {
  const defaultFile = props.listFbx[0]
  if (!defaultFile) return ''
  if (!props.currentStatus) return defaultFile.link

  const selectedFile = props.listFbx.find(({ id, link }) => {
    const status = link.split('/').pop()?.replace(/\.fbx$/i, '')
    return id === props.currentStatus || status === props.currentStatus
  })
  return selectedFile?.link ?? defaultFile.link
}

const animate = () => {
  animationFrameId = requestAnimationFrame(animate)
  const delta = clock.getDelta()

  if (mixer) mixer.update(delta)
  controls.update()
  renderer.render(scene, camera)
}

const handleResize = () => {
  if (!containerRef.value) return
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

onMounted(() => {
  initThree()
  emit('listStatus', ListStatus.value)
  loadFbx(resolveCurrentLink())
  animate()
  window.addEventListener('resize', handleResize)
})

watch(() => props.currentStatus, () => {
  if (scene) loadFbx(resolveCurrentLink())
})

watch(ListStatus, (statuses) => emit('listStatus', statuses))

watch(() => props.listFbx, () => {
  if (scene) loadFbx(resolveCurrentLink())
}, { deep: true })

onBeforeUnmount(() => {
  cancelAnimationFrame(animationFrameId)
  window.removeEventListener('resize', handleResize)
  loadVersion++
  if (mixer) mixer.stopAllAction()
  if (currentModel) disposeModel(currentModel)
  renderer?.dispose()
})
</script>
