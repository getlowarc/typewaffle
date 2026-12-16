let audio;

function play(build) {
  audio ??= new AudioContext();
  const gain = audio.createGain();
  gain.connect(audio.destination);
  build(audio, gain, audio.currentTime);
}

export const click = () => play((ctx, gain, now) => {
  const length = Math.floor(ctx.sampleRate * 0.025);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2200 + Math.random() * 500;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(filter).connect(gain);
  gain.gain.value = 0.5;
  source.start(now);
});

export const thud = () => play((ctx, gain, now) => {
  const tone = ctx.createOscillator();
  tone.type = 'triangle';
  tone.frequency.value = 130;
  tone.connect(gain);
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  tone.start(now);
  tone.stop(now + 0.17);
});
