<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createTrophy } from './trophy/Trophy.vue';
import './style.css';

const containerRef = ref(null);
const isRotating = ref(true);
const rotationSpeed = ref(0.005);
const isProfileOpen = ref(false);
const activeSection = ref('Học vấn');

const profileMenu = [
    { label: 'Học vấn', icon: 'M12 3 2 8l10 5 10-5-10-5ZM6 10v5c3.5 2.5 8.5 2.5 12 0v-5M22 8v6' },
    { label: 'Kinh nghiệm', icon: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2' },
    { label: 'Công nghệ', icon: 'm8 3-5 9 5 9M16 3l5 9-5 9M14 2l-4 20' },
];

let scene, camera, renderer, controls, trophyGroup, particles;
let animationFrameId = null;

// Khởi tạo và dựng mô hình 3D
const initThree = () => {
    const container = containerRef.value;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene & Renderer
    scene = new THREE.Scene();

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 2. Camera
    camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 2.3, 6.2);

    // 3. Môi trường phản chiếu studio sáng giúp vàng rực rỡ
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environmentIntensity = 0.85;

    // 4. Hệ thống ánh sáng
    const ambientLight = new THREE.AmbientLight(0xfff8e7, 0.6);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfff0b3, 1.4);
    fillLight.position.set(-5, 3, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffe066, 1.6);
    rimLight.position.set(0, 5, -6);
    scene.add(rimLight);

    // 6. Dựng chiếc cúp
    trophyGroup = createTrophy(scene);

    // Sàn hứng bóng mờ
    const shadowPlaneGeo = new THREE.PlaneGeometry(12, 12);
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.35 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.position.y = -1.26;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Hạt bụi vàng lơ lửng
    const particleCount = 70;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3] = (Math.random() - 0.5) * 7;
        particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 5;
        particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
        color: 0xffe066,
        size: 0.035,
        transparent: true,
        opacity: 0.55,
    });
    particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 7. OrbitControls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 11;
    controls.maxPolarAngle = Math.PI * 0.55;
    controls.target.set(0, 0.15, 0);
    controls.update();

    // 8. Vòng lặp render
    const animate = () => {
        animationFrameId = requestAnimationFrame(animate);

        if (isRotating.value && trophyGroup) {
            trophyGroup.rotation.y += Number(rotationSpeed.value);
        }

        if (particles) {
            particles.rotation.y -= 0.0008;
        }

        controls.update();
        renderer.render(scene, camera);
    };
    animate();
};

// Xử lý resize
const handleResize = () => {
    const container = containerRef.value;
    if (!container || !camera || !renderer) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
};

// Các hàm điều khiển UI
const toggleRotation = () => {
    isRotating.value = !isRotating.value;
};

const resetCamera = () => {
    camera.position.set(0, 2.3, 6.2);
    controls.target.set(0, 0.15, 0);
    controls.update();
    if (trophyGroup) {
        trophyGroup.rotation.y = -0.35;
    }
};

onMounted(() => {
    initThree();
    window.addEventListener('resize', handleResize);
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize);
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
    }
    if (renderer) {
        renderer.dispose();
    }
});

const selectSection = (section) => {
    activeSection.value = section;
    isProfileOpen.value = false;
};
</script>

