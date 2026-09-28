/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SENIOR_PRESETS } from '../constants/presets';
import { TempoPreset } from '../types';
import { X, Check, Music, Sun, Flame, Sparkles } from 'lucide-react';

interface PresetDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: TempoPreset) => void;
  currentBpm: number;
  currentMeter: number;
}

export const PresetDrawer: React.FC<PresetDrawerProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
  currentBpm,
  currentMeter,
}) => {
  if (!isOpen) return null;

  const getIcon = (name?: string) => {
    switch (name) {
      case 'Sun':
        return <Sun className="w-5 h-5 text-amber-400" />;
      case 'Flame':
        return <Flame className="w-5 h-5 text-orange-400" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-yellow-300" />;
      default:
        return <Music className="w-5 h-5 text-amber-300" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-sm transition-opacity">
      <div
        className="w-full max-w-md mx-auto bg-gradient-to-b from-[#3a1b0c] to-[#200d04] border-t-2 border-amber-500/50 rounded-t-3xl p-4 max-h-[85vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-200"
      >
        {/* Grab Handle */}
        <div className="w-12 h-1.5 bg-amber-600/40 rounded-full mx-auto mb-3" />

        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-900/60">
          <div>
            <h3 className="text-lg font-bold text-amber-100 flex items-center gap-2">
              <span>老年常用练习曲风</span>
            </h3>
            <p className="text-xs text-amber-300/70 mt-0.5">
              点击即可一键设定对应速度与拍号
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-900/80 text-amber-300 hover:text-white border border-amber-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Presets List */}
        <div className="overflow-y-auto py-3 space-y-2.5 flex-1 pr-1 overscroll-contain">
          {SENIOR_PRESETS.map((preset) => {
            const isMatch = currentBpm === preset.bpm && currentMeter === preset.meter;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onSelectPreset(preset);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-2xl transition-all border flex items-center justify-between gap-3 ${
                  isMatch
                    ? 'bg-gradient-to-r from-amber-600/40 via-amber-700/40 to-amber-900/40 border-amber-400 shadow-md ring-1 ring-amber-400/50'
                    : 'bg-stone-900/70 border-amber-900/40 hover:bg-stone-800/80 active:scale-[0.99]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-950/90 border border-amber-700/60 flex items-center justify-center shrink-0 mt-0.5">
                    {getIcon(preset.iconName)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-amber-100">
                        {preset.name}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-950 text-amber-300 border border-amber-800/60">
                        {preset.tag}
                      </span>
                    </div>
                    <p className="text-xs text-amber-200/80 mt-1 leading-relaxed">
                      {preset.description}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xl font-extrabold text-amber-300 font-mono tabular-nums">
                    {preset.bpm} <span className="text-xs">BPM</span>
                  </div>
                  <div className="text-xs text-amber-400/70 mt-0.5">
                    {preset.meter}/4 拍
                  </div>
                  {isMatch && (
                    <div className="mt-1 flex items-center justify-end text-emerald-400 text-xs font-semibold gap-0.5">
                      <Check className="w-3.5 h-3.5" />
                      <span>使用中</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="pt-2 text-center text-xs text-amber-400/60 border-t border-amber-900/40">
          老年音乐初学建议从 60 BPM 慢速开始打好底子
        </div>
      </div>
    </div>
  );
};
