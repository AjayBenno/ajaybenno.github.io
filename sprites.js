const habitats = [
  [
    "#131765",
    "#4f59e4",
    "#f28dfa",
    "#5343ac",
    "#293179",
    "#71edff",
    "#5065ed",
    "#24328d",
  ],
  [
    "#8675c8",
    "#eeadbf",
    "#ffda96",
    "#be788a",
    "#714e82",
    "#ffe6bf",
    "#f38d63",
    "#ab4760",
  ],
  [
    "#13888c",
    "#51dcb0",
    "#f5fc9c",
    "#51ac78",
    "#146260",
    "#e6ff83",
    "#61d393",
    "#167472",
  ],
  [
    "#22233e",
    "#62669b",
    "#eda9bc",
    "#43456b",
    "#20283f",
    "#faf0d3",
    "#aba6c5",
    "#5d567d",
  ],
  [
    "#b43753",
    "#ff8865",
    "#ffe78f",
    "#ab4556",
    "#592547",
    "#ffd077",
    "#ee545d",
    "#ac2551",
  ],
];
function drawHabitat(canvas, index, time, icon = false) {
  const c = canvas.getContext("2d");
  const ratio = canvas.clientWidth / canvas.clientHeight;
  const w =
    icon || !Number.isFinite(ratio)
      ? 160
      : Math.max(120, Math.round(104 * ratio));
  if (canvas.width !== w) canvas.width = w;
  const offset = Math.round((w - 160) / 2);
  c.setTransform(1, 0, 0, 1, offset, 0);
  const [sky, haze, horizon, hill, ground, light, body, shadow] =
    habitats[index];
  const black = "#181832",
    white = "#fff9e4",
    gold = "#ffce48";
  const { sin, cos, round } = Math;
  const pixel = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(round(x), round(y), w, h);
  };
  function oval(x, y, w, h, color) {
    for (let i = -h; i <= h; i++) {
      const span = round(w * Math.sqrt(1 - (i * i) / (h + 0.32) ** 2));
      pixel(x - span, y + i, 2 * span + 1, 1, color);
    }
  }
  function gem(x, y, r, color) {
    for (let i = -r; i <= r; i++) {
      const span = round((r - Math.abs(i)) * 0.68);
      pixel(x - span, y + i, 2 * span + 1, 1, color);
    }
  }
  function star(x, y, r, color) {
    pixel(x - r, y, r * 2 + 1, 1, color);
    pixel(x, y - r - 1, 1, r * 2 + 3, color);
    if (r > 2) pixel(x - 1, y - 1, 3, 3, color);
  }
  if (icon) c.clearRect(0, 0, 160, 104);
  if (!icon) {
    const gradient = c.createLinearGradient(0, 0, 0, 69);
    gradient.addColorStop(0, sky);
    gradient.addColorStop(0.63, haze);
    gradient.addColorStop(1, horizon);
    pixel(-offset, 0, w, 104, gradient);
    oval(122, 33, 17, 17, horizon);
    if (index === 0 || index === 3) oval(117, 27, 15, 15, haze);
    for (let i = 0; i < w / 3; i++) {
      const x = ((i * 57 + 8) % w) - offset,
        y = (i * i * 3 + i * 19) % 47;
      if (sin(i * 5 + time * 2) > 0.88) star(x, y, 1, white);
      else pixel(x, y, 1, 1, light);
    }
    for (let i = 0; i < 7; i++) {
      const x = ((i * 87 + time * (2 + (i % 3))) % (w + 53)) - 27 - offset,
        y = 30 + i * 5;
      c.globalAlpha = 0.48;
      pixel(x - 17, y, 34, 2, horizon);
      pixel(x - 9, y - 3, 16, 3, horizon);
      pixel(x, y - 5, 5, 5, horizon);
      c.globalAlpha = 1;
    }
    for (let x = -offset; x < w - offset; x++) {
      const peak = round(
        59 - 8 * sin(x * 0.098 + index) - 4 * cos(x * 0.24) - 2 * sin(x * 0.53),
      );
      pixel(x, peak, 1, 104 - peak, hill);
      if (x % 5 === 0) pixel(x, peak, 1, 2, horizon);
      const ridge = round(71 + 7 * sin(x * 0.083) - 3 * cos(x * 0.18));
      pixel(x, ridge, 1, 104 - ridge, ground);
    }
    for (let i = 0; i < w / 8; i++) {
      const x = ((i * 37) % w) - offset,
        y = 63 + round(7 * sin(i * 8)),
        h = 8 + ((i * 13) % 21);
      if (x > 40 && x < 120) continue;
      if (index === 1 || index === 3) {
        pixel(x, y - h, 10, h + 21, ground);
        for (let j = 0; j < h; j += 4)
          pixel(x + 2, y - h + j + 1, 2, 2, j % 3 ? hill : horizon);
      } else {
        for (let j = 0; j < 3; j++) {
          const base = y - 12 + j * 7;
          for (let k = 0; k < h / 2; k++)
            pixel(x - k, base + k, 1 + 2 * round(k), 2, ground);
        }
        pixel(x - 1, y - 8, 3, 24, ground);
      }
    }
    oval(80, 94, 71, 14, black);
    oval(80, 92, 68, 13, hill);
    oval(80, 89, 65, 11, light);
    oval(80, 89, 62, 10, ground);
    oval(80, 88, 59, 9, hill);
    oval(80, 89, 31, 5, ground);
    for (let i = 0; i < 56; i++)
      pixel(
        ((i * 37) % w) - offset,
        86 + ((i * 7) % 18),
        2,
        1,
        i % 3 ? ground : light,
      );
  }
  const bob = round(2 * sin(time * 3));
  c.save();
  c.translate(80, 52 + bob);
  const ball = (x, y, w, h, color) => {
    oval(x, y, w + 2, h + 2, black);
    oval(x, y, w, h, color);
  };
  const crest = (x, y, r, color) => {
    gem(x, y, r + 3, black);
    gem(x, y, r, color);
    gem(x - 1, y - 1, round(r * 0.46), white);
  };
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    if (index === 0) {
      const flap = round(4 * sin(time * 4));
      for (let i = 2; i >= 0; i--) {
        const x = 29 + (2 - i) * 4,
          y = -3 + i * 9 + flap;
        for (let j = 0; j < 15; j++) {
          const h = round(9 - j * 0.52);
          pixel(x + j - 3, y - j - 2, 5, h + 4, black);
        }
        for (let j = 0; j < 15; j++)
          pixel(x + j - 1, y - j, 2, round(9 - j * 0.52), j < 5 ? body : light);
      }
      crest(17, -20, 11, body);
    }
    if (index === 1) {
      ball(17, -23, 8, 16, body);
      oval(17, -24, 4, 11, shadow);
      ball(24, 14, 10, 11, light);
    }
    if (index === 2) {
      crest(19, -17, 15, light);
      crest(27, 9, 12, body);
      crest(28, 20, 8, light);
    }
    if (index === 3) {
      ball(20, -16, 9, 9, body);
      oval(20, -16, 5, 5, shadow);
      ball(24, 15, 8, 12, shadow);
    }
    if (index === 4) {
      crest(16, -21, 13, gold);
      ball(22, 1, 9, 12, body);
      crest(26, 12, 8, light);
    }
    ball(12, 30 - bob, 8, 5, index === 0 ? gold : light);
    c.restore();
  }
  ball(0, 15, 17, 16, shadow);
  oval(0, 17, 13, 12, body);
  oval(0, 19, 9, 9, light);
  for (const s of [-1, 1])
    ball(s * 16, 16 + round(s * 2 * sin(time * 3)), 5, 7, body);
  ball(0, -3, 24, 20, shadow);
  oval(0, -6, 23, 17, body);
  oval(-3, -9, 19, 13, light);
  oval(0, -4, 22, 14, body);
  if (index === 2) crest(0, -25, 10, gold);
  if (index === 4) crest(0, -26, 13, body);
  if (index === 0) {
    oval(0, -31, 16, 4, black);
    oval(0, -31, 14, 3, gold);
    oval(0, -31, 11, 1, sky);
    star(11, -33, 2, white);
  }
  if (index === 3) oval(0, -2, 20, 10, shadow);
  else oval(0, 3, 19, 11, light);
  for (const s of [-1, 1]) {
    const x = 10 * s;
    if (time % 4.1 > 3.92) pixel(x - 3, 0, 7, 2, black);
    else {
      oval(x, -1, 4, 6, black);
      pixel(x - 2, -5, 3, 4, white);
      pixel(x, 1, 3, 3, index === 3 ? light : haze);
    }
    pixel(s * 15 - 2, 5, 5, 2, "#ff9092");
  }
  pixel(-3, 5, 2, 2, black);
  pixel(2, 5, 2, 2, black);
  pixel(-2, 7, 5, 1, black);
  crest(0, -16, 4, index === 3 ? body : gold);
  crest(0, 18, 4, index === 1 ? shadow : gold);
  c.restore();
  if (!icon)
    for (let j = 0; j < 6; j++) {
      const a = j * 1.047 + time * 0.8;
      const x = 80 + cos(a) * 55,
        y = 54 + sin(a) * 35;
      star(x, y, round(2 + sin(a * 3 + time)), j % 2 ? gold : white);
    }
}
