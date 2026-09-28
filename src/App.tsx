/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SkeuomorphicMetronome } from './components/SkeuomorphicMetronome';
import { ControlPanel } from './components/ControlPanel';
import { metronomeAudio } from './utils/audioEngine';
import { triggerBeatVibration, wakeLockManager, toggleFullScreen } from './utils/deviceFeatures';
import { SoundType } from './types';
import { Maximize2, Info, X } from 'lucide-react';

export default function App() {
  const [bpm, setBpm] = useState<number>(72);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [beatsPerBar, setBeatsPerBar] = useState<number>(4);
  const [currentBeat, setCurrentBeat] = useState<number>(0);
  const [isDownbeat, setIsDownbeat] = useState<boolean>(false);
  const [soundType, setSoundType] = useState<SoundType>('mechanical');
  const [bellEnabled, setBellEnabled] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(1.0);

  // Direct auxiliary toggles on the page
  const [screenKeepAwake, setScreenKeepAwake] = useState<boolean>(true);
  const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(true);
  const [screenFlashEnabled, setScreenFlashEnabled] = useState<boolean>(true);

  // Simplified help drawer toggle
  const [showQuickHelp, setShowQuickHelp] = useState<boolean>(false);

  // Tap tempo state
  const tapTimesRef = useRef<number[]>([]);
  const [tapCount, setTapCount] = useState<number>(0);

  // Sync state to audio engine
  useEffect(() => {
    metronomeAudio.setBpm(bpm);
  }, [bpm]);

  useEffect(() => {
    metronomeAudio.setBeatsPerBar(beatsPerBar);
  }, [beatsPerBar]);

  useEffect(() => {
    metronomeAudio.setSoundType(soundType);
  }, [soundType]);

  useEffect(() => {
    metronomeAudio.setBellEnabled(bellEnabled);
  }, [bellEnabled]);

  useEffect(() => {
    metronomeAudio.setVolume(volume);
  }, [volume]);

  // Audio engine beat callback
  useEffect(() => {
    metronomeAudio.onBeatCallback = (beatIdx: number, _total: number, downbeat: boolean) => {
      setCurrentBeat(beatIdx);
      setIsDownbeat(downbeat);
      triggerBeatVibration(downbeat, vibrationEnabled);
    };

    return () => {
      metronomeAudio.onBeatCallback = null;
    };
  }, [vibrationEnabled]);

  // Screen wake lock
  useEffect(() => {
    if (isPlaying && screenKeepAwake) {
      wakeLockManager.request();
    }
  }, [isPlaying, screenKeepAwake]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      metronomeAudio.stop();
      setIsPlaying(false);
      setCurrentBeat(0);
      setIsDownbeat(false);
    } else {
      if (screenKeepAwake) {
        wakeLockManager.request();
      }
      metronomeAudio.start();
      setIsPlaying(true);
    }
  }, [isPlaying, screenKeepAwake]);

  const handleBpmChange = useCallback((newBpm: number) => {
    setBpm(Math.max(30, Math.min(240, newBpm)));
  }, []);

  const handleSelectMeter = useCallback((beats: number) => {
    setBeatsPerBar(beats);
    setCurrentBeat(0);
  }, []);

  const handleToggleBell = useCallback(() => {
    setBellEnabled((prev) => !prev);
  }, []);

  // Tap Tempo calculation
  const handleTapTempo = useCallback(() => {
    const now = performance.now();
    const tapTimes = tapTimesRef.current;

    if (tapTimes.length > 0 && now - tapTimes[tapTimes.length - 1] > 2500) {
      tapTimesRef.current = [now];
      setTapCount(1);
      return;
    }

    tapTimes.push(now);
    if (tapTimes.length > 5) {
      tapTimes.shift();
    }
    setTapCount(tapTimes.length);

    if (tapTimes.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < tapTimes.length; i++) {
        intervals.push(tapTimes[i] - tapTimes[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      if (avgInterval > 0) {
        const calculatedBpm = Math.round(60000 / avgInterval);
        const clampedBpm = Math.max(30, Math.min(240, calculatedBpm));
        setBpm(clampedBpm);
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#180a04] via-[#241108] to-[#120602] text-amber-50 flex flex-col justify-start selection:bg-amber-600 selection:text-white px-3 py-2 sm:px-4">
      {/* 1. Simplified Clean Header */}
      <header className="w-full max-w-sm mx-auto flex items-center justify-between pb-1.5 border-b border-amber-900/60">
        <div className="flex items-baseline gap-2">
          <h1 className="text-lg font-black text-amber-200 font-serif tracking-tight">
            银发乐韵节拍器
          </h1>
          <span className="text-[10px] text-amber-400/60">红米Note14大字版</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Quick Help toggle */}
          <button
            type="button"
            onClick={() => setShowQuickHelp((prev) => !prev)}
            className="p-1.5 rounded-lg bg-stone-900/80 text-amber-300 border border-amber-800 text-xs flex items-center gap-1"
            title="查看简单口诀"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="text-[11px] font-bold">口诀</span>
          </button>

          {/* Fullscreen toggle */}
          <button
            type="button"
            onClick={toggleFullScreen}
            className="p-1.5 rounded-lg bg-stone-900/80 text-amber-300 border border-amber-800 text-xs"
            title="切换全屏"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Simplified Quick Help Card (Collapsible) */}
      {showQuickHelp && (
        <div className="w-full max-w-sm mx-auto mt-2 p-2.5 rounded-xl bg-amber-950/90 border border-amber-500/60 text-xs space-y-1.5 relative shadow-lg">
          <button
            type="button"
            onClick={() => setShowQuickHelp(false)}
            className="absolute top-2 right-2 text-amber-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="font-bold text-amber-200">🎵 常见拍号速查：</div>
          <div className="text-[11px] text-amber-100/90 leading-relaxed">
            • <strong>2/4 拍</strong>：强 弱（咚 哒，秧歌/进行曲）<br />
            • <strong>3/4 拍</strong>：强 弱 弱（蓬 恰 恰，慢三/圆舞曲）<br />
            • <strong>4/4 拍</strong>：强 弱 次强 弱（最常用合唱歌与民歌）<br />
            • 初学建议选 <strong>60 BPM</strong>，指法熟练后再提速。
          </div>
        </div>
      )}

      {/* 2. All-in-One Content Area (No nested modals needed) */}
      <main className="w-full max-w-sm mx-auto py-1.5 space-y-2 flex flex-col">
        {/* Metronome Pendulum & Scales */}
        <SkeuomorphicMetronome
          bpm={bpm}
          onBpmChange={handleBpmChange}
          isPlaying={isPlaying}
          currentBeat={currentBeat}
          beatsPerBar={beatsPerBar}
          isDownbeat={isDownbeat}
          bellEnabled={bellEnabled}
          onToggleBell={handleToggleBell}
          screenFlash={screenFlashEnabled}
        />

        {/* All Interactive Controls on One Page */}
        <ControlPanel
          bpm={bpm}
          onBpmChange={handleBpmChange}
          isPlaying={isPlaying}
          onTogglePlay={togglePlay}
          beatsPerBar={beatsPerBar}
          onSelectMeter={handleSelectMeter}
          soundType={soundType}
          onSelectSoundType={setSoundType}
          onTapTempo={handleTapTempo}
          tapCount={tapCount}
          screenKeepAwake={screenKeepAwake}
          onToggleKeepAwake={() => {
            if (screenKeepAwake) {
              wakeLockManager.release();
              setScreenKeepAwake(false);
            } else {
              wakeLockManager.request();
              setScreenKeepAwake(true);
            }
          }}
          vibrationEnabled={vibrationEnabled}
          onToggleVibration={() => setVibrationEnabled((prev) => !prev)}
          screenFlashEnabled={screenFlashEnabled}
          onToggleScreenFlash={() => setScreenFlashEnabled((prev) => !prev)}
          volume={volume}
          onVolumeChange={setVolume}
        />
      </main>
    </div>
  );
}
