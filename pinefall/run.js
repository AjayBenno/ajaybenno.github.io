export function formatTime(ms, precise = false) {
  const digits = (n) => String(n).padStart(2, "0");
  const seconds = Math.floor(ms / 1000);
  const clock = digits(Math.floor(seconds / 60)) + ":" + digits(seconds % 60);
  return precise ? clock + "." + digits(Math.floor((ms % 1000) / 10)) : clock;
}

export function newRun(state) {
  const seed = (state.seed + 1 + Math.floor(Math.random() * 4294967295)) >>> 0;
  return {
    seed,
    x: 0,
    y: 0,
    stumps: {},
    calm: state.calm,
    muteChops: state.muteChops,
  };
}

export function runClock(state, now = () => performance.now()) {
  let last = null;
  function update() {
    const time = now();
    if (last !== null) state.elapsed += Math.max(0, time - last);
    last = time;
  }
  return {
    start() {
      if (!state.finished && last === null) update();
    },
    pause() {
      if (last !== null) update();
      last = null;
    },
    tick() {
      if (last !== null) update();
    },
    finish() {
      this.pause();
      state.finished = true;
    },
  };
}
