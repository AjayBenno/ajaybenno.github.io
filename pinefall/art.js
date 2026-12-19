export const canvas = document.querySelector("canvas");
export let c = canvas.getContext("2d", { alpha: false });
export function onCanvas(surface, paint) {
  const screen = c;
  c = surface.getContext("2d");
  try {
    paint();
  } finally {
    c = screen;
  }
}
export function cacheSprite(paint) {
  const sheet = document.createElement("canvas");
  sheet.width = 64;
  sheet.height = 72;
  onCanvas(sheet, () => {
    c.translate(32, 60);
    paint();
  });
  return () => c.drawImage(sheet, -32, -60);
}
const ink = "#212341",
  ice = "#abd1ed",
  snow = "#fffefd",
  gold = "#ffce56",
  wood = "#904437",
  tan = "#e09455";
export function box(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function oval(x, y, w, h, color) {
  for (let i = -h; i <= h; i++) {
    const span = Math.round(w * Math.sqrt(1 - (i * i) / (h + 0.25) ** 2));
    box(x - span, y + i, 2 * span + 1, 1, color);
  }
}
function slope(y, w, h, color) {
  for (let i = 0; i < h; i++) {
    const r = Math.round((w * (i + 1)) / h);
    box(-r, y + i, r * 2 + 1, 1, color);
  }
}
function shadow(w) {
  oval(2, 1, w, Math.ceil(w * 0.28), "#84addb99");
}
export function log(x, y) {
  box(x, y, 14, 5, ink);
  box(x + 1, y + 1, 12, 3, wood);
  box(x + 1, y + 1, 10, 1, tan);
  box(x + 10, y + 1, 3, 3, "#ffbf70");
  box(x + 11, y + 2, 1, 1, wood);
}
export function pine(stump, rare = false, area) {
  shadow(stump ? 7 : 16);
  box(-4, -12, 9, 13, ink);
  box(-3, -12, 6, 12, wood);
  box(-2, -11, 2, 11, tan);
  if (stump) {
    oval(0, -10, 5, 2, ink);
    oval(0, -10, 4, 1, tan);
    box(-2, -10, 4, 1, wood);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const y = -29 - i * 9,
      w = 17 - 3 * i,
      h = 20 - i * 2;
    slope(y, w, h, "#1e3852");
    for (let j = -2; j <= 2; j++) {
      const x = Math.round(j * w * 0.37),
        b = y + h - Math.abs(j) * 2;
      oval(x, b - 1, 5 - i, 3, "#1e3852");
      oval(x, b - 3, 4 - i, 3, rare ? "#b65f27" : (area?.leaves ?? "#167277"));
      oval(x, b - 6, 4 - i, 3, rare ? gold : (area?.tips ?? ice));
    }
    slope(y, w - 2, h - 4, rare ? "#e99929" : (area?.leaves ?? "#247d80"));
    slope(y - 2, w - 2, h - 5, rare ? gold : (area?.tips ?? ice));
    slope(y - 2, w - 4, h - 8, rare ? "#fff5a5" : (area?.shade ?? snow));
    for (let j = -2; j <= 2; j++)
      oval(
        j * (5 - i),
        y + h - 10 - Math.abs(j) * 2,
        3,
        3,
        rare ? "#fff5a5" : (area?.shade ?? snow),
      );
  }
  if (rare) {
    box(-1, -54, 3, 10, ink);
    box(-5, -51, 11, 4, ink);
    box(0, -53, 1, 8, gold);
    box(-4, -50, 9, 2, gold);
  }
}
export function person(
  color,
  walk = 0,
  hair = false,
  logs = 0,
  coat = 0,
  airborne = false,
) {
  if (!airborne) shadow(9);
  for (const s of [-1, 1]) {
    box(s * 4 - 2, -6 + s * walk, 5, 7, ink);
    box(s * 4 - 1, -3 + s * walk, 3, 2, "#733e43");
  }
  c.save();
  c.translate(0, -Math.abs(walk));
  if (hair) {
    oval(0, -16, 10, 10, ink);
    box(-10, -20, 20, 13, ink);
  }
  box(-7, -14, 15, 11, ink);
  box(-6, -13, 13, 8, color);
  box(-4, -10, 8, 4, "#ffffff30");
  box(0, -13, 1, 9, ink);
  for (let s of [-1, 1]) {
    box(s * 7 - 2, -13, 5, 9, ink);
    box(s * 7 - 1, -12, 3, 5, color);
  }
  box(-6, -15, 13, 4, ink);
  box(
    -5,
    -14,
    11,
    2,
    hair
      ? ["#ec98cf", snow, "#76ffee", gold][coat ? 1 + ((coat - 1) % 3) : 0]
      : gold,
  );
  if (coat) {
    for (const s of [-1, 1])
      box(s * 7 - 1, -9, 3, 2, coat && coat % 3 === 0 ? gold : snow);
    if (coat >= 2) box(0, -12, 2, 3, gold);
  }
  oval(0, -21, 9, 8, ink);
  oval(0, -19, 7, 5, "#ffca96");
  box(-5, -21, 10, 2, "#f29a77");
  for (const x of [-4, 3]) {
    box(x, -20, 2, 3, ink);
    box(x - 1, -17, 3, 1, "#ed826d");
  }
  if (hair) {
    oval(0, -25, 8, 5, ink);
    oval(-4, -23, 5, 3, "#392638");
    oval(5, -24, 4, 3, "#392638");
    for (let s of [-1, 1]) {
      box(s * 8 - 1, -22, 3, 13, ink);
      box(s * 8, -22, 1, 11, "#644043");
    }
    box(-6, -25, 4, 1, "#835352");
    box(5, -24, 3, 2, gold);
  } else {
    box(-8, -26, 16, 5, color);
    box(-10, -24, 20, 4, ink);
    box(-9, -23, 18, 2, color);
    oval(0, -29, 3, 2, snow);
  }
  for (let i = 0; i < Math.min(logs, 15); i++) log(-20, -7 - i * 3);
  c.restore();
}
const bladeShape = [
  [23, -8],
  [31, -8],
  [31, 1],
  [35, 7],
  [31, 9],
  [23, 9],
  [19, 7],
  [23, 1],
];
function bladeFace(points, fill, outline = false) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  if (outline) {
    c.lineWidth = 2;
    c.strokeStyle = ink;
    c.stroke();
  }
  c.fillStyle = fill;
  c.fill();
}
export function axe(rank, hot = false, spectral = false) {
  if (rank > 3) rank = 1 + ((rank - 1) % 3);
  c.save();
  c.translate(-27, 0);
  box(7, -2, 23, 6, ink);
  box(8, -1, 20, 4, wood);
  box(8, -1, 20, 2, tan);
  for (const x of [9, 13, 20]) box(x, -1, 2, 4, gold);
  c.lineJoin = "round";
  for (let i = 3; i >= 0; i--) {
    c.save();
    c.translate(i * 0.55, i * 0.65);
    bladeFace(
      bladeShape,
      i ? "#3c4f79" : spectral ? "#c7baff" : "#8cb6d7",
      true,
    );
    c.restore();
  }
  bladeFace(
    [
      [23, -8],
      [31, -8],
      [30, -5],
      [24, -5],
    ],
    ice,
  );
  bladeFace(
    [
      [23, 1],
      [31, 1],
      [35, 7],
      [31, 9],
      [23, 9],
      [19, 7],
    ],
    hot
      ? "#ffac31"
      : spectral
        ? "#ac71ff"
        : ["#70e0f8", "#3affbd", "#d789ff", gold][rank],
  );
  bladeFace(
    [
      [19, 7],
      [24, 5],
      [30, 5],
      [35, 7],
      [31, 9],
      [23, 9],
    ],
    hot ? "#fff9b0" : snow,
  );
  if (rank) box(23, -6, 8, 2, ["", "#3affbd", "#d789ff", gold][rank]);
  box(24, -3, 6, 5, ink);
  box(25, -2, 4, 3, gold);
  box(25, -2, 2, 1, snow);
  c.restore();
}
function palisadePost(x, y) {
  box(x - 3, y - 17, 7, 18, ink);
  box(x - 2, y - 18, 5, 1, ink);
  box(x - 2, y - 14, 5, 14, wood);
  box(x - 2, y - 13, 3, 11, tan);
  box(x - 1, y - 11, 1, 5, "#c97642");
  box(x - 2, y - 16, 5, 4, ice);
  box(x - 2, y - 16, 5, 2, snow);
  box(x - 1, y - 17, 3, 1, snow);
}
export function fortPiece(kind, t = 0) {
  if (kind === "wall") {
    box(-12, 0, 24, 4, "#84addb99");
    for (let x = -9; x <= 9; x += 6) palisadePost(x, 0);
    box(-12, -7, 24, 4, ink);
    box(-12, -6, 24, 2, wood);
    for (const x of [-9, 9]) box(x, -6, 1, 1, gold);
  } else if (kind === "side") {
    box(-3, -12, 10, 24, "#84addb99");
    for (let y = -9; y <= 9; y += 6) palisadePost(0, y);
  } else if (kind === "tower") {
    shadow(12);
    for (const x of [-9, 4]) {
      box(x, -22, 6, 23, ink);
      box(x + 1, -21, 4, 21, wood);
      box(x + 1, -16, 2, 13, tan);
    }
    box(-11, -32, 23, 18, ink);
    box(-9, -30, 19, 14, wood);
    box(-7, -29, 15, 8, ink);
    box(-6, -28, 13, 6, gold);
    box(-6, -28, 13, 3, "#fff2b0");
    for (const x of [-3, 2]) box(x, -28, 2, 6, wood);
    box(-11, -20, 23, 2, tan);
    slope(-45, 13, 14, ink);
    slope(-43, 11, 11, ice);
    slope(-43, 9, 9, snow);
    box(-12, -32, 25, 2, ink);
  } else if (kind === "flag") {
    shadow(5);
    box(-2, -33, 4, 34, ink);
    box(-1, -32, 2, 32, tan);
    oval(0, -34, 3, 3, ink);
    oval(0, -34, 2, 2, gold);
    for (let x = 2; x < 21; x++) {
      const y = -30 + Math.sin(x * 0.4 - t * 5) * x * 0.09;
      const h = 14 - Math.max(0, x - 15) * 2;
      box(x, y + (14 - h) / 2, 1, h, ink);
      box(x, y + (14 - h) / 2 + 1, 1, h - 2, "#7843d3");
      const r = 3 - Math.abs(x - 9);
      if (r >= 0) box(x, y + 7 - r, 1, r * 2 + 1, gold);
    }
  }
}
export function cabin(t) {
  shadow(31);
  box(-26, -30, 53, 30, ink);
  for (let i = 0; i < 7; i++) {
    box(-24, -29 + i * 4, 49, 3, wood);
    box(-24, -29 + i * 4, 49, 1, tan);
  }
  box(-7, -17, 15, 17, ink);
  box(-5, -15, 11, 15, "#63323b");
  box(3, -8, 2, 2, gold);
  for (const x of [-21, 11]) {
    box(x, -18, 11, 12, ink);
    box(x + 1, -17, 9, 9, gold);
    box(x + 2, -16, 7, 3, "#fff2b0");
    box(x + 5, -17, 1, 9, wood);
    box(x, -13, 10, 1, wood);
    box(x - 1, -7, 13, 2, snow);
  }
  for (let i = 0; i < 4; i++) {
    const v = (t * 9 + i * 7) % 28;
    oval(17 + Math.sin(v / 5) * 3, -45 - v, 3 + i, 3, "#ffffff99");
  }
  box(13, -46, 9, 20, ink);
  box(14, -45, 7, 19, wood);
  box(12, -47, 11, 3, snow);
  slope(-54, 32, 31, ink);
  slope(-51, 29, 27, "#566892");
  slope(-52, 30, 25, ice);
  slope(-52, 28, 21, snow);
  box(-30, -27, 61, 3, ink);
  for (let j = -3; j <= 3; j++) oval(j * 8, -29, 5, 2, ice);
}
export function stall() {
  shadow(24);
  for (const x of [-18, 16]) box(x, -30, 3, 28, ink);
  person("#ec604e");
  box(-22, -12, 45, 13, ink);
  box(-20, -10, 41, 9, wood);
  box(-21, -11, 43, 3, tan);
  for (let i = 0; i < 5; i++) box(-19 + i * 8, -7, 6, 6, "#b65a3d");
  log(-17, -14);
  log(-14, -18);
  oval(10, -12, 4, 4, ink);
  oval(10, -12, 3, 3, gold);
  box(-22, -39, 45, 11, ink);
  for (let i = 0; i < 7; i++) {
    const x = -21 + i * 6,
      red = i % 2 === 0;
    box(x, -37, 6, 8, red ? "#ff6551" : "#fff1ca");
    oval(x + 3, -29, 3, 3, ink);
    oval(x + 3, -30, 3, 2, red ? "#d53743" : "#ffd590");
  }
  box(-22, -40, 45, 3, snow);
}
export function fire(t) {
  shadow(12);
  log(-10, -3);
  log(-3, 0);
  for (let i = -1; i <= 1; i++) {
    const h = 12 + Math.round(3 * Math.sin(t * 8 + i * 2));
    box(i * 4 - 2, -h, 5, h - 3, "#f35031");
    box(i * 4 - 1, -h + 3, 3, h - 6, gold);
  }
  oval(0, -6, 3, 3, "#fff0a4");
}
export function bear(walk, angry) {
  shadow(16);
  for (const s of [-1, 1]) {
    box(s * 9 - 4, -9 + walk * s, 8, 10, ink);
    box(s * 9 - 3, -7 + walk * s, 6, 6, "#744251");
  }
  oval(0, -13, 15, 13, ink);
  oval(0, -14, 13, 11, "#80444b");
  for (const x of [-10, 10]) {
    oval(x, -26, 5, 5, ink);
    oval(x, -26, 3, 3, "#be7254");
  }
  oval(0, -19, 14, 11, ink);
  oval(0, -20, 12, 9, "#ac5c46");
  oval(0, -15, 7, 5, "#f0ab70");
  oval(0, -17, 3, 2, ink);
  for (let s of [-1, 1]) {
    box(s * 7 - 1, -22, 3, 4, ink);
    box(s * 7, -21, 1, 1, angry ? "#ff5841" : snow);
    box(s * 8 - 3, -9, 6, 4, "#a75a48");
  }
}
export function label(x, y, text, color = "#fff7dc") {
  c.font = "16px Jersey, monospace";
  c.textAlign = "center";
  const w = Math.ceil(c.measureText(text).width / 2) + 4;
  box(x - w, y - 12, 2 * w, 16, ink);
  box(x - w + 1, y - 11, 2 * w - 2, 14, "#343458");
  c.fillStyle = color;
  c.fillText(text, Math.round(x), Math.round(y));
}
export function bar(x, y, percent) {
  box(x - 12, y, 25, 5, ink);
  box(x - 11, y + 1, Math.ceil(23 * percent), 3, "#ff6c63");
}

