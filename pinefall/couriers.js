import { trade } from "./orders.js";
import { market, distance } from "./world.js";

export const crew = [
  ["Ember", "Fox", 24, "#f34835", "Bramble"],
  ["Pipkin", "Rabbit", 32, "#fa76b7", "Tusk"],
  ["Maple", "Raccoon", 44, "#36ceb6", "Ironpaw"],
  ["Wisp", "Owl", 60, "#9462ea", "Hush"],
  ["Mochi", "Cat", 68, "#f69847", "Timber King"],
  ["Pebble", "Otter", 76, "#f48e48", "Breaker"],
  ["Flurry", "Seal", 84, "#82caef", "Blue Fang"],
  ["Nori", "Penguin", 92, "#fab942", "Drift"],
  ["Biscuit", "Beaver", 100, "#bc7c4e", "Icejaw"],
  ["Finn", "Walrus", 108, "#ff8373", "Tide King"],
  ["Hazel", "Squirrel", 116, "#ec7456", "Flint"],
  ["Sprig", "Deer", 124, "#ffb877", "Briar"],
  ["Clover", "Badger", 132, "#8a9ed1", "Gravel"],
  ["Luna", "Lynx", 140, "#e889bf", "Dusk"],
  ["Echo", "Wolf", 148, "#9985ef", "Thorn King"],
  ["Poppy", "Panda", 156, "#f43964", "Comet"],
  ["Bram", "Moose", 164, "#b77234", "Solstice"],
  ["Nova", "Husky", 172, "#46bcdf", "Eclipse"],
  ["Sunny", "Tiger", 180, "#ffa737", "Sunfire"],
  ["Aster", "Polar Bear", 188, "#76eada", "Aurora King"],
].map(([name, animal, capacity, paint, boss], i) => ({
  name,
  animal,
  capacity,
  paint,
  boss,
  sled: [1200, 2000, 3200, 4800][i] ?? 6000 + (i - 4) * 900,
  rally: 7000 + i * 2000,
}));

export function vehicle(driver, sales) {
  return sales >= driver.rally ? 2 : sales >= driver.sled ? 1 : 0;
}
export const revenue = (s) => s.sold * 3 + s.meatSold * 12;
export const teamSize = (s) => s.rescued.length;
export const harvested = (s) =>
  s.sold + s.logs + s.trips.reduce((n, trip) => n + trip.logs, 0);

export function dispatch(state, time) {
  const { trips } = state;
  if (!state.logs && !state.meat) return;
  const count = teamSize(state);
  if (!count) return;
  let slot = (state.nextCourier ?? 0) % count;
  let checked = 0;
  while (
    checked < count &&
    trips.some((trip) => trip.index === state.rescued[slot])
  ) {
    slot = (slot + 1) % count;
    checked++;
  }
  if (checked === count) return;
  state.nextCourier = (slot + 1) % count;
  const index = state.rescued[slot];
  const rank = state.delivery ?? 0;
  const stage = vehicle(crew[index], revenue(state));
  const capacity = crew[index].capacity + rank * 8 + stage * 16;
  const meat = Math.min(state.meat, capacity);
  const logs = Math.min(state.logs, capacity - meat);
  const duration =
    Math.min(3400, 1200 + distance(state, market) * 3) /
    (1 + index * 0.18 + rank * 0.15 + stage * 0.6);
  const trip = {
    index,
    logs,
    meat,
    x: state.x,
    y: state.y,
    start: time,
    arrival: time + duration,
    end: time + duration * 1.7,
  };
  state.logs -= logs;
  state.meat -= meat;
  trips.push(trip);
  trips.sort((a, b) => a.arrival - b.arrival);
  return trip;
}

export function settle(state, time) {
  const receipts = [];
  for (const trip of state.trips) {
    if (time >= trip.arrival && (trip.logs || trip.meat)) {
      receipts.push({ name: crew[trip.index].name, ...trade(state, trip) });
    }
  }
  if (state.trips.some((trip) => time >= trip.end))
    state.trips = state.trips.filter((trip) => time < trip.end);
  return receipts;
}
