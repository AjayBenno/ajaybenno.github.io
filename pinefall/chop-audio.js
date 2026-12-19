export function chopAudio(button, state, save) {
  let context, noise;
  function update() {
    button.textContent = state.muteChops ? "Chop sounds off" : "Chop sounds on";
    button.setAttribute("aria-pressed", String(!state.muteChops));
  }
  function unlock() {
    if (state.muteChops || !window.AudioContext) return;
    if (!context) {
      context = new AudioContext();
      noise = context.createBuffer(
        1,
        Math.ceil(context.sampleRate * 0.09),
        context.sampleRate,
      );
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1;
    }
    if (context.state === "suspended") context.resume().catch(() => {});
  }
  button.onclick = () => {
    state.muteChops = !state.muteChops;
    update();
    unlock();
    save();
  };
  update();
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", (e) => {
    if (!e.repeat) unlock();
  });
  function strike(source, start, volume, duration) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(context.destination);
    source.connect(gain);
    source.start(start);
    source.stop(start + duration);
  }
  return (count, streak, reward) => {
    if (state.muteChops || context?.state !== "running") return;
    const t = context.currentTime;
    const crack = context.createBufferSource();
    crack.buffer = noise;
    strike(crack, t, 0.13, 0.052);
    const thud = context.createOscillator();
    thud.type = "triangle";
    thud.frequency.setValueAtTime((count > 1 ? 265 : 325) + streak * 22, t);
    thud.frequency.exponentialRampToValueAtTime(91, t + 0.085);
    strike(thud, t, 0.27, 0.16);
    if (reward) {
      for (const [i, pitch] of [784, 1175].entries()) {
        const bell = context.createOscillator();
        bell.frequency.value = pitch;
        strike(bell, t + 0.048 + i * 0.055, 0.055, 0.19);
      }
    }
  };
}