export function fox(t, moving) {
  shadow(8);
  const step = moving ? Math.round(Math.sin(t * 19) * 2) : 0;
  c.save();
  c.translate(0, -Math.abs(step));
  const orange = "#ed6a31";
  c.save();
  c.translate(-4, -5);
  c.rotate(0.55 + Math.sin(t * 5) * 0.2);
  oval(-6, 0, 7, 4, ink);
  oval(-6, 0, 6, 3, orange);
  box(-12, -1, 4, 3, snow);
  box(-11, -2, 2, 5, snow);
  c.restore();
  oval(0, -5, 7, 5, ink);
  oval(0, -5, 6, 4, orange);
  for (const s of [-1, 1]) {
    box(s * 4 - 1 + step * s, -3, 3, 4, ink);
    const x = 3 + s * 5;
    box(x - 2, -17, 5, 7, ink);
    box(x - 1, -18, 3, 2, ink);
    box(x - 1, -15, 3, 4, orange);
  }
  oval(3, -10, 8, 6, ink);
  oval(3, -10, 7, 5, orange);
  oval(4, -8, 6, 3, snow);
  for (const x of [1, 8]) box(x, -12, 2, 3, ink);
  box(4, -9, 3, 2, ink);
  box(-3, -5, 10, 2, "#1294b5");
  box(4, -5, 2, 3, gold);
  c.restore();
}

