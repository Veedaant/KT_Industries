import * as T from "three";
import { shots, processConfig } from "@/config/experience";
import {
  pi,
  ramp,
  rand,
  material,
  steel,
  dark,
  black,
  gold,
  amber,
  lime,
  box,
  cylinder,
  group,
  mesh,
  weld,
  instances,
  shadow,
  tyreModel,
} from "./geometry";
import {
  conveyorSystem,
  pyrolysisReactor,
  condensationSystem,
} from "./machinery";

function cameraController(
  camera: T.PerspectiveCamera,
  p: number,
  w: number,
  h: number,
) {
  const j = shots.findIndex((s) => s[0] > p);
  const b = shots[j === -1 ? shots.length - 1 : j],
    a = shots[j === -1 ? shots.length - 2 : j - 1];
  const f = ramp(p, a[0], b[0]);
  const [, x, y, z, d, yaw, pitch] = a.map((v, i) =>
    T.MathUtils.lerp(v, b[i], f),
  );
  const portrait = w / h <= 1.06;
  const distance =
    d *
    (portrait
      ? Math.max(1.68, ((0.97 + 0.2 * ramp(p, 18, 24)) * h) / w)
      : Math.max(1, (1.43 * h) / w));
  camera.position.set(
    x + distance * Math.sin(yaw) * Math.cos(pitch),
    y + distance * Math.sin(pitch),
    z + distance * Math.cos(yaw) * Math.cos(pitch),
  );
  camera.lookAt(x, y, z);
  camera.setViewOffset(
    w,
    h,
    portrait ? 0 : -w * 0.178,
    portrait ? h * 0.215 : 0,
    w,
    h,
  );
  camera.updateMatrixWorld();
}
function resourceShowcase(world: T.Group) {
  const root = group(world, 29);
  const samples = Array.from({ length: 4 }, (_, i) => {
    const g = group(root, (i - 1.5) * 1.47, 0, 0);
    cylinder(g, dark, 0, -0.53, 0, 0.68, 0.25);
    cylinder(g, lime, 0, -0.46, 0, 0.685, 0.018);
    cylinder(g, steel, 0, -0.39, 0, 0.68, 0.045);
    shadow(g, 0, -0.366, 0, 1.3);
    return group(g);
  });
  const [jar, char, wire, gas] = samples;
  const glass = material(0xffffff, 0.6, 0.11);
  glass.transparent = true;
  glass.opacity = 0.23;
  glass.depthWrite = false;
  const oil = material(0x753404, 0.22, 0.14);
  oil.emissive.setHex(0x481802);
  cylinder(jar, glass, 0, 0.39, 0, 0.48, 1.46);
  cylinder(jar, glass, 0, 1.2, 0, 0.48, 0.2, "y", 0.26);
  cylinder(jar, glass, 0, 1.36, 0, 0.25, 0.17);
  cylinder(jar, dark, 0, 1.49, 0, 0.28, 0.17);
  cylinder(jar, steel, 0, -0.32, 0, 0.49, 0.05);
  const fluid = cylinder(jar, oil, 0, 0.31, 0, 0.45, 1.19);
  const grains = instances(
    char,
    1100,
    new T.IcosahedronGeometry(0.07),
    material(0x202224, 0.23, 0.57),
  );
  grains((o, i) => {
    const r = rand(i + 22) * 0.59;
    o.position.set(
      r * Math.cos(i),
      -0.31 + (0.6 - r) * 1.45 * rand(i + 33),
      r * Math.sin(i),
    );
    o.rotation.set(i, i * 5, 0);
    o.scale.setScalar(0.37 + rand(i * 2));
  });
  for (let i = 0; i < 65; i++) {
    const t = mesh(
      wire,
      new T.TorusGeometry(0.41 + rand(i) * 0.14, 0.014, 5, 38),
      steel,
      0,
      0.25,
      (rand(i + 9) - 0.5) * 0.77,
    );
    t.rotation.set(rand(i + 22) * 0.35, rand(i + 91) * 0.36, 0);
  }
  for (const a of [0, 2.1, 4.2])
    box(
      wire,
      dark,
      0.375 * Math.sin(a),
      0.25 + 0.375 * Math.cos(a),
      0,
      0.09,
      0.4,
      0.95,
    ).rotation.z = -a;
  weld(wire);
  for (const y of [-0.26, 1.38]) cylinder(gas, steel, 0, y, 0, 0.42, 0.18);
  cylinder(gas, glass, 0, 0.56, 0, 0.36, 1.5);
  for (const x of [-0.34, 0.34]) cylinder(gas, dark, x, 0.55, 0, 0.026, 1.51);
  for (const s of [-1, 1])
    box(gas, lime, s * 0.105, 0.55, 0.41, 0.033, 0.29, 0.03).rotation.z =
      s * 0.8;
  const motes = instances(gas, 95, new T.SphereGeometry(0.023, 6, 5), amber);
  return (p: number, t: number) => {
    root.visible = p > 63 && p < 82;
    if (!root.visible) return;
    root.position.y = -2 * (1 - ramp(p, 63, 68));
    samples.forEach(
      (g, i) => (g.rotation.y = i === 3 ? 0 : (p - 70) * 0.21 + t * 0.25),
    );
    fluid.scale.y = 1 + 0.01 * Math.sin(t * 2);
    motes((o, i) =>
      o.position.set(
        Math.cos(i) * rand(i) * 0.29,
        ((rand(i) + p * 0.12 + t * 0.27) % 1) * 1.36 - 0.12,
        Math.sin(i) * rand(i) * 0.29,
      ),
    );
  };
}
function circularEconomy(world: T.Group, tyre: T.Group) {
  const ring = group(world, 38);
  mesh(ring, new T.TorusGeometry(2.34, 0.026, 6, 100), lime).rotation.x =
    pi / 2;
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * pi) / 5;
    const base = group(ring, Math.sin(a) * 2.34, 0, -Math.cos(a) * 2.34);
    cylinder(base, dark, 0, 0, 0, 0.77, 0.15);
    cylinder(base, lime, 0, 0.08, 0, 0.78, 0.014);
    cylinder(base, black, 0, 0.1, 0, 0.74, 0.025);
    const arrow = mesh(
      ring,
      new T.ConeGeometry(0.115, 0.26, 8),
      lime,
      2.34 * Math.sin(a + 0.63),
      0,
      -2.34 * Math.cos(a + 0.63),
    );
    arrow.rotation.order = "YXZ";
    arrow.rotation.set(0, -a - 0.63, -pi / 2);
    if (!i) {
      const t = tyre.clone();
      t.scale.setScalar(0.56);
      t.rotation.x = pi / 2;
      t.position.y = 0.35;
      base.add(t);
    }
    if (i === 1) {
      for (let j = 0; j < 6; j++)
        cylinder(base, steel, j * 0.16 - 0.4, 0.26, 0, 0.075, 0.68, "z");
    }
    if (i === 2) {
      cylinder(base, steel, 0, 0.46, 0, 0.38, 1.11, "x");
      for (const x of [-0.45, 0.45])
        cylinder(base, gold, x, 0.46, 0, 0.405, 0.08, "x");
    }
    if (i === 3) {
      for (let j = 0; j < 3; j++)
        cylinder(
          base,
          [amber, black, steel][j],
          j * 0.37 - 0.37,
          0.44,
          0,
          0.16,
          0.67,
        );
    }
    if (i === 4) {
      box(base, steel, 0, 0.33, 0, 0.87, 0.42, 0.72);
      for (let j = 0; j < 3; j++)
        cylinder(base, dark, j * 0.24 - 0.24, 0.72, 0, 0.08, 0.48);
    }
  }
  return (p: number) => {
    ring.visible = p >= 78 && p < 93;
    ring.rotation.y = (p - 85) * 0.13;
  };
}
export function createWorld(texture: T.Texture, model: T.Group) {
  const root = new T.Group(),
    tyre = tyreModel(texture);
  const lead = group(root);
  lead.add(tyre);
  const plant = group(root);
  const floor = group(plant);
  box(floor, material(0x191e21, 0.5, 0.48), 11, -1.88, 0, 48, 0.2, 14);
  for (let x = -11; x < 35; x += 3) {
    {
      const z = -5;
      box(floor, dark, x, 2.4, z, 0.18, 8.4, 0.22);
      box(floor, gold, x, -1.14, z, 0.2, 1.2, 0.24);
    }
    box(floor, dark, x, 6.5, 0, 0.22, 0.3, 10.4);
    box(floor, steel, x, -1.77, 0, 0.016, 0.012, 14);
  }
  for (const z of [-5, 5]) {
    box(floor, dark, 11, 6.5, z, 48, 0.26, 0.25);
    for (const v of [-0.08, 0.08])
      box(floor, gold, 11, -1.769, z * 0.56 + v, 48, 0.012, 0.034);
  }
  for (let i = 0; i < 5; i++)
    cylinder(floor, steel, 11, 3.6 + i * 0.24, -4.9, 0.085, 48, "x");
  for (let i = 0; i < 7; i++) {
    const x = i * 4.5;
    cylinder(floor, dark, x, 0.08, -3.6, 0.8, 3.67);
    for (let j = 0; j < 4; j++)
      cylinder(floor, steel, x, j - 0.86, -3.6, 0.83, 0.045);
  }
  weld(floor);
  const pile = group(plant);
  for (let i = 0; i < 12; i++) {
    const x = (i % 4) * 1.24 - 3.8,
      z = Math.floor(i / 4) * 1.23 - 2.38;
    for (let j = 0; j < 1 + rand(i) * 3; j++) {
      const m = mesh(
        pile,
        new T.CylinderGeometry(0.562, 0.562, 0.31, 32, 1, true).rotateX(pi / 2),
        black,
        x,
        -1.59 + j * 0.33,
        z,
      );
      m.rotation.x = pi / 2 + rand(i + j) * 0.18;
      const rim = mesh(
        pile,
        new T.RingGeometry(0.307, 0.563, 40),
        black,
        x,
        m.position.y + 0.155,
        z,
      );
      rim.rotation.copy(m.rotation);
    }
  }
  weld(pile);
  for (const x of [-2, 0, 3, 5, 7, 10, 12, 14, 18, 21])
    shadow(plant, x, -1.746, 0, 5);
  const belt = conveyorSystem(plant, tyre),
    reactor = pyrolysisReactor(plant, model),
    condenser = condensationSystem(plant),
    samples = resourceShowcase(root),
    cycle = circularEconomy(root, tyre);
  const specks = new T.BufferGeometry();
  specks.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from(
        { length: 1200 },
        (_, i) => rand(i) * [55, 7, 5][i % 3] - [8, 3, 2][i % 3],
      ),
      3,
    ),
  );
  const dust = new T.Points(
    specks,
    new T.PointsMaterial({
      color: 0xfff4cb,
      transparent: true,
      opacity: 0.46,
      size: 0.012,
      depthWrite: false,
    }),
  );
  root.add(dust);
  const rim = new T.DirectionalLight(0xd5ecff, 3.65);
  rim.position.set(1, 3, -2);
  root.add(rim);
  const key = new T.DirectionalLight(0xe4efff, 1.58);
  key.position.set(-3, 4, 1.8);
  root.add(key);
  const glint = new T.DirectionalLight(0xffc58b, 0.84);
  glint.position.set(4, 0, 1);
  root.add(glint);
  root.add(new T.HemisphereLight(0xe9f1ff, 0x39414b, 0.38));
  return {
    root,
    update(
      p: number,
      t: number,
      camera: T.PerspectiveCamera,
      w: number,
      h: number,
    ) {
      cameraController(camera, p, w, h);
      plant.visible = (p > 6 && p < 67) || p > 90;
      floor.visible = p >= 8;
      floor.position.y = -6 * (1 - ramp(p, 8, 15));
      pile.scale.setScalar(ramp(p, 6, 15));
      pile.position.y = -1.78 * (1 - pile.scale.y);
      dust.position.y = 0.44 * Math.sin(t * 0.23) + Math.sin(p * 0.15);
      lead.visible = p < 36;
      const feed = ramp(p, 19, 33);
      lead.position.set(
        feed * 8.95,
        -1.12 * ramp(p, 10, 18) + 1.68 * ramp(p, 19, 24),
        0.65 * ramp(p, 8, 16) * (1 - feed),
      );
      lead.scale.setScalar(
        (1.12 - 0.59 * ramp(p, 7, 18)) *
          (1 -
            ramp(
              p,
              processConfig.preparation === "size-reduction" ? 27 : 32,
              processConfig.preparation === "size-reduction" ? 30 : 36,
            )),
      );
      lead.rotation.set(
        -0.16 * (1 - feed),
        -0.53 * (1 - feed) + 0.12 * Math.sin(t * 0.35) * (1 - feed),
        -0.21 * (1 - feed),
      );
      tyre.rotation.z = -t * 0.205 - p * 0.123 - feed * 15;
      if (plant.visible) {
        belt(p);
        reactor(p);
        condenser(p);
      }
      samples(p, t);
      cycle(p);
    },
  };
}
