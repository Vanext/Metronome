/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SoundType, Subdivision } from '../types';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private isRunning: boolean = false;
  private bpm: number = 72;
  private beatsPerBar: number = 4;
  private subdivision: Subdivision = 1;
  private soundType: SoundType = 'mechanical';
  private volume: number = 1.0; // 0 to 1.5
  private bellEnabled: boolean = true;
  private voiceEnabled: boolean = false;

  // Count-in feature (预备拍 - 电吹管吸气进音神器)
  private countInBars: number = 1; // 0 = no count in, 1 = 1 bar count in
  private isCountingIn: boolean = false;
  private countInBeatsRemaining: number = 0;

  private lookaheadMs: number = 25;
  private scheduleAheadSec: number = 0.1;
  private nextNoteTime: number = 0;
  private currentBeatIndex: number = 0;
  private currentSubIndex: number = 0;
  private timerId: number | null = null;

  // Callback to sync UI & visuals
  public onBeatCallback: ((
    beatIndex: number,
    totalBeats: number,
    isDownbeat: boolean,
    isCountIn: boolean,
    countInBeatsRemaining: number
  ) => void) | null = null;

  // Speech utterance reuse for Chinese numbers
  private chineseNumbers: string[] = ['一', '二', '三', '四', '五', '六', '七', '八'];

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setBpm(newBpm: number) {
    this.bpm = Math.max(30, Math.min(240, newBpm));
  }

  public setBeatsPerBar(beats: number) {
    this.beatsPerBar = Math.max(1, Math.min(12, beats));
    if (this.currentBeatIndex >= this.beatsPerBar) {
      this.currentBeatIndex = 0;
    }
  }

  public setSubdivision(sub: Subdivision) {
    this.subdivision = sub;
    this.currentSubIndex = 0;
  }

  public setCountInBars(bars: number) {
    this.countInBars = Math.max(0, Math.min(2, bars));
  }

  public setSoundType(type: SoundType) {
    this.soundType = type;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1.5, vol));
  }

  public setBellEnabled(enabled: boolean) {
    this.bellEnabled = enabled;
  }

  public setVoiceEnabled(enabled: boolean) {
    this.voiceEnabled = enabled;
  }

  public start() {
    if (this.isRunning) return;
    this.initContext();
    if (!this.ctx) return;

    this.isRunning = true;
    this.currentBeatIndex = 0;
    this.currentSubIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;

    // Check if count-in is enabled
    if (this.countInBars > 0) {
      this.isCountingIn = true;
      this.countInBeatsRemaining = this.countInBars * this.beatsPerBar;
    } else {
      this.isCountingIn = false;
      this.countInBeatsRemaining = 0;
    }

    this.timerId = window.setInterval(() => {
      this.scheduler();
    }, this.lookaheadMs);
  }

  public stop() {
    this.isRunning = false;
    this.isCountingIn = false;
    this.countInBeatsRemaining = 0;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentBeatIndex = 0;
    this.currentSubIndex = 0;
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }

  public getIsCountingIn(): boolean {
    return this.isCountingIn;
  }

  private scheduler() {
    if (!this.ctx || !this.isRunning) return;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadSec) {
      const beat = this.currentBeatIndex;
      const sub = this.currentSubIndex;
      const isMainBeat = (sub === 0);
      const isDownbeat = isMainBeat && (beat === 0) && (this.beatsPerBar > 1) && !this.isCountingIn;
      const isCountInNow = this.isCountingIn;
      const remainingCount = this.countInBeatsRemaining;
      const scheduledTime = this.nextNoteTime;

      // Schedule audio sound
      this.scheduleSound(scheduledTime, isDownbeat, beat, isMainBeat, isCountInNow);

      // Trigger UI callback on main beat
      if (isMainBeat) {
        const delayMs = Math.max(0, (scheduledTime - this.ctx.currentTime) * 1000);
        window.setTimeout(() => {
          if (this.isRunning && this.onBeatCallback) {
            this.onBeatCallback(beat, this.beatsPerBar, isDownbeat, isCountInNow, remainingCount);
          }
        }, delayMs);

        // Voice counting
        if (this.voiceEnabled || this.soundType === 'voice') {
          window.setTimeout(() => {
            if (this.isRunning) {
              if (isCountInNow) {
                // Count-in voice: "预备 进" or Chinese number
                this.speakChineseBeat(beat, true);
              } else {
                this.speakChineseBeat(beat, false);
              }
            }
          }, delayMs);
        }
      }

      // Advance clock by subdivision interval
      const secondsPerBeat = 60.0 / this.bpm;
      const secondsPerSub = secondsPerBeat / this.subdivision;
      this.nextNoteTime += secondsPerSub;

      // Increment subdivision
      this.currentSubIndex = (this.currentSubIndex + 1) % this.subdivision;

      // When wrapped back to 0, advance beat
      if (this.currentSubIndex === 0) {
        if (this.isCountingIn) {
          this.countInBeatsRemaining--;
          if (this.countInBeatsRemaining <= 0) {
            this.isCountingIn = false;
            this.currentBeatIndex = 0;
          } else {
            this.currentBeatIndex = (this.currentBeatIndex + 1) % this.beatsPerBar;
          }
        } else {
          this.currentBeatIndex = (this.currentBeatIndex + 1) % this.beatsPerBar;
        }
      }
    }
  }

  private scheduleSound(
    time: number,
    isDownbeat: boolean,
    beatIndex: number,
    isMainBeat: boolean,
    isCountIn: boolean
  ) {
    if (!this.ctx || this.soundType === 'mute') return;

    if (isCountIn) {
      // Crisp high woodblock strike for count-in so wind player knows to breathe!
      this.playCountInBeep(time, beatIndex === 0);
      return;
    }

    if (!isMainBeat) {
      // Subdivision sub-tick (soft wood tick or quiet shaker)
      this.playSubdivisionTick(time);
      return;
    }

    if (this.soundType === 'voice') {
      this.playSoftTick(time, isDownbeat);
      return;
    }

    if (this.soundType === 'electronic') {
      this.playElectronicBeep(time, isDownbeat);
      return;
    }

    if (this.soundType === 'penetrating') {
      // High-penetration wooden temple block / crisp wood chime for EWI
      this.playPenetratingTick(time, isDownbeat);
      return;
    }

    // Default: 'mechanical'
    if (isDownbeat && this.bellEnabled) {
      this.playBrassBell(time);
      this.playMechanicalWoodTick(time, true, beatIndex);
    } else {
      this.playMechanicalWoodTick(time, false, beatIndex);
    }
  }

  /**
   * Count-in preparatory click - high clarity wood-tap
   */
  private playCountInBeep(time: number, isBarStart: boolean) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isBarStart ? 1480 : 1050, time);
    gain.gain.setValueAtTime(this.volume * 0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.05);
  }

  /**
   * High penetration sound for Electric Wind Instrument (EWI):
   * Cuts through loud synth/sax/distortion easily!
   */
  private playPenetratingTick(time: number, isDownbeat: boolean) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(isDownbeat ? 1800 : 1200, time);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3200, time);

    gain.gain.setValueAtTime(this.volume * (isDownbeat ? 0.85 : 0.65), time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (isDownbeat ? 0.09 : 0.04));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(time);
    osc.stop(time + 0.09);
  }

  /**
   * Subtle subdivision tick for eighth/sixteenth notes
   */
  private playSubdivisionTick(time: number) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(950, time);
    gain.gain.setValueAtTime(this.volume * 0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.02);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.025);
  }

  /**
   * Brass bell chime
   */
  private playBrassBell(time: number) {
    if (!this.ctx) return;

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(this.volume * 0.75, time);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.8);
    masterGain.connect(this.ctx.destination);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(1320, time);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(2640, time);

    const osc3 = this.ctx.createOscillator();
    osc3.type = 'triangle';
    osc3.frequency.setValueAtTime(3960, time);

    const gain1 = this.ctx.createGain();
    const gain2 = this.ctx.createGain();
    const gain3 = this.ctx.createGain();

    gain1.gain.setValueAtTime(0.7, time);
    gain2.gain.setValueAtTime(0.4, time);
    gain3.gain.setValueAtTime(0.2, time);

    osc1.connect(gain1);
    osc2.connect(gain2);
    osc3.connect(gain3);

    gain1.connect(masterGain);
    gain2.connect(masterGain);
    gain3.connect(masterGain);

    osc1.start(time);
    osc2.start(time);
    osc3.start(time);

    osc1.stop(time + 0.8);
    osc2.stop(time + 0.8);
    osc3.stop(time + 0.8);
  }

  /**
   * Mechanical wooden click
   */
  private playMechanicalWoodTick(time: number, isStrong: boolean, beatIndex: number) {
    if (!this.ctx) return;

    const isAlternate = beatIndex % 2 === 1;
    const baseFreq = isStrong ? 720 : (isAlternate ? 580 : 640);
    const bodyFreq = isStrong ? 380 : (isAlternate ? 310 : 340);

    const masterGain = this.ctx.createGain();
    const volLevel = isStrong ? this.volume * 1.1 : this.volume * 0.9;
    masterGain.gain.setValueAtTime(volLevel, time);
    masterGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    masterGain.connect(this.ctx.destination);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, time);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.6, time + 0.05);

    const gain1 = this.ctx.createGain();
    gain1.gain.setValueAtTime(0.8, time);
    gain1.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
    osc1.connect(gain1);
    gain1.connect(masterGain);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(bodyFreq, time);

    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.5, time);
    gain2.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
    osc2.connect(gain2);
    gain2.connect(masterGain);

    // Mechanical escapement click
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.02);
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(isStrong ? 2200 : 1800, time);
    filter.Q.setValueAtTime(3, time);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.6, time);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.02);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(masterGain);

    osc1.start(time);
    osc2.start(time);
    whiteNoise.start(time);

    osc1.stop(time + 0.08);
    osc2.stop(time + 0.08);
    whiteNoise.stop(time + 0.03);
  }

  private playElectronicBeep(time: number, isDownbeat: boolean) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const freq = isDownbeat ? 1400 : 900;
    osc.frequency.setValueAtTime(freq, time);

    const duration = isDownbeat ? 0.07 : 0.04;
    gain.gain.setValueAtTime(this.volume * (isDownbeat ? 0.9 : 0.7), time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(time);
    osc.stop(time + duration);
  }

  private playSoftTick(time: number, isDownbeat: boolean) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDownbeat ? 1000 : 600, time);
    gain.gain.setValueAtTime(this.volume * 0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.03);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.03);
  }

  private speakChineseBeat(beatIndex: number, isCountIn: boolean) {
    if (!('speechSynthesis' in window)) return;

    let text = this.chineseNumbers[beatIndex % this.chineseNumbers.length] || '哒';
    if (isCountIn && beatIndex === this.beatsPerBar - 1) {
      text = '进！';
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = Math.min(2.0, Math.max(1.0, this.bpm / 70));
    utterance.pitch = isCountIn ? 1.4 : (beatIndex === 0 ? 1.3 : 1.0);
    utterance.volume = Math.min(1.0, this.volume);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  public testSound() {
    this.initContext();
    if (!this.ctx) return;
    this.playBrassBell(this.ctx.currentTime);
    this.playMechanicalWoodTick(this.ctx.currentTime, true, 0);
  }
}

export const metronomeAudio = new AudioEngine();