function masonry(x, y, w, h) {
  box(x, y, w, h, ink);
  box(x + 2, y + 2, w - 4, h - 4, "#56628a");
  for (let row = 0; row < h - 5; row += 6) {
    for (let dx = 2; dx < w - 2; ) {
      const width = Math.min(w - 2 - dx, dx === 2 && row % 12 ? 5 : 10);
      box(
        x + dx,
        y + row + 2,
        width - 1,
        5,
        dx > w * 0.68 ? "#69769c" : "#8d9cc4",
      );
      box(x + dx, y + row + 2, width - 1, 1, ice);
      dx += width;
    }
  }
}
function battlement(y, w) {
  box(-w, y, 2 * w + 1, 7, ink);
  box(-w + 1, y + 1, 2 * w - 1, 4, "#8599c4");
  for (let x = -w; x <= w - 5; x += 8) {
    box(x, y - 6, 7, 9, ink);
    box(x + 1, y - 5, 5, 7, ice);
    box(x + 1, y - 5, 5, 3, snow);
  }
}
function windowLight(x, y) {
  box(x - 4, y, 9, 13, ink);
  box(x - 2, y - 2, 5, 2, ink);
  box(x - 2, y, 5, 11, "#ff964a");
  box(x - 2, y + 1, 5, 6, "#fff9a5");
  box(x, y, 1, 11, wood);
  box(x - 2, y + 5, 5, 1, wood);
  box(x - 5, y + 12, 11, 2, snow);
}
function pennant(x, y) {
  box(x - 6, y, 13, 19, ink);
  box(x - 5, y + 1, 11, 17, "#8437bb");
  for (let i = 0; i < 5; i++)
    box(x - 5 + i, y + 18 + i, 11 - i * 2, 1, "#8437bb");
  box(x - 4, y + 1, 2, 16, "#b067e4");
  oval(x, y + 10, 3, 3, gold);
  box(x, y + 4, 1, 12, snow);
}
export function strongholdPiece(kind, t, tier) {
  if (!tier || kind === "flag") return fortPiece(kind, t);
  if (kind === "tower") {
    shadow(18);
    masonry(-16, -44, 33, 46);
    battlement(-44, 19);
    windowLight(0, -34);
    pennant(0, -20);
    if (tier >= 3) for (const x of [-14, 13]) box(x, -37, 2, 35, gold);
  } else if (kind === "side") {
    masonry(-6, -33, 13, 46);
    box(-5, -32, 10, 25, snow);
    for (const y of [-30, -22, -14]) box(3, y, 4, 5, ink);
  } else {
    masonry(-12, -24, 25, 26);
    battlement(-25, 12);
    if (tier >= 2) pennant(0, -21);
  }
}
export function gate() {
  for (const x of [-28, 28]) {
    masonry(x - 7, -34, 15, 36);
    windowLight(x, -24);
    box(x - 7, -35, 15, 3, gold);
  }
  masonry(-36, -45, 73, 14);
  battlement(-45, 36);
  for (let x = -18; x <= 18; x += 6) box(x, -32, 3, 5, ink);
  oval(0, -40, 6, 6, ink);
  oval(0, -40, 4, 4, gold);
  box(-1, -43, 3, 7, snow);
}
export function keep(t, royal) {
  function spire(x, y, w, h) {
    c.save();
    c.translate(x, y);
    masonry(-w, -h, w * 2 + 1, h + 2);
    const top = -h - w * 2;
    box(-1, top - 15, 3, 16, ink);
    oval(0, top - 15, 2, 2, gold);
    for (let i = 1; i <= 18; i++) {
      const dy = Math.sin(t * 4 + i * 0.35) * 2;
      box(i, top - 14 + dy, 1, Math.round(10 - i / 3), "#952cc0");
      box(i, top - 14 + dy, 1, 2, gold);
    }
    slope(top, w + 5, w * 2, ink);
    slope(top + 3, w + 2, w * 2 - 4, "#413487");
    slope(top + 4, w - 2, w * 2 - 6, "#8468e9");
    slope(top + 1, 5, 10, snow);
    for (let i = 1; i <= 2; i++)
      box((-i * w) / 3, top + i * w * 0.6, (i * w * 2) / 3 + 1, 2, gold);
    box(-w - 3, -h, w * 2 + 7, 4, ink);
    box(-w - 2, -h + 1, w * 2 + 5, 2, royal ? gold : snow);
    windowLight(0, -h + 8);
    if (h > 50) pennant(0, -h + 25);
    c.restore();
  }
  if (royal) for (const side of [-1, 1]) spire(26 * side, -27, 10, 48);
  spire(0, -21, 17, royal ? 77 : 58);
  masonry(-47, -41, 95, 43);
  battlement(-42, 47);
  for (const side of [-1, 1]) {
    windowLight(side * 19, -32);
    spire(side * 42, 0, 13, royal ? 62 : 47);
  }
  oval(0, -20, 12, 12, ink);
  box(-12, -20, 25, 21, ink);
  oval(0, -20, 9, 9, wood);
  box(-9, -20, 19, 20, wood);
  for (const dx of [-5, 0, 5]) box(dx, -25, 1, 25, ink);
  for (const y of [-19, -6]) box(-9, y, 19, 2, gold);
}
export function archer(animal, face, t, firing) {
  c.save();
  c.scale(face, 1);
  c.translate(0, Math.round(Math.sin(t * 3)) - (firing ? 2 : 0));
  const fur = {
    Rabbit: snow,
    Owl: "#ca874d",
    Raccoon: "#8798b1",
    Cat: "#ff9451",
  }[animal];
  oval(0, -5, 7, 6, ink);
  oval(0, -5, 5, 5, "#268e93");
  for (const x of [-5, 5]) {
    const height = animal === "Rabbit" ? 9 : 4;
    oval(x, -17, 3, height, ink);
    oval(x, -17, 2, height - 1, fur);
    if (animal === "Rabbit") box(x, -24, 1, 7, "#ff99ac");
  }
  oval(0, -12, 9, 8, ink);
  oval(0, -12, 8, 7, fur);
  if (animal === "Raccoon") box(-7, -15, 15, 5, ink);
  for (const x of [-3, 5]) {
    if (animal === "Owl") oval(x, -12, 3, 4, "#fff2a5");
    box(x - 1, -14, 3, 4, ink);
    box(x, -14, 1, 1, snow);
  }
  oval(1, -9, 3, 2, snow);
  box(0, -10, 3, 2, animal === "Owl" ? gold : ink);
  box(-7, -6, 14, 3, "#853fc4");
  box(0, -6, 3, 3, gold);
  const bow = firing ? 12 : 10;
  for (let y = -9; y <= 9; y++) {
    const x = bow + Math.round(4 * (1 - (y * y) / 81));
    box(x - 1, y - 8, 4, 1, ink);
    box(x, y - 8, 2, 1, gold);
    box(bow - (firing ? 0 : 3 * (1 - Math.abs(y) / 9)), y - 8, 1, 1, ink);
  }
  box(5, -9, 10, 2, wood);
  c.restore();
}
export function arrow(shot) {
  const u = shot.age / shot.flight,
    dx = shot.target.x - shot.x,
    dy = shot.target.y - 14 - shot.y;
  c.save();
  c.translate(shot.x + u * dx, shot.y + u * dy - 80 * u * (1 - u));
  c.rotate(Math.atan2(dy - 80 * (1 - 2 * u), dx));
  box(-11, -2, 17, 4, ink);
  box(-10, -1, 15, 2, gold);
  box(-12, -3, 5, 6, "#e34d62");
  box(-11, -1, 4, 2, snow);
  for (let i = 0; i < 5; i++) box(4 + i, i - 4, 1, 9 - 2 * i, ink);
  box(5, -1, 2, 3, snow);
  c.restore();
}

