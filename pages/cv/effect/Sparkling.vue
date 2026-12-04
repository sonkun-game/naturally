<script>
import * as THREE from 'three';

export const createSparkling = (scene) => {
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

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    return particles;
};

export default {
    name: 'Sparkling',
};
</script>
