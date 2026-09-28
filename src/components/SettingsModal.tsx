/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Volume2, Sun, Smartphone, Vibrate, Sparkles, Maximize2 } from 'lucide-react';
import { metronomeAudio } from '../utils/audioEngine';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  screenKeepAwake: boolean;
  onToggleKeepAwake: () => void;
  vibrationEnabled: boolean;
  onToggleVibration: () => void;
  screenFlashEnabled: boolean;
  onToggleScreenFlash: () => void;
  onToggleFullscreen: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  volume,
  onVolumeChange,
  screenKeepAwake,
  onToggleKeepAwake,
  vibrationEnabled,
  onToggleVibration,
  screenFlashEnabled,
  onToggleScreenFlash,
  onToggleFullscreen,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-gradient-to-b from-[#381a0b] via-[#2a1308] to-[#1c0c05] border-2 border-amber-500/60 rounded-3xl p-4 sm:p-5 max-h-[90vh] flex flex-col shadow-2xl text-amber-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-900/80">
          <div>
            <h3 className="text-lg font-bold text-amber-100">练习辅助设置</h3>
            <p className="text-xs text-amber-300/70">针对红米手机与中老年使用习惯调节</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-900/80 text-amber-300 hover:text-white border border-amber-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings items */}
        <div className="overflow-y-auto py-3 space-y-3.5 flex-1 pr-1 text-sm">
          {/* Volume Boost Control */}
          <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-800/40">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-amber-300" />
                <span className="font-bold text-base text-amber-100">节拍音量</span>
              </div>
              <span className="text-sm font-mono font-bold text-amber-300 tabular-nums">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1.5"
              step="0.05"
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-full h-3 bg-stone-900 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
            <div className="flex justify-between text-[11px] text-amber-400/60 mt-1">
              <span>柔和</span>
              <span>标准 100%</span>
              <span className="text-amber-300 font-bold">加大 150% (助听)</span>
            </div>
            <div className="mt-2 text-right">
              <button
                type="button"
                onClick={() => metronomeAudio.testSound()}
                className="px-3 py-1 rounded-lg bg-amber-900/60 text-xs text-amber-200 border border-amber-700/60 active:scale-95"
              >
                🔊 试听发音
              </button>
            </div>
          </div>

          {/* Screen Wake Lock */}
          <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-800/40 flex items-center justify-between">
            <div className="flex items-start gap-2.5">
              <Sun className="w-5 h-5 text-amber-400 mt-0.5" />
              <div>
                <div className="font-bold text-base text-amber-100">防黑屏 (屏幕常亮)</div>
                <div className="text-xs text-amber-300/70 mt-0.5">练琴或合唱时手机不自动锁屏</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleKeepAwake}
              className={`w-14 h-8 rounded-full transition-colors relative border ${
                screenKeepAwake ? 'bg-amber-500 border-amber-300' : 'bg-stone-800 border-stone-600'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-md transition-transform transform ${
                  screenKeepAwake ? 'translate-x-7' : 'translate-x-1'
                } top-0.5 absolute`}
              />
            </button>
          </div>

          {/* Vibration Feedback */}
          <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-800/40 flex items-center justify-between">
            <div className="flex items-start gap-2.5">
              <Vibrate className="w-5 h-5 text-amber-400 mt-0.5" />
              <div>
                <div className="font-bold text-base text-amber-100">手机触觉震动</div>
                <div className="text-xs text-amber-300/70 mt-0.5">强拍重震、弱拍微震，触觉感知节拍</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleVibration}
              className={`w-14 h-8 rounded-full transition-colors relative border ${
                vibrationEnabled ? 'bg-amber-500 border-amber-300' : 'bg-stone-800 border-stone-600'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-md transition-transform transform ${
                  vibrationEnabled ? 'translate-x-7' : 'translate-x-1'
                } top-0.5 absolute`}
              />
            </button>
          </div>

          {/* Screen Flash Light */}
          <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-800/40 flex items-center justify-between">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-400 mt-0.5" />
              <div>
                <div className="font-bold text-base text-amber-100">强拍大光圈闪烁</div>
                <div className="text-xs text-amber-300/70 mt-0.5">视觉光环提示，适合弱听乐友</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleScreenFlash}
              className={`w-14 h-8 rounded-full transition-colors relative border ${
                screenFlashEnabled ? 'bg-amber-500 border-amber-300' : 'bg-stone-800 border-stone-600'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full bg-white shadow-md transition-transform transform ${
                  screenFlashEnabled ? 'translate-x-7' : 'translate-x-1'
                } top-0.5 absolute`}
              />
            </button>
          </div>

          {/* Fullscreen Button */}
          <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-800/40 flex items-center justify-between">
            <div className="flex items-start gap-2.5">
              <Maximize2 className="w-5 h-5 text-amber-400 mt-0.5" />
              <div>
                <div className="font-bold text-base text-amber-100">全屏沉浸练习</div>
                <div className="text-xs text-amber-300/70 mt-0.5">隐藏浏览器导航栏，视野更纯净</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="px-3.5 py-1.5 rounded-xl bg-amber-600 text-white font-bold text-xs active:scale-95 shadow"
            >
              切换全屏
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-amber-900/60">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-amber-950 font-bold text-base active:scale-98 shadow-lg"
          >
            完成设置
          </button>
        </div>
      </div>
    </div>
  );
};