const coats = {
  Panda: "#fffbf4",
  Moose: "#7e4935",
  Husky: "#556885",
  Tiger: "#ff9233",
  "Polar Bear": "#e5f6ff",
  Squirrel: "#d76232",
  Deer: "#be825a",
  Badger: "#5c6278",
  Lynx: "#e8a45b",
  Wolf: "#7886af",
  Otter: "#ab6750",
  Seal: "#bacdea",
  Penguin: "#383759",
  Beaver: "#925546",
  Walrus: "#c18265",
};
export function courier(animal, t, moving, carrying) {
  if (animal === "Fox") fox(t, moving);
  else {
    const owl = animal === "Owl",
      rabbit = animal === "Rabbit";
    shadow(7);
    const fur =
      coats[animal] ??
      (animal === "Cat"
        ? "#f49d48"
        : rabbit
          ? snow
          : owl
            ? "#b56a42"
            : "#8798b1");
    const hop = moving ? Math.abs(Math.sin(t * 11)) : 0;
    c.save();
    c.translate(
      0,
      owl ? -12 + Math.sin(t * 6) * 2 : -Math.round(hop * (rabbit ? 6 : 2)),
    );
    if (animal === "Squirrel") {
      oval(-10, -10, 5, 10, ink);
      oval(-10, -10, 4, 9, fur);
      oval(-9, -14, 2, 3, tan);
    }
    if (animal === "Beaver") oval(-10, -4, 8, 3, ink);
    if (animal === "Raccoon" || animal === "Cat") {
      for (let i = 0; i < 5; i++)
        oval(
          -6 - i * 2,
          -4 - i,
          2,
          3,
          i % 2 && animal === "Raccoon" ? ink : fur,
        );
    }
    for (const side of [-1, 1]) {
      const x = side * 5;
      if (owl) {
        oval(x * 2, -6 + Math.sin(t * 18) * 4, 5, 3, ink);
        oval(x * 2, -6 + Math.sin(t * 18) * 4, 4, 2, fur);
      }
      oval(x, -2, 3, 2, ink);
      oval(x, -2, 2, 1, owl ? gold : fur);
      if (animal === "Moose") box(x + side * 2 - 3, -24, 7, 7, wood);
      if (animal === "Deer" || animal === "Moose") {
        box(x, -23, 2, 9, wood);
        box(x + side * 2, -21, 2, 4, wood);
      }
      if (animal === "Lynx" || animal === "Wolf") box(x + side, -21, 2, 6, ink);
      if (["Seal", "Penguin", "Walrus"].includes(animal)) {
        oval(x * 1.6, -4, 4, 2, fur);
        continue;
      }
      oval(x + 1, -15, 3, rabbit ? 9 : 4, ink);
      oval(x + 1, -15, 2, rabbit ? 8 : 3, fur);
      if (rabbit) box(x + 1, -21, 1, 6, "#ffaac2");
    }
    oval(0, -6, 7, 6, ink);
    oval(0, -6, 6, 5, fur);
    oval(1, -11, 9, 7, ink);
    oval(1, -11, 8, 6, fur);
    if (animal === "Panda") for (const x of [-2, 6]) oval(x, -11, 3, 4, ink);
    if (animal === "Husky") oval(2, -10, 6, 5, snow);
    if (animal === "Tiger") for (const x of [-3, 1, 5]) box(x, -17, 2, 3, ink);
    if (animal === "Badger") box(0, -17, 4, 9, snow);
    if (animal === "Wolf") oval(2, -9, 7, 4, "#c4d4ec");
    if (animal === "Lynx") for (const x of [-5, 7]) box(x, -10, 2, 1, wood);
    if (animal === "Penguin") oval(2, -10, 7, 5, snow);
    if (animal === "Walrus") for (const x of [-1, 4]) box(x, -8, 2, 7, snow);
    if (animal === "Beaver") box(1, -8, 3, 4, snow);
    if (animal === "Raccoon") box(-6, -13, 15, 5, ink);
    for (const x of [-2, 6]) {
      if (owl) oval(x, -11, 3, 4, "#fff2b0");
      box(x - 1, -13, 3, 4, ink);
      box(x, -13, 1, 1, snow);
    }
    oval(2, -8, 3, 2, snow);
    box(1, -9, 3, 2, owl || animal === "Penguin" ? gold : ink);
    box(-6, -5, 13, 2, rabbit ? "#e04887" : owl ? "#854be3" : "#00a589");
    c.restore();
  }
  if (carrying) {
    const y = animal === "Owl" ? -15 : -8;
    box(-14, y, 11, 9, ink);
    box(-13, y + 1, 9, 6, wood);
    box(-13, y + 1, 9, 2, tan);
    box(-10, y + 2, 3, 3, gold);
  }
}

