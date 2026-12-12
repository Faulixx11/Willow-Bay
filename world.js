// Willow Bay | Small, deterministic geometry kit. Static scenery is batched per primitive.
window.makeWorld = function makeWorld(scene) {
  const T = THREE,
    PI = Math.PI,
    TAU = 2 * PI;
  let seed = 3279;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (list) => list[Math.floor(rand() * list.length)];
  // Calendar changes the colours only. Never consume a different number
  // of random values per season: old gardens must keep their clearings.
  const season = Math.floor(((new Date().getMonth() + 1) % 12) / 3);
  const ground = [
    [0xd6eae8, 0x9ccac6, 0xc6e8df],
    [0xadcf70, 0x83bc61, 0xcfda83],
    [0x93c461, 0x6ab664, 0xd5d778],
    [0xd8bc6d, 0xb19d52, 0xe9ca81],
  ][season];
  const leaves = [
    [0x398278, 0x70aea1, 0xd6eeeb],
    [0x689e58, 0x91c351, 0xbadb63],
    [0x207669, 0x43a778, 0x81c25b],
    [0xb65343, 0xe5873c, 0xffc652],
  ][season];
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    if (parent) parent.add(g);
    return g;
  }
  const outside = group(scene),
    inside = group(scene);
  inside.visible = false;
  const village = group(outside),
    cabin = group(inside);
  const blocks = [],
    spots = [];
  const block = (x, z, r) => blocks.push({ x, z, r });
  const spot = (type, x, z) => spots.push({ type, x, z });
  const shapes = {
    box: new T.BoxGeometry(),
    round: new T.IcosahedronGeometry(1, 1),
    rock: new T.DodecahedronGeometry(1, 0),
    tube: new T.CylinderGeometry(1, 1, 1, 12),
    cone: new T.ConeGeometry(1, 1, 12),
    pot: new T.CylinderGeometry(1, 0.73, 1, 12),
    roof: new T.CylinderGeometry(0.56, 1, 1, 4, 1, false, PI / 4),
    spire: new T.CylinderGeometry(0.78, 1, 1, 20),
    ring: new T.TorusGeometry(1, 0.095, 6, 24),
    disc: new T.CircleGeometry(1, 20),
  };
  const materials = new Map();
  const clock = { value: 0 },
    wind = { value: 1 };
  function material(color, style) {
    const key = color + ":" + style;
    if (materials.has(key)) return materials.get(key);
    const m =
      style === "glow"
        ? new T.MeshBasicMaterial({ color })
        : style === "shade"
          ? new T.MeshBasicMaterial({
              color,
              transparent: true,
              opacity: 0.14,
              depthWrite: false,
            })
          : new T.MeshStandardMaterial({
              color,
              roughness: 0.88,
              flatShading: true,
            });
    if (style === "leaf") {
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uBayTime = clock;
        shader.uniforms.uBayWind = wind;
        shader.vertexShader =
          "uniform float uBayTime, uBayWind;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n#ifdef USE_INSTANCING\n transformed.x += .048 * uBayWind * (position.y + 1.) * sin(uBayTime * 1.65 + instanceMatrix[3].x);\n#endif",
          );
      };
      m.customProgramCacheKey = () => "bay-wind";
    }
    materials.set(key, m);
    return m;
  }
  function part(g, shape, color, x, y, z, sx, sy, sz, style = "") {
    const m = new T.Mesh(shapes[shape], material(color, style));
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.castShadow = !style || style === "leaf";
    m.receiveShadow = style !== "glow";
    m.userData = { shape, style };
    g.add(m);
    return m;
  }
  const box = (g, c, ...p) => part(g, "box", c, ...p);
  const orb = (g, c, ...p) => part(g, "round", c, ...p);
  const tube = (g, c, x, y, z, r, h, style) =>
    part(g, "tube", c, x, y, z, r, h, r, style);
  const shade = (g, x, z, a, b) => {
    part(g, "disc", 0x233d34, x, 0.047, z, a, b, 1, "shade").rotation.x =
      -PI / 2;
  };
  function batch(g) {
    g.updateMatrixWorld(true);
    const buckets = new Map();
    g.traverse((o) => {
      if (!o.isMesh) return;
      const key = o.userData.shape + ":" + o.userData.style;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(o);
    });
    g.clear();
    for (const list of buckets.values()) {
      const first = list[0];
      const inst = new T.InstancedMesh(
        first.geometry,
        material(0xffffff, first.userData.style),
        list.length,
      );
      list.forEach((o, i) => {
        inst.setMatrixAt(i, o.matrixWorld);
        inst.setColorAt(i, o.material.color);
      });
      inst.castShadow = first.castShadow;
      inst.receiveShadow = first.receiveShadow;
      g.add(inst);
    }
  }
  // Nested contours keep beach, foam and shoals aligned. The shore never cuts into playable ground.
  function contour(radius, angle) {
    return (
      radius +
      0.42 * Math.sin(angle * 7) +
      0.22 * Math.cos(angle * 13) +
      0.15 * Math.sin(angle * 17)
    );
  }
  function band(inner, outer, h1, h2, c1, c2) {
    const vertices = [],
      colors = [],
      triangles = [];
    for (let i = 0; i <= 192; i++) {
      const a = (i * TAU) / 192;
      for (const r of [inner, outer]) {
        const d = r ? contour(r, a) : 0;
        vertices.push(d * Math.sin(a), r === inner ? h1 : h2, d * Math.cos(a));
        colors.push(...new T.Color(r === inner ? c1 : c2).toArray());
      }
      const k = i * 2;
      if (i) triangles.push(k - 2, k - 1, k, k, k - 1, k + 1);
    }
    const geo = new T.BufferGeometry();
    geo.setIndex(triangles);
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mesh = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }),
    );
    mesh.receiveShadow = true;
    outside.add(mesh);
    return mesh;
  }
  band(0, 20.2, 0, 0, ground[0], ground[1]);
  band(20.2, 20.8, 0, -0.02, ground[1], ground[2]);
  band(20.8, 24.9, -0.02, -0.03, 0xf6da94, 0xffe6ad);
  band(24.9, 25.8, -0.03, -0.17, 0xe9c389, 0xe4be80);
  const foam = band(25.3, 26.2, -0.09, -0.12, 0xfffbe0, 0xaaf2e4);
  const lagoon = band(25.8, 31, -0.13, -0.18, 0x8be4d2, 0x4dc5c7);
  const sea = band(31, 47, -0.18, -0.21, 0x4dc5c7, 0x309db9);
  // Tide lines follow the nested shoreline contours, not the camera.
  for (const patch of [lagoon, sea]) {
    patch.material.onBeforeCompile = (shader) => {
      shader.uniforms.uBayTime = clock;
      shader.vertexShader =
        "varying vec2 vSea;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvSea = position.xz;",
        );
      shader.fragmentShader =
        "varying vec2 vSea; uniform float uBayTime;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
          #include <color_fragment>
          float tide = length(vSea) * 4.1 + uBayTime * 1.4;
          float curl = sin(vSea.x * 2.2 + uBayTime) + sin(vSea.y * 1.7);
          float crest = smoothstep(.83, .99, sin(tide + curl * .62));
          float fade = 1. - smoothstep(26., 39., length(vSea));
          diffuseColor.rgb += vec3(.24,.26,.23) * crest * fade * (.55 + .22 * curl);
        `,
        );
    };
    patch.material.customProgramCacheKey = () => "bay-shallows";
  }
  band(47, 150, -0.21, -0.3, 0x309db9, 0x416e97);
  const ripples = group(outside);
  for (let i = 0; i < 430; i++) {
    const a = rand() * TAU,
      r = 26 + rand() * 33;
    orb(
      ripples,
      pick([0xb0f2e7, 0x73dfd8, 0xe0ffff]),
      Math.sin(a) * r,
      -0.075,
      Math.cos(a) * r,
      0.14 + rand() * 0.75,
      0.012,
      0.04 + rand() * 0.06,
    );
  }
  batch(ripples);
  const timber = 0x8e573d,
    plank = 0xd89556,
    cream = 0xffedc4,
    ink = 0x31535a,
    teal = 0x2d9996,
    red = 0xdf5942,
    gold = 0xffba39;
  function tree(g, x, z, scale, kind) {
    const t = group(g, x, 0, z);
    t.scale.setScalar(scale);
    t.rotation.y = rand() * TAU;
    shade(g, x, z, 1.34 * scale, 1.08 * scale);
    part(t, "spire", timber, 0, 0.94, 0, 0.24, 1.96, 0.24);
    if (kind === "pine") {
      for (let k = 0; k < 3; k++) {
        const r = 1.23 - 0.21 * k;
        part(
          t,
          "cone",
          (season === 0
            ? [0x306c68, 0x519983, 0xc6e4de]
            : [0x2d7963, 0x41996a, 0x63ac6e])[k],
          0,
          1.95 + k * 0.83,
          0,
          r,
          2.15,
          r,
          "leaf",
        );
      }
    } else {
      let palette =
        kind === "bloom"
          ? [0xe67786, 0xff9f9e, 0xffc7ad]
          : pick([
              [0x438957, 0x69ae52, 0x90c958],
              [0x358a67, 0x4fad70, 0x94cc60],
              [0x70a34d, 0x94bd47, 0xb9d852],
            ]);
      if (season === 0 || (season === 3 && kind !== "fruit")) palette = leaves;
      for (let k = 0; k < 5; k++) {
        const a = (k * TAU) / 5;
        orb(
          t,
          palette[k % 2],
          0.67 * Math.cos(a),
          2.14 + 0.26 * rand(),
          0.67 * Math.sin(a),
          0.98,
          1.04,
          0.98,
          "leaf",
        );
        if (kind === "fruit")
          orb(
            t,
            red,
            1.48 * Math.cos(a),
            2.06,
            1.48 * Math.sin(a),
            0.2,
            0.22,
            0.2,
          );
      }
      orb(t, palette[2], 0, 3.06, 0, 1.19, 1.02, 1.2, "leaf");
      if (kind === "oak") {
        // Arched boughs and slender curtains of leaves on mature willows.
        for (let j = 0; j < 17; j++) {
          const a = (j * TAU) / 17,
            x = Math.sin(a),
            z = Math.cos(a);
          const h = 0.75 + 0.29 * Math.sin(8 * a);
          orb(
            t,
            leaves[1 + (j % 2)],
            x * 1.29,
            2.87,
            z * 1.29,
            0.45,
            0.57,
            0.47,
            "leaf",
          );
          orb(
            t,
            leaves[j % 3],
            x * 1.58,
            2.94 - h,
            z * 1.58,
            0.22,
            h,
            0.22,
            "leaf",
          );
        }
      }
    }
  }
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16,
      r = 41 + rand() * 13,
      x = r * Math.cos(a),
      z = r * Math.sin(a);
    const h = 1.6 + rand() * 4;
    orb(village, 0x7daca3, x, -1.6, z, 5, h, 5);
    orb(village, 0x79b27b, x, -0.72, z, 4.4, h * 0.9, 4.4);
    for (let n = -1; n <= 1; n++)
      tree(village, x + n * 1.5, z, 0.6 + h * 0.18, "pine");
  }
  function path(x, z, endX, endZ, width) {
    const dist = Math.hypot(endX - x, endZ - z);
    const road = box(
      village,
      0xe6bf80,
      (x + endX) / 2,
      0.006,
      (z + endZ) / 2,
      width,
      0.015,
      dist + 0.12,
    );
    road.rotation.y = Math.atan2(endX - x, endZ - z);
    for (let i = 0; i < dist * 1.4; i++) {
      const u = i / (dist * 1.4);
      const side = (i % 2 ? 0.5 : -0.5) * width;
      orb(
        village,
        pick([0xe6bf80, 0xf0cd91]),
        x + (endX - x) * u + (side * (endZ - z)) / dist,
        0.018,
        z + (endZ - z) * u - (side * (endX - x)) / dist,
        0.13 + 0.22 * rand(),
        0.018,
        0.19,
      );
    }
  }
  path(0, -10, 0, 22, 2.15);
  path(-6, -1.8, 6, -1.8, 2.25);
  path(0, 3, -5, 5, 1.45);
  path(1, -8, 13, -11, 1.65);
  tube(village, 0xb78a60, 0, 0.009, 0, 3.84, 0.026);
  tube(village, 0xf4d098, 0, 0.022, 0, 3.61, 0.016);
  // Two-colour compass mosaic made from flat triangles in a single draw.
  const rose = new T.BufferGeometry(),
    tile = [],
    pigments = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      reach = i % 2 ? 1.42 : 2.12;
    for (const side of [-1, 1]) {
      const b = a + (side * PI) / 8;
      tile.push(
        0,
        0.035,
        0,
        Math.sin(b) * 0.58,
        0.035,
        -Math.cos(b) * 0.58,
        Math.sin(a) * reach,
        0.035,
        -Math.cos(a) * reach,
      );
      const color = new T.Color(side > 0 ? cream : i === 0 ? red : 0x559895);
      for (let j = 0; j < 3; j++) pigments.push(...color.toArray());
    }
  }
  rose.setAttribute("position", new T.Float32BufferAttribute(tile, 3));
  rose.setAttribute("color", new T.Float32BufferAttribute(pigments, 3));
  rose.computeVertexNormals();
  const mosaic = new T.Mesh(
    rose,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  mosaic.receiveShadow = true;
  outside.add(mosaic);
  tube(village, timber, 0, 0.037, 0, 0.29, 0.006);
  tube(village, gold, 0, 0.042, 0, 0.225, 0.005);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU;
    box(
      village,
      pick([0xd58d67, 0xc07d61, 0xe9aa72]),
      3.72 * Math.sin(a),
      0.03,
      3.72 * Math.cos(a),
      0.585,
      0.035,
      0.29,
    ).rotation.y = a;
  }
  function windowBox(g, x, y, z) {
    box(g, timber, x, y, z, 1.02, 1.19, 0.16);
    box(g, 0xffdc83, x, y, z + 0.1, 0.82, 0.97, 0.06, "glow");
    box(g, cream, x, y, z + 0.15, 0.065, 1.04, 0.05);
    box(g, cream, x, y, z + 0.15, 0.88, 0.065, 0.05);
    box(g, plank, x, y - 0.64, z + 0.09, 1.24, 0.16, 0.4);
    for (let j = -1; j <= 1; j++)
      orb(g, 0x5ca558, x + j * 0.33, y - 0.54, z + 0.24, 0.23, 0.18, 0.18);
    for (let j = -1; j <= 1; j++)
      orb(
        g,
        pick([red, cream, gold]),
        x + j * 0.33,
        y - 0.4,
        z + 0.25,
        0.1,
        0.1,
        0.095,
      );
  }
  const sites = [];
  function cottage(x, z, roof, wall, kind) {
    // Keep planned building footprints visible before each opening.
    const building = group(outside),
      lot = group(outside);
    const house = group(building, x, 0, z);
    shade(building, x, z, 3.53, 2.68);
    box(lot, 0xd7b389, x, 0.07, z, 5.9, 0.13, 3.8);
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) {
        tube(lot, timber, x + i * 2.88, 0.4, z + j * 1.82, 0.11, 0.85);
        orb(lot, cream, x + i * 2.88, 0.87, z + j * 1.82, 0.13, 0.09, 0.13);
      }
      box(lot, timber, x, 0.52, z + i * 1.82, 5.8, 0.1, 0.1);
      box(lot, timber, x + i * 2.88, 0.52, z, 0.1, 0.1, 3.65);
      box(lot, plank, x - 1.6, 0.23, z + i * 0.16, 2.4, 0.19, 0.26);
    }
    for (let i = 0; i < 5; i++) {
      const sign = box(
        lot,
        i % 2 ? roof : cream,
        x + i * 0.38 - 0.76,
        0.55,
        z + 1.91,
        0.39,
        0.42,
        0.04,
      );
      sign.rotation.z = 0.15;
    }
    sites.push({
      building,
      lot,
      unlock: { home: 3, shop: 2, archive: 1 }[kind],
    });
    batch(lot);
    lot.visible = false;
    for (const dx of [-1.46, 0, 1.46]) block(x + dx, z, 1.96);
    box(house, 0x957769, 0, 0.23, 0, 5, 0.47, 3.8);
    box(house, wall, 0, 1.58, 0, 4.8, 2.64, 3.6);
    for (const side of [-1, 1]) {
      box(house, timber, side * 2.34, 1.54, 1.79, 0.19, 2.78, 0.23);
      box(house, timber, side * 2.34, 1.54, -1.79, 0.19, 2.78, 0.23);
      windowBox(house, 1.54 * side, 1.52, 1.85);
      const pane = group(house, side * 2.4, 0, 0);
      pane.rotation.y = (side * PI) / 2;
      windowBox(pane, 0, 1.5, 0);
    }
    box(house, timber, 0, 1.17, 1.89, 1.51, 2.28, 0.21);
    box(
      house,
      kind === "home" ? teal : 0xb5673d,
      0,
      1.12,
      2.02,
      1.23,
      2.1,
      0.14,
    );
    for (let j = -2; j <= 2; j++)
      box(house, 0x663e34, j * 0.24, 0.82, 2.098, 0.017, 1.38, 0.02);
    tube(house, 0xffda88, 0, 1.66, 2.119, 0.27, 0.075, "glow").rotation.x =
      PI / 2;
    part(house, "ring", cream, 0, 1.66, 2.17, 0.31, 0.31, 0.31);
    orb(house, gold, 0.42, 0.93, 2.14, 0.1, 0.1, 0.1);
    box(house, plank, 0, 0.073, 2.23, 1.94, 0.15, 0.68);
    box(house, timber, 0, 2.84, 0, 5.57, 0.23, 4.47);
    for (let n = 0; n < 4; n++) {
      part(
        house,
        "roof",
        roof,
        0,
        3.09 + n * 0.375,
        0,
        4.13 - n * 0.405,
        0.51,
        3.36 - n * 0.52,
      );
    }
    box(house, roof, 0, 4.49, 0, 2.43, 0.29, 1.36);
    box(house, 0xbf7251, 1.62, 4.21, -0.48, 0.63, 1.48, 0.68);
    box(house, cream, 1.62, 4.92, -0.48, 0.81, 0.22, 0.81);
    if (kind === "shop") {
      for (let n = -4; n <= 4; n++) {
        const stripe = n % 2 ? cream : red;
        box(house, stripe, n * 0.56, 2.63, 2.32, 0.56, 0.12, 1.31).rotation.x =
          0.27;
        orb(house, stripe, n * 0.56, 2.4, 2.96, 0.28, 0.24, 0.09);
      }
      for (const side of [-1, 1]) {
        box(house, timber, side * 1.71, 0.35, 2.58, 1.24, 0.68, 0.68);
        for (let n = 0; n < 7; n++)
          orb(
            house,
            side === 1 ? gold : red,
            side * 1.71 + ((n % 4) - 1.5) * 0.27,
            0.77,
            2.43 + Math.floor(n / 4) * 0.3,
            0.17,
            0.16,
            0.17,
          );
      }
    } else if (kind === "archive") {
      box(house, cream, 0, 4.71, 0, 1.54, 1.77, 1.32);
      tube(house, ink, 0, 4.93, 0.69, 0.56, 0.11).rotation.x = PI / 2;
      tube(house, cream, 0, 4.93, 0.77, 0.48, 0.09).rotation.x = PI / 2;
      box(house, ink, 0.12, 4.94, 0.83, 0.31, 0.05, 0.06);
      box(house, ink, 0, 5.09, 0.83, 0.05, 0.35, 0.06);
      part(house, "cone", roof, 0, 6.04, 0, 1.43, 1.21, 1.32);
      orb(house, gold, 0, 6.69, 0, 0.14, 0.18, 0.14);
    } else {
      box(house, timber, -2.63, 0.68, 2.73, 0.15, 1.25, 0.15);
      box(house, red, -2.63, 1.26, 2.73, 0.57, 0.42, 0.62);
      box(house, cream, -2.63, 1.29, 3.05, 0.36, 0.06, 0.04);
    }
  }
  cottage(-6, -4.7, 0xcf5c40, 0xffe2a8, "home");
  cottage(6, -4.7, 0x327e83, 0xffd271, "shop");
  cottage(0, -12, 0x5577a0, cream, "archive");
  for (const site of sites) batch(site.building);
  spot("home", -6, -1.6);
  spot("shop", 6, -1.5);
  spot("archive", 0, -9);

  const tower = group(village, 13, 0, -13.1);
  block(13, -13.1, 1.57);
  spot("beacon", 13, -11);
  for (let k = 0; k < 4; k++) {
    const r = 1.61 * 0.78 ** k;
    part(tower, "spire", k % 2 ? red : cream, 0, 0.8 + 1.58 * k, 0, r, 1.6, r);
  }
  tube(tower, ink, 0, 6.26, 0, 1.42, 0.24);
  tube(tower, 0x7dbdc2, 0, 6.98, 0, 0.78, 1.3);
  for (let k = 0; k < 10; k++) {
    const a = (k * TAU) / 10;
    tube(tower, ink, Math.cos(a) * 1.32, 6.64, Math.sin(a) * 1.32, 0.045, 0.78);
    tube(tower, ink, Math.cos(a) * 0.83, 7, Math.sin(a) * 0.83, 0.052, 1.38);
  }
  part(tower, "ring", ink, 0, 7, 0, 1.34, 1.34, 0.6).rotation.x = PI / 2;
  part(tower, "cone", red, 0, 8.04, 0, 1.22, 1.16, 1.22);
  orb(tower, gold, 0, 8.7, 0, 0.16, 0.22, 0.16);
  box(tower, ink, 0, 0.91, 1.45, 0.92, 1.8, 0.25);
  const beaconLight = group(outside, 13, 7, -13.1);
  tube(beaconLight, 0xffec94, 0, 0, 0, 0.806, 1.19, "glow");
  const sweep = new T.Mesh(
    new T.CylinderGeometry(0.42, 2.45, 16, 24, 1, true),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      color: 0xffeaaa,
      blending: T.AdditiveBlending,
      opacity: 0.12,
    }),
  );
  sweep.rotation.x = -PI / 2;
  sweep.position.z = 8;
  beaconLight.add(sweep);
  beaconLight.visible = false;
  const pier = group(village, 0, 0, 22.75);
  for (let i = 0; i < 17; i++) {
    box(
      pier,
      pick([0xae7247, 0xca8854, 0xd99c61]),
      0,
      0.015,
      i * 0.45,
      3.28,
      0.15,
      0.434,
    );
    if (!(i % 4))
      for (const side of [-1, 1]) {
        tube(pier, timber, side * 1.56, 0.19, i * 0.45, 0.16, 1);
        tube(pier, cream, side * 1.56, 0.52, i * 0.45, 0.17, 0.15);
        tube(pier, plank, side * 1.56, 0.72, i * 0.45, 0.13, 0.04);
      }
  }
  spot("fish", 0, 23);
  const ferry = group(outside, 3.45, 0, 27.1);
  part(ferry, "pot", teal, 0, 0.23, 0, 1.32, 0.94, 3.03);
  tube(ferry, cream, 0, 0.72, 0, 1.37, 0.16).scale.z = 3.06;
  box(ferry, cream, 0, 1.38, -0.46, 1.98, 1.34, 2.67);
  box(ferry, red, 0, 2.1, -0.46, 2.26, 0.18, 2.92);
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++)
      box(ferry, ink, side, 1.55, -1.32 + k * 0.84, 0.08, 0.68, 0.68);
    box(ferry, ink, side * 0.45, 1.55, 0.9, 0.74, 0.66, 0.08);
    part(ferry, "ring", red, side * 1.16, 0.8, 0.17, 0.38, 0.38, 1).rotation.y =
      PI / 2;
  }
  tube(ferry, ink, 0, 2.47, -1.17, 0.28, 0.79);
  tube(ferry, red, 0, 2.66, -1.17, 0.295, 0.2);

  function bloom(g, x, y, z, color, size) {
    const f = group(g, x, y, z);
    f.scale.setScalar(size);
    tube(f, 0x468f50, 0, 0.17, 0, 0.028, 0.34);
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      orb(
        f,
        color,
        0.118 * Math.sin(a),
        0.37 + 0.081 * Math.cos(a),
        0.082 * Math.cos(a),
        0.096,
        0.09,
        0.09,
        "leaf",
      );
    }
    orb(f, gold, 0, 0.395, 0.06, 0.09, 0.09, 0.09);
  }

  const forest = [];
  for (let n = 0; n < 270; n++) {
    const angle = rand() * TAU,
      r = 10 + rand() * 9.5;
    const x = Math.sin(angle) * r,
      z = Math.cos(angle) * r;
    if (
      Math.abs(x) < 3.6 ||
      (x > 0 && z < -6 && z > -14) ||
      (z < -2 && z > -10 && Math.abs(x) < 10) ||
      (z > 0 && z < 12 && Math.abs(x) < 11) ||
      forest.some((p) => Math.hypot(p.x - x, p.z - z) < 3.48)
    )
      continue;
    forest.push({ x, z });
    block(x, z, 0.47);
    const kind =
      z < -10 ? "pine" : pick(["fruit", "oak", "oak", "pine", "bloom"]);
    tree(village, x, z, 0.74 + rand() * 0.39, kind);
  }
  function isPath(x, z) {
    return (
      Math.hypot(x, z) < 4 ||
      Math.abs(x) < 1.5 ||
      (Math.abs(z + 1.8) < 1.5 && Math.abs(x) < 7) ||
      (x < 0 && x > -6 && Math.abs(z - 3 + 0.4 * x) < 1.2) ||
      (x > 0 && Math.abs(z + 8 + x / 4) < 1.3)
    );
  }
  for (let k = 0; k < 430; k++) {
    const a = rand() * TAU,
      r = 4 + rand() * 16;
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (isPath(x, z)) continue;
    const color = pick([leaves[1], ground[1], leaves[2]]);
    for (let n = -1; n <= 1; n++) {
      const h = 0.07 + rand() * 0.12;
      part(
        village,
        "cone",
        color,
        x + n * 0.075,
        h * 0.49,
        z,
        0.045,
        h,
        0.046,
        "leaf",
      ).rotation.z = -n * 0.4;
    }
    if (k % 6 === 0)
      bloom(
        village,
        x,
        0,
        z,
        pick([cream, 0xff8194, 0xc3acff, gold]),
        0.7 + rand() * 0.55,
      );
    if (k % 15 === 0)
      orb(village, 0x69a843, x, 0.22, z, 0.54, 0.39, 0.55, "leaf");
  }
  for (let k = 0; k < 175; k++) {
    const a = rand() * TAU,
      r = 21.3 + rand() * 3.27;
    const s = 0.025 + rand() * 0.074;
    orb(
      village,
      pick([0xffe6bc, 0xd4a265, 0xf6c093]),
      Math.sin(a) * r,
      -0.02,
      Math.cos(a) * r,
      s,
      0.022,
      s * 0.75,
    );
  }
  for (const x of [-9.8, 9.8]) {
    for (let i = 0; i < 8; i++) {
      const z = i * 0.5 - 5.2;
      box(village, cream, x, 0.5, z, 0.18, 0.94, 0.36);
      part(village, "cone", cream, x, 1, z, 0.2, 0.22, 0.2);
      block(x, z, 0.2);
    }
    box(village, plank, x, 0.47, -3.4, 0.14, 0.19, 3.98);
  }
  for (const x of [-3.6, 3.6]) {
    tube(village, ink, x, 1.41, 2.59, 0.081, 2.86);
    tube(village, ink, x, 0.26, 2.59, 0.19, 0.45);
    part(village, "pot", 0xffdb82, x, 2.94, 2.59, 0.24, 0.52, 0.24, "glow");
    part(village, "cone", ink, x, 3.34, 2.59, 0.4, 0.35, 0.4);
    block(x, 2.59, 0.18);
    for (let i = 0; i < 11; i++) {
      const a = (TAU * i) / 11;
      bloom(
        village,
        x + 0.56 * Math.cos(a),
        0,
        2.59 + 0.54 * Math.sin(a),
        i % 2 ? cream : red,
        0.92,
      );
    }
  }
  const bench = group(village, -5, 0, 4.2);
  for (const x of [-0.8, 0.8])
    for (const z of [-0.38, 0.38])
      box(bench, timber, x, 0.48, z, 0.17, 0.96, 0.17);
  box(bench, plank, 0, 0.95, 0, 2.18, 0.17, 1.13);
  box(bench, timber, 0, 1.36, -0.51, 2.12, 0.76, 0.12);
  for (let i = 0; i < 3; i++)
    box(
      bench,
      cream,
      i * 0.34 - 0.7,
      1.39,
      -0.41,
      0.15,
      0.48,
      0.11,
    ).rotation.z = 0.19;
  box(bench, teal, 0.51, 1.18, 0.1, 0.61, 0.31, 0.49);
  block(-5, 4.2, 0.65);
  spot("workbench", -5, 5.35);
  for (let i = 0; i < 19; i++) {
    const a = (i - 9) * 0.37;
    const y = 3.08 - 0.49 * Math.cos(a * 0.473);
    box(village, timber, a, y, 2.59, 0.387, 0.026, 0.035).rotation.z =
      0.223 * Math.sin(a * 0.473);
    if (i % 2 === 0) {
      const flag = part(
        village,
        "cone",
        [red, cream, teal, gold][(i / 2) % 4],
        a,
        y - 0.19,
        2.59,
        0.22,
        0.38,
        0.035,
      );
      flag.rotation.z = PI;
    }
  }
  function furniture(type) {
    const g = group();
    if (type === "rug") {
      box(g, teal, 0, 0.024, 0, 2.38, 0.033, 1.56);
      box(g, cream, 0, 0.044, 0, 2.1, 0.013, 1.29);
      box(g, red, 0, 0.056, 0, 1.96, 0.015, 1.14);
      for (let x = -1; x <= 1; x++)
        box(g, gold, x * 0.58, 0.067, 0, 0.33, 0.013, 0.33).rotation.y = PI / 4;
    } else if (type === "piano") {
      box(g, ink, 0, 0.72, -0.21, 1.98, 1.44, 0.52);
      box(g, timber, 0, 1.45, -0.21, 2.11, 0.12, 0.65);
      box(g, teal, 0, 1.12, 0.06, 1.76, 0.46, 0.05);
      box(g, gold, 0, 1.08, 0.1, 0.32, 0.058, 0.045);
      box(g, ink, 0, 0.73, 0.21, 2, 0.15, 0.54);
      for (const x of [-0.9, 0.9]) box(g, ink, x, 0.4, 0.32, 0.11, 0.8, 0.15);
      for (let i = 0; i < 14; i++) {
        const x = (i - 6.5) * 0.13;
        box(g, cream, x, 0.83, 0.26, 0.12, 0.07, 0.45);
        if (![2, 6].includes(i % 7))
          box(g, 0x253442, x + 0.065, 0.9, 0.18, 0.07, 0.07, 0.25);
      }
      for (const x of [-0.12, 0.12])
        box(g, gold, x, 0.085, 0.12, 0.09, 0.05, 0.22);
    } else if (type === "parasol") {
      tube(g, ink, 0, 0.08, 0, 0.4, 0.16);
      tube(g, plank, 0, 1.33, 0, 0.06, 2.65);
      part(g, "cone", teal, 0, 2.47, 0, 1.35, 0.72, 1.35);
      part(g, "cone", cream, 0, 2.69, 0, 0.65, 0.38, 0.65);
      orb(g, gold, 0, 2.88, 0, 0.1, 0.13, 0.1);
      for (let k = 0; k < 12; k++) {
        const a = ((k + 0.5) * TAU) / 12;
        orb(
          g,
          k % 2 ? cream : teal,
          Math.sin(a) * 1.26,
          2.12,
          Math.cos(a) * 1.26,
          0.345,
          0.17,
          0.1,
        ).rotation.y = a;
      }
    } else if (type === "sofa") {
      box(g, timber, 0, 0.28, 0, 2.3, 0.24, 1.07);
      box(g, teal, 0, 0.75, -0.42, 2.38, 1.02, 0.37).rotation.x = -0.1;
      for (const k of [-1, 1]) {
        box(g, 0x65bcb1, k * 0.47, 0.52, 0.11, 0.92, 0.3, 0.9);
        box(g, teal, k * 1.08, 0.61, 0, 0.3, 0.64, 1.21);
        orb(
          g,
          k === 1 ? gold : cream,
          k * 0.7,
          0.91,
          -0.05,
          0.32,
          0.32,
          0.18,
        ).rotation.z = k * 0.34;
        for (const z of [-0.39, 0.39])
          tube(g, timber, k * 0.91, 0.12, z, 0.086, 0.24);
      }
    } else if (type === "fountain") {
      tube(g, 0x899eaa, 0, 0.19, 0, 1.06, 0.38);
      tube(g, 0x5cd2d2, 0, 0.4, 0, 0.96, 0.06);
      part(g, "ring", cream, 0, 0.41, 0, 1, 1, 1).rotation.x = PI / 2;
      tube(g, cream, 0, 0.87, 0, 0.18, 0.88);
      part(g, "pot", 0xe4ccaa, 0, 1.23, 0, 0.54, 0.32, 0.54);
      tube(g, 0x5cd2d2, 0, 1.39, 0, 0.51, 0.04);
      orb(g, gold, 0, 1.52, 0, 0.17, 0.18, 0.17);
      for (let j = 0; j < 6; j++) {
        const a = (TAU * j) / 6;
        orb(
          g,
          0x8be4dd,
          0.56 * Math.sin(a),
          0.94,
          0.56 * Math.cos(a),
          0.067,
          0.54,
          0.067,
        );
        orb(
          g,
          0xdefbf8,
          0.58 * Math.sin(a),
          0.43,
          0.58 * Math.cos(a),
          0.14,
          0.085,
          0.14,
        );
      }
    } else if (type === "lamp") {
      tube(g, ink, 0, 0.076, 0, 0.32, 0.15);
      tube(g, plank, 0, 0.79, 0, 0.07, 1.5);
      part(g, "spire", 0xffdc77, 0, 1.54, 0, 0.49, 0.62, 0.49, "glow");
      orb(g, gold, 0, 1.91, 0, 0.1, 0.1, 0.1);
    } else if (type === "planter") {
      part(g, "pot", red, 0, 0.28, 0, 0.45, 0.56, 0.45);
      tube(g, plank, 0, 0.55, 0, 0.48, 0.11);
      tube(g, timber, 0, 0.61, 0, 0.39, 0.025);
      for (let i = 0; i < 5; i++)
        bloom(
          g,
          0.25 * Math.sin(i * 1.26),
          0.61,
          0.25 * Math.cos(i * 1.26),
          i % 2 ? gold : cream,
          1.16,
        );
    } else if (type === "shelf") {
      for (const x of [-0.78, 0.78])
        box(g, timber, x, 0.98, 0, 0.11, 1.96, 0.58);
      for (let i = 0; i <= 3; i++) {
        box(g, plank, 0, 0.1 + i * 0.59, 0, 1.55, 0.097, 0.58);
        if (i < 3)
          for (let j = 0; j < 5; j++)
            box(
              g,
              [red, teal, gold, cream][(i + j) % 4],
              j * 0.21 - 0.5,
              0.345 + i * 0.59,
              0,
              0.18,
              0.42,
              0.37,
            );
      }
    } else if (type === "bed") {
      box(g, timber, 0, 0.33, 0, 1.64, 0.48, 2.48);
      box(g, plank, 0, 0.69, -1.16, 1.71, 1.39, 0.13);
      box(g, cream, 0, 0.68, 0, 1.56, 0.29, 2.31);
      orb(g, 0xffffe7, 0, 0.89, -0.78, 0.63, 0.18, 0.34);
      box(g, teal, 0, 0.81, 0.38, 1.62, 0.22, 1.57);
      box(g, 0x7ccbc1, 0, 0.91, -0.32, 1.64, 0.13, 0.26);
    } else {
      const w = type === "stool" ? 0.86 : 1.95,
        h = type === "table" ? 0.93 : 0.57;
      for (const x of [-1, 1])
        for (const z of [-1, 1])
          box(g, timber, x * (w / 2 - 0.135), h / 2, z * 0.29, 0.135, h, 0.135);
      box(g, plank, 0, h, 0, w, 0.15, type === "table" ? 1.28 : 0.88);
      if (type === "bench")
        for (let i = 0; i < 2; i++)
          box(g, plank, 0, 0.86 + i * 0.29, -0.36, w, 0.27, 0.14);
    }
    return g;
  }
  function resource(type) {
    const g = group();
    if (type === "wood") {
      for (const k of [-1, 1]) {
        const log = group(g, 0, 0.15, k * 0.14);
        log.rotation.y = k * 0.14;
        tube(log, timber, 0, 0, 0, 0.14, 0.94).rotation.z = PI / 2;
        for (const side of [-1, 1])
          tube(log, plank, 0.48 * side, 0, 0, 0.116, 0.025).rotation.z = PI / 2;
      }
    } else if (type === "stone") {
      part(g, "rock", 0x80969b, 0, 0.23, 0, 0.48, 0.37, 0.36);
      part(g, "rock", 0xb9c9bf, 0.28, 0.09, 0.21, 0.22, 0.19, 0.21);
    } else if (type === "shell") {
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.34;
        orb(
          g,
          i % 2 ? 0xffbda3 : 0xffefd2,
          0.19 * Math.sin(a),
          0.16,
          -0.19 * Math.cos(a),
          0.093,
          0.13,
          0.33,
        ).rotation.y = -a;
      }
    } else if (type === "apple") {
      orb(g, red, 0, 0.29, 0, 0.34, 0.31, 0.34);
      tube(g, timber, 0, 0.64, 0, 0.044, 0.24).rotation.z = -0.24;
      orb(g, 0x4a9f51, 0.17, 0.69, 0, 0.2, 0.07, 0.11).rotation.z = 0.38;
    } else if (type === "flower") {
      bloom(g, 0, 0.01, 0, 0xfa648a, 1.76);
    } else if (type === "honey") {
      tube(g, gold, 0, 0.29, 0, 0.28, 0.5);
      tube(g, cream, 0, 0.32, 0, 0.29, 0.18);
      tube(g, red, 0, 0.58, 0, 0.31, 0.12);
    } else if (["tomato", "pumpkin", "corn", "potato"].includes(type)) {
      orb(g, timber, 0, 0.06, 0, 0.47, 0.12, 0.41);
      if (type === "pumpkin") {
        for (let i = 0; i < 7; i++) {
          const a = (TAU * i) / 7;
          orb(
            g,
            0xff8826,
            0.2 * Math.sin(a),
            0.34,
            0.2 * Math.cos(a),
            0.21,
            0.26,
            0.21,
          );
        }
        tube(g, 0x48854b, 0, 0.62, 0, 0.069, 0.17).rotation.z = 0.28;
      } else if (type === "corn") {
        tube(g, 0x4b8c43, 0, 0.55, 0, 0.05, 0.93);
        for (const k of [-1, 1]) {
          orb(g, gold, 0.12 * k, 0.69, 0, 0.12, 0.29, 0.12).rotation.z =
            -k * 0.4;
          orb(g, 0x6fad45, 0.21 * k, 0.5, 0, 0.12, 0.33, 0.13).rotation.z =
            -k * 0.75;
        }
      } else {
        const tomato = type === "tomato";
        tube(g, 0x468f50, 0, 0.38, 0, 0.027, 0.6);
        for (const k of [-1, 0, 1]) {
          orb(
            g,
            tomato ? red : 0xdbac61,
            k * 0.22,
            tomato ? 0.38 + 0.15 * k : 0.21,
            k === 0 ? 0.18 : 0,
            0.17,
            0.15,
            0.15,
          );
          orb(g, 0x68ab48, k * 0.16, 0.61, 0, 0.09, 0.18, 0.085).rotation.z =
            -k * 0.94;
        }
      }
    } else if (["carrot", "sprout", "seed"].includes(type)) {
      orb(g, timber, 0, 0.06, 0, 0.43, 0.11, 0.38);
      if (type === "carrot")
        part(g, "pot", 0xff832e, 0, 0.28, 0, 0.22, 0.39, 0.22);
      for (const k of [-1, 0, 1])
        orb(
          g,
          0x489c44,
          k * 0.13,
          type === "carrot" ? 0.61 : 0.26,
          0,
          0.11,
          0.24,
          0.09,
        ).rotation.z = -0.57 * k;
    } else {
      const color =
        {
          beetle: teal,
          moth: cream,
          bee: gold,
          dragonfly: 0x75d4fa,
          ladybug: red,
        }[type] || 0xf7a335;
      orb(g, ink, 0, 0.16, 0, 0.06, 0.18, 0.06);
      for (const k of [-1, 1]) {
        orb(g, color, k * 0.18, 0.22, 0, 0.19, 0.22, 0.054).rotation.z =
          -0.52 * k;
        orb(g, cream, k * 0.15, 0.08, 0, 0.12, 0.11, 0.06);
      }
    }
    return g;
  }
  for (let i = 0; i < 16; i++)
    box(
      cabin,
      i % 2 ? 0xd39a63 : 0xe7ad77,
      0,
      -0.065,
      i * 0.57 - 4.23,
      10.77,
      0.12,
      0.561,
    );
  box(cabin, 0xf8ddaa, 0, 2.08, -4.52, 10.99, 4.23, 0.22);
  for (const k of [-1, 1]) {
    box(cabin, 0xf5c990, k * 5.38, 1.58, 0, 0.19, 3.2, 9.16);
    box(cabin, timber, k * 5.38, 3.16, 0, 0.29, 0.16, 9.16);
    windowBox(cabin, 2.71 * k, 2.42, -4.37);
  }
  for (let n = -5; n <= 5; n++)
    box(cabin, plank, n, 0.49, -4.36, 0.991, 0.97, 0.16);
  box(cabin, timber, 0, 1.04, -4.27, 10.73, 0.14, 0.16);
  box(cabin, timber, 0, 4.21, -4.43, 11.04, 0.19, 0.29);
  box(cabin, teal, 0, 0.014, 3.98, 2.17, 0.04, 0.88);
  box(cabin, timber, 0, 2.44, -4.32, 2.19, 1.53, 0.23);
  box(cabin, 0x8ddeda, 0, 2.44, -4.18, 1.94, 1.29, 0.09);
  orb(cabin, gold, 0.42, 2.64, -4.1, 0.31, 0.31, 0.05);
  box(cabin, teal, 0, 2.13, -4.09, 1.94, 0.65, 0.05);
  spot("exit", 0, 4);
  batch(cabin);
  batch(village);
  // Soft lamp halos share a tiny procedural texture and require no extra lights.
  const pixels = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < 1024; i++) {
    const r = Math.hypot((i % 32) - 15.5, Math.floor(i / 32) - 15.5) / 16;
    pixels.set(
      [255, 212, 105, Math.round(255 * Math.max(0, 1 - r) ** 2)],
      4 * i,
    );
  }
  const halo = new T.DataTexture(pixels, 32, 32);
  halo.magFilter = T.LinearFilter;
  halo.needsUpdate = true;
  const lanterns = group(outside);
  const glow = new T.SpriteMaterial({
    map: halo,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  for (const x of [-3.6, 3.6]) {
    const sprite = new T.Sprite(glow);
    sprite.scale.setScalar(2.6);
    sprite.position.set(x, 2.95, 2.59);
    lanterns.add(sprite);
    const pool = new T.Mesh(
      shapes.disc,
      new T.MeshBasicMaterial({
        map: halo,
        transparent: true,
        opacity: 0.43,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    pool.position.set(x, 0.055, 2.59);
    pool.rotation.x = -PI / 2;
    pool.scale.setScalar(2.3);
    lanterns.add(pool);
  }
  const camps = [
    { x: -8, z: 9 },
    { x: 5, z: 8 },
    { x: -8, z: 13 },
  ];
  const tent = group(outside);
  shade(tent, 0, 0, 1.85, 1.48);
  box(tent, plank, 0, 0.14, 0, 2.98, 0.23, 2.45);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const panel = box(
        tent,
        i % 2 ? 0xf8c260 : 0xffdc84,
        0.75 * sign,
        1.21,
        i * 0.55 - 1.1,
        2.64,
        0.095,
        0.557,
      );
      panel.rotation.z = -sign * 0.94;
    }
    box(tent, timber, 0.75 * sign, 1.21, 1.24, 2.62, 0.09, 0.09).rotation.z =
      -sign * 0.94;
  }
  tube(tent, timber, 0, 1.26, -1.15, 0.055, 2.48);
  box(tent, teal, 0.63, 0.43, 0, 0.62, 0.3, 1.94);
  box(tent, cream, 0.63, 0.63, -0.62, 0.56, 0.15, 0.44);
  box(tent, timber, -0.69, 0.46, 0.56, 0.56, 0.47, 0.52);
  tube(tent, gold, -0.69, 0.9, 0.56, 0.14, 0.36, "glow");
  tube(tent, ink, -0.69, 1.1, 0.56, 0.18, 0.055);
  batch(tent);
  tent.visible = false;
  const tentBlock = { x: 0, z: 0, r: 1.28 };
  // Lay out new coast silhouettes beyond walking radius. No old resource IDs move.
  const shores = [-1.52, PI, 1.48].map((center, variant) => {
    const g = group(outside);
    for (let i = -6; i <= 6; i++) {
      const a = center + i * 0.075,
        r = 26.4 + 0.38 * Math.cos(i * 2);
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r,
        h = 2.4 + 1.15 * Math.sin(i * 1.7);
      const spit = group(g, x, 0, z);
      spit.rotation.y = a;
      const cliff =
        variant === 1 ? 4.8 - 0.38 * Math.abs(i) : variant === 0 ? h : 0.6;
      part(
        spit,
        "rock",
        variant === 0 ? 0xc27c55 : 0x938f9a,
        0,
        cliff * 0.34,
        0,
        1.85,
        cliff * 0.75,
        1.73,
      );
      orb(
        spit,
        variant === 0 ? 0xe7be82 : leaves[1],
        0,
        cliff,
        0,
        1.5,
        0.31,
        1.54,
      );
      if (variant === 2) {
        tube(spit, timber, 0, 1.6, 0, 0.18, 2.2);
        for (let j = 0; j < 3; j++)
          orb(
            spit,
            [0xe58592, 0xffc1bc, 0xffe6ce][j],
            0,
            2.15 + j * 0.51 + h * 0.22,
            0,
            1.45 - j * 0.28,
            1.04,
            1.35 - j * 0.3,
            "leaf",
          );
      } else if (variant === 1 && Math.abs(i) <= 1) {
        box(spit, 0x68cfdf, 0, 2.36, -1.65, 2.08, 4.76, 0.46);
        for (let j = 0; j < 6; j++) {
          box(
            spit,
            j % 2 ? 0xd4f8ff : 0x90eaff,
            j * 0.33 - 0.84,
            2.42,
            -1.9,
            0.16,
            4.54,
            0.11,
          );
          orb(
            spit,
            cream,
            j * 0.38 - 1,
            0.21,
            -2.16,
            0.49,
            0.28 + 0.18 * (j % 2),
            0.38,
          );
        }
      } else if (variant === 0) {
        tube(spit, 0xf1bc86, 0, cliff * 0.54, 0, 1.72, 0.22);
      }
    }
    batch(g);
    g.visible = false;
    return g;
  });
  function setup(layout, camp, stage) {
    const legacy = camp == null;
    shores.forEach((g, i) => (g.visible = !legacy && i === layout));
    for (const site of sites) {
      site.building.visible = legacy || stage >= site.unlock;
      site.lot.visible = !site.building.visible;
    }
    const idx = blocks.indexOf(tentBlock);
    tent.visible = !!camps[camp] && !legacy && stage < 3;
    if (tent.visible) {
      const { x, z } = camps[camp];
      tent.position.set(x, 0, z);
      Object.assign(tentBlock, { x, z });
      if (idx < 0) blocks.push(tentBlock);
    } else if (idx >= 0) blocks.splice(idx, 1);
  }
  function arrival(progress) {
    const left = 1 - T.MathUtils.clamp(progress, 0, 1);
    ferry.position.z = 27.1 + 22 * left * left;
    return ferry.position;
  }
  function update(t, breeze, dark = false) {
    clock.value = t;
    wind.value = Number.isFinite(breeze)
      ? Math.min(2, Math.max(0.5, breeze))
      : 1;
    foam.scale.setScalar(1 + 0.007 * Math.sin(t * 1.39));
    ripples.position.set(
      0.56 * Math.sin(t * 0.58),
      0.023 * Math.cos(t * 0.53),
      0.32 * Math.cos(t * 0.72),
    );
    ferry.position.y = 0.069 * Math.sin(t * 1.57);
    ferry.rotation.z = 0.041 * Math.sin(t * 1.25);
    beaconLight.rotation.y = t * 0.57;
    sweep.material.opacity = dark ? 0.15 : 0.04;
    lanterns.visible = dark;
    glow.opacity = 0.85 + 0.08 * Math.sin(t * 2.7);
  }
  return {
    outside,
    inside,
    spots,
    blocks,
    update,
    furniture,
    resource,
    beaconLight,
    camps,
    setup,
    arrival,
  };
};
