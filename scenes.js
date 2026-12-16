const materials = {
  aaru: ["#f6f7ff", "#1019ec", "#c1ceff", "#657cff", "#697ff8"],
  computer: ["#1b1917", "#f9f7f6", "#c1deaf", "#decae8", "#a99bba"],
  calendar: ["#0b1215", "#fcfff3", "#36a196", "#dcf867", "#89c3ab"],
  store: ["#171717", "#fafafa", "#aeaeae", "#e5e5e5", "#cccccc"],
  database: ["#252525", "#ffffff", "#c41230", "#a9b2bc", "#b8c2c9"],
};
function drawScene(canvas, scene, time) {
  const c = canvas.getContext("2d");
  const [ink, cream, accent, highlight, shade] = materials[scene];
  const lightLines =
    scene === "aaru" ||
    scene === "store" ||
    scene === "database" ||
    document.documentElement.dataset.theme === "dark";
  const detail = lightLines ? "#ffffffbc" : ink;
  const { sin, cos, PI } = Math,
    tau = 2 * PI;
  const turn = time * 0.42 + 0.56;
  const tilt = 0.31;
  c.setTransform(2, 0, 0, 2, 420, 278);
  c.clearRect(-210, -139, 420, 280);
  c.lineJoin = "round";
  c.lineCap = "round";
  function shape(points, color, stroke = ink, width = 1.7) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    if (color) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function oval(x, y, rx, ry, color, stroke = ink, width = 1.7) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  const sequence = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  function project(x, y, z) {
    const depth = z * cos(turn) - x * sin(turn);
    return [
      x * cos(turn) + z * sin(turn),
      y * cos(tilt) + depth * sin(tilt),
      depth * cos(tilt) - y * sin(tilt),
    ];
  }
  function orbit(angle, radius, y = 0) {
    return project(radius * cos(angle), y, radius * sin(angle));
  }
  function sparkle(x, y, r) {
    shape(
      sequence(8, (i) => [
        x + cos((i * PI) / 4) * (i % 2 ? r * 0.24 : r),
        y + sin((i * PI) / 4) * (i % 2 ? r * 0.24 : r),
      ]),
      detail,
      null,
    );
  }
  for (let i = -5; i <= 5; i++) {
    const w = Math.sqrt(36 - i * i) * 16;
    shape(
      [
        [-w, 119 + i * 1.9],
        [w, 119 + i * 1.9],
      ],
      null,
      detail,
      0.7,
    );
  }
  sparkle(-139, -55, 7 + sin(time * 2) * 2);
  sparkle(146, 32, 9 - sin(time * 2) * 2);
  sparkle(158, 17, 3);
  sparkle(-122, 66, 4);
  c.translate(0, 3 * sin(time * 1.7));
  function population() {
    const r = 92;
    oval(0, 0, r, r, cream);
    for (let i = -3; i <= 3; i++) {
      const y = i * 22;
      shape(
        sequence(65, (j) => orbit((j * tau) / 64, Math.sqrt(r * r - y * y), y)),
        null,
        shade,
        0.85,
      );
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 12;
      shape(
        sequence(65, (j) =>
          orbit(a, r * cos((j * tau) / 64), r * sin((j * tau) / 64)),
        ),
        null,
        shade,
        0.85,
      );
    }
    const nodes = sequence(32, (i) => {
      const y = 1 - (2 * (i + 0.5)) / 32;
      return orbit(i * 2.39996, r * Math.sqrt(1 - y * y), r * y);
    })
      .filter((p) => p[2] > 0)
      .sort((a, b) => a[2] - b[2]);
    nodes.forEach(([x, y, z], i) => {
      for (const [u, v, w] of nodes.slice(i + 1)) {
        if (Math.hypot(x - u, y - v, z - w) < 68)
          shape(
            [
              [x, y],
              [u, v],
            ],
            null,
            ink,
            1.1,
          );
      }
    });
    oval(0, 0, r, r, null, ink, 2);
    nodes.forEach(([x, y, z]) => {
      const size = 3 + (11 * z) / r;
      oval(x, y, size, size, z > 58 ? accent : highlight, ink, 1.5);
      if (size > 7) {
        oval(x, y - size * 0.22, size * 0.27, size * 0.27, ink, null);
        c.beginPath();
        c.arc(x, y + size * 0.52, size * 0.52, PI, tau);
        c.fillStyle = ink;
        c.fill();
      }
    });
    c.rotate(-0.39);
    const satellite = time * 0.95;
    shape(
      sequence(65, (i) => [144 * cos((i * PI) / 64), 30 * sin((i * PI) / 64)]),
      null,
      ink,
      1.8,
    );
    for (let i = 0; i < 2; i++) {
      const a = satellite + i * PI,
        x = 144 * cos(a),
        y = 30 * sin(a);
      if (sin(a) > 0 || Math.abs(x) > 98) oval(x, y, 6, 6, accent);
    }
  }
  function box(w, h, d, details, sideColor = shade) {
    const x = w / 2,
      y = h / 2,
      z = d / 2;
    const front = Math.sign(cos(turn)) || 1,
      side = sin(turn) > 0 ? -1 : 1;
    const surface = (u, v) => project(u * front, v, z * front);
    shape(
      [
        project(-x, -y, -z),
        project(x, -y, -z),
        project(x, -y, z),
        project(-x, -y, z),
      ],
      cream,
    );
    shape(
      [
        project(x * side, -y, z),
        project(x * side, -y, -z),
        project(x * side, y, -z),
        project(x * side, y, z),
      ],
      sideColor,
    );
    shape(
      [surface(-x, -y), surface(x, -y), surface(x, y), surface(-x, y)],
      cream,
    );
    c.save();
    const [u, v] = surface(0, 0);
    c.transform(
      front * cos(turn),
      -front * sin(turn) * sin(tilt),
      0,
      cos(tilt),
      u,
      v,
    );
    c.beginPath();
    c.rect(-x, -y, w, h);
    c.clip();
    details(front);
    c.restore();
  }
  function panel(x, y, w, h, fill = cream) {
    shape(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      fill,
    );
  }
  function computer() {
    box(141, 150, 100, (face) => {
      if (face < 0) {
        for (let i = 0; i < 9; i++) panel(-47, -54 + i * 7, 94, 2, ink);
        panel(-32, 34, 64, 15, shade);
        return;
      }
      panel(-58, -61, 116, 88, ink);
      panel(-30, -50, 58, 66, cream);
      for (let i = 0; i < 4; i++) {
        panel(-23, -42 + i * 14, 8, 8, i < 3 ? accent : cream);
        panel(-8, -40 + i * 14, 25, 2, ink);
      }
      panel(1, 45, 55, 5, ink);
      oval(-49, 47, 5, 5, accent);
      c.translate(5 + sin(time * 2) * 13, -3 + cos(time * 2) * 8);
      shape(
        [
          [0, 0],
          [5, 40],
          [14, 30],
          [23, 46],
          [31, 41],
          [21, 26],
          [35, 23],
        ],
        accent,
      );
    });
  }
  function calendar() {
    box(
      181,
      146,
      27,
      (face) => {
        panel(-91, -75, 182, 37, accent);
        for (let i = 0; i < 7; i++) panel(-67 + i * 21, -68, 7, 19, cream);
        for (let i = 0; i < 20; i++) {
          const x = -77 + (i % 5) * 32,
            y = -26 + Math.floor(i / 5) * 24;
          panel(x, y, 26, 18, (i + face) % 4 === 0 ? highlight : cream);
          if ((i + face) % 3 === 0)
            shape(
              [
                [x + 6, y + 9],
                [x + 11, y + 13],
                [x + 20, y + 4],
              ],
              null,
              ink,
              2.5,
            );
        }
      },
      ink,
    );
  }
  function store() {
    box(156, 124, 119, () => {
      panel(-64, -27, 74, 68, shade);
      panel(20, -28, 47, 90, highlight);
      panel(27, -19, 33, 42, cream);
      oval(28, 35, 2, 2, ink);
      for (let i = 0; i < 10; i++) {
        const x = -78 + i * 15.6;
        panel(x, -62, 15.6, 33, i % 2 ? cream : accent);
      }
      shape(
        [
          [-50, 1],
          [-35, -13],
        ],
        null,
        cream,
        4,
      );
      shape(
        [
          [-48, 15],
          [-25, -8],
        ],
        null,
        cream,
        4,
      );
    });
    c.translate(0, -95 + sin(time * 3) * 4);
    c.beginPath();
    c.moveTo(0, 25);
    c.bezierCurveTo(-64, -38, 64, -38, 0, 25);
    c.fillStyle = accent;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.stroke();
    oval(0, -4, 7, 7, cream);
  }
  function database() {
    for (let i = 2; i >= 0; i--) {
      const y = i * 54 - 77;
      c.fillStyle = cream;
      c.fillRect(-78, y, 156, 44);
      oval(0, y + 44, 78, 24, cream);
      c.fillStyle = cream;
      c.fillRect(-78, y, 156, 43);
      for (const x of [-78, 78])
        shape(
          [
            [x, y],
            [x, y + 44],
          ],
          null,
        );
      for (let j = 0; j < 28; j++) {
        const a = turn + (j * tau) / 28;
        if (sin(a) < 0) continue;
        const x = 78 * cos(a),
          v = y + 24 * sin(a);
        if (j % 7 === 0) oval(x, v + 22, 6 * sin(a), 6, accent);
        else
          shape(
            [
              [x, v + 10],
              [x, v + 34],
            ],
            null,
            ink,
            1.4,
          );
      }
      oval(0, y, 78, 24, i ? cream : highlight);
    }
  }
  const models = {
    aaru: population,
    computer,
    calendar,
    store,
    database,
  };
  c.save();
  models[scene]();
  c.restore();
}
