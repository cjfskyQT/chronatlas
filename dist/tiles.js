import * as THREE from "./three.js";

const RAD = Math.PI / 180;
const MAX_CACHE = 256;
const MAX_INFLIGHT = 20;

const SOURCES = {
  imagery: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
  relief: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/${z}/${y}/${x}`
};

const VERT = `
  attribute vec2 gridCoord;
  varying vec2 vUv;
  varying vec2 vGrid;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vGrid = gridCoord;
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = `
  varying vec2 vUv;
  varying vec2 vGrid;
  varying vec3 vNormal;
  uniform sampler2D map;
  uniform float opacity;
  uniform float grid;
  uniform float isRelief;
  void main() {
    vec3 base = texture2D(map, vUv).rgb;
    vec3 n = normalize(vNormal);
    vec3 sun = normalize(vec3(-0.48, 0.65, 0.77));
    float light = max(dot(n, sun), 0.0);
    vec3 color = isRelief > 0.5
      ? mix(base, base * vec3(0.95, 0.89, 0.76), 0.45) * (0.48 + 0.62 * light)
      : base * (0.42 + 0.68 * light);
    color += vec3(0.004, 0.018, 0.036);
    vec2 g = abs(fract(vGrid - 0.5) - 0.5) / max(fwidth(vGrid), vec2(0.0001));
    color += grid * 0.13 * vec3(0.7, 0.85, 1.0) * (1.0 - min(min(g.x, g.y), 1.0));
    float rim = 1.0 - max(n.z, 0.0);
    color = mix(color, vec3(0.13, 0.37, 0.68), 0.29 * pow(rim, 2.2));
    color += vec3(0.27, 0.60, 0.96) * pow(rim, 5.0) * (0.64 + 0.5 * light);
    color += vec3(0.45, 0.73, 0.94) * pow(rim, 16.0) * 0.62;
    gl_FragColor = vec4(color, opacity);
  }
`;

function posOnSphere(lonDeg, latDeg, r) {
  const lon = lonDeg * RAD;
  const lat = latDeg * RAD;
  const cosLat = Math.cos(lat);
  return [
    Math.sin(lon) * cosLat * r,
    Math.sin(lat) * r,
    Math.cos(lon) * cosLat * r
  ];
}

function buildPatchGeometry(z, tx, ty) {
  const seg = z <= 4 ? 10 : z <= 6 ? 6 : 4;
  const n = 1 << z;
  const r = 1.0005 + z * 0.00004;
  const count = (seg + 1) * (seg + 1);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const gridCoords = new Float32Array(count * 2);
  const indices = [];

  for (let iy = 0; iy <= seg; iy++) {
    const vFrac = iy / seg;
    const mercY = Math.PI * (1 - 2 * (ty + vFrac) / n);
    const latDeg = Math.atan(Math.sinh(mercY)) / RAD;
    for (let ix = 0; ix <= seg; ix++) {
      const uFrac = ix / seg;
      const lonDeg = ((tx + uFrac) / n) * 360 - 180;
      const idx = iy * (seg + 1) + ix;
      const [px, py, pz] = posOnSphere(lonDeg, latDeg, r);
      positions[idx * 3] = px;
      positions[idx * 3 + 1] = py;
      positions[idx * 3 + 2] = pz;
      const len = Math.hypot(px, py, pz) || 1;
      normals[idx * 3] = px / len;
      normals[idx * 3 + 1] = py / len;
      normals[idx * 3 + 2] = pz / len;
      uvs[idx * 2] = uFrac;
      uvs[idx * 2 + 1] = 1 - vFrac;
      gridCoords[idx * 2] = lonDeg / 15;
      gridCoords[idx * 2 + 1] = latDeg / 15;
    }
  }

  for (let iy = 0; iy < seg; iy++) {
    for (let ix = 0; ix < seg; ix++) {
      const a = iy * (seg + 1) + ix;
      const b = a + 1;
      const c = a + seg + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute("gridCoord", new THREE.BufferAttribute(gridCoords, 2));
  geom.setIndex(indices);
  return geom;
}

function lonLatToTile(lonDeg, latDeg, z) {
  const n = 1 << z;
  const clampedLat = THREE.MathUtils.clamp(latDeg, -85.051128, 85.051128);
  const latRad = clampedLat * RAD;
  const wrappedLon = ((lonDeg + 180) % 360 + 360) % 360;
  const tx = Math.min(n - 1, Math.max(0, Math.floor((wrappedLon / 360) * n)));
  const ty = Math.min(
    n - 1,
    Math.max(0, Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n))
  );
  return [tx, ty];
}

export function createTileLayer(world, getMaxAnisotropy, onTileLoaded) {
  const group = new THREE.Group();
  world.add(group);

  const cache = new Map();
  const inflight = new Map();
  const queue = [];
  let stamp = 0;

  function disposeEntry(entry) {
    if (entry.mesh) {
      group.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      entry.mesh.material.dispose();
    }
    if (entry.texture) entry.texture.dispose();
  }

  function evictIfNeeded() {
    while (cache.size > MAX_CACHE) {
      let oldestKey = null;
      let oldestStamp = Infinity;
      for (const [k, v] of cache) {
        if (!v.mesh?.visible && v.lastUsed < oldestStamp) {
          oldestStamp = v.lastUsed;
          oldestKey = k;
        }
      }
      if (!oldestKey) {
        for (const [k, v] of cache) {
          if (v.lastUsed < oldestStamp) {
            oldestStamp = v.lastUsed;
            oldestKey = k;
          }
        }
      }
      if (!oldestKey) break;
      const entry = cache.get(oldestKey);
      cache.delete(oldestKey);
      disposeEntry(entry);
    }
  }

  function pumpQueue() {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      queue.length = 0;
      return;
    }
    while (inflight.size < MAX_INFLIGHT && queue.length > 0) {
      const job = queue.shift();
      if (cache.has(job.key) || inflight.has(job.key)) continue;
      const controller = new AbortController();
      const record = { ...job, controller };
      inflight.set(job.key, record);
      const url = SOURCES[job.style](job.z, job.x, job.y);
      fetch(url, { mode: "cors", signal: controller.signal })
        .then(res => {
          if (!res.ok) throw new Error(String(res.status));
          return res.blob();
        })
        .then(blob => {
          const objectUrl = URL.createObjectURL(blob);
          const img = new Image();
          return new Promise((resolve, reject) => {
            img.onload = () => {
              URL.revokeObjectURL(objectUrl);
              resolve(img);
            };
            img.onerror = err => {
              URL.revokeObjectURL(objectUrl);
              reject(err);
            };
            img.src = objectUrl;
          });
        })
        .then(img => {
          inflight.delete(job.key);
          const tex = new THREE.Texture(img);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = Math.min(8, Math.max(1, getMaxAnisotropy() || 1));
          tex.needsUpdate = true;

          const geom = buildPatchGeometry(job.z, job.x, job.y);
          const mat = new THREE.ShaderMaterial({
            uniforms: {
              map: { value: tex },
              opacity: { value: 1 },
              grid: { value: 0 },
              isRelief: { value: job.style === "relief" ? 1 : 0 }
            },
            vertexShader: VERT,
            fragmentShader: FRAG,
            transparent: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -job.z,
            polygonOffsetUnits: -job.z
          });
          const mesh = new THREE.Mesh(geom, mat);
          mesh.renderOrder = job.z;
          mesh.visible = false;
          group.add(mesh);
          cache.set(job.key, {
            key: job.key,
            style: job.style,
            z: job.z,
            x: job.x,
            y: job.y,
            texture: tex,
            mesh,
            lastUsed: stamp
          });
          evictIfNeeded();
          onTileLoaded();
          pumpQueue();
        })
        .catch(() => {
          inflight.delete(job.key);
          pumpQueue();
        });
    }
  }

  function requestTile(style, z, x, y, priority) {
    const key = `${style}/${z}/${x}/${y}`;
    const existing = cache.get(key);
    if (existing) {
      existing.lastUsed = stamp;
      return existing;
    }
    if (!inflight.has(key) && !queue.some(q => q.key === key)) {
      queue.push({ key, style, z, x, y, priority });
    }
    return null;
  }

  function update({ zoom, lon, lat, radius, cx, cy, w, h, invQuat, enabled, relief, grid }) {
    stamp++;
    for (const entry of cache.values()) {
      if (entry.mesh) entry.mesh.visible = false;
    }
    if (!enabled || zoom < 1.65) {
      group.visible = false;
      queue.length = 0;
      return;
    }

    const style = relief ? "relief" : "imagery";
    const fade = THREE.MathUtils.clamp((zoom - 1.65) / 0.75, 0, 1);
    const cosLat = Math.max(0.25, Math.cos(lat * RAD));
    const targetZ = THREE.MathUtils.clamp(
      Math.round(Math.log2((2 * Math.PI * radius * zoom * cosLat) / 256) + 0.4),
      3,
      10
    );
    const n = 1 << targetZ;

    const needed = new Map();
    const cols = Math.min(28, Math.max(9, Math.ceil(w / 64) + 1));
    const rows = Math.min(20, Math.max(7, Math.ceil(h / 64) + 1));
    const vec = new THREE.Vector3();

    const addScreenSample = (sx, sy) => {
      const u = (sx - cx) / (radius * zoom);
      const v = (cy - sy) / (radius * zoom);
      const r2 = u * u + v * v;
      if (r2 >= 0.995) return;
      vec.set(u, v, Math.sqrt(1 - r2)).applyQuaternion(invQuat);
      const sLon = Math.atan2(vec.x, vec.z) / RAD;
      const sLat = Math.asin(THREE.MathUtils.clamp(vec.y, -1, 1)) / RAD;
      const [tx, ty] = lonLatToTile(sLon, sLat, targetZ);
      const id = `${tx},${ty}`;
      if (!needed.has(id)) {
        needed.set(id, { x: tx, y: ty, dist: Math.hypot(sx - cx, sy - cy) });
      }
    };

    for (let r = 0; r < rows; r++) {
      const sy = (r / (rows - 1)) * h;
      for (let c = 0; c < cols; c++) {
        const sx = (c / (cols - 1)) * w;
        addScreenSample(sx, sy);
      }
    }
    if (zoom < 4) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        addScreenSample(cx + Math.cos(a) * radius * zoom * 0.96, cy - Math.sin(a) * radius * zoom * 0.96);
      }
    }
    const [ctx, cty] = lonLatToTile(lon, lat, targetZ);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const ty = cty + dy;
        if (ty < 0 || ty >= n) continue;
        const tx = ((ctx + dx) % n + n) % n;
        const id = `${tx},${ty}`;
        if (!needed.has(id)) needed.set(id, { x: tx, y: ty, dist: (Math.abs(dx) + Math.abs(dy)) * 10 });
      }
    }

    // Abort stale in-flight fetches and prune queue for other styles or far zooms
    for (const [k, rec] of inflight) {
      if (rec.style !== style || rec.z > targetZ || rec.z < targetZ - 1) {
        rec.controller.abort();
        inflight.delete(k);
      }
    }
    for (let i = queue.length - 1; i >= 0; i--) {
      if (queue[i].style !== style || queue[i].z !== targetZ) queue.splice(i, 1);
    }

    group.visible = true;
    const tiles = [...needed.values()].sort((a, b) => a.dist - b.dist);
    for (const t of tiles) {
      const loaded = requestTile(style, targetZ, t.x, t.y, t.dist);
      if (loaded) {
        loaded.mesh.visible = true;
        loaded.mesh.material.uniforms.opacity.value = fade;
        loaded.mesh.material.uniforms.grid.value = grid;
      } else {
        // Keep already-loaded parent tile visible underneath while child loads
        for (let pz = targetZ - 1; pz >= 3; pz--) {
          const shift = targetZ - pz;
          const pKey = `${style}/${pz}/${t.x >> shift}/${t.y >> shift}`;
          const parent = cache.get(pKey);
          if (parent) {
            parent.lastUsed = stamp;
            parent.mesh.visible = true;
            parent.mesh.material.uniforms.opacity.value = fade;
            parent.mesh.material.uniforms.grid.value = grid;
            break;
          }
        }
      }
    }

    queue.sort((a, b) => a.priority - b.priority);
    pumpQueue();
  }

  function dispose() {
    queue.length = 0;
    for (const rec of inflight.values()) rec.controller.abort();
    inflight.clear();
    for (const entry of cache.values()) disposeEntry(entry);
    cache.clear();
    world.remove(group);
  }

  return { update, dispose };
}