<template>
    <div class="trophy-wrapper">
        <button class="profile-trigger" type="button" :aria-expanded="isProfileOpen" aria-label="Mở hồ sơ cá nhân"
            @click="isProfileOpen = true">
            <span class="trigger-avatar">NA</span>
            <span class="trigger-label">Hồ sơ</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
            </svg>
        </button>

        <Transition name="drawer-fade">
            <button v-if="isProfileOpen" class="drawer-backdrop" aria-label="Đóng menu"
                @click="isProfileOpen = false"></button>
        </Transition>
        <Transition name="drawer-slide">
            <aside v-if="isProfileOpen" class="profile-drawer" aria-label="Thông tin hồ sơ">
                <div class="drawer-topline"><span class="drawer-kicker">HỒ SƠ CÁ NHÂN</span><button class="drawer-close"
                        aria-label="Đóng" @click="isProfileOpen = false"><svg viewBox="0 0 24 24">
                            <path d="m18 6-12 12M6 6l12 12" />
                        </svg></button></div>
                <div class="profile-card">
                    <div class="profile-avatar">NA<span class="avatar-presence"></span></div>
                    <h2>Hoàng Thái Sơn</h2>
                    <a href="mailto:hello@example.com">mikechael74@gmail.com</a>
                    <span class="profile-role">FULL STACK DEVELOPER · CREATIVE THINKER</span>
                </div>
                <div class="menu-heading">KHÁM PHÁ HỒ SƠ <span>03</span></div>
                <nav class="profile-navigation" aria-label="Các mục hồ sơ">
                    <button v-for="(item, index) in profileMenu" :key="item.label" class="profile-menu-item"
                        :class="{ selected: activeSection === item.label }" @click="selectSection(item.label)">
                        <span class="menu-icon"><svg viewBox="0 0 24 24">
                                <path :d="item.icon" />
                            </svg></span><span class="menu-label">{{ item.label }}</span><span class="menu-index">0{{
                            index + 1 }}</span><svg class="menu-arrow" viewBox="0 0 24 24">
                            <path d="m9 18 6-6-6-6" />
                        </svg>
                    </button>
                </nav>
                <div class="drawer-footer"><span class="footer-spark">✦</span><span>Được tạo bằng đam mê<br><b>và một
                            chút caffeine.</b></span></div>
            </aside>
        </Transition>

        <!-- Khung chứa Canvas 3D -->
        <div ref="containerRef" class="canvas-container"></div>

        <!-- Tiêu đề phía trên -->
        <header class="trophy-header">
            <p class="subtitle">MÔ HÌNH 3D TƯƠNG TÁC</p>
            <h1 class="title">CÚP VÀNG VINH QUANG</h1>
        </header>

        <!-- Thanh điều khiển phía dưới -->
        <footer class="trophy-controls">
            <div class="control-panel">
                <button class="btn-toggle" @click="toggleRotation">
                    <span class="status-dot" :class="{ paused: !isRotating }"></span>
                    <span>{{ isRotating ? 'Đang xoay' : 'Tạm dừng' }}</span>
                </button>

                <div class="speed-group">
                    <label for="speedSlider">Tốc độ</label>
                    <input id="speedSlider" v-model.number="rotationSpeed" type="range" min="0.001" max="0.025"
                        step="0.001" />
                </div>

                <button class="btn-reset" title="Đặt lại góc nhìn" @click="resetCamera">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                        stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                        <path d="M3 3v5h5" />
                    </svg>
                </button>
            </div>
            <p class="hint-text">Kéo để xoay 360° • Cuộn hoặc chụm ngón tay để phóng to</p>
        </footer>
    </div>
</template>

<style scoped>
.trophy-wrapper {
    position: relative;
    width: 100%;
    height: 100vh;
    overflow: hidden;
    background: radial-gradient(circle at 50% 42%, #9e141b 0%, #5e080d 55%, #2b0204 100%);
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    user-select: none;
}

.canvas-container {
    width: 100%;
    height: 100%;
    display: block;
}

.trophy-header {
    position: absolute;
    top: 24px;
    left: 0;
    right: 0;
    text-align: center;
    pointer-events: none;
    z-index: 10;
}

.subtitle {
    margin: 0;
    font-size: 11px;
    letter-spacing: 0.25em;
    color: rgba(255, 224, 130, 0.8);
    font-weight: 500;
}

.title {
    margin: 6px 0 0;
    font-size: clamp(20px, 4vw, 30px);
    font-weight: 700;
    letter-spacing: 0.1em;
    background: linear-gradient(135deg, #fff3b0 0%, #ffd700 45%, #e6ac00 100%);
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 2px 10px rgba(0, 0, 0, 0.45));
}

.trophy-controls {
    position: absolute;
    bottom: 24px;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    z-index: 10;
    padding: 0 16px;
}

.control-panel {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 14px;
    background: rgba(35, 3, 5, 0.65);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 215, 0, 0.28);
    padding: 10px 18px;
    border-radius: 16px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
}

