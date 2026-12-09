import * as THREE from 'three';
import { getScene, onUpdate } from './scene.js';
import { getSunDirection, directionFromLatLon } from './lighting.js';
import { moonPosition } from './astro.js';
import { getEarth } from './earth.js';

const MOON_DISTANCE = 50;
const MOON_RADIUS = 0.75;

// Moon surface map: Solar System Scope (CC-BY 4.0, solarsystemscope.com/textures)
const moonTextureLoader = new THREE.TextureLoader();

let moonMesh = null;

export function setMoonVisible(visible) {
    if (moonMesh) moonMesh.visible = visible;
}

export function createMoon() {
    const scene = getScene();

    const geometry = new THREE.SphereGeometry(MOON_RADIUS, 48, 48);
    const material = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        shininess: 2,
    });
    moonTextureLoader.load('/textures/moon.webp', (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        material.map = tex;
        material.needsUpdate = true;
    });
    moonMesh = new THREE.Mesh(geometry, material);
    scene.add(moonMesh);

    // Directional light from the sun — only affects Phong/Lambert materials (i.e. the moon)
    const sunLight = new THREE.DirectionalLight(0xfff8f0, 1.3);
    scene.add(sunLight);

    // Faint earthshine so the dark side isn't completely black
    const earthshine = new THREE.AmbientLight(0x111210, 1.0);
    scene.add(earthshine);

    const sunWorld = new THREE.Vector3();
    const moonDir = new THREE.Vector3();

    onUpdate(() => {
        const earth = getEarth();
        if (!earth) return;

        // Sun and moon directions in Earth object space (toward the subsolar and
        // sublunar points), then into world space by Earth's current rotation.y.
        // The phase seen on the moon follows from the real sun-moon geometry.
        const now = new Date();
        const s = getSunDirection(now);
        const moon = moonPosition(now);
        const m = directionFromLatLon(moon.sublunarLatitude, moon.sublunarLongitude);
        const ry = earth.rotation.y;
        const cosRy = Math.cos(ry);
        const sinRy = Math.sin(ry);
        sunWorld.set(
            s.x * cosRy + s.z * sinRy,
            s.y,
            -s.x * sinRy + s.z * cosRy
        );

        // Directional light at sun position
        sunLight.position.set(sunWorld.x * 200, sunWorld.y * 200, sunWorld.z * 200);

        moonDir.set(
            m.x * cosRy + m.z * sinRy,
            m.y,
            -m.x * sinRy + m.z * cosRy
        );
        moonMesh.position.copy(moonDir).multiplyScalar(MOON_DISTANCE);
    });

    return moonMesh;
}
