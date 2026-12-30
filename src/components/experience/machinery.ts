import * as T from "three";
import { processConfig } from "@/config/experience";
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
  pipe,
  weld,
  instances,
} from "./geometry";
export function conveyorSystem(world: T.Group, tyre: T.Group) {
  const base = group(world),
    frame = group(base);
  const shred = processConfig.preparation === "size-reduction";
  for (const z of [-0.57, 0.57]) {
    box(frame, dark, 5, -0.19, z, 8, 0.26, 0.09);
    box(frame, gold, 5, -0.03, z, 8, 0.045, 0.09);
    for (let x = 2; x <= 8; x += 2) {
      box(frame, steel, x, -0.91, z, 0.12, 1.64, 0.12);
      box(frame, dark, x, -1.73, z, 0.32, 0.08, 0.24);
      box(frame, steel, x + 0.45, -0.75, z, 0.08, 1.35, 0.08).rotation.z =
        -0.72;
    }
  }
  box(frame, black, 5, -0.07, 0, 8, 0.13, 1.1);
  const rolls: T.Group[] = [];
  for (let i = 0; i < 14; i++) {
    const x = 1.24 + i * 0.57;
    cylinder(frame, steel, x, -0.2, 0, 0.19, 1.31, "z");
    const hub = group(base, x, -0.2, 0.67);
    cylinder(hub, dark, 0, 0, 0, 0.14, 0.04, "z");
    box(hub, gold, 0, 0, 0.023, 0.18, 0.04, 0.02);
    rolls.push(hub);
  }
  if (shred) {
    for (const z of [-0.63, 0.63]) {
      box(frame, dark, 6.4, 0.61, z, 1.36, 1.15, 0.1);
      for (let j = -2; j <= 2; j++)
        box(frame, steel, 6.4 + 0.19 * j, 0.6, z * 1.12, 0.09, 0.72, 0.08);
      box(frame, gold, 6.4, 1.25, z, 1.48, 0.18, 0.15);
    }
    cylinder(frame, steel, 6.4, 0.65, 0.94, 0.35, 0.54, "z");
    for (let j = 0; j < 5; j++)
      cylinder(frame, dark, 6.4, 0.65, 0.76 + j * 0.09, 0.39, 0.035, "z");
  }
  weld(frame);
  const belt = instances(base, 44, new T.BoxGeometry(0.04, 0.035, 1.04), dark);
  const chips = instances(base, 90, new T.DodecahedronGeometry(0.12), black);
  const wheels = Array.from({ length: 4 }, () => {
    const t = tyre.clone();
    base.add(t);
    t.scale.setScalar(0.51);
    return t;
  });
  return (p: number) => {
    base.visible = p > 16;
    if (!base.visible) return;
    const offset = ramp(p, 22, 37);
    belt((m, i) =>
      m.position.set(1 + (((i * 8) / 44 + offset * 6) % 8), 0.006, 0),
    );
    rolls.forEach((r) => (r.rotation.z = -offset * 30));
    wheels.forEach((t, i) => {
      const x = 5.5 - i * 1.35 + offset * 5;
      t.visible = x < (shred ? 6.25 : 9.1);
      t.position.set(x, 0.535, 0);
      t.rotation.z = -x / 0.51;
    });
    chips((m, i) => {
      const x = 6.55 + ((offset * 5 + rand(i) * 2.8) % 2.8);
      m.position.set(x, 0.08 + 0.22 * rand(i + 33), rand(i - 44) * 0.8);
      m.rotation.set(i, x, i);
      m.scale.setScalar(shred ? 1 : 0);
    });
  };
}
export function pyrolysisReactor(world: T.Group, model: T.Group) {
  const g = group(world, 12),
    frame = group(g);
  g.add(model.clone());
  const shell = material(0xb8babc, 0.88, 0.3),
    core = material(0x352219, 0.4, 0.5);
  shell.transparent = true;
  const skin = group(g);
  // Only the near half opens, leaving the lined vessel behind the bed.
  for (const near of [false, true]) {
    const tube = new T.CylinderGeometry(
      1.16,
      1.16,
      4.68,
      80,
      1,
      true,
      near ? -pi / 2 : pi / 2,
      pi,
    );
    tube.rotateZ(pi / 2);
    mesh(near ? skin : g, tube, near ? shell : core);
  }
  for (let i = 0; i < 13; i++) {
    const ring = mesh(
      skin,
      new T.TorusGeometry(1.165, 0.013, 6, 64),
      shell,
      -2.2 + i * 0.366,
    );
    ring.rotation.y = pi / 2;
  }
  for (const x of [-2.12, 2.12])
    cylinder(frame, dark, x, 0, 0, 1.17, 0.12, "x");
  for (const x of [-1.78, 1.78]) {
    cylinder(frame, steel, x, 1.34, 0, 0.085, 0.55);
    cylinder(frame, dark, x, 1.62, 0, 0.22, 0.12, "z");
    cylinder(frame, steel, x, 1.62, 0.065, 0.184, 0.015, "z");
    box(frame, black, x + 0.04, 1.67, 0.08, 0.023, 0.16, 0.02).rotation.z =
      -0.67;
  }
  for (let i = 0; i < 8; i++) {
    const x = i * 0.5 - 1.7;
    pipe(
      frame,
      steel,
      0.045,
      [x, -1.44, 1.17],
      [x, -1.44, 0.85],
      [x, -1.15, 0.6],
    );
    cylinder(frame, dark, x, -1.28, 0.7, 0.113, 0.34);
  }
  cylinder(frame, steel, 0, -1.44, 1.18, 0.082, 4.15, "x");
  cylinder(frame, dark, 2.98, 0, 0, 0.55, 0.63, "x");
  pipe(frame, steel, 0.24, [3.22, 0, 0], [3.55, 0, 0], [3.55, -1.66, 0]);
  for (let i = 0; i < 4; i++)
    cylinder(frame, dark, 3.55, -0.55 - i * 0.2, 0, 0.3, 0.05);
  weld(frame);
  weld(skin);
  const hatch = group(g, -2.96);
  cylinder(hatch, steel, 0, 0, 0, 0.78, 0.28, "x");
  cylinder(hatch, dark, -0.16, 0, 0, 0.58, 0.08, "x");
  for (let i = 0; i < 8; i++)
    box(hatch, steel, -0.21, 0, 0, 0.05, 1.13, 0.055).rotation.x = (i * pi) / 8;
  const hot = new T.PointLight(0xff600e, 0, 4);
  hot.position.set(0, 0, 0.45);
  g.add(hot);
  const glow = mesh(
    g,
    new T.PlaneGeometry(6.6, 2.65),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { level: { value: 0 } },
      vertexShader:
        "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 v; uniform float level; void main(){float a=max(0.,1.-length((v-.5)*2.));gl_FragColor=vec4(1.,.27,.025,a*a*level);}",
    }),
    0,
    -0.27,
    1.28,
  );
  const rocks = instances(g, 460, new T.DodecahedronGeometry(0.126), black);
  const vapour = instances(g, 230, new T.SphereGeometry(0.025, 5, 4), amber);
  const coils = group(g);
  for (let i = 0; i < 13; i++)
    mesh(
      coils,
      new T.TorusGeometry(0.97, 0.017, 6, 36, pi).rotateZ(-pi / 2),
      amber,
      -1.92 + i * 0.32,
    ).rotation.y = pi / 2;
  weld(coils);
  return (p: number) => {
    g.visible = p > 21;
    if (!g.visible) return;
    hatch.position.x = -3.43 + ramp(p, 35, 39) * 0.52;
    hatch.rotation.x = ramp(p, 35, 40) * pi * 0.5;
    const heat = ramp(p, 38, 46) * (1 - ramp(p, 51, 56));
    shell.opacity = 1 - ramp(p, 39, 43) * (1 - ramp(p, 50, 54));
    skin.visible = shell.opacity > 0.01;
    shell.depthWrite = shell.opacity === 1;
    hot.intensity = heat * 4;
    core.emissive.setRGB(heat * 0.8, heat * 0.135, 0.008);
    glow.material.uniforms.level.value = heat * 1.7;
    coils.visible = heat > 0.16;
    rocks((m, i) => {
      const x = rand(i) * 4.12 - 2.06;
      m.position.set(
        x,
        -0.81 + rand(i + 911) * (0.71 - 0.28 * heat),
        rand(i + 43) * 1.16 - 0.58,
      );
      m.rotation.set(i, p * 0.035, i * 3);
      m.scale.setScalar(0.6 + rand(i + 90));
    });
    vapour((m, i) => {
      const u = (rand(i) + p * 0.12) % 1;
      m.position.set(
        (rand(i + 121) * 4 - 2) * (1 - u * u),
        -0.43 + u * 1.66,
        rand(i + 230) - 0.5,
      );
      m.scale.setScalar(heat * (0.45 + rand(i) * 1.2));
    });
  };
}
export function condensationSystem(world: T.Group) {
  const g = group(world),
    fixed = group(g);
  const conduit = material(0xabbdca, 0.74, 0.19);
  conduit.transparent = true;
  conduit.depthWrite = false;
  const path = pipe(
    g,
    conduit,
    0.166,
    [12, 1.08, 0],
    [12, 2.28, 0],
    [12.34, 2.58, 0],
    [16.9, 2.58, 0],
    [17.4, 2.29, 0],
    [17.4, 1.89, 0],
  );
  for (let i = 0; i < 9; i++)
    cylinder(fixed, steel, 12.64 + i * 0.48, 2.58, 0, 0.212, 0.06, "x");
  cylinder(fixed, dark, 17.4, 0.32, 0, 0.83, 3.04);
  for (const y of [-1.2, -1, 0.05, 1.7, 1.86])
    cylinder(fixed, steel, 17.4, y, 0, 0.885, 0.1);
  const helix = Array.from(
    { length: 120 },
    (_, i) =>
      new T.Vector3(
        17.4 + 0.89 * Math.cos(i * 0.42),
        1.6 - i * 0.021,
        0.89 * Math.sin(i * 0.42),
      ),
  );
  mesh(
    fixed,
    new T.TubeGeometry(new T.CatmullRomCurve3(helix), 240, 0.088, 10),
    steel,
  );
  pipe(
    fixed,
    steel,
    0.106,
    [17.4, 1.95, 0],
    [17.4, 2.41, 0],
    [17.8, 2.58, 0],
    [20.3, 2.58, 0],
    [20.65, 2.32, 0],
    [20.65, 1.77, 0],
  );
  for (const x of [17.4, 20.65]) {
    for (const s of [-1, 1])
      box(fixed, dark, x + s * 0.62, -1.42, 0.15, 0.16, 0.72, 0.16);
    for (const y of [-1.12, 1.7]) cylinder(fixed, steel, x, y, 0, 1, 0.16);
  }
  const glass = material(0xcdd6d9, 0.47, 0.16);
  glass.transparent = true;
  glass.opacity = 0.24;
  glass.depthWrite = false;
  cylinder(g, glass, 20.65, 0.32, 0, 0.96, 2.8);
  for (const y of [-0.91, 0.31, 1.55])
    cylinder(fixed, steel, 20.65, y, 0, 0.99, 0.055);
  for (let i = 0; i < 13; i++)
    box(
      fixed,
      steel,
      20.65,
      -0.87 + i * 0.19,
      0.985,
      i % 3 ? 0.12 : 0.25,
      0.02,
      0.02,
    );
  weld(fixed);
  const liquid = material(0x8b3907, 0.15, 0.19);
  liquid.emissive.setHex(0x642403);
  const oil = cylinder(g, liquid, 20.65, 0, 0, 0.94, 1);
  const drops = instances(g, 125, new T.SphereGeometry(0.037, 6, 5), amber);
  return (p: number) => {
    g.visible = p > 30;
    if (!g.visible) return;
    const fill = ramp(p, 55, 65);
    conduit.opacity = 1 - ramp(p, 49, 52) * (1 - ramp(p, 60, 65)) * 0.82;
    oil.scale.y = 0.015 + 2.23 * fill;
    oil.position.y = -1.04 + oil.scale.y * 0.5;
    drops((m, i) => {
      const u = (p * 0.16 + rand(i)) % 1;
      if (i < 90)
        m.position
          .copy(path.getPointAt(u))
          .addScalar(0.08 * (rand(i + 902) - 0.5));
      else
        m.position.set(
          20.65 + rand(i) * 0.12,
          1.7 - u * (2.74 - oil.scale.y),
          0.04,
        );
      m.scale
        .set(1, i < 90 ? 1 : 2, 1)
        .multiplyScalar(
          ramp(p, i < 90 ? 49 : 55, i < 90 ? 51 : 57) * (1 - ramp(p, 64, 66)),
        );
    });
  };
}
