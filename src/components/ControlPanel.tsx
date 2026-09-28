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
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef<number>(0);

  const startAdjust = (delta: number) => {
    onBpmChange(Math.max(30, Math.min(240, bpm + delta)));
    stepRef.current = delta;

    timerRef.current = window.setTimeout(() => {
      timerRef.current = window.setInterval(() => {
        onBpmChange(Math.max(30, Math.min(240, bpm + stepRef.current)));
      }, 100);
    }, 350);
  };

  const stopAdjust = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopAdjust();
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto space-y-2 select-none">
      {/* 1. Primary Action Row: Play/Pause Switch & Tap Tempo */}
      <div className="grid grid-cols-4 gap-2 items-stretch">
        <button
          type="button"
          onClick={onTapTempo}
          className="col-span-1 h-15 rounded-2xl bg-gradient-to-b from-stone-800 to-stone-900 border border-amber-600/50 active:scale-95 active:bg-amber-950 transition-all flex flex-col items-center justify-center text-amber-100 shadow-md"
          title="跟着节拍轻按两次自动测速"
        >
          <RefreshCw className="w-4 h-4 text-amber-300" />
          <span className="font-bold text-xs mt-0.5">轻拍定速</span>
          <span className="text-[10px] text-amber-400/60 tabular-nums">
            {tapCount > 0 ? `${tapCount}拍` : '点按'}
          </span>
        </button>

        {/* Giant Play/Pause Button - Maximum visibility */}
        <button
          type="button"
          onClick={onTogglePlay}
          className={`col-span-3 h-15 rounded-2xl font-extrabold text-xl tracking-wide flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-lg border-2 ${
            isPlaying
              ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white border-red-300 shadow-red-950/70'
              : 'bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 text-white border-emerald-300 shadow-emerald-950/70'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-6 h-6 fill-white" />
              <span>停止节拍</span>
            </>
          ) : (
            <>
              <Play className="w-6 h-6 fill-white" />
              <span>开始打拍</span>
            </>
          )}
        </button>
      </div>

      {/* 2. Speed Adjustment Steppers (-5, -1, +1, +5) */}
      <div className="grid grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={() => onBpmChange(Math.max(30, bpm - 5))}
          className="h-11 rounded-xl bg-stone-900/90 border border-amber-800/60 text-amber-200 font-extrabold text-base active:bg-amber-950 transition-all flex items-center justify-center shadow-xs"
        >
          -5
        </button>

        <button
          type="button"
          onPointerDown={() => startAdjust(-1)}
          onPointerUp={stopAdjust}
          onPointerLeave={stopAdjust}
          className="h-11 rounded-xl bg-amber-950/90 border border-amber-700/60 text-amber-100 font-extrabold text-base active:bg-amber-900 transition-all flex items-center justify-center gap-0.5 shadow-xs"
        >
          <Minus className="w-4 h-4" strokeWidth={3} />
          <span>1</span>
        </button>

        <button
          type="button"
          onPointerDown={() => startAdjust(1)}
          onPointerUp={stopAdjust}
          onPointerLeave={stopAdjust}
          className="h-11 rounded-xl bg-amber-950/90 border border-amber-700/60 text-amber-100 font-extrabold text-base active:bg-amber-900 transition-all flex items-center justify-center gap-0.5 shadow-xs"
        >
          <Plus className="w-4 h-4" strokeWidth={3} />
          <span>1</span>
        </button>

        <button
          type="button"
          onClick={() => onBpmChange(Math.min(240, bpm + 5))}
          className="h-11 rounded-xl bg-stone-900/90 border border-amber-800/60 text-amber-200 font-extrabold text-base active:bg-amber-950 transition-all flex items-center justify-center shadow-xs"
        >
          +5
        </button>
      </div>

      {/* 3. Direct Preset Speeds - No modal needed! */}
      <div className="p-2 rounded-2xl bg-[#281308] border border-amber-900/60 shadow-md">
        <div className="text-[11px] text-amber-400/80 font-bold mb-1 px-0.5 flex justify-between items-center">
          <span>常用速度快捷选</span>
          <span className="text-[10px] text-amber-400/60">一键直达</span>
        </div>
        <div className="grid grid-cols-6 gap-1">
          {[
            { bpmVal: 52, label: '52 太极', meter: 4 },
            { bpmVal: 60, label: '60 慢练', meter: 4 },
            { bpmVal: 68, label: '68 二胡', meter: 2 },
            { bpmVal: 72, label: '72 合唱', meter: 4 },
            { bpmVal: 84, label: '84 慢三', meter: 3 },
            { bpmVal: 108, label: '108 秧歌', meter: 2 },
          ].map((item) => {
            const isMatch = bpm === item.bpmVal;
            return (
              <button
                key={item.bpmVal}
                type="button"
                onClick={() => {
                  onBpmChange(item.bpmVal);
                  onSelectMeter(item.meter);
                }}
                className={`py-1.5 px-0.5 rounded-lg text-center transition-all border ${
                  isMatch
                    ? 'bg-amber-400 text-amber-950 font-black border-amber-200 shadow-sm scale-102'
                    : 'bg-stone-900/80 text-amber-200/80 border-stone-800 hover:text-white'
                }`}
              >
                <div className="text-xs font-bold leading-tight tabular-nums">{item.bpmVal}</div>
                <div className="text-[9px] opacity-90 scale-95 leading-none mt-0.5 whitespace-nowrap">
                  {item.label.split(' ')[1]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Time Signature Selector (拍号) */}
      <div className="p-2 rounded-2xl bg-[#241006] border border-amber-900/50 shadow-md">
        <div className="text-[11px] text-amber-400/80 font-bold mb-1 px-0.5">
          拍号 (节拍强弱)
        </div>
        <div className="grid grid-cols-5 gap-1">
          {[
            { beats: 2, label: '2/4 拍', desc: '强弱' },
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
                className={`py-1.5 px-1 rounded-xl text-center transition-all border ${
                  isSelected
                    ? 'bg-amber-500 text-white font-extrabold border-amber-300 shadow'
                    : 'bg-stone-900/70 text-amber-300/70 border-stone-800'
                }`}
              >
                <div className="text-xs font-bold leading-tight">{item.label}</div>
                <div className="text-[9px] opacity-80 mt-0.5 scale-95 whitespace-nowrap">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Sound Switcher (声音) */}
      <div className="p-2 rounded-2xl bg-[#241006] border border-amber-900/50 shadow-md">
        <div className="text-[11px] text-amber-400/80 font-bold mb-1 px-0.5">
          发音类型
        </div>
        <div className="grid grid-cols-4 gap-1">
          {[
            { type: 'mechanical' as SoundType, icon: Bell, label: '机械木钟' },
            { type: 'voice' as SoundType, icon: Mic, label: '中文报拍' },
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
                className={`py-1.5 px-1 rounded-xl flex items-center justify-center gap-1 transition-all border ${
                  isSelected
                    ? 'bg-amber-600 text-white font-bold border-amber-300 shadow'
                    : 'bg-stone-900/70 text-amber-200/70 border-stone-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[11px] whitespace-nowrap">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. Auxiliary Toggles (常亮 / 震动 / 闪光 / 音量加倍) - Direct One-Tap */}
      <div className="p-2 rounded-2xl bg-[#200d05] border border-amber-900/40 shadow-sm">
        <div className="grid grid-cols-4 gap-1">
          {/* Keep Awake */}
          <button
            type="button"
            onClick={onToggleKeepAwake}
            className={`py-1.5 px-1 rounded-xl flex flex-col items-center justify-center transition-all border ${
              screenKeepAwake
                ? 'bg-amber-950 text-amber-200 border-amber-500'
                : 'bg-stone-900/60 text-stone-500 border-stone-800'
            }`}
          >
            <Sun className={`w-3.5 h-3.5 ${screenKeepAwake ? 'text-amber-400' : 'text-stone-500'}`} />
            <span className="text-[10px] font-semibold mt-0.5">防黑屏</span>
          </button>

          {/* Vibration */}
          <button
            type="button"
            onClick={onToggleVibration}
            className={`py-1.5 px-1 rounded-xl flex flex-col items-center justify-center transition-all border ${
              vibrationEnabled
                ? 'bg-amber-950 text-amber-200 border-amber-500'
                : 'bg-stone-900/60 text-stone-500 border-stone-800'
            }`}
          >
            <Vibrate className={`w-3.5 h-3.5 ${vibrationEnabled ? 'text-amber-400' : 'text-stone-500'}`} />
            <span className="text-[10px] font-semibold mt-0.5">手机震动</span>
          </button>

          {/* Screen Flash */}
          <button
            type="button"
            onClick={onToggleScreenFlash}
            className={`py-1.5 px-1 rounded-xl flex flex-col items-center justify-center transition-all border ${
              screenFlashEnabled
                ? 'bg-amber-950 text-amber-200 border-amber-500'
                : 'bg-stone-900/60 text-stone-500 border-stone-800'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${screenFlashEnabled ? 'text-amber-400' : 'text-stone-500'}`} />
            <span className="text-[10px] font-semibold mt-0.5">大灯闪烁</span>
          </button>

          {/* Volume Boost toggle: Standard (1.0) vs Boosted (1.5) */}
          <button
            type="button"
            onClick={() => onVolumeChange(volume >= 1.4 ? 1.0 : 1.5)}
            className={`py-1.5 px-1 rounded-xl flex flex-col items-center justify-center transition-all border ${
              volume > 1.1
                ? 'bg-amber-950 text-amber-200 border-amber-500'
                : 'bg-stone-900/60 text-amber-400/60 border-stone-800'
            }`}
          >
            <Volume2 className={`w-3.5 h-3.5 ${volume > 1.1 ? 'text-amber-300' : 'text-stone-400'}`} />
            <span className="text-[10px] font-semibold mt-0.5">
              {volume > 1.1 ? '大音量150%' : '标准音量'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