export function snowmobile(driver, t, moving, carrying, rally) {
  const color = driver.paint;
  shadow(16);
  const phase = moving ? t * 19 : 0;
  if (moving) {
    for (let i = 0; i < 6; i++) {
      const age = (t * 3 + i / 6) % 1;
      oval(
        -13 - age * 18,
        1 - age * (i % 2 ? 7 : 12),
        1 + Math.floor(age * 2),
        1,
        i % 2 ? snow : "#85d8f9",
      );
    }
  }
  box(-16, -5, 19, 6, ink);
  box(-14, -6, 16, 8, ink);
  for (let i = 0; i < 4; i++)
    box(-14 + i * 4 + Math.floor(phase % 4), -2, 2, 3, "#627198");
  box(8, -5, 3, 7, ink);
  box(4, 0, 15, 3, ink);
  box(17, -2, 4, 4, ink);
  box(19, -4, 3, 3, ink);
  box(5, 1, 13, 1, rally ? gold : ice);
  c.save();
  c.translate(0, Math.round(Math.sin(phase) * 0.55));
  c.save();
  c.translate(-4, driver.animal === "Owl" ? 2 : -7);
  c.scale(0.84, 0.84);
  courier(driver.animal, t, false, false);
  c.restore();
  box(-17, -9, 29, 6, ink);
  box(-14, -7, 24, 2, color);
  box(2, -13, 10, 8, ink);
  box(6, -16, 4, 5, ink);
  box(4, -18, 4, 4, ink);
  box(6, -16, 2, 4, "#70e9ff");
  box(10, -11, 5, 6, ink);
  box(14, -9, 4, 4, ink);
  box(4, -11, 6, 5, color);
  box(8, -9, 6, 3, color);
  box(12, -9, 3, 2, "#fff7a5");
  box(2, -6, 9, 1, rally ? gold : snow);
  if (rally) {
    box(-17, -12, 6, 5, ink);
    box(-17, -11, 5, 2, gold);
    box(6, -10, 2, 3, gold);
  }
  if (carrying) {
    box(-18, -16, 9, 8, ink);
    box(-17, -15, 7, 5, tan);
    box(-14, -15, 2, 6, wood);
  }
  c.restore();
}
export function transport(rank, t, moving, boost) {
  if (rank < 3) {
    for (const x of [-4, 4]) {
      box(x - 3, 0, 8, 3, ink);
      box(x - 2, 1, 6, 1, snow);
      box(x + 3, -1, 2, 2, ice);
    }
    return;
  }
  if (rank < 6) {
    oval(0, 1, 15, 3, ink);
    oval(0, 0, 14, 2, "#a267ff");
    box(-11, -1, 3, 3, gold);
    box(9, -1, 3, 3, gold);
    box(13, -3, 3, 4, ink);
    return;
  }
  if (moving) {
    const flame = 9 + Math.round(Math.sin(t * 38) * 3);
    box(-14 - flame, -4, flame + 2, 5, boost ? "#ff6345" : "#2dcbff");
    box(-10 - flame, -3, flame, 3, boost ? gold : snow);
  }
  box(-14, -6, 12, 8, ink);
  box(-13, -5, 7, 4, "#765cc3");
  box(-12, 2, 27, 3, ink);
  box(-10, 3, 24, 1, ice);
  box(-8, -1, 23, 4, ink);
  box(-6, 0, 19, 2, "#f36541");
  box(7, -5, 10, 7, ink);
  box(9, -4, 7, 4, "#eb4c46");
  box(13, -3, 3, 2, gold);
  box(15, -1, 4, 3, ink);
}

