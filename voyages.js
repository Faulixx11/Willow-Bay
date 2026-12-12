"use strict";

globalThis.makeVoyages = function makeVoyages(scene) {
  const T = globalThis.THREE;
  const group = new T.Group();
  group.visible = false;
  scene.add(group);
  const tau = Math.PI * 2;
  const shapes = {
    rock: new T.DodecahedronGeometry(1),
    bead: new T.IcosahedronGeometry(1, 1),
    slab: new T.BoxGeometry(),
    disc: new T.CylinderGeometry(1, 1, 1, 64),
    cone: new T.ConeGeometry(1, 1, 9),
    jewel: new T.OctahedronGeometry(1),
  };
  const surface = new T.MeshStandardMaterial({
    roughness: 0.88,
    flatShading: true,
  });
  const glint = new T.MeshBasicMaterial({ color: 0xfff1a8 });

  // One draw per geometry, including the small foam flecks and distant islets.
  function batch(parent, draw) {
    const bins = new Map(),
      pose = new T.Object3D();
    function put(shape, color, x, y, z, w, h, d, tilt = 0, yaw = 0) {
      pose.position.set(x, y, z);
      pose.scale.set(w, h, d);
      pose.rotation.set(0, yaw, tilt, "YXZ");
      pose.updateMatrix();
      if (!bins.has(shape)) bins.set(shape, []);
      bins.get(shape).push([pose.matrix.clone(), new T.Color(color)]);
    }
    draw(put);
    for (const [shape, parts] of bins) {
      const mesh = new T.InstancedMesh(shapes[shape], surface, parts.length);
      parts.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color);
      });
      mesh.receiveShadow = true;
      mesh.castShadow = shape !== "disc";
      parent.add(mesh);
    }
  }

  // Coral fans, honey-coloured sea stacks and silver firs have separate silhouettes.
  const landscapes = [
    [0xecd99d, 0x54d8cc, 0x208faa, 0xee786d, 0xffad6a, 0xa1849c],
    [0xf2bc68, 0x67c4cd, 0x456fa0, 0xd27535, 0xffd25c, 0x905848],
    [0x8bc89c, 0x73afae, 0x386888, 0x2d6769, 0x6da890, 0x727893],
  ].map(([soil, lagoon, deep, accent, light, stone], region) => {
    const island = new T.Group();
    group.add(island);
    let seed = 924 + region;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    batch(island, (put) => {
      put("disc", deep, 0, -0.75, 0, 85, 0.1, 85);
      put("disc", lagoon, 0, -0.7, 0, 15, 0.1, 15);
      put("disc", 0xcefff0, 0, -0.65, 0, 11.6, 0.1, 11.6);
      put("disc", soil, 0, -0.4, 0, 11.25, 0.8, 11.25);
      for (let i = 0; i < 180; i++) {
        const a = random() * tau,
          r = 11.3 + random() * 18;
        put(
          "slab",
          0xb5edf2,
          Math.sin(a) * r,
          r < 15 ? -0.635 : -0.685,
          Math.cos(a) * r,
          0.14 + random() * 0.8,
          0.01,
          0.065,
          0,
          a,
        );
      }
      for (let i = 0; i < 115; i++) {
        const a = random() * tau,
          r = Math.sqrt(random()) * 10.96;
        put(
          "rock",
          i % 3 ? light : 0xffedc2,
          Math.sin(a) * r,
          -0.012,
          Math.cos(a) * r,
          random() * 0.18 + 0.05,
          0.036,
          0.075,
          0,
          a,
        );
      }
      for (let j = 0; j < 20; j++) {
        const a = (tau * j) / 20,
          x = 3.4 * Math.cos(a),
          z = 3.4 * Math.sin(a);
        put(
          "slab",
          j % 2 ? light : 0xfff2d5,
          x,
          0.012,
          z,
          0.27,
          0.02,
          0.85,
          0,
          -a,
        );
        for (let i = 0; i < 3; i++) {
          const r = 5 + random() * 4,
            px = r * Math.cos(a),
            pz = r * Math.sin(a);
          if (Math.abs(px) < 1.9 && pz > 0) continue;
          for (let k = -1; k <= 1; k++)
            put(
              region === 1 ? "jewel" : "bead",
              k === 0 ? accent : light,
              px + k * 0.14,
              0.1,
              pz,
              0.11,
              0.16 + random() * 0.22,
              0.09,
              -k * 0.5,
              a,
            );
        }
      }
      for (let i = 0; i < 42; i++) {
        const a = 0.35 + ((tau - 0.7) * i) / 42;
        const r = i % 3 ? 11.5 + random() * 2 : 18 + random() * 7;
        const x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        const h = (1.7 + random() * 2.9) * (z > 0 && r < 15 ? 0.34 : 1);
        put("rock", stone, x, -0.4, z, 1.25, 0.88, 1.22, 0, a);
        if (region === 0) {
          for (let j = -2; j <= 2; j++) {
            const length = h * (1 - 0.11 * Math.abs(j)),
              dx = j * 0.21;
            const color = j % 2 ? light : accent;
            put(
              "bead",
              color,
              x + dx,
              length * 0.42,
              z,
              0.19,
              length * 0.55,
              0.21,
              -dx,
            );
            put(
              "bead",
              0xffd2b2,
              x + dx * (1 + length * 0.45),
              length * 0.86,
              z,
              0.16,
              0.21,
              0.16,
            );
          }
        } else if (region === 1) {
          for (let j = 0; j < 3; j++) {
            put(
              "rock",
              [stone, accent, light][j],
              x,
              h * (0.1 + j * 0.27),
              z,
              1.18 - j * 0.18,
              h * 0.32,
              1.15 - j * 0.2,
              0.08 * j,
              a,
            );
          }
          put("jewel", 0xffac20, x, h * 0.95, z, 0.38, h * 0.42, 0.38, 0.25);
        } else {
          put("slab", 0x76565b, x, h * 0.28, z, 0.29, h * 0.66, 0.29);
          for (let j = 0; j < 3; j++) {
            const rad = 1.29 - j * 0.29;
            put(
              "cone",
              j === 2 ? light : accent,
              x,
              h * (0.55 + j * 0.25),
              z,
              rad,
              h * 0.72,
              rad,
              0,
              a,
            );
          }
        }
      }
    });
    return island;
  });

  batch(group, (put) => {
    for (let i = 0; i < 12; i++)
      put(
        "slab",
        i % 2 ? 0xbf8156 : 0xdfa970,
        0,
        -0.04,
        7 + i * 0.53,
        2.5,
        0.12,
        0.51,
      );
    for (const sign of [-1, 1]) {
      put("slab", 0x824942, sign * 1.23, 0.4, 7.1, 0.23, 0.86, 0.23);
      put("bead", 0xffdb77, sign * 1.23, 1, 7.1, 0.21, 0.3, 0.21);
      put("cone", 0x376179, sign * 1.23, 1.27, 7.1, 0.3, 0.26, 0.3);
    }
  });
  const points = [
    [-5, 4],
    [4, 5],
    [-7, -1],
    [1, -1],
    [6, -4],
    [-3, -7],
  ].map(([x, z], i) => {
    const model = new T.Group();
    model.position.set(x, 0, z);
    group.add(model);
    const sparkle = new T.Mesh(shapes.jewel, glint);
    sparkle.scale.set(0.09, 0.2, 0.09);
    sparkle.position.y = 1;
    model.add(sparkle);
    batch(model, (put) => {
      put("rock", 0x896a62, 0, 0.06, 0, 0.49, 0.12, 0.44);
      const color = [
        0xff586c, 0x2cedcc, 0xa595f5, 0xffac36, 0x59baff, 0xf880b2,
      ][i];
      for (let j = 0; j <= i + 2; j++) {
        const angle = (j * tau) / (i + 3);
        put(
          i % 2 ? "jewel" : "bead",
          color,
          Math.sin(angle) * 0.23,
          0.32,
          Math.cos(angle) * 0.23,
          0.19,
          0.31,
          0.15,
          0.72,
          angle - Math.PI / 2,
        );
      }
      put("bead", 0xffefc9, 0, 0.45, 0, 0.2, 0.2, 0.2);
    });
    return { x, z, model };
  });
  function show(index) {
    landscapes.forEach((island, i) => {
      island.visible = i === index;
    });
  }
  function update(t) {
    if (!group.visible) return;
    points.forEach(({ model }, i) => {
      model.children[0].position.y = 0.98 + Math.sin(t * 3 + i) * 0.11;
    });
  }
  show(0);
  return { group, show, points, update };
};
