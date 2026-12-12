/* Willow Bay – original, procedurally modelled villagers. Local +Z is forward.
   Bake each articulated part into a single coloured mesh to keep draw calls low. */
(() => {
  const T = THREE;
  const ball = new T.SphereGeometry(1, 12, 9);
  const accent = new T.SphereGeometry(1, 8, 6);
  const smooth = new T.SphereGeometry(1, 22, 16);
  const ear = new T.ConeGeometry(1, 2, 8);
  const coat = new T.CylinderGeometry(0.7, 1, 2, 18);
  const fabric = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
  });
  const ink = "#342837",
    ivory = "#fff4d8",
    rose = "#fa8b80";
  const looks = [
    ["#e77936", "#157c78", "#ffd06a"],
    ["#f3d9ce", "#9966bd", "#ffbc61"],
    ["#92573e", "#e7a033", "#415e72"],
    ["#79c875", "#3b8fbe", "#ffda73"],
    ["#324762", "#cf4a55", "#ffcf58"],
    ["#fff0d6", "#378da1", "#ed8865"],
    ["#cc8657", "#376d55", "#ffd77a"], // Reh
    ["#95a4bc", "#e56074", "#ffe29d"], // Koala
    ["#a9a09b", "#325877", "#ed9660"], // Waschbär
    ["#fff2a1", "#4472b2", "#fc8164"], // Ente
    ["#b080a3", "#589d93", "#ffe0a6"], // Maus
    ["#815a55", "#9468ae", "#ffcb86"], // Schaf
  ];

  function group(parent, x = 0, y = 0, z = 0) {
    const node = new T.Group();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }

  function sculpt(parent, build) {
    const positions = [],
      normals = [],
      colors = [],
      indices = [];
    const vertex = new T.Vector3(),
      normalMatrix = new T.Matrix3(),
      matrix = new T.Matrix4();
    function part(
      tint,
      x,
      y,
      z,
      width,
      height,
      depth,
      roll = 0,
      pitch = 0,
      shape = ball,
    ) {
      const color = new T.Color(tint);
      if (shape === ball && Math.max(width, height, depth) < 0.1)
        shape = accent;
      const offset = positions.length / 3;
      matrix.makeRotationFromEuler(new T.Euler(pitch, 0, roll));
      matrix.scale(new T.Vector3(width, height, depth));
      matrix.setPosition(x, y, z);
      normalMatrix.getNormalMatrix(matrix);
      const { position, normal } = shape.attributes;
      for (let i = 0; i < position.count; i++) {
        vertex.fromBufferAttribute(position, i).applyMatrix4(matrix);
        positions.push(vertex.x, vertex.y, vertex.z);
        vertex.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix);
        normals.push(vertex.x, vertex.y, vertex.z);
        colors.push(color.r, color.g, color.b);
      }
      for (const index of shape.index.array) indices.push(index + offset);
    }
    build(part);
    if (!positions.length) return;
    const geo = new T.BufferGeometry();
    for (const [name, data] of [
      ["position", positions],
      ["normal", normals],
      ["color", colors],
    ]) {
      geo.setAttribute(name, new T.Float32BufferAttribute(data, 3));
    }
    geo.setIndex(indices);
    const mesh = new T.Mesh(geo, fabric);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
  }

  window.actor = function actor(
    index,
    color = "#eca538",
    hair = "#593633",
    outfit = {},
  ) {
    const player = index === -1;
    const [fur, cloth, trim] = player
      ? [outfit.skin || "#ffc49c", color, "#297a71"]
      : looks[index];
    const fox = index === 0,
      bunny = index === 1,
      otter = index === 2;
    const frog = index === 3,
      penguin = index === 4,
      cat = index === 5;
    const deer = index === 6,
      koala = index === 7,
      raccoon = index === 8,
      duck = index === 9,
      mouse = index === 10,
      sheep = index === 11;
    const bird = penguin || duck;
    const mask = "#484053";
    const root = new T.Group();
    const body = group(root, 0, 0.45);
    const head = group(body, 0, 0.89, 0.018);
    const eyes = group(head, 0, frog ? 0.317 : 0.027);
    const legs = [],
      arms = [];
    const soles = "#503837";
    const boot = player
      ? "#ad5a37"
      : bird
        ? "#eda03b"
        : deer
          ? "#6c463a"
          : raccoon
            ? mask
            : fur;
    const cream = otter ? "#f5cb92" : ivory;

    sculpt(body, (p) => {
      p("#355270", 0, 0.014, 0, 0.255, 0.134, 0.198);
      p(cloth, 0, 0.22, 0, 0.315, 0.245, 0.251, 0, 0, coat);
      p(trim, 0, -0.002, 0, 0.314, 0.046, 0.252);
      p(cloth, 0, 0.421, 0, 0.237, 0.084, 0.193);
      p(trim, 0, 0.438, 0.021, 0.264, 0.067, 0.224);
      p(trim, 0.114, 0.346, 0.207, 0.059, 0.143, 0.033, 0.35);
      for (const y of [0.09, 0.227, 0.353])
        p(ivory, 0, y, 0.244 - y * 0.15, 0.023, 0.023, 0.017);
      if (player) {
        p("#714738", 0, 0.208, -0.24, 0.24, 0.239, 0.119);
        p("#be683c", 0, 0.263, -0.288, 0.218, 0.156, 0.1);
        p("#f3c664", 0, 0.182, -0.371, 0.045, 0.052, 0.017);
        for (const s of [-1, 1])
          p("#854932", s * 0.191, 0.268, 0.117, 0.036, 0.168, 0.053, -0.13 * s);
      } else {
        for (const s of [-1, 1])
          p(trim, s * 0.167, 0.118, 0.177, 0.064, 0.052, 0.029, 0.15 * s);
        if (duck || mouse || bunny) {
          for (const s of [-1, 1])
            p(trim, s * 0.061, 0.336, 0.211, 0.068, 0.048, 0.03, s * 0.24);
          p(ink, 0, 0.336, 0.232, 0.032, 0.032, 0.024);
        }
        if (deer || raccoon || fox) {
          p("#744336", 0.04, 0.219, 0.216, 0.038, 0.281, 0.028, -0.83);
          p("#93553e", 0.266, 0.084, 0.111, 0.12, 0.115, 0.1);
          p("#fab958", 0.286, 0.096, 0.206, 0.028, 0.028, 0.018);
        }
      }
    });

    for (const side of [-1, 1]) {
      const arm = group(body, 0.244 * side, 0.348, 0);
      arm.rotation.z = 0.24 * side;
      arms.push(arm);
      sculpt(arm, (p) => {
        p(cloth, 0, -0.1, 0, 0.108, 0.178, 0.112);
        p(trim, 0, -0.213, 0.006, 0.097, 0.04, 0.099);
        p(raccoon ? mask : fur, 0, -0.28, 0.023, 0.089, 0.107, 0.092);
      });
      const leg = group(root, 0.145 * side, 0.442);
      legs.push(leg);
      sculpt(leg, (p) => {
        p("#395570", 0, -0.094, 0, 0.103, 0.14, 0.106);
        p(player ? ivory : fur, 0, -0.213, 0, 0.085, 0.098, 0.087);
        p(boot, 0, -0.325, 0.051, 0.122, 0.11, 0.164);
        if (player) {
          p(soles, 0, -0.394, 0.052, 0.124, 0.045, 0.168);
          p("#d18451", 0, -0.276, 0.005, 0.121, 0.049, 0.123);
        }
      });
    }

    sculpt(head, (p) => {
      p(fur, 0, 0, 0, 0.499, 0.456, 0.445, 0, 0, smooth);
      for (const s of [-1, 1]) {
        if (player) {
          p(fur, 0.48 * s, -0.05, 0.01, 0.092, 0.124, 0.066);
          p(
            new T.Color(fur).lerp(new T.Color(rose), 0.42),
            0.508 * s,
            -0.049,
            0.059,
            0.046,
            0.065,
            0.018,
          );
          p(hair, 0.421 * s, 0.095, 0.08, 0.104, 0.218, 0.207, -0.22 * s);
          p(hair, 0.211 * s, 0.157, 0.386, 0.077, 0.018, 0.021, -0.075 * s);
        } else if (fox || cat) {
          const tint = cat ? (s < 0 ? "#584240" : "#dc8440") : fur;
          p(
            tint,
            s * 0.328,
            0.375,
            -0.011,
            0.177,
            0.229,
            0.147,
            -0.32 * s,
            0,
            ear,
          );
          p(
            fox ? "#652f28" : tint,
            s * 0.392,
            0.566,
            -0.009,
            0.048,
            0.061,
            0.044,
            -0.32 * s,
          );
          p(
            "#ffad9a",
            s * 0.334,
            0.406,
            0.08,
            0.095,
            0.126,
            0.054,
            -0.32 * s,
            0,
            ear,
          );
          if (cat)
            p(tint, 0.249 * s, 0.252, 0.21, 0.182, 0.17, 0.124, -0.45 * s);
          else
            p(cream, 0.269 * s, -0.128, 0.284, 0.194, 0.123, 0.091, 0.42 * s);
        } else if (bunny) {
          p(
            fur,
            0.193 * s,
            0.49,
            -0.042,
            0.128,
            0.303,
            0.124,
            -0.162 * s,
            -0.1,
          );
          p(
            "#f5929f",
            0.195 * s,
            0.506,
            0.034,
            0.078,
            0.224,
            0.068,
            -0.162 * s,
            -0.1,
          );
        } else if (otter) {
          p(fur, 0.411 * s, 0.235, -0.03, 0.133, 0.134, 0.085);
          p("#603c32", 0.426 * s, 0.239, 0.032, 0.086, 0.08, 0.034);
        } else if (frog) {
          p(fur, 0.243 * s, 0.325, 0.145, 0.19, 0.18, 0.16);
          p(ivory, 0.243 * s, 0.325, 0.226, 0.149, 0.15, 0.096);
        } else if (penguin) {
          p(cream, 0.143 * s, -0.035, 0.289, 0.237, 0.289, 0.153, -0.22 * s);
        } else if (deer) {
          p(fur, s * 0.445, 0.26, 0, 0.102, 0.226, 0.076, -s * 1.02);
          p(cream, s * 0.454, 0.264, 0.048, 0.065, 0.163, 0.044, -s * 1.02);
          p(
            "#774738",
            s * 0.226,
            0.488,
            -0.068,
            0.044,
            0.224,
            0.046,
            -s * 0.31,
          );
          p("#774738", s * 0.314, 0.523, -0.068, 0.04, 0.124, 0.039, -s * 1.07);
          for (let i = 0; i < 3; i++)
            p(
              cream,
              s * (0.079 + i * 0.069),
              0.289 - i * 0.03,
              0.338 - i * 0.004,
              0.025,
              0.03,
              0.021,
            );
        } else if (koala || mouse) {
          const cx = s * (mouse ? 0.38 : 0.465);
          const cy = mouse ? 0.333 : 0.166;
          p(fur, cx, cy, -0.054, 0.23, 0.227, 0.129);
          p(koala ? ivory : "#f2abbc", cx, cy, 0.03, 0.172, 0.167, 0.067);
          if (koala)
            for (let i = -1; i <= 1; i++)
              p(
                fur,
                cx + s * (0.185 - i * i * 0.029),
                cy + i * 0.093,
                0,
                0.075,
                0.079,
                0.069,
              );
          else
            for (const i of [-1, 1])
              p(
                ink,
                s * 0.322,
                -0.137 + i * 0.027,
                0.386,
                0.114,
                0.008,
                0.008,
                i * s * 0.154,
              );
        } else if (raccoon) {
          p(mask, s * 0.333, 0.343, -0.057, 0.149, 0.177, 0.106, -s * 0.474);
          p("#e5baac", s * 0.341, 0.363, 0.01, 0.094, 0.097, 0.052);
          p(mask, s * 0.213, 0.013, 0.342, 0.207, 0.127, 0.108, -s * 0.247);
          p(ivory, s * 0.188, 0.167, 0.367, 0.092, 0.023, 0.023, -s * 0.204);
        } else if (sheep) {
          p(fur, s * 0.485, 0.059, -0.024, 0.177, 0.078, 0.08, -s * 0.316);
          p("#da8d52", s * 0.432, 0.22, 0.099, 0.163, 0.18, 0.113);
          p("#95502d", s * 0.445, 0.218, 0.176, 0.087, 0.107, 0.053);
          p("#ffbf7f", s * 0.452, 0.187, 0.218, 0.058, 0.053, 0.044);
        }
        const blushZ = penguin || raccoon ? 0.417 : fox ? 0.384 : 0.35;
        p(rose, 0.283 * s, -0.088, blushZ, 0.068, 0.038, 0.033, s * 0.16);
        if (player) {
          for (let i = 0; i < 2; i++)
            p(
              "#b36546",
              s * (0.245 + i * 0.041),
              -0.083 - i * 0.018,
              0.374 - i * 0.01,
              0.011,
              0.011,
              0.012,
            );
        }
      }
      if (player) {
        p(hair, 0, 0.1, -0.098, 0.525, 0.415, 0.439, 0, 0, smooth);
        p(hair, 0, 0.304, 0.11, 0.459, 0.203, 0.314);
        for (let i = -2; i <= 2; i++) {
          const rise = 0.297 + 0.007 * i - 0.012 * Math.abs(i);
          p(
            hair,
            i * 0.135,
            rise,
            0.339 - 0.022 * i * i,
            0.121,
            0.128,
            0.076,
            -0.51,
          );
        }
        if (outfit.hairStyle === "bun") {
          p(color, 0, 0.272, -0.427, 0.146, 0.116, 0.12);
          p(hair, 0, 0.3, -0.558, 0.215, 0.18, 0.185);
        } else if (outfit.hairStyle === "curls") {
          for (let i = 0; i < 15; i++) {
            const a = (2 * Math.PI * i) / 15;
            p(
              hair,
              0.424 * Math.sin(a),
              0.269 + 0.042 * Math.cos(a),
              0.323 * Math.cos(a) - 0.054,
              0.141,
              0.143,
              0.146,
            );
          }
        } else if (!outfit.hat || outfit.hat === "none") {
          p(hair, -0.06, 0.491, -0.058, 0.079, 0.123, 0.061, -0.64);
          p(hair, 0.063, 0.481, -0.03, 0.054, 0.114, 0.067, -0.99);
        }
        if (outfit.hat === "cap") {
          p(color, 0, 0.351, -0.044, 0.489, 0.236, 0.445);
          p(trim, 0, 0.333, 0.357, 0.361, 0.043, 0.237);
          p(ivory, 0, 0.589, -0.044, 0.045, 0.026, 0.045);
        } else if (outfit.hat === "straw") {
          p("#f9cf76", 0, 0.353, -0.046, 0.674, 0.049, 0.649);
          p("#eeb859", 0, 0.475, -0.046, 0.464, 0.128, 0.441, 0, 0, coat);
          p(color, 0, 0.41, -0.046, 0.467, 0.045, 0.445, 0, 0, coat);
        }
        p(
          new T.Color(fur).lerp(new T.Color(rose), 0.52),
          0,
          -0.057,
          0.451,
          0.037,
          0.025,
          0.031,
        );
      } else if (bird) {
        p("#ffae3c", 0, -0.079, 0.444, duck ? 0.179 : 0.113, 0.066, 0.091);
        p("#f39030", 0, -0.117, 0.444, duck ? 0.144 : 0.083, 0.032, 0.072);
        if (duck) {
          p(cloth, -0.046, 0.428, -0.023, 0.31, 0.128, 0.281, 0.187);
          p(trim, -0.085, 0.552, -0.023, 0.059, 0.037, 0.058);
        }
      } else if (frog) {
        p("#c4dd84", 0, -0.177, 0.315, 0.345, 0.157, 0.114);
        for (const s of [-1, 1])
          p("#3e8554", s * 0.043, 0.085, 0.438, 0.014, 0.02, 0.012);
      } else {
        for (const s of [-1, 1])
          p(cream, 0.079 * s, -0.096, 0.406, 0.139, 0.102, 0.084);
        p(
          bunny || cat || mouse ? "#ba5d64" : ink,
          0,
          -0.054,
          0.491,
          koala ? 0.083 : 0.054,
          koala ? 0.103 : 0.036,
          koala ? 0.063 : 0.032,
        );
      }
      if (sheep) {
        for (let i = 0; i < 10; i++) {
          const a = (2 * Math.PI * i) / 10;
          p(
            cream,
            0.288 * Math.sin(a),
            0.365,
            0.231 * Math.cos(a),
            0.15,
            0.157,
            0.143,
          );
        }
        p(cream, 0, 0.448, 0, 0.23, 0.148, 0.218);
      }
      if (!bird) {
        const half = frog ? 0.15 : 0.067;
        for (let i = -4; i <= 4; i++) {
          const x = (half * i) / 4;
          const z = player ? 0.426 : frog ? 0.448 : 0.493;
          p(
            ink,
            x,
            -0.153 + 0.029 * (i / 4) ** 2,
            z - x * x,
            half * 0.19,
            0.011,
            0.01,
          );
        }
      }
    });

    sculpt(eyes, (p) => {
      for (const s of [-1, 1]) {
        const x = (frog ? 0.243 : 0.183) * s;
        const z = frog ? 0.32 : raccoon ? 0.463 : penguin ? 0.444 : 0.42;
        if (raccoon) p(cream, x, 0, z - 0.018, 0.067, 0.092, 0.026);
        p(ink, x, 0, z, 0.054, 0.08, 0.033);
        p("#fffdfa", x - 0.012, 0.031, z + 0.029, 0.018, 0.021, 0.009);
        p("#be8b6a", x + 0.008, -0.042, z + 0.024, 0.015, 0.01, 0.008);
      }
    });

    const tail = group(body, 0, 0.052, -0.17);
    sculpt(tail, (p) => {
      if (fox || cat || otter) {
        p(
          fur,
          0,
          0.087,
          -0.245,
          fox ? 0.153 : 0.084,
          fox ? 0.167 : 0.086,
          0.312,
          0,
          0.396,
        );
        p(
          cat ? "#e38a4a" : cream,
          0,
          0.217,
          -0.476,
          0.09,
          0.091,
          0.159,
          0,
          0.687,
        );
      } else if (raccoon) {
        for (let i = 0; i < 5; i++)
          p(
            i % 2 ? fur : mask,
            0,
            0.037 * i,
            -0.11 - i * 0.109,
            0.135,
            0.131,
            0.123,
            0,
            0.327,
          );
      } else if (bunny || deer || sheep)
        p(ivory, 0, 0.015, -0.14, 0.128, 0.113, 0.139);
    });

    const phase = (index + 2) * 1.793;
    // Only the baked geometries belong to this actor. All actors share fabric.
    root.userData.dispose = () =>
      root.traverse((part) => {
        if (part.isMesh && part.material === fabric) part.geometry.dispose();
      });
    root.userData.animate = (t, moving, greeting = false) => {
      const wave = Math.sin(t * 2.4 + phase);
      const step = moving ? Math.sin(t * 11 + phase) : 0;
      const salute = greeting && !moving;
      const blink = (t + phase) % 4.52;
      eyes.scale.y =
        blink < 0.158 ? Math.max(0.075, Math.abs(blink / 0.079 - 1)) : 1;
      body.position.y = 0.45 + (moving ? Math.abs(step) * 0.057 : wave * 0.012);
      body.rotation.z = moving ? step * 0.055 : wave * 0.015;
      head.rotation.x =
        -0.184 + (moving ? Math.abs(step) * 0.044 : 0.036 * wave);
      head.rotation.y = moving ? 0 : 0.114 * Math.sin(t * 0.93 + phase);
      head.rotation.z = salute ? 0.112 : moving ? -step * 0.04 : 0.045 * wave;
      if (salute) head.rotation.x += 0.076 * Math.sin(t * 4.7);
      tail.rotation.y = wave * 0.53;
      tail.rotation.x = moving ? 0.097 * Math.abs(step) : -wave * 0.049;
      for (let i = 0; i < 2; i++) {
        const swing = i === 0 ? step : -step;
        const raised = salute && i === 1;
        arms[i].rotation.z = raised
          ? 2.19 + 0.294 * Math.sin(t * 8.5)
          : (i ? 1 : -1) * (0.24 + 0.034 * wave);
        arms[i].rotation.x = raised ? -0.364 : swing * 0.64 - 0.095;
        legs[i].rotation.x = -swing * 0.56;
        legs[i].position.y = 0.442 + Math.max(0, swing) * 0.045;
      }
    };
    root.userData.animate(0, false);
    return root;
  };
})();
