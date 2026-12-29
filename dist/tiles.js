import {detail} from "./surface.js";
import * as THREE from "./three.js";

const RAD = Math.PI / 180;
const MAX_CACHE = 256;
const MAX_INFLIGHT = 10;
// A visible working set larger than the cache causes repeated eviction and refetch.
// Merge siblings into parent tiles, reserving room for the prior view.
export function fitTiles(needed,z){
  while(needed.size>MAX_CACHE*0.625 && z>3){
    const parents=new Map();
    for(const tile of needed.values()){
      const x=tile.x>>1,y=tile.y>>1,id=x+","+y;
      if(!parents.has(id)||parents.get(id).dist>tile.dist)parents.set(id,{x,y,dist:tile.dist});
    }
    needed=parents;z--;
  }
  return {needed,z};
}
const MERC_LIMIT = 85.051128;

const mercY = deg => Math.asinh(Math.tan(THREE.MathUtils.clamp(deg, -MERC_LIMIT, MERC_LIMIT) * RAD));
const wrapLon = d => ((d % 360) + 540) % 360 - 180;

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
  ${detail}
  void main() {

    vec3 n = normalize(vNormal);
    vec3 sun = normalize(vec3(-0.48, 0.65, 0.77));
    float light = max(dot(n, sun), 0.0);
    vec3 color = tileColor(vGrid,light);
    vec2 g = abs(fract(vGrid - 0.5) - 0.5) / max(fwidth(vGrid), vec2(0.0001));
    color += grid * 0.13 * vec3(0.7, 0.85, 1.0) * (1.0 - min(min(g.x, g.y), 1.0));
    float rim = 1.0 - max(n.z, 0.0);
    color = atmosphere(color,rim,light);
    gl_FragColor = vec4(color, opacity);
  }
`;

const FLAT_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLAT_FRAG = `
  varying vec2 vUv;
  uniform sampler2D map;
  uniform float opacity;
  uniform float grid;
  uniform float isRelief;
  ${detail}
  uniform vec4 tileBounds; // lon0Deg, lon1Deg, mercYBottom, mercYTop
  void main() {

    float lonDeg = mix(tileBounds.x, tileBounds.y, vUv.x);
      float mY = mix(tileBounds.z, tileBounds.w, vUv.y);
      float latDeg = degrees(2.0 * atan(exp(mY)) - 1.57079632679);
      vec2 coords = vec2(lonDeg / 15.0, latDeg / 15.0);
    vec3 color = tileColor(coords,.82);
    if (grid > 0.5) {
      vec2 g = abs(fract(coords - 0.5) - 0.5) / max(fwidth(coords), vec2(0.0001));
      color += 0.13 * vec3(0.7, 0.85, 1.0) * (1.0 - min(min(g.x, g.y), 1.0));
    }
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
    const mercYVal = Math.PI * (1 - 2 * (ty + vFrac) / n);
    const latDeg = Math.atan(Math.sinh(mercYVal)) / RAD;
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
  const clampedLat = THREE.MathUtils.clamp(latDeg, -MERC_LIMIT, MERC_LIMIT);
  const latRad = clampedLat * RAD;
  const wrappedLon = ((lonDeg + 180) % 360 + 360) % 360;
  const tx = Math.min(n - 1, Math.max(0, Math.floor((wrappedLon / 360) * n)));
  const ty = Math.min(
    n - 1,
    Math.max(0, Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n))
  );
  return [tx, ty];
}