.btn-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: 999px;
    border: 1px solid rgba(255, 215, 0, 0.4);
    background: rgba(255, 215, 0, 0.15);
    color: #fff3b0;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
}

.btn-toggle:hover {
    background: rgba(255, 215, 0, 0.28);
}

.status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #ffd700;
    transition: background-color 0.2s;
}

.status-dot.paused {
    background-color: rgba(255, 255, 255, 0.4);
}

.speed-group {
    display: flex;
    align-items: center;
    gap: 8px;
    color: rgba(255, 243, 176, 0.85);
    font-size: 13px;
}

.speed-group input[type='range'] {
    width: 96px;
    accent-color: #ffd700;
    cursor: pointer;
}

.btn-reset {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px 10px;
    border-radius: 999px;
    border: 1px solid rgba(255, 215, 0, 0.35);
    background: rgba(255, 255, 255, 0.08);
    color: #fff3b0;
    cursor: pointer;
}

.btn-reset:hover {
    background: rgba(255, 255, 255, 0.2);
}

.hint-text {
    margin: 0;
    font-size: 12px;
    color: rgba(255, 236, 179, 0.65);
    text-align: center;
}

.profile-trigger {
    position: absolute;
    z-index: 20;
    top: 24px;
    left: 24px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 13px 7px 7px;
    border: 1px solid rgba(255, 231, 165, 0.28);
    border-radius: 999px;
    background: rgba(35, 3, 5, 0.52);
    color: #fff4d2;
    backdrop-filter: blur(14px);
    cursor: pointer;
    transition: background .2s, border-color .2s, transform .2s;
}

.profile-trigger:hover {
    background: rgba(72, 10, 13, .88);
    border-color: rgba(255, 224, 130, .65);
    transform: translateY(-1px);
}

.trigger-avatar,
.profile-avatar {
    display: grid;
    place-items: center;
    border-radius: 50%;
    color: #5b1715;
    background: linear-gradient(145deg, #fff0b7, #dcae48);
    font-weight: 800;
    letter-spacing: -.05em;
}

.trigger-avatar {
    width: 34px;
    height: 34px;
    font-size: 11px;
}

.trigger-label {
    font-size: 12px;
    font-weight: 600;
}

.profile-trigger>svg,
.drawer-close svg,
.profile-menu-item svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
}

.profile-trigger>svg {
    width: 15px;
    height: 15px;
    color: rgba(255, 244, 210, .65);
}

.drawer-backdrop {
    position: absolute;
    inset: 0;
    z-index: 29;
    border: 0;
    background: rgba(15, 0, 1, .56);
    backdrop-filter: blur(3px);
    cursor: default;
}

.profile-drawer {
    position: absolute;
    z-index: 30;
    inset: 0 auto 0 0;
    width: min(390px, 88vw);
    padding: 25px 25px 22px;
    display: flex;
    flex-direction: column;
    color: #f9f0df;
    background: linear-gradient(160deg, rgba(48, 10, 12, .98), rgba(25, 4, 6, .99));
    border-right: 1px solid rgba(255, 224, 130, .2);
    box-shadow: 24px 0 70px rgba(0, 0, 0, .4);
    backdrop-filter: blur(24px);
}

.drawer-fade-enter-active,
.drawer-fade-leave-active {
    transition: opacity .25s ease;
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
    opacity: 0;
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
    transition: transform .32s cubic-bezier(.2, .8, .2, 1);
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
    transform: translateX(-100%);
}

