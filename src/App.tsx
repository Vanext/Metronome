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
    <div className="min-h-[100dvh] overflow-x-hidden bg-gradient-to-b from-[#180a04] via-[#241108] to-[#120602] text-amber-50 flex flex-col justify-between selection:bg-amber-600 selection:text-white px-2.5 sm:px-3.5 pt-[max(env(safe-area-inset-top),8px)] pb-[max(env(safe-area-inset-bottom),10px)]">
      {/* 1. Simplified Clean Header */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between pb-1.5 sm:pb-2 border-b border-amber-900/60 shrink-0 min-w-0 gap-2">
        <div className="flex items-baseline gap-2 min-w-0">
          <h1 className="text-[clamp(1.1rem,4.8vw,1.35rem)] font-black text-amber-200 font-serif tracking-tight drop-shadow-sm whitespace-nowrap">
            银发节拍器
          </h1>
          <span className="hidden min-[350px]:inline text-[clamp(10px,2.8vw,12px)] text-amber-400/80 font-medium whitespace-nowrap">
            机械大字版
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Quick Help toggle */}
          <button
            type="button"
            onClick={() => setShowQuickHelp((prev) => !prev)}
            className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl bg-stone-900/90 text-amber-300 border border-amber-800 text-xs flex items-center gap-1 shadow-xs active:bg-amber-950 whitespace-nowrap"
            title="查看简单口诀"
          >
            <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="text-[clamp(11px,3vw,12px)] font-bold">口诀</span>
          </button>

          {/* Fullscreen toggle */}
          <button
            type="button"
            onClick={toggleFullScreen}
            className="p-1.5 rounded-xl bg-stone-900/90 text-amber-300 border border-amber-800 text-xs shadow-xs active:bg-amber-950"
            title="切换全屏"
          >
            <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </header>

      {/* Simplified Quick Help Modal Overlay (does not squeeze pendulum when open) */}
      {showQuickHelp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
          onClick={() => setShowQuickHelp(false)}
        >
          <div
            className="w-full max-w-sm p-4 rounded-2xl bg-amber-950/98 border-2 border-amber-500/80 text-sm space-y-2.5 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowQuickHelp(false)}
              className="absolute top-3 right-3 text-amber-400 hover:text-white p-1 rounded-lg active:bg-amber-900"
              aria-label="关闭口诀"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="font-bold text-base text-amber-200 pr-6">🎵 常见拍号速查：</div>
            <div className="text-sm text-amber-100/95 leading-relaxed space-y-1.5">
              <p>• <strong>2/4 拍</strong>：强 弱（咚 哒，秧歌 / 进行曲）</p>
              <p>• <strong>3/4 拍</strong>：强 弱 弱（蓬 恰 恰，慢三 / 圆舞曲）</p>
              <p>• <strong>4/4 拍</strong>：强 弱 次强 弱（最常用合唱与民歌）</p>
              <p>• <strong>6/8 拍</strong>：强 弱 弱 次强 弱 弱（圆润流动感）</p>
              <p>• <strong>建议</strong>：初学选 <strong>60 BPM</strong>，指法熟练后再提速。</p>
            </div>
            <button
              type="button"
              onClick={() => setShowQuickHelp(false)}
              className="w-full py-2 mt-1 rounded-xl bg-amber-600/90 text-white font-bold text-sm active:bg-amber-500"
            >
              知道了
            </button>
          </div>
        </div>
      )}

      {/* 2. All-in-One Content Area - Elastic Vertical Flex Distribution */}
      <main className="w-full max-w-md mx-auto py-[clamp(4px,1dvh,10px)] flex-1 flex flex-col justify-between min-h-0 min-w-0 gap-[clamp(6px,1.1dvh,10px)]">
        {/* Metronome Pendulum & Scales - Takes remaining vertical space */}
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
