import { c, box, courier, person } from "./art.js";
import { crew } from "./couriers.js";

const colors = ["#ffdb59", "#ff7199", "#59f6ec", "#fffbf1", "#c594ff"];
function polygon(fill, ...points) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function disc(x, y, w, h, color) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  c.fillStyle = color;
  c.fill();
}
function sky(t) {
  const gradient = c.createLinearGradient(0, 0, 0, 153);
  gradient.addColorStop(0, "#15163f");
  gradient.addColorStop(0.63, "#59459a");
  gradient.addColorStop(1, "#ff94aa");
  box(0, 0, 400, 160, gradient);
  for (let i = 0; i < 86; i++) {
    const x = (i * 171) % 400,
      y = (i * i * 53) % 130;
    box(x, y, 2, 2, "#fff9e4");
    if (i % 8 === 0) {
      box(x - 2, y, 6, 2, "#ffebac");
      box(x, y - 2, 2, 6, "#ffebac");
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = i * 62 - 22,
      y = 65 + ((i * 37) % 44);
    polygon("#544880", [x - 95, 155], [x, y], [x + 95, 155]);
    polygon(
      "#9ec6ef",
      [x - 23, y + 25],
      [x, y],
      [x + 27, y + 25],
      [x + 5, y + 17],
      [x - 3, y + 23],
      [x - 8, y + 16],
    );
  }
  for (const side of [-1, 1]) {
    c.save();
    c.translate(200, 0);
    c.scale(side, 1);
    polygon("#f9eb992d", [102, 0], [128, 0], [49, 140], [-61, 140]);
    polygon("#fff7b329", [109, 0], [119, 0], [23, 140], [-28, 140]);
    polygon("#211745", [138, 0], [200, 0], [200, 165], [186, 165], [172, 87]);
    polygon("#a72c64", [137, 0], [200, 0], [200, 155], [182, 134], [176, 80]);
    polygon("#f35070", [142, 0], [165, 0], [183, 82]);
    polygon("#662751", [172, 0], [185, 0], [188, 82]);
    box(175, 78, 25, 6, "#ffce47");
    for (let i = 0; i < 13; i++) {
      const x = i * 12,
        y = Math.sin(x * 0.023) * 18;
      box(x, y, 13, 2, "#201535");
      box(x, y + 2, 5, 5, colors[i % 5]);
    }
    c.restore();
  }
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.61 + i * 0.36) % 1;
    const r = 36 * (1 - (1 - u) ** 3);
    for (let j = 0; j < 14; j++) {
      const angle = (j * Math.PI) / 7;
      const x = [67, 315, 261][i] + Math.cos(angle) * r,
        y = [54, 61, 40][i] + Math.sin(angle) * r + u * u * 12;
      const size = 1 + Math.round((1 - u) * 3);
      box(x, y, size, size, colors[i]);
    }
  }
}
function stage() {
  box(0, 144, 400, 106, "#b1c9f8");
  for (let i = -7; i <= 7; i++) {
    polygon(
      i % 2 ? "#d7edff" : "#eafaff",
      [200 + i * 32, 144],
      [232 + i * 32, 144],
      [256 + i * 56, 250],
      [200 + i * 56, 250],
    );
  }
  for (const y of [144, 169, 201, 242]) box(0, y, 400, 2, "#9cbbe9");
  disc(200, 186, 85, 16, "#8677b688");
  for (const [y, w, hue] of [
    [161, 78, "#382864"],
    [142, 62, "#7941a8"],
    [120, 47, "#bf4376"],
  ]) {
    disc(200, y + 17, w, 12, "#21193e");
    box(200 - w, y, w * 2, 16, hue);
    disc(200, y + 13, w, 12, hue);
    disc(200, y + 5, w, 12, "#ef8839");
    disc(200, y + 2, w, 12, "#ffdb62");
    disc(200, y, w - 4, 10, "#fffbed");
    for (let i = -3; i <= 3; i++)
      box(198 + (i * w) / 4, y + 18 - Math.abs(i), 4, 4, "#ffea71");
  }
}
function crowd(ids, y, scale, t, offset) {
  ids.forEach((id, i) => {
    const side = i < ids.length / 2 ? -1 : 1;
    const x = 200 + side * (offset + Math.abs(i - (ids.length - 1) / 2) * 43);
    const lift = Math.max(0, Math.sin(t * 6 - id * 1.38));
    disc(x, y, 13 * scale, 4 * scale, "#50468055");
    c.save();
    c.translate(x, y - Math.round(lift * 11));
    c.scale(-side * scale, scale);
    courier(crew[id].animal, t + id, false, false);
    c.restore();
    if (lift > 0.82) {
      const heartY = id === 3 ? y - 68 : y - 53;
      box(x - 4, heartY, 3, 6, "#ff5177");
      box(x + 2, heartY, 3, 6, "#ff5177");
      box(x - 3, heartY + 2, 7, 5, "#ff5177");
      box(x - 1, heartY + 7, 3, 2, "#ff5177");
    }
  });
}
export function victoryStage(state, t) {
  sky(t);
  stage();
  const ids = state.rescued;
  crowd(ids.slice(0, 6), 148, 1.18, t, 72);
  crowd(ids.slice(6, 12), 188, 1.45, t, 72);
  crowd(ids.slice(12), 235, 1.7, t, 0);
  const lift = Math.max(0, Math.sin(t * 4.6));
  disc(200, 120, 20, 5, "#ad7599");
  c.save();
  c.translate(200, 120 - Math.round(lift * 13));
  c.scale(2.1, 2.1);
  person("#7843d3", 0, true, 0, state.coat, true);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 7, -10);
    c.scale(side, 1);
    c.rotate(-0.4 - lift * 0.75);
    box(-1, -3, 11, 6, "#212341");
    box(0, -2, 6, 4, "#9c63ee");
    box(6, -2, 3, 4, "#ffca96");
    c.restore();
  }
  for (const x of [-6, 0, 6]) box(x - 1, -35, 3, 6, "#ffdb52");
  box(-7, -31, 15, 3, "#fb9a26");
  box(-6, -31, 13, 2, "#fff171");
  box(-1, -32, 3, 3, "#31dac8");
  c.restore();
  for (let i = 0; i < 65; i++) {
    const x = (i * 73 + Math.sin(i + t * 2) * 9 + 400) % 400,
      y = (i * 53 + t * (24 + (i % 25))) % 250;
    if (x > 173 && x < 227 && y < 120) continue;
    box(x, y, i % 2 ? 5 : 3, i % 2 ? 3 : 6, colors[i % 5]);
  }
}