const plumage = [
  ["#547ed3", "#9ce7ff", "#ffffff"],
  ["#512883", "#9852ea", "#f99bff"],
  ["#1b80aa", "#37e6ca", "#f3ffff"],
  ["#c0313b", "#ff8c24", "#fff170"],
  ["#4944b2", "#26e8c2", "#f69dff"],
];
export function wings(rank, t) {
  const [shade, body, tip] = plumage[rank];
  const flap = Math.round(3 * Math.sin(8 * t));
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    c.translate(5, -13);
    if (rank === 0 || rank === 3) {
      const n = rank === 3 ? 7 : 5;
      for (let i = 0; i < n; i++) {
        const x = i * 2,
          y = 4 - i * 3 + Math.round((i * flap) / n),
          length = 6 + i + (rank === 3 ? 3 : 0);
        box(x, y - 2, length + 2, 6, ink);
        box(x, y - 1, length + 1, 4, shade);
        box(x + 1, y - 1, length, 2, body);
        box(x + length - 3, y - 1, 4, 2, tip);
      }
    } else if (rank === 2) {
      for (const dir of [-1, 1]) {
        const x = dir < 0 ? 13 : 10,
          y = dir < 0 ? -8 + flap : 5;
        oval(x, y, dir < 0 ? 10 : 7, dir < 0 ? 10 : 6, ink);
        oval(x, y, dir < 0 ? 8 : 5, dir < 0 ? 8 : 4, shade);
        oval(x, y, 4, 4, body);
        oval(x + 1, y - 1, 2, 2, tip);
      }
      box(0, -4, 10, 6, ink);
      box(0, -3, 9, 3, body);
    } else {
      const span = rank === 4 ? 32 : 23;
      for (let x = 0; x < span; x++) {
        const top = Math.round(
          -Math.min(x, 12) * 1.2 +
            Math.max(0, x - 12) * 0.6 +
            (flap * x) / span,
        );
        const h = Math.max(
          2,
          Math.round(
            5 +
              Math.sin((x / span) * Math.PI) * 11 -
              4 * Math.abs(Math.sin((x / span) * Math.PI * 3)),
          ),
        );
        box(x, top, 1, h, ink);
        if (h > 4) box(x, top + 2, 1, h - 4, shade);
        if (h > 6) box(x, top + 2, 1, Math.floor(h * 0.42), body);
        if (rank === 4 && x % 7 === 5) box(x, top - 3, 2, 5, tip);
      }
      box(10, -16, 4, 4, ink);
      box(11, -16, 2, 3, tip);
    }
    c.restore();
  }
}

