import { Articulation, TonePreset } from '../types/music';

export function midiFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface ToneOptions {
  art?: Articulation;
  toMidi?: number;
  gain?: number;
  forceSound?: boolean;
  preset?: TonePreset;
}

class GuitarAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private toneFilter: BiquadFilterNode | null = null;
  private shaper: WaveShaperNode | null = null;
  private voicesGain: GainNode | null = null;
  private clicksGain: GainNode | null = null;
  private activeSources: Set<AudioScheduledSourceNode> = new Set();
  private soundEnabled = true;
  private volume = 0.85;
  private preset: TonePreset = 'acoustic';

  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;

  public configure(opts: { soundEnabled?: boolean; volume?: number; preset?: TonePreset }) {
    if (opts.soundEnabled !== undefined) {
      this.soundEnabled = opts.soundEnabled;
      if (!this.soundEnabled) this.stopDrone();
    }
    if (opts.volume !== undefined) {
      this.volume = Math.max(0, Math.min(1, opts.volume));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
      }
    }
    if (opts.preset !== undefined) {
      this.preset = opts.preset;
      this.applyPresetToChain();
    }
  }

  public isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  public getPreset(): TonePreset {
    return this.preset;
  }

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.16;

      this.toneFilter = this.ctx.createBiquadFilter();
      this.toneFilter.type = 'lowpass';
      this.toneFilter.frequency.value = 4200;

      this.shaper = this.ctx.createWaveShaper();
      this.shaper.oversample = '2x';

      this.voicesGain = this.ctx.createGain();
      this.voicesGain.gain.value = 1;
      this.clicksGain = this.ctx.createGain();
      this.clicksGain.gain.value = 1;

      this.voicesGain.connect(this.shaper);
      this.shaper.connect(this.toneFilter);
      this.toneFilter.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.clicksGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyPresetToChain();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private trackSource(node: AudioScheduledSourceNode) {
    this.activeSources.add(node);
    node.onended = () => {
      this.activeSources.delete(node);
    };
  }

  public stopAll() {
    this.stopDrone();
    const ac = this.ctx;
    if (ac) {
      const now = ac.currentTime;
      if (this.voicesGain) {
        const oldVoices = this.voicesGain;
        try {
          oldVoices.gain.setValueAtTime(0, now);
          oldVoices.disconnect();
        } catch {
          // ignore
        }
        this.voicesGain = ac.createGain();
        this.voicesGain.gain.value = 1;
        this.voicesGain.connect(this.shaper ?? this.masterGain ?? ac.destination);
      }
      if (this.clicksGain) {
        const oldClicks = this.clicksGain;
        try {
          oldClicks.gain.setValueAtTime(0, now);
          oldClicks.disconnect();
        } catch {
          // ignore
        }
        this.clicksGain = ac.createGain();
        this.clicksGain.gain.value = 1;
        this.clicksGain.connect(this.masterGain ?? ac.destination);
      }
    }
    this.activeSources.forEach((src) => {
      try {
        src.stop();
      } catch {
        // ignore if already stopped
      }
    });
    this.activeSources.clear();
  }

  private makeDriveCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 256;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const k = amount;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = k === 0 ? x : ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  private applyPresetToChain() {
    if (!this.ctx || !this.toneFilter || !this.shaper) return;
    const now = this.ctx.currentTime;
    if (this.preset === 'acoustic') {
      this.shaper.curve = this.makeDriveCurve(0);
      this.toneFilter.frequency.setTargetAtTime(4800, now, 0.02);
    } else if (this.preset === 'clean') {
      this.shaper.curve = this.makeDriveCurve(4);
      this.toneFilter.frequency.setTargetAtTime(3400, now, 0.02);
    } else {
      this.shaper.curve = this.makeDriveCurve(36);
      this.toneFilter.frequency.setTargetAtTime(2500, now, 0.02);
    }
  }

  private createKarplusPluckBuffer(ac: AudioContext, freq: number, dur: number, damping: number, bright: number): AudioBuffer {
    const sampleRate = ac.sampleRate;
    const totalSamples = Math.max(Math.floor(sampleRate * (dur + 0.15)), 512);
    const buffer = ac.createBuffer(1, totalSamples, sampleRate);
    const data = buffer.getChannelData(0);

    const period = Math.max(2, Math.round(sampleRate / Math.max(55, freq)));
    const exciter = new Float32Array(period);
    for (let i = 0; i < period; i++) {
      const noise = Math.random() * 2 - 1;
      const sineBody = Math.sin((2 * Math.PI * i) / period) * 0.35;
      exciter[i] = noise * bright + sineBody * (1 - bright * 0.45);
    }

    let idx = 0;
    let prev = 0;
    for (let i = 0; i < totalSamples; i++) {
      if (i < period) {
        data[i] = exciter[i];
      } else {
        const current = data[i - period];
        const next = data[i - period + 1] ?? current;
        const avg = (current + next) * 0.5;
        const filtered = prev + (avg - prev) * (1 - damping);
        prev = filtered;
        data[i] = filtered * 0.996;
      }
      idx++;
      if (idx > totalSamples) break;
    }
    return buffer;
  }

  public playTone(midi: number, when = 0, dur = 0.95, opts: ToneOptions = {}) {
    if (!this.soundEnabled && !opts.forceSound) return;
    const ac = this.ensureContext();
    const targetNode = this.voicesGain ?? this.shaper ?? ac.destination;
    const t0 = ac.currentTime + Math.max(0.005, when);
    const art = opts.art ?? '';
    const preset = opts.preset ?? this.preset;
    const targetMidi = opts.toMidi ?? midi;

    const fStart = midiFreq(art === 'pb' ? targetMidi : midi);
    const fEnd = midiFreq(art === 'pb' ? midi : targetMidi);

    const useOscForPitchMod = art === 's' || art === 'b' || art === 'pb' || art === 'vib' || art === 'nh' || art === 'ah';

    if (!useOscForPitchMod) {
      // High-realism Karplus-Strong plucked guitar string
      const realDur = art === 'pm' ? Math.min(dur, 0.24) : dur;
      const damping = art === 'pm' ? 0.72 : preset === 'acoustic' ? 0.22 : preset === 'clean' ? 0.32 : 0.18;
      const bright = art === 'h' || art === 'p' ? 0.55 : preset === 'acoustic' ? 0.95 : 0.85;
      const buf = this.createKarplusPluckBuffer(ac, fStart, realDur, damping, bright);
      const src = ac.createBufferSource();
      src.buffer = buf;

      const noteFilter = ac.createBiquadFilter();
      noteFilter.type = 'lowpass';
      noteFilter.frequency.setValueAtTime(art === 'pm' ? 460 : preset === 'acoustic' ? 4600 : 3200, t0);

      const gain = ac.createGain();
      const peak = (art === 'pm' ? 0.32 : art === 'h' || art === 'p' ? 0.25 : opts.gain ?? 0.38);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + (art === 'h' || art === 'p' ? 0.022 : 0.006));
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + realDur + 0.08);

      src.connect(noteFilter).connect(gain).connect(targetNode);
      this.trackSource(src);
      src.start(t0);
      src.stop(t0 + realDur + 0.12);
      return;
    }

    // Expressive pitch-modulated / harmonic synthesis
    const osc = ac.createOscillator();
    const osc2 = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(art === 'nh' || art === 'ah' ? 5400 : 2900, t0);

    if (art === 'nh') {
      osc.type = 'sine';
      osc2.type = 'sine';
    } else if (art === 'ah') {
      osc.type = 'sawtooth';
      osc2.type = 'square';
    } else {
      osc.type = preset === 'crunch' ? 'sawtooth' : 'triangle';
      osc2.type = 'sine';
    }

    osc.frequency.setValueAtTime(fStart, t0);
    osc2.frequency.setValueAtTime(art === 'nh' ? fStart * 2 : fStart * 2, t0);

    if (art === 's') {
      osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + Math.min(dur * 0.65, 0.28));
      osc2.frequency.exponentialRampToValueAtTime(fEnd * 2, t0 + Math.min(dur * 0.65, 0.28));
    } else if (art === 'b') {
      osc.frequency.setValueAtTime(fStart, t0 + 0.05);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + Math.min(dur * 0.72, 0.35));
      osc2.frequency.setValueAtTime(fStart * 2, t0 + 0.05);
      osc2.frequency.exponentialRampToValueAtTime(fEnd * 2, t0 + Math.min(dur * 0.72, 0.35));
    } else if (art === 'pb') {
      osc.frequency.setValueAtTime(fStart, t0 + 0.07);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + Math.min(dur * 0.75, 0.38));
      osc2.frequency.setValueAtTime(fStart * 2, t0 + 0.07);
      osc2.frequency.exponentialRampToValueAtTime(fEnd * 2, t0 + Math.min(dur * 0.75, 0.38));
    } else if (art === 'vib') {
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      lfo.frequency.value = 5.5;
      lfoGain.gain.value = fStart * 0.019;
      lfo.connect(lfoGain).connect(osc.frequency);
      this.trackSource(lfo);
      lfo.start(t0);
      lfo.stop(t0 + dur + 0.06);
    }

    const osc2Gain = ac.createGain();
    osc2Gain.gain.value = art === 'nh' ? 0.35 : 0.14;

    const peak = opts.gain ?? 0.26;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(filter);
    osc2.connect(osc2Gain).connect(filter);
    filter.connect(gain).connect(targetNode);

    this.trackSource(osc);
    this.trackSource(osc2);
    osc.start(t0);
    osc2.start(t0);
    osc.stop(t0 + dur + 0.08);
    osc2.stop(t0 + dur + 0.08);
  }

  public playChordStrum(midis: number[], stepSec = 0.036, dur = 1.4, forceSound = false) {
    midis.forEach((m, i) => {
      this.playTone(m, i * stepSec, dur, { forceSound, gain: 0.24 });
    });
  }

  public playClick(accent = false, when = 0, customFreq?: number) {
    if (!this.soundEnabled) return;
    const ac = this.ensureContext();
    const t0 = ac.currentTime + Math.max(0.005, when);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = accent ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(customFreq ?? (accent ? 1320 : 880), t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.2 : 0.11, t0 + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
    osc.connect(gain).connect(this.clicksGain ?? this.masterGain ?? ac.destination);
    this.trackSource(osc);
    osc.start(t0);
    osc.stop(t0 + 0.07);
  }

  public startDrone(midi: number) {
    if (!this.soundEnabled) return;
    this.stopDrone();
    const ac = this.ensureContext();
    const now = ac.currentTime;
    const freq = midiFreq(midi);

    this.droneOsc1 = ac.createOscillator();
    this.droneOsc2 = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    this.droneGain = ac.createGain();

    this.droneOsc1.type = 'sawtooth';
    this.droneOsc2.type = 'triangle';
    this.droneOsc1.frequency.setValueAtTime(freq, now);
    this.droneOsc2.frequency.setValueAtTime(freq * 1.5, now); // Subtle fifth drone

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);

    this.droneGain.gain.setValueAtTime(0.0001, now);
    this.droneGain.gain.exponentialRampToValueAtTime(0.09, now + 0.25);

    this.droneOsc1.connect(filter);
    this.droneOsc2.connect(filter);
    filter.connect(this.droneGain).connect(this.masterGain ?? ac.destination);

    this.droneOsc1.start(now);
    this.droneOsc2.start(now);
  }

  public stopDrone() {
    if (this.droneGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.droneGain.gain.cancelScheduledValues(now);
        this.droneGain.gain.setTargetAtTime(0.0001, now, 0.04);
      } catch {
        // ignore if already stopped
      }
    }
    const o1 = this.droneOsc1;
    const o2 = this.droneOsc2;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneGain = null;
    setTimeout(() => {
      try { o1?.stop(); } catch { /* noop */ }
      try { o2?.stop(); } catch { /* noop */ }
    }, 120);
  }
}

export const audioEngine = new GuitarAudioEngine();
