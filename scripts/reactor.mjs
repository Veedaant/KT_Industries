// Regenerate the original, illustrative support frame in metres with node scripts/reactor.mjs.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { writeFileSync } from "node:fs";
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend({ target: this });
  }
};
const root = new T.Group();
const parts = new Map();
function add(geo, color, x, y, z, rz = 0) {
  if (!parts.has(color)) parts.set(color, []);
  parts.get(color).push(geo.rotateZ(rz).translate(x, y, z));
}
const silver = 0xbac3cb,
  iron = 0x444e55,
  paint = 0xce8b27;
function box(c, x, y, z, l, h, w) {
  add(new T.BoxGeometry(l, h, w), c, x, y, z);
}
function cyl(c, x, y, z, r, l, n = 48) {
  add(new T.CylinderGeometry(r, r, l, n), c, x, y, z, Math.PI / 2);
}
for (const side of [-1, 1]) {
  const x = side * 2.43;
  for (const dx of [-0.12, 0, 0.12])
    cyl(dx ? iron : silver, x + dx, 0, 0, 1.31, 0.09, 80);
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    cyl(
      silver,
      x + side * 0.19,
      1.22 * Math.cos(a),
      1.22 * Math.sin(a),
      0.052,
      0.065,
      6,
    );
  }
  cyl(silver, x + side * 0.195, 0, 0, 1.08, 0.12);
  cyl(iron, x + side * 0.28, 0, 0, 0.95, 0.09);
  cyl(silver, x + side * 0.34, 0, 0, 0.8, 0.04);
  for (const z of [-0.78, 0.78]) {
    box(iron, side * 2.28, -1.36, z, 0.54, 0.8, 0.36);
    box(silver, side * 2.28, -1.74, z, 0.68, 0.1, 0.6);
    cyl(iron, side * 2.28, -1.21, z, 0.23, 0.68);
    cyl(paint, side * 2.28, -1.21, z, 0.15, 0.71);
  }
  box(iron, 0, -1.64, side * 0.78, 5.2, 0.18, 0.18);
}
for (let i = 0; i < 6; i++) {
  const x = i * 0.79 - 2;
  box(iron, x, -1.36, 0, 0.68, 0.26, 1.1);
  cyl(silver, x, -1.36, 0.59, 0.085, 0.33, 12);
}
for (const [color, geos] of parts) {
  const mesh = new T.Mesh(
    mergeGeometries(geos),
    new T.MeshStandardMaterial({ color, metalness: 0.75, roughness: 0.31 }),
  );
  mesh.name = "Reactor frame " + color;
  root.add(mesh);
}
const bytes = await new GLTFExporter().parseAsync(root, { binary: true });
writeFileSync("public/models/reactor.glb", new Uint8Array(bytes));