export function pawPrint(point, t) {
  c.save();
  c.translate(point.x, point.y);
  const { gold, distance } = point;
  c.globalAlpha = Math.min(
    1,
    Math.max(0, (182 - distance) / 36),
    Math.max(0, (distance - 12) / 16),
  );
  if (gold) {
    oval(0, 1, 11, 11, ink);
    oval(0, 0, 10, 10, "#dd7934");
    oval(0, -1, 9, 9, "#ffdf54");
    box(-5, -8, 8, 1, snow);
    const size = 2 + Math.round(Math.sin(t * 5));
    box(8 - size, -9, 2 * size + 1, 1, "#ffab24");
    box(8, -9 - size, 1, 2 * size + 1, "#ffab24");
    box(7, -10, 3, 3, snow);
  } else c.scale(0.76, 0.76);
  c.rotate(point.angle + Math.PI / 2);
  function pad(x, y, w, h) {
    if (!gold) oval(x, y + 1, w + 1, h + 1, "#f6ffff");
    oval(x, y, w, h, gold ? ink : "#475982");
    if (!gold) oval(x, y + 1, w - 1, h - 1, "#829dc5");
  }
  for (const side of [-1, 1]) {
    pad(side * 2, -5, 1, 2);
    pad(side * 5, -2, 1, 2);
  }
  pad(0, 2, 3, 2);
  box(-4, 3, 9, 2, gold ? ink : "#475982");
  c.restore();
}