export function createTileLayer(world, getMaxAnisotropy, onTileLoaded, flatParent, earthMap, heightMap) {
  const group = new THREE.Group();
  world.add(group);

  const flatGroup = flatParent ? new THREE.Group() : null;
  if (flatParent && flatGroup) flatParent.add(flatGroup);
  const unitPlane = flatGroup ? new THREE.PlaneGeometry(1, 1) : null;

  const cache = new Map();
  const retryAfter = new Map();
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let fadePending=false;
  function opacity(entry, fade){
    const progress = reduceMotion.matches ? 1 : Math.min(1,(performance.now()-entry.loadedAt)/320);
    if(progress<1&&!fadePending){
      fadePending=true;
      requestAnimationFrame(()=>{fadePending=false;onTileLoaded()});
    }
    return fade*progress*progress*(3-2*progress);
  }
  const inflight = new Map();
  const queue = [];
  let stamp = 0;

  function ensureFlatMesh(entry) {
    if (!flatGroup || entry.flatMesh) return entry.flatMesh;
    const n = 1 << entry.z;
    const lon0 = (entry.x / n) * 360 - 180;
    const lon1 = ((entry.x + 1) / n) * 360 - 180;
    const myTop = Math.PI * (1 - 2 * entry.y / n);
    const myBot = Math.PI * (1 - 2 * (entry.y + 1) / n);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: entry.texture },
        earthMap: {value:earthMap}, heightMap: {value:heightMap}, opacity: { value: 1 },
        grid: { value: 0 },
        isRelief: { value: entry.style === "relief" ? 1 : 0 },
        tileBounds: { value: new THREE.Vector4(lon0, lon1, myBot, myTop) }
      },
      vertexShader: FLAT_VERT,
      fragmentShader: FLAT_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: false
    });
    const mesh = new THREE.Mesh(unitPlane, mat);
    mesh.renderOrder = entry.z;
    mesh.visible = false;
    flatGroup.add(mesh);
    entry.flatMesh = mesh;
    return mesh;
  }

  function disposeEntry(entry) {
    if (entry.mesh) {
      group.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      entry.mesh.material.dispose();
    }
    if (entry.flatMesh && flatGroup) {
      flatGroup.remove(entry.flatMesh);
      entry.flatMesh.material.dispose();
    }
    if (entry.texture) entry.texture.dispose();
  }

  function evictIfNeeded() {
    while (cache.size > MAX_CACHE) {
      let oldestKey = null;
      let oldestStamp = Infinity;
      for (const [k, v] of cache) {
        if (!v.mesh?.visible && !v.flatMesh?.visible && v.lastUsed < oldestStamp) {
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
          if(inflight.get(job.key)!==record)return;
          inflight.delete(job.key);
          const tex = new THREE.Texture(img);
          tex.colorSpace = THREE.NoColorSpace;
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
              earthMap: {value:earthMap}, heightMap: {value:heightMap}, opacity: { value: 1 },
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
          retryAfter.delete(job.key);
          cache.set(job.key, {
            key: job.key,
            style: job.style,
            z: job.z,
            x: job.x,
            y: job.y,
            texture: tex,
            mesh,
            flatMesh: null,
            loadedAt: performance.now(), lastUsed: stamp
          });
          evictIfNeeded();
          onTileLoaded();
          pumpQueue();
        })
        .catch(() => {
          if(inflight.get(job.key)===record){
            inflight.delete(job.key);
            const attempts=(retryAfter.get(job.key)?.attempts||0)+1;
            const delay=attempts===1?1200:attempts===2?5000:60000;
            retryAfter.set(job.key,{attempts,until:performance.now()+delay});
            if(attempts<3)setTimeout(onTileLoaded,delay+20);
            if(retryAfter.size>512)retryAfter.delete(retryAfter.keys().next().value);
          }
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
    if (retryAfter.get(key)?.until>performance.now()) return null;
    if (!inflight.has(key) && !queue.some(q => q.key === key)) {
      queue.push({ key, style, z, x, y, priority });
    }
    return null;
  }

  function hideAll() {
    for (const entry of cache.values()) {
      if (entry.mesh) entry.mesh.visible = false;
      if (entry.flatMesh) entry.flatMesh.visible = false;
    }
  }

  function pruneInflightAndQueue(style, targetZ, needed) {
    // A flight can cross hundreds of tiles without changing the zoom level.
    const visible = job => job.style===style && job.z===targetZ && needed.has(job.x+","+job.y);
    for (const [k, rec] of inflight) {
      if (!visible(rec)) {
        rec.controller.abort();
        inflight.delete(k);
      }
    }
    for (let i = queue.length - 1; i >= 0; i--) {
      if (!visible(queue[i])) queue.splice(i, 1);
    }
  }

  function update({ zoom, lon, lat, radius, cx, cy, w, h, invQuat, enabled, relief, grid, fadeAfter = 0 }) {
    stamp++;
    hideAll();
    if (flatGroup) flatGroup.visible = false;
    if (!enabled || zoom < 1.65) {
      group.visible = false;
      pruneInflightAndQueue(null,0,new Map());
      return;
    }

    const style = relief ? "relief" : "imagery";
    const fadeStart = Math.max(1.65, fadeAfter);
    const fade = THREE.MathUtils.clamp((zoom - fadeStart) / (3.2 - fadeStart), 0, 1);
    const cosLat = Math.max(0.25, Math.cos(lat * RAD));
    let targetZ = THREE.MathUtils.clamp(
      Math.round(Math.log2((2 * Math.PI * radius * zoom * cosLat) / 256) + 0.4),
      3,
      10
    );
    const n = 1 << targetZ;

    let needed = new Map();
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

    ({needed,z:targetZ}=fitTiles(needed,targetZ));
    pruneInflightAndQueue(style, targetZ, needed);

    group.visible = true;
    const tiles = [...needed.values()].sort((a, b) => a.dist - b.dist);
    for (const t of tiles) {
      const loaded = requestTile(style, targetZ, t.x, t.y, t.dist);
      if (loaded) {
        loaded.mesh.visible = true;
        loaded.mesh.material.uniforms.opacity.value = opacity(loaded,fade);
        loaded.mesh.material.uniforms.grid.value = grid;
      } else {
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

  function placeFlatMesh(entry, lon, centerMy, scale2D, cx, cy, h, fade, grid) {
    const mesh = ensureFlatMesh(entry);
    if (!mesh) return;
    const n = 1 << entry.z;
    const tileLonCenter = ((entry.x + 0.5) / n) * 360 - 180;
    const myTop = Math.PI * (1 - 2 * entry.y / n);
    const myBot = Math.PI * (1 - 2 * (entry.y + 1) / n);
    const tileMyCenter = 0.5 * (myTop + myBot);
    const screenX = cx + wrapLon(tileLonCenter - lon) * RAD * scale2D;
    const screenY = cy - (tileMyCenter - centerMy) * scale2D;
    const tileW = (2 * Math.PI / n) * scale2D;
    const tileH = (myTop - myBot) * scale2D;
    mesh.position.set(screenX, h - screenY, 0.1 + entry.z * 0.05);
    mesh.scale.set(tileW + 0.6, tileH + 0.6, 1);
    mesh.visible = true;
    mesh.material.uniforms.opacity.value = opacity(entry,fade);
    mesh.material.uniforms.grid.value = grid;
  }

  function update2D({ zoom, lon, lat, scale2D, cx, cy, w, h, enabled, relief, grid, fadeAfter = 0 }) {
    stamp++;
    hideAll();
    group.visible = false;
    if (!flatGroup || !enabled || zoom < 1.35) {
      if (flatGroup) flatGroup.visible = false;
      pruneInflightAndQueue(null,0,new Map());
      return;
    }

    const style = relief ? "relief" : "imagery";
    const fadeStart = Math.max(1.35, fadeAfter);
    const fade = THREE.MathUtils.clamp((zoom - fadeStart) / (2.75 - fadeStart), 0, 1);
    let targetZ = THREE.MathUtils.clamp(
      Math.round(Math.log2((2 * Math.PI * scale2D) / 256) + 0.35),
      3,
      10
    );
    const n = 1 << targetZ;
    const centerMy = mercY(lat);

    const myTop = Math.min(Math.PI, centerMy + (cy + 32) / scale2D);
    const myBot = Math.max(-Math.PI, centerMy - (h - cy + 32) / scale2D);
    const tyMin = THREE.MathUtils.clamp(Math.floor(((1 - myTop / Math.PI) / 2) * n), 0, n - 1);
    const tyMax = THREE.MathUtils.clamp(Math.floor(((1 - myBot / Math.PI) / 2) * n), 0, n - 1);

    const halfLonDeg = Math.min(179, ((Math.max(cx, w - cx) + 48) / (scale2D * RAD)));
    const lonLeft = lon - Math.min(179, (cx + 48) / (scale2D * RAD));
    const lonRight = lon + Math.min(179, (w - cx + 48) / (scale2D * RAD));
    const txStart = Math.floor(((lonLeft + 180) / 360) * n);
    const txEnd = Math.floor(((lonRight + 180) / 360) * n);

    let needed = new Map();
    const maxCols = Math.min(n, txEnd - txStart + 1);
    for (let ty = tyMin; ty <= tyMax; ty++) {
      const myC = Math.PI * (1 - 2 * (ty + 0.5) / n);
      const sy = cy - (myC - centerMy) * scale2D;
      for (let i = 0; i < maxCols; i++) {
        const tx = ((txStart + i) % n + n) % n;
        const id = `${tx},${ty}`;
        if (needed.has(id)) continue;
        const tLon = ((tx + 0.5) / n) * 360 - 180;
        const dLon = wrapLon(tLon - lon);
        if (Math.abs(dLon) > halfLonDeg + 360 / n) continue;
        const sx = cx + dLon * RAD * scale2D;
        needed.set(id, { x: tx, y: ty, dist: Math.hypot(sx - cx, sy - cy) });
      }
    }

    ({needed,z:targetZ}=fitTiles(needed,targetZ));
    pruneInflightAndQueue(style, targetZ, needed);

    flatGroup.visible = true;
    const tiles = [...needed.values()].sort((a, b) => a.dist - b.dist);
    for (const t of tiles) {
      const loaded = requestTile(style, targetZ, t.x, t.y, t.dist);
      if (loaded) {
        placeFlatMesh(loaded, lon, centerMy, scale2D, cx, cy, h, fade, grid);
      } else {
        for (let pz = targetZ - 1; pz >= 3; pz--) {
          const shift = targetZ - pz;
          const pKey = `${style}/${pz}/${t.x >> shift}/${t.y >> shift}`;
          const parent = cache.get(pKey);
          if (parent) {
            parent.lastUsed = stamp;
            placeFlatMesh(parent, lon, centerMy, scale2D, cx, cy, h, fade, grid);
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
    if (flatParent && flatGroup) flatParent.remove(flatGroup);
    if (unitPlane) unitPlane.dispose();
  }

  return { update, update2D, dispose };
}
