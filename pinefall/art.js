export const canvas = document.querySelector("canvas");
export let c = canvas.getContext("2d", { alpha: false });
export function cacheSprite(paint) {
  const sheet = document.createElement("canvas");
  sheet.width = 64;
  sheet.height = 72;
  const screen = c;
  c = sheet.getContext("2d");
  c.translate(32, 60);
  paint();
  c = screen;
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
export function pine(stump) {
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
      oval(x, b - 3, 4 - i, 3, "#167277");
      oval(x, b - 6, 4 - i, 3, ice);
    }
    slope(y, w - 2, h - 4, "#247d80");
    slope(y - 2, w - 2, h - 5, ice);
    slope(y - 2, w - 4, h - 8, snow);
    for (let j = -2; j <= 2; j++)
      oval(j * (5 - i), y + h - 10 - Math.abs(j) * 2, 3, 3, snow);
  }
}
export function person(color, walk = 0, hair = false, logs = 0, swing = 0) {
  shadow(9);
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
  box(-5, -14, 11, 2, hair ? "#ec98cf" : gold);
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
  if (hair) {
    c.save();
    c.translate(8, -7);
    c.rotate(0.18 + swing);
    box(-1, -13, 3, 16, ink);
    box(0, -12, 1, 14, tan);
    box(-2, -14, 9, 6, ink);
    box(0, -13, 6, 4, "#8ba2c5");
    box(4, -13, 2, 4, snow);
    c.restore();
  }
  c.restore();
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
