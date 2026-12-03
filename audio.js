const assets = './assets/';
const clips = ['touch', 'foam', 'brush', 'place', 'finish', 'bell', 'pulse', 'air', 'leaf', 'chomp', 'restore',
  'water', 'heart', 'fabric', 'latch', 'paper', 'shoe', 'sip', 'pump', 'rinsing', 'unwrap', 'splatter', 'tighten', 'exhale', 'muffled'];

export function clinicAudio(initiallyMuted, {roomVolume = .46, closeVolume = roomVolume, score = 'morning', recorded = false, pauseWhen} = {}) {
  const music = new Audio();
  music.loop = true;
  music.volume = roomVolume;
  music.preload = 'none';
  const effects = new Map();
  const playing = new Set();
  const recordings = recorded ? [...clips, 'faucet', 'brush-return'] : clips;
  let context;
  let level;
  let active = false;
  let muted = initiallyMuted;
  let fade;
  let prepared;

  async function fetchAudio(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error('Could not load '+path);
    return response;
  }

  function prepare(onAsset = () => {}) {
    if (prepared) return prepared;
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const decoder = Offline ? new Offline(1, 1, 24000) : null;
    const directory = assets;
    const tracks = recordings.map(async key => {
      const response = await fetchAudio(directory + key + '.wav');
      const data = await response.arrayBuffer();
      if (decoder) effects.set(key, await decoder.decodeAudioData(data));
      onAsset();
    });
    const scoreTrack = fetchAudio(assets + score + '.m4a').then(response => response.blob()).then(blob => {
      music.preload = 'auto';
      music.src = URL.createObjectURL(blob);
      music.load();
      onAsset();
    });
    prepared = Promise.all([...tracks, scoreTrack]);
    return prepared;
  }

  function update() {
    const silent = muted || document.hidden || pauseWhen?.matches;
    if (active && !silent) {
      if (music.paused) music.play().catch(() => {});
      if (context?.state === 'suspended') context.resume().catch(() => {});
    } else {
      music.pause();
    }
    if (level) level.gain.value = silent ? 0 : recorded ? .79 : .55;
  }

  function start() {
    active = true;
    if (!context && !muted) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        try {
          context = new AudioContext();
          level = context.createGain();
          const limiter = context.createDynamicsCompressor();
          limiter.threshold.value = -13;
          limiter.ratio.value = 5;
          level.connect(limiter);
          limiter.connect(context.destination);
        } catch {}
      }
    }
    if (!prepared) prepare().then(update).catch(error => console.error(error));
    update();
  }

  function play(key, rate = 1, volume = 1) {
    if (!context || context.state !== 'running' || muted || document.hidden || pauseWhen?.matches) return;
    const clip = effects.get(key);
    if (!clip) return;
    if (recorded && playing.size >= 5) {
      const quiet = [...playing].find(voice => voice.key !== 'faucet' && voice.key !== 'finish');
      if (!quiet) return;
      quiet.source.stop();
      playing.delete(quiet);
    }
    const source = context.createBufferSource();
    source.buffer = clip;
    source.playbackRate.value = rate;
    const stroke = volume === 1 ? null : context.createGain();
    if (stroke) {
      stroke.gain.value = volume;
      source.connect(stroke);
      stroke.connect(level);
    } else source.connect(level);
    const voice = { key, source };
    playing.add(voice);
    source.onended = () => { playing.delete(voice); source.disconnect(); stroke?.disconnect(); };
    source.start();
  }

  document.addEventListener('visibilitychange', update);
  pauseWhen?.addEventListener('change', update);
  return {
    start,
    prepare,
    assetCount: recordings.length + 1,
    pause() {
      active = false;
      update();
    },
    play,
    stop(key) {
      for (const voice of playing) {
        if (voice.key === key) {
          voice.source.stop();
          playing.delete(voice);
        }
      }
    },
    close(closeUp) {
      cancelAnimationFrame(fade);
      const target = closeUp ? closeVolume : roomVolume;
      const initial = music.volume;
      const startTime = performance.now();
      function move(now) {
        const progress = Math.min(1, (now-startTime)/320);
        music.volume = initial+(target-initial)*progress;
        if (progress<1) fade = requestAnimationFrame(move);
      }
      fade = requestAnimationFrame(move);
    },
    mute(value) {
      muted = value;
      if (active && !muted) start();
      else update();
    },
  };
}
