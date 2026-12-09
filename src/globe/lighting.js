import { sunPosition } from './astro.js';

/**
 * Unit vector in Earth mesh object space pointing at a geographic latitude and
 * longitude (degrees, east positive). Three.js SphereGeometry maps the prime
 * meridian (u=0.5) to +X and 90°E (u=0.75) to -Z.
 */
export function directionFromLatLon(latDeg, lonDeg) {
    const lat = (latDeg * Math.PI) / 180;
    const lon = (lonDeg * Math.PI) / 180;
    return {
        x: Math.cos(lat) * Math.cos(lon),
        y: Math.sin(lat),
        z: -Math.cos(lat) * Math.sin(lon),
    };
}

/**
 * Sun direction in Earth mesh object space: the unit vector toward the
 * subsolar point for the given time (default now).
 */
export function getSunDirection(date = new Date()) {
    const sun = sunPosition(date);
    return directionFromLatLon(sun.subsolarLatitude, sun.subsolarLongitude);
}
