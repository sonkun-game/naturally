<template>
  <div ref="containerRef" class="banana-viewer"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const containerRef = ref<HTMLElement | null>(null);

let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let animationFrameId: number;
let bananaBunch: THREE.Group;
let resizeObserver: ResizeObserver | undefined;

/**
 * Tạo hình học một quả chuối phong cách Low-Poly
 */
const createLowPolyBanana = (): THREE.Group => {
  const bananaGroup = new THREE.Group();

  const radialSegments = 6; 
  const heightSegments = 10;
  const radius = 0.38;
  
  const bodyGeo = new THREE.CylinderGeometry(radius * 0.85, radius * 0.75, 3.2, radialSegments, heightSegments);
  const pos = bodyGeo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = v.y / 1.6; 
    
    const taper = Math.cos(t * Math.PI * 0.43);
    v.x *= Math.max(0.22, taper);
    v.z *= Math.max(0.22, taper);
    v.z += (t * t) * 0.85;

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  const flatBodyGeo = bodyGeo.toNonIndexed();
  flatBodyGeo.computeVertexNormals();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xffd53b,      // Vàng tươi sáng hơn
    roughness: 0.45,      // Giảm roughness để bắt sáng tốt hơn
    metalness: 0.02,
    flatShading: true,
  });

  const bodyMesh = new THREE.Mesh(flatBodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bananaGroup.add(bodyMesh);

  // Cuống chuối
  const stemGeo = new THREE.CylinderGeometry(0.11, 0.16, 0.45, 5, 1).toNonIndexed();
  stemGeo.computeVertexNormals();
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x8a9435,      // Xanh rêu sáng
    roughness: 0.65,
    flatShading: true,
  });
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  stemMesh.position.set(0, 1.65, 0.82);
  stemMesh.rotation.x = 0.48;
  stemMesh.castShadow = true;
  bananaGroup.add(stemMesh);

  // Núm đen dưới đáy quả chuối
  const tipGeo = new THREE.CylinderGeometry(0.11, 0.07, 0.16, 5, 1).toNonIndexed();
  tipGeo.computeVertexNormals();
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0x4d3d26,
    roughness: 0.75,
    flatShading: true,
  });
  const tipMesh = new THREE.Mesh(tipGeo, tipMat);
  tipMesh.position.set(0, -1.55, 0.82);
  tipMesh.rotation.x = -0.48;
  bananaGroup.add(tipMesh);

  // Dời tâm xoay về đầu cuống
  bananaGroup.children.forEach((child) => {
    child.position.y -= 1.75;
    child.position.z -= 0.82;
  });

  return bananaGroup;
};

/**
 * Ghép các quả chuối thành nải
 */
const createBananaBunch = (): THREE.Group => {
  const bunch = new THREE.Group();

  const crownGeo = new THREE.CylinderGeometry(0.45, 0.65, 0.45, 7, 1).toNonIndexed();
  crownGeo.computeVertexNormals();
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x737d28,
    roughness: 0.7,
    flatShading: true,
  });
  const crownMesh = new THREE.Mesh(crownGeo, crownMat);
  crownMesh.position.set(0, 0.1, 0.1);
  crownMesh.rotation.x = 0.25;
  crownMesh.castShadow = true;
  bunch.add(crownMesh);

  // Hàng chuối ngoài (6 quả)
  const frontCount = 6;
  for (let i = 0; i < frontCount; i++) {
    const banana = createLowPolyBanana();
    const angle = (i - (frontCount - 1) / 2) * 0.28;

    banana.position.set(Math.sin(angle) * 0.42, 0, Math.cos(angle) * 0.25);
    banana.rotation.z = -angle * 0.95;
    banana.rotation.x = 0.28;
    banana.rotation.y = angle * 0.5;

    const scale = 0.96 + Math.sin(i) * 0.04;
    banana.scale.set(scale, scale, scale);
    bunch.add(banana);
  }

  // Hàng chuối trong (5 quả)
  const backCount = 5;
  for (let i = 0; i < backCount; i++) {
    const banana = createLowPolyBanana();
    const angle = (i - (backCount - 1) / 2) * 0.26;

    banana.position.set(Math.sin(angle) * 0.35, 0.08, -0.18 + Math.cos(angle) * 0.15);
    banana.rotation.z = -angle * 0.85;
    banana.rotation.x = -0.15;
    banana.rotation.y = angle * 0.4;

    const scale = 0.92;
    banana.scale.set(scale, scale, scale);
    bunch.add(banana);
  }

  bunch.position.y = 1.1;
  bunch.rotation.x = -0.2;

  return bunch;
};

const initThree = () => {
  if (!containerRef.value) return;

  const width = containerRef.value.clientWidth;
  const height = containerRef.value.clientHeight;

  // 1. Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff); // Nền trắng tinh khiết

  // 2. Camera
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(3.5, 2.2, 5.5);

  // 3. Renderer (Bật ToneMapping để tăng độ phơi sáng tổng thể)
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25; // Tăng độ sáng phơi sáng (mặc định là 1.0)
  containerRef.value.appendChild(renderer.domElement);

  // 4. Hệ thống ánh sáng mạnh & đều các mặt
  // Ánh sáng bán cầu: Trời trắng sáng + Mặt đất phản chiếu vàng ấm (giúp mặt dưới chuối không bị tối đen)
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xfff2cc, 1.35);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  // Đèn chính (Key Light)
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
  dirLight.position.set(4, 8, 6);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  scene.add(dirLight);

  // Đèn phụ (Fill Light) chiếu từ phía đối diện và bên dưới lên
  const fillLight = new THREE.DirectionalLight(0xfff8e7, 1.1);
  fillLight.position.set(-5, -3, -4);
  scene.add(fillLight);

  // 5. Thêm nải chuối vào Scene
  bananaBunch = createBananaBunch();
  scene.add(bananaBunch);

  // 6. Controls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.target.set(0, -0.3, 0);

  // 7. Vòng lặp render
  const animate = () => {
    animationFrameId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  };
  animate();
};

const handleResize = () => {
  if (!containerRef.value || !camera || !renderer) return;
  const width = containerRef.value.clientWidth;
  const height = containerRef.value.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
};

onMounted(() => {
  initThree();
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  cancelAnimationFrame(animationFrameId);
  controls?.dispose();
  if (renderer) {
    scene?.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    renderer.dispose();
  }
});
</script>

<style scoped>
.banana-viewer {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