.drawer-topline {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.drawer-kicker,
.menu-heading {
    color: rgba(255, 224, 130, .64);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: .19em;
}

.drawer-close {
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border: 1px solid rgba(255, 255, 255, .14);
    border-radius: 50%;
    color: #f9f0df;
    background: rgba(255, 255, 255, .05);
    cursor: pointer;
    transition: background .2s;
}

.drawer-close:hover {
    background: rgba(255, 255, 255, .14);
}

.drawer-close svg {
    width: 17px;
    height: 17px;
}

.profile-card {
    position: relative;
    margin: 38px 0 34px;
    padding: 0 0 27px;
    text-align: center;
    border-bottom: 1px solid rgba(255, 255, 255, .1);
}

.profile-avatar {
    position: relative;
    width: 88px;
    height: 88px;
    margin: 0 auto 17px;
    border: 4px solid rgba(255, 235, 181, .13);
    box-shadow: 0 0 0 1px rgba(255, 224, 130, .36), 0 12px 30px rgba(0, 0, 0, .3);
    font-size: 25px;
}

.avatar-presence {
    position: absolute;
    right: 0;
    bottom: 2px;
    width: 14px;
    height: 14px;
    border: 3px solid #351012;
    border-radius: 50%;
    background: #8bd7a4;
}

.profile-card h2 {
    margin: 0 0 6px;
    color: #fff7e7;
    font-size: 22px;
    font-weight: 650;
    letter-spacing: -.03em;
}

.profile-card a {
    color: rgba(255, 239, 205, .64);
    font-size: 13px;
    text-decoration: none;
}

.profile-card a:hover {
    color: #ffe082;
}

.profile-role {
    display: block;
    margin-top: 15px;
    color: rgba(255, 224, 130, .73);
    font-size: 9px;
    letter-spacing: .18em;
}

.menu-heading {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
}

.menu-heading span {
    color: rgba(255, 255, 255, .3);
}

.profile-navigation {
    display: grid;
    gap: 7px;
}

.profile-menu-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 12px 13px;
    border: 1px solid transparent;
    border-radius: 12px;
    color: rgba(255, 245, 226, .76);
    background: transparent;
    text-align: left;
    cursor: pointer;
    transition: background .2s, border-color .2s, color .2s;
}

.profile-menu-item:hover {
    background: rgba(255, 255, 255, .06);
    color: #fff8e9;
}

.profile-menu-item.selected {
    border-color: rgba(255, 224, 130, .23);
    color: #fff0bd;
    background: linear-gradient(100deg, rgba(255, 215, 0, .13), rgba(255, 215, 0, .035));
}

.menu-icon {
    width: 35px;
    height: 35px;
    display: grid;
    place-items: center;
    border: 1px solid rgba(255, 255, 255, .09);
    border-radius: 10px;
    background: rgba(255, 255, 255, .045);
}

.selected .menu-icon {
    border-color: rgba(255, 224, 130, .24);
    background: rgba(255, 215, 0, .12);
}

.menu-icon svg {
    width: 18px;
    height: 18px;
}

.menu-label {
    flex: 1;
    font-size: 14px;
    font-weight: 550;
}

.menu-index {
    color: rgba(255, 255, 255, .3);
    font-size: 10px;
    font-variant-numeric: tabular-nums;
}

.menu-arrow {
    width: 15px;
    height: 15px;
    color: rgba(255, 255, 255, .35);
}

.selected .menu-arrow {
    color: #ffe082;
}

.drawer-footer {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: auto;
    padding: 16px;
    border: 1px solid rgba(255, 224, 130, .11);
    border-radius: 12px;
    color: rgba(255, 245, 226, .48);
    font-size: 11px;
    line-height: 1.6;
    background: rgba(255, 255, 255, .025);
}

.drawer-footer b {
    color: rgba(255, 245, 226, .75);
    font-weight: 550;
}

.footer-spark {
    color: #ffe082;
    font-size: 18px;
}

@media (max-width: 600px) {
    .profile-trigger {
        top: 16px;
        left: 16px;
    }

    .profile-drawer {
        padding: 20px 20px 18px;
    }

    .profile-card {
        margin-top: 27px;
    }

    .trophy-header {
        top: 78px;
    }
}
</style>
