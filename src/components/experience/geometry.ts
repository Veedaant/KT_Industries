import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { palette } from "@/config/experience";
export type XYZ = [number, number, number];
export const pi = Math.PI;
export const ramp = (p: number, a: number, b: number) =>
  T.MathUtils.smoothstep(p, a, b);
export const rand = (i: number) => {
  const f = Math.sin(523.34 * i + 4) * 2132.423;
  return f - Math.floor(f);
};
export function material(color: number, metalness = 0.65, roughness = 0.32) {
  return new T.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    side: T.DoubleSide,
  });
}
export const steel = material(palette.steel),
  dark = material(palette.gunmetal),
  black = material(palette.rubber, 0.05, 0.83),
  gold = material(0xe79925, 0.45),
  lime = new T.MeshBasicMaterial({ color: palette.green }),
  amber = new T.MeshBasicMaterial({ color: palette.amber });
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function mesh<M extends T.Material>(
  parent: T.Object3D,
  geom: T.BufferGeometry,
  mat: M,
  x = 0,
  y = 0,
  z = 0,
) {
  const obj = new T.Mesh(geom, mat);
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
export function box(
  parent: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  return mesh(parent, new T.BoxGeometry(w, h, d), mat, x, y, z);
}
export function cylinder(
  parent: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  axis = "y",
  rTop = r,
) {
  const m = mesh(parent, new T.CylinderGeometry(rTop, r, h, 40), mat, x, y, z);
  if (axis === "x") m.rotation.z = -pi / 2;
  if (axis === "z") m.rotation.x = pi / 2;
  return m;
}
export function pipe(
  parent: T.Object3D,
  mat: T.Material,
  r: number,
  ...pts: XYZ[]
) {
  const path = new T.CatmullRomCurve3(
    pts.map((v) => new T.Vector3(...v)),
    false,
    "catmullrom",
    0.24,
  );
  mesh(parent, new T.TubeGeometry(path, pts.length * 7, r, 10, false), mat);
  return path;
}
// Consolidate static pieces that share a material into one draw call.
export function weld(g: T.Group) {
  const parts = new Map<T.Material, T.BufferGeometry[]>();
  for (const m of [...g.children]) {
    if (!(m instanceof T.Mesh)) continue;
    m.updateMatrix();
    const geo = m.geometry.index
      ? m.geometry.toNonIndexed()
      : m.geometry.clone();
    geo.applyMatrix4(m.matrix);
    if (!parts.has(m.material)) parts.set(m.material, []);
    parts.get(m.material)!.push(geo);
    m.geometry.dispose();
    g.remove(m);
  }
  parts.forEach((list, mat) => mesh(g, mergeGeometries(list), mat));
}
export function instances(
  parent: T.Group,
  count: number,
  geom: T.BufferGeometry,
  mat: T.Material,
) {
  const inst = new T.InstancedMesh(geom, mat, count);
  inst.frustumCulled = false;
  parent.add(inst);
  const dummy = new T.Object3D();
  return (fn: (obj: T.Object3D, i: number) => void) => {
    for (let i = 0; i < count; i++) {
      fn(dummy, i);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };
}
export function tyreModel(texture: T.Texture) {
  const root = new T.Group();
  texture.colorSpace = T.SRGBColorSpace;
  const side = material(0xb0b6bc, 0.15, 0.55);
  side.map = texture;
  side.bumpMap = texture;
  side.bumpScale = 0.008;
  const shell = material(0x171a1f, 0.08, 0.58);
  const tread = material(0x1d2024, 0.13, 0.58);
  const inner = new T.MeshBasicMaterial({ color: 0x090b0d });
  // Revolve the shoulder profile, then project the moulded lettering onto both sidewalls.
  const profile = [
    [0.56, 0.335],
    [0.57, 0.35],
    [0.59, 0.37],
    [0.65, 0.385],
    [0.72, 0.4],
    [0.83, 0.39],
    [0.92, 0.36],
    [0.986, 0.315],
  ];
  for (const sign of [-1, 1]) {
    const lathe = new T.LatheGeometry(
      profile.map(([r, z]) => new T.Vector2(r, z * sign)),
      128,
    );
    lathe.rotateX(pi / 2);
    const { position, uv } = lathe.attributes;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        0.5 + sign * position.getX(i) * 0.485,
        0.5 + position.getY(i) * 0.485,
      );
    mesh(root, lathe, side);
  }
  for (const r of [0.56, 0.963]) {
    const tube = new T.CylinderGeometry(r, r, 0.675, 112, 1, true);
    tube.rotateX(pi / 2);
    mesh(root, tube, r === 0.56 ? inner : shell);
  }
  const blocks = group(root);
  for (let i = 0; i < 72; i++) {
    for (let j = -2; j <= 2; j++) {
      const angle = ((i + Math.abs(j) * 0.27) * pi) / 36;
      for (const half of [-1, 1]) {
        const geo = new T.BoxGeometry(
          0.037,
          0.06,
          Math.abs(j) === 2 ? 0.145 : 0.124,
          2,
          1,
          2,
        );
        const pos = geo.attributes.position;
        for (let k = 0; k < pos.count; k++) {
          const z = pos.getZ(k),
            x = pos.getX(k);
          pos.setX(
            k,
            x + half * 0.021 + z * Math.sign(j) * 0.5 - Math.abs(z) * 0.29,
          );
          pos.setY(
            k,
            pos.getY(k) -
              (Math.abs(j) === 2 ? Math.max(0, Math.sign(j) * z) * 0.32 : 0),
          );
        }
        geo.computeVertexNormals();
        geo.translate(0, 0.985, j * 0.139);
        geo.rotateZ(angle);
        mesh(blocks, geo, tread);
      }
    }
  }
  weld(blocks);
  return root;
}
export function shadow(
  parent: T.Group,
  x: number,
  y: number,
  z: number,
  size: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!,
    gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#000f");
  gradient.addColorStop(0.6, "#0008");
  gradient.addColorStop(1, "#0000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const mat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
  });
  const m = mesh(parent, new T.PlaneGeometry(size, size), mat, x, y, z);
  m.rotation.x = -pi / 2;
  return m;
}
