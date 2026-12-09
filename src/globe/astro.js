// Low-precision sun and moon positions, after the Astronomical Almanac
// formulae (sun: section C, moon: section D). Pure math, no three.js or DOM,
// so it can be checked under plain node. Angles are in degrees, times in UTC.
// UTC is used in place of TT; the ~69 s difference moves the moon ~0.01 deg.

const DEG = Math.PI / 180;
const MS_PER_DAY = 86400000;
// Unix epoch is JD 2440587.5, so J2000.0 (JD 2451545.0) is 10957.5 days later.
const J2000_UNIX_DAYS = 10957.5;

function wrap180(deg) {
    return ((deg + 180) % 360 + 360) % 360 - 180;
}

function sin(deg) { return Math.sin(deg * DEG); }
function cos(deg) { return Math.cos(deg * DEG); }

// Ecliptic (longitude, latitude) of date to equatorial (RA, declination).
function eclipticToEquatorial(lambda, beta, epsilon) {
    const ra = Math.atan2(
        sin(lambda) * cos(epsilon) - Math.tan(beta * DEG) * sin(epsilon),
        cos(lambda)
    ) / DEG;
    const dec = Math.asin(
        sin(beta) * cos(epsilon) + cos(beta) * sin(epsilon) * sin(lambda)
    ) / DEG;
    return { ra: (ra + 360) % 360, dec };
}

/**
 * Sun position for a Date. The equation of time is L - RA (mean minus apparent
 * right ascension), and the subsolar longitude follows from UTC plus that
 * correction: the sun crosses Greenwich at 12:00 UTC minus the equation of time.
 * Longitudes are east positive.
 */
export function sunPosition(date = new Date()) {
    const ms = date.getTime();
    const n = ms / MS_PER_DAY - J2000_UNIX_DAYS;
    const L = (280.460 + 0.9856474 * n) % 360;
    const g = 357.528 + 0.9856003 * n;
    const lambda = L + 1.915 * sin(g) + 0.020 * sin(2 * g);
    const epsilon = 23.439 - 0.0000004 * n;
    const { ra, dec } = eclipticToEquatorial(lambda, 0, epsilon);
    const eotDeg = wrap180(L - ra);
    const utcHours = (((ms % MS_PER_DAY) + MS_PER_DAY) % MS_PER_DAY) / 3600000;
    return {
        eclipticLongitude: ((lambda % 360) + 360) % 360,
        obliquity: epsilon,
        rightAscension: ra,
        declination: dec,
        equationOfTime: eotDeg * 4, // minutes
        subsolarLatitude: dec,
        subsolarLongitude: wrap180(-15 * (utcHours - 12) - eotDeg),
    };
}

/**
 * Geocentric moon position for a Date (about 0.3 deg in longitude and 0.2 deg
 * in latitude). The sublunar longitude is the subsolar longitude shifted by the
 * moon's right ascension minus the sun's, since both lie on the same sidereal sky.
 */
export function moonPosition(date = new Date()) {
    const sun = sunPosition(date);
    const T = (date.getTime() / MS_PER_DAY - J2000_UNIX_DAYS) / 36525;
    const lambda = 218.32 + 481267.881 * T
        + 6.29 * sin(135.0 + 477198.87 * T)
        - 1.27 * sin(259.3 - 413335.36 * T)
        + 0.66 * sin(235.7 + 890534.22 * T)
        + 0.21 * sin(269.9 + 954397.74 * T)
        - 0.19 * sin(357.5 + 35999.05 * T)
        - 0.11 * sin(186.5 + 966404.03 * T);
    const beta = 5.13 * sin(93.3 + 483202.02 * T)
        + 0.28 * sin(228.2 + 960400.89 * T)
        - 0.28 * sin(318.3 + 6003.15 * T)
        - 0.17 * sin(217.6 - 407332.21 * T);
    const { ra, dec } = eclipticToEquatorial(lambda, beta, sun.obliquity);
    return {
        eclipticLongitude: ((lambda % 360) + 360) % 360,
        eclipticLatitude: beta,
        rightAscension: ra,
        declination: dec,
        sublunarLatitude: dec,
        sublunarLongitude: wrap180(sun.subsolarLongitude + ra - sun.rightAscension),
    };
}
