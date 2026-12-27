/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import { Play, Pause, Plus, Minus, Volume2, Mic, Bell, RefreshCw, Sun, Vibrate, Sparkles, VolumeX } from 'lucide-react';
import { SoundType } from '../types';

interface ControlPanelProps {
  bpm: number;
  onBpmChange: (bpm: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  beatsPerBar: number;
  onSelectMeter: (beats: number) => void;
  soundType: SoundType;
  onSelectSoundType: (sound: SoundType) => void;
  onTapTempo: () => void;
  tapCount: number;

  // Direct auxiliary toggles
  screenKeepAwake: boolean;
  onToggleKeepAwake: () => void;
  vibrationEnabled: boolean;
  onToggleVibration: () => void;
  screenFlashEnabled: boolean;
  onToggleScreenFlash: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  bpm,
  onBpmChange,
  isPlaying,
  onTogglePlay,
  beatsPerBar,
  onSelectMeter,
  soundType,
  onSelectSoundType,
  onTapTempo,
  tapCount,
  screenKeepAwake,
  onToggleKeepAwake,
  vibrationEnabled,
  onToggleVibration,
  screenFlashEnabled,
  onToggleScreenFlash,
  volume,
  onVolumeChange,
}) => {
  const timeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const stepRef = useRef<number>(0);
  const bpmRef = useRef<number>(bpm);

  // Keep latest bpm in ref so long-press intervals never suffer from stale closures
  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  const stopAdjust = () => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const startAdjust = (delta: number) => {
    stopAdjust();
    const initialNext = Math.max(30, Math.min(240, bpmRef.current + delta));
    bpmRef.current = initialNext;
    onBpmChange(initialNext);
    stepRef.current = delta;

    timeoutRef.current = window.setTimeout(() => {
      intervalRef.current = window.setInterval(() => {
        const next = Math.max(30, Math.min(240, bpmRef.current + stepRef.current));
        bpmRef.current = next;
        onBpmChange(next);
      }, 100);
    }, 350);
  };

  useEffect(() => {
    return () => stopAdjust();
  }, []);

  return (
    <div className="w-full max-w-md mx-auto space-y-[clamp(6px,1.1dvh,10px)] select-none shrink-0 min-w-0">
      {/* 1. Primary Action Row: Big Play/Pause Button & Tap Tempo */}
      <div className="grid grid-cols-4 gap-2 sm:gap-2.5 items-stretch">
        <button
          type="button"
          onClick={onTapTempo}
          className="col-span-1 h-[clamp(48px,7.2dvh,64px)] min-w-0 px-1 rounded-2xl bg-gradient-to-b from-stone-800 to-stone-900 border-2 border-amber-600/50 active:scale-95 active:bg-amber-950 transition-all flex flex-col items-center justify-center text-amber-100 shadow-md"
          title="跟着节拍轻按两次自动测速"
        >
          <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 shrink-0" />
          <span className="font-extrabold text-[clamp(10px,2.9vw,12px)] mt-0.5 leading-tight whitespace-nowrap">
            轻拍测速
          </span>
          <span className="text-[9px] sm:text-[10px] text-amber-400/80 font-mono font-bold tabular-nums leading-tight">
            {tapCount > 0 ? `${tapCount}拍` : '点按'}
          </span>
        </button>

        {/* Giant Play/Pause Button - Maximum visibility & touch target for seniors */}
        <button
          type="button"
          onClick={onTogglePlay}
          className={`col-span-3 h-[clamp(48px,7.2dvh,64px)] min-w-0 rounded-2xl font-black text-[clamp(1.15rem,5vw,1.5rem)] tracking-wider flex items-center justify-center gap-2 sm:gap-3 transition-all active:scale-[0.98] shadow-xl border-2 whitespace-nowrap ${
            isPlaying
              ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white border-red-200 shadow-red-950/80 ring-2 ring-red-500/40'
              : 'bg-gradient-to-r from-emerald-500 via-green-600 to-emerald-700 text-white border-emerald-200 shadow-emerald-950/80 ring-2 ring-emerald-500/40'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-6 h-6 sm:w-7 sm:h-7 fill-white stroke-none shrink-0" />
              <span>停止节拍</span>
            </>
          ) : (
            <>
              <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white stroke-none ml-0.5 shrink-0" />
              <span>开始打拍</span>
            </>
          )}
        </button>
      </div>

      {/* 2. Speed Adjustment Steppers (-5, -1, +1, +5) */}
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => onBpmChange(Math.max(30, bpm - 5))}
          className="h-[clamp(40px,5.8dvh,48px)] min-w-0 rounded-xl bg-stone-900/95 border-2 border-amber-800/70 text-amber-200 font-black text-[clamp(15px,4.2vw,18px)] active:bg-amber-950 transition-all flex items-center justify-center shadow-md active:scale-95"
        >
          -5
        </button>

        <button
          type="button"
          onPointerDown={() => startAdjust(-1)}
          onPointerUp={stopAdjust}
          onPointerLeave={stopAdjust}
          onPointerCancel={stopAdjust}
          className="h-[clamp(40px,5.8dvh,48px)] min-w-0 rounded-xl bg-amber-950/90 border-2 border-amber-600/70 text-amber-100 font-black text-[clamp(15px,4.2vw,18px)] active:bg-amber-900 transition-all flex items-center justify-center gap-0.5 sm:gap-1 shadow-md active:scale-95"
        >
          <Minus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={3.5} />
          <span>1</span>
        </button>

        <button
          type="button"
          onPointerDown={() => startAdjust(1)}
          onPointerUp={stopAdjust}
          onPointerLeave={stopAdjust}
          onPointerCancel={stopAdjust}
          className="h-[clamp(40px,5.8dvh,48px)] min-w-0 rounded-xl bg-amber-950/90 border-2 border-amber-600/70 text-amber-100 font-black text-[clamp(15px,4.2vw,18px)] active:bg-amber-900 transition-all flex items-center justify-center gap-0.5 sm:gap-1 shadow-md active:scale-95"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={3.5} />
          <span>1</span>
        </button>

        <button
          type="button"
          onClick={() => onBpmChange(Math.min(240, bpm + 5))}
          className="h-[clamp(40px,5.8dvh,48px)] min-w-0 rounded-xl bg-stone-900/95 border-2 border-amber-800/70 text-amber-200 font-black text-[clamp(15px,4.2vw,18px)] active:bg-amber-950 transition-all flex items-center justify-center shadow-md active:scale-95"
        >
          +5
        </button>
      </div>

      {/* 3. Time Signature Selector (拍号 - 节拍强弱) */}
      <div className="p-2 sm:p-2.5 rounded-2xl bg-[#241006] border-2 border-amber-900/60 shadow-lg">
        <div className="text-[clamp(11px,3vw,12px)] text-amber-300 font-extrabold mb-1 sm:mb-1.5 px-0.5 flex justify-between items-center">
          <span>拍号 (节拍强弱)</span>
          <span className="text-[10px] text-amber-400/60">大字清晰</span>
        </div>
        <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
          {[
            { beats: 2, label: '2/4 拍', desc: '强 弱' },
            { beats: 3, label: '3/4 拍', desc: '圆舞曲' },
            { beats: 4, label: '4/4 拍', desc: '常用' },
            { beats: 6, label: '6/8 拍', desc: '六拍' },
            { beats: 1, label: '单拍', desc: '纯滴答' },
          ].map((item) => {
            const isSelected = beatsPerBar === item.beats;
            return (
              <button
                key={item.beats}
                type="button"
                onClick={() => onSelectMeter(item.beats)}
                className={`min-h-[clamp(42px,6dvh,52px)] py-1 px-0.5 min-w-0 rounded-xl flex flex-col items-center justify-center transition-all border-2 ${
                  isSelected
                    ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-amber-950 font-black border-amber-100 shadow-md ring-2 ring-amber-300/50'
                    : 'bg-stone-900/80 text-amber-300/80 border-stone-800 hover:text-white'
                }`}
              >
                <div className="text-[clamp(11px,3.1vw,14px)] font-black leading-tight whitespace-nowrap">
                  {item.label}
                </div>
                <div className={`text-[clamp(9px,2.5vw,11px)] mt-0.5 font-bold leading-tight truncate max-w-full ${isSelected ? 'text-amber-950/90' : 'text-amber-400/60'}`}>
                  {item.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Sound Switcher (发音类型) - Stacks vertically on narrow phones (<410px) to prevent overflow */}
      <div className="p-2 sm:p-2.5 rounded-2xl bg-[#241006] border-2 border-amber-900/60 shadow-lg">
        <div className="text-[clamp(11px,3vw,12px)] text-amber-300 font-extrabold mb-1 sm:mb-1.5 px-0.5">
          发音类型
        </div>
        <div className="grid grid-cols-4 gap-1 sm:gap-1.5">
          {[
            { type: 'mechanical' as SoundType, icon: Bell, label: '机械木钟' },
            { type: 'voice' as SoundType, icon: Mic, label: '真人报拍' },
            { type: 'electronic' as SoundType, icon: Volume2, label: '清脆电子' },
            { type: 'mute' as SoundType, icon: VolumeX, label: '静音看灯' },
          ].map((s) => {
            const isSelected = soundType === s.type;
            const Icon = s.icon;
            return (
              <button
                key={s.type}
                type="button"
                onClick={() => onSelectSoundType(s.type)}
                className={`min-h-[clamp(42px,5.8dvh,48px)] py-1 px-0.5 min-w-0 rounded-xl flex flex-col min-[410px]:flex-row items-center justify-center gap-0.5 min-[410px]:gap-1.5 transition-all border-2 ${
                  isSelected
                    ? 'bg-gradient-to-b from-amber-500 to-amber-700 text-white font-black border-amber-200 shadow-md ring-2 ring-amber-400/40'
                    : 'bg-stone-900/80 text-amber-200/70 border-stone-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="text-[clamp(10px,2.8vw,12px)] font-bold leading-tight whitespace-nowrap">
                  {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Auxiliary Toggles (常亮 / 震动 / 闪光 / 音量加倍) */}
      <div className="p-1.5 sm:p-2.5 rounded-2xl bg-[#1f0b04] border-2 border-amber-900/50 shadow-md">
        <div className="grid grid-cols-4 gap-1 sm:gap-1.5">
          {/* Keep Awake */}
          <button
            type="button"
            onClick={onToggleKeepAwake}
            className={`min-h-[clamp(40px,5.6dvh,46px)] py-1 px-0.5 min-w-0 rounded-xl flex flex-col items-center justify-center transition-all border-2 ${
              screenKeepAwake
                ? 'bg-amber-950 text-amber-200 border-amber-500 shadow-xs'
                : 'bg-stone-900/70 text-stone-500 border-stone-800'
            }`}
          >
            <Sun className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${screenKeepAwake ? 'text-amber-400' : 'text-stone-500'}`} />
            <span className="text-[clamp(9.5px,2.6vw,11px)] font-bold mt-0.5 leading-tight text-center whitespace-nowrap">
              防黑屏
            </span>
          </button>

          {/* Vibration */}
          <button
            type="button"
            onClick={onToggleVibration}
            className={`min-h-[clamp(40px,5.6dvh,46px)] py-1 px-0.5 min-w-0 rounded-xl flex flex-col items-center justify-center transition-all border-2 ${
              vibrationEnabled
                ? 'bg-amber-950 text-amber-200 border-amber-500 shadow-xs'
                : 'bg-stone-900/70 text-stone-500 border-stone-800'
            }`}
          >
            <Vibrate className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${vibrationEnabled ? 'text-amber-400' : 'text-stone-500'}`} />
            <span className="text-[clamp(9.5px,2.6vw,11px)] font-bold mt-0.5 leading-tight text-center whitespace-nowrap">
              手机震动
            </span>
          </button>

          {/* Screen Flash */}
          <button
            type="button"
            onClick={onToggleScreenFlash}
            className={`min-h-[clamp(40px,5.6dvh,46px)] py-1 px-0.5 min-w-0 rounded-xl flex flex-col items-center justify-center transition-all border-2 ${
              screenFlashEnabled
                ? 'bg-amber-950 text-amber-200 border-amber-500 shadow-xs'
                : 'bg-stone-900/70 text-stone-500 border-stone-800'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${screenFlashEnabled ? 'text-amber-400' : 'text-stone-500'}`} />
            <span className="text-[clamp(9.5px,2.6vw,11px)] font-bold mt-0.5 leading-tight text-center whitespace-nowrap">
              大灯闪烁
            </span>
          </button>

          {/* Volume Boost toggle: Standard (1.0) vs Boosted (1.5) */}
          <button
            type="button"
            onClick={() => onVolumeChange(volume >= 1.4 ? 1.0 : 1.5)}
            className={`min-h-[clamp(40px,5.6dvh,46px)] py-1 px-0.5 min-w-0 rounded-xl flex flex-col items-center justify-center transition-all border-2 ${
              volume > 1.1
                ? 'bg-amber-950 text-amber-200 border-amber-500 shadow-xs'
                : 'bg-stone-900/70 text-amber-400/60 border-stone-800'
            }`}
          >
            <Volume2 className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${volume > 1.1 ? 'text-amber-300' : 'text-stone-400'}`} />
            <span className="text-[clamp(9.5px,2.6vw,11px)] font-bold mt-0.5 leading-tight text-center whitespace-nowrap">
              {volume > 1.1 ? '大音量150%' : '标准音量'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
