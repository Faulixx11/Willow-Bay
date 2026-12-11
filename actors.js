/* Willow Bay – original, procedurally modelled villagers. Local +Z is forward.
   Bake each articulated part into a single coloured mesh to keep draw calls low. */
(() => {
  const T = THREE;
  const ball = new T.SphereGeometry(1, 12, 9);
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

  window.actor = function actor(index, color = "#eca538", hair = "#593633") {
    const player = index === -1;
    const [fur, cloth, trim] = player
      ? ["#ffc49c", color, "#297a71"]
      : looks[index];
    const fox = index === 0,
      bunny = index === 1,
      otter = index === 2;
    const frog = index === 3,
      penguin = index === 4,
      cat = index === 5;
    const root = new T.Group();
    const body = group(root, 0, 0.45);
    const head = group(body, 0, 0.89, 0.018);
    const eyes = group(head, 0, frog ? 0.317 : 0.027);
    const legs = [],
      arms = [];
    const soles = "#503837";
    const boot = player ? "#ad5a37" : penguin ? "#eda03b" : fur;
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
      }
    });

    for (const side of [-1, 1]) {
      const arm = group(body, 0.244 * side, 0.348, 0);
      arm.rotation.z = 0.24 * side;
      arms.push(arm);
      sculpt(arm, (p) => {
        p(cloth, 0, -0.1, 0, 0.108, 0.178, 0.112);
        p(trim, 0, -0.213, 0.006, 0.097, 0.04, 0.099);
        p(fur, 0, -0.28, 0.023, 0.089, 0.107, 0.092);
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
          p("#ec987b", 0.508 * s, -0.049, 0.059, 0.046, 0.065, 0.018);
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
        }
        const blushZ = penguin ? 0.417 : fox ? 0.384 : 0.35;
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
        p(hair, -0.06, 0.491, -0.058, 0.079, 0.123, 0.061, -0.64);
        p(hair, 0.063, 0.481, -0.03, 0.054, 0.114, 0.067, -0.99);
        p("#ec8e75", 0, -0.057, 0.451, 0.037, 0.025, 0.031);
      } else if (penguin) {
        p("#ffae3c", 0, -0.079, 0.444, 0.113, 0.066, 0.091);
        p("#f39030", 0, -0.117, 0.444, 0.083, 0.032, 0.072);
      } else if (frog) {
        p("#c4dd84", 0, -0.177, 0.315, 0.345, 0.157, 0.114);
        for (const s of [-1, 1])
          p("#3e8554", s * 0.043, 0.085, 0.438, 0.014, 0.02, 0.012);
      } else {
        for (const s of [-1, 1])
          p(cream, 0.079 * s, -0.096, 0.406, 0.139, 0.102, 0.084);
        p(
          bunny || cat ? "#ba5d64" : ink,
          0,
          -0.054,
          0.491,
          0.054,
          0.036,
          0.032,
        );
      }
      if (!penguin) {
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
        const z = frog ? 0.32 : penguin ? 0.444 : 0.42;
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
      } else if (bunny) p(ivory, 0, 0.015, -0.14, 0.128, 0.113, 0.139);
    });

    const phase = (index + 2) * 1.793;
    root.userData.animate = (t, moving) => {
      const wave = Math.sin(t * 2.4 + phase);
      const step = moving ? Math.sin(t * 11) : 0;
      const blink = (t + phase) % 4.52;
      eyes.scale.y =
        blink < 0.158 ? Math.max(0.075, Math.abs(blink / 0.079 - 1)) : 1;
      body.position.y = 0.45 + (moving ? Math.abs(step) * 0.057 : wave * 0.012);
      body.rotation.z = moving ? step * 0.055 : wave * 0.015;
      head.rotation.x =
        -0.184 + (moving ? Math.abs(step) * 0.044 : 0.036 * wave);
      head.rotation.y = moving ? 0 : 0.083 * Math.sin(t * 0.93 + phase);
      tail.rotation.y = wave * 0.53;
      for (let i = 0; i < 2; i++) {
        const swing = i === 0 ? step : -step;
        arms[i].rotation.x = swing * 0.64 - 0.095;
        legs[i].rotation.x = -swing * 0.56;
        legs[i].position.y = 0.442 + Math.max(0, swing) * 0.045;
      }
    };
    root.userData.animate(0, false);
    return root;
  };
})();
