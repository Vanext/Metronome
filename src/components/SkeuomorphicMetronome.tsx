/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { getTempoMarking } from '../constants/presets';

interface MetronomeProps {
  bpm: number;
  onBpmChange: (newBpm: number) => void;
  isPlaying: boolean;
  currentBeat: number;
  beatsPerBar: number;
  isDownbeat: boolean;
  bellEnabled: boolean;
  onToggleBell: () => void;
  screenFlash: boolean;
}

export const SkeuomorphicMetronome: React.FC<MetronomeProps> = ({
  bpm,
  onBpmChange,
  isPlaying,
  currentBeat,
  beatsPerBar,
  isDownbeat,
  bellEnabled,
  onToggleBell,
  screenFlash,
}) => {
  const tempoMarking = getTempoMarking(bpm);
  const scaleRef = useRef<HTMLDivElement>(null);
  const [isDraggingWeight, setIsDraggingWeight] = useState(false);

  // Pendulum oscillation angle driven by animation frame
  const [angle, setAngle] = useState(0);
  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // BPM 30 -> 10%, BPM 240 -> 82%
  const minBpm = 30;
  const maxBpm = 240;
  const weightPercent = 10 + ((bpm - minBpm) / (maxBpm - minBpm)) * 72;
  const maxSwing = 20;

  useEffect(() => {
    if (!isPlaying) {
      setAngle(0);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      return;
    }

    startTimeRef.current = performance.now();
    const periodSec = 60 / bpm;
    const fullCycleSec = periodSec * 2;

    const animate = (now: number) => {
      const elapsedSec = (now - startTimeRef.current) / 1000;
      const phase = (elapsedSec % fullCycleSec) / fullCycleSec;
      const currentAngle = Math.sin(phase * Math.PI * 2) * maxSwing;
      setAngle(currentAngle);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isPlaying, bpm]);

  const handleScalePointer = useCallback((e: React.PointerEvent) => {
    if (!scaleRef.current) return;
    const rect = scaleRef.current.getBoundingClientRect();
    const clientY = e.clientY;
    const relY = (clientY - rect.top) / rect.height;
    const clampedY = Math.max(0.10, Math.min(0.85, relY));
    const normalized = (clampedY - 0.10) / 0.75;
    const targetBpm = Math.round(minBpm + normalized * (maxBpm - minBpm));
    onBpmChange(Math.max(30, Math.min(240, targetBpm)));
  }, [onBpmChange]);

  const onPointerDown = (e: React.PointerEvent) => {
    setIsDraggingWeight(true);
    handleScalePointer(e);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (isDraggingWeight) {
      handleScalePointer(e);
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (isDraggingWeight) {
      setIsDraggingWeight(false);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // Safe catch
      }
    }
  };

  return (
    <div className="relative w-full max-w-sm mx-auto select-none">
      {/* Visual Flash effect overlay */}
      {screenFlash && isPlaying && (
        <div
          className={`absolute -inset-2 rounded-2xl transition-opacity duration-100 pointer-events-none z-30 ${
            isDownbeat
              ? 'bg-amber-400/30 ring-8 ring-amber-400/40'
              : 'bg-amber-100/10'
          }`}
        />
      )}

      {/* Realistic Pyramidal Wood Metronome Body */}
      <div className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-amber-900/80 bg-gradient-to-b from-[#422110] via-[#2f1408] to-[#1e0b04] p-2.5 text-amber-100">
        {/* Subtle wood gloss */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-200 via-amber-800 to-transparent" />

        {/* Top Header & Large Beat Lights Row */}
        <div className="relative mb-2 flex items-center justify-between gap-2">
          {/* Big BPM & Speed Tag */}
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-300 font-mono tracking-tight tabular-nums drop-shadow">
              {bpm}
            </span>
            <span className="text-xs font-bold text-amber-400/80 uppercase">BPM</span>
            <span className="text-xs px-2 py-0.5 rounded-md bg-amber-900/80 text-amber-200 font-semibold border border-amber-700/50">
              {tempoMarking.chinese}
            </span>
          </div>

          {/* Brass Bell Toggle Button */}
          <button
            onClick={onToggleBell}
            type="button"
            className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 border shrink-0 ${
              bellEnabled
                ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-amber-950 border-amber-200 shadow'
                : 'bg-stone-800/90 text-amber-400/60 border-stone-700'
            }`}
          >
            <span>{bellEnabled ? '🔔 重音铃开' : '🔕 纯木声'}</span>
          </button>
        </div>

        {/* Visual Beat Indicator Lights - Big & High Contrast */}
        <div className="relative grid grid-flow-col auto-cols-fr gap-1.5 items-center mb-2">
          {Array.from({ length: beatsPerBar }).map((_, idx) => {
            const isActive = isPlaying && currentBeat === idx;
            const isFirst = idx === 0 && beatsPerBar > 1;

            return (
              <div
                key={idx}
                className={`h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-all duration-75 border ${
                  isActive
                    ? isFirst
                      ? 'bg-gradient-to-b from-rose-500 to-red-600 text-white border-red-300 shadow-[0_0_12px_rgba(239,68,68,0.9)] scale-105'
                      : 'bg-gradient-to-b from-amber-400 to-amber-500 text-amber-950 border-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.8)] scale-105'
                    : 'bg-stone-900/80 text-amber-400/40 border-stone-800'
                }`}
              >
                <span className="tabular-nums">{idx + 1}</span>
                {idx === 0 && beatsPerBar > 1 && (
                  <span className="text-[10px] ml-0.5 opacity-90">强</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Compact Brass Scale & Mechanical Swinging Pendulum */}
        <div
          ref={scaleRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          className="relative h-44 sm:h-48 w-full rounded-xl overflow-hidden cursor-ns-resize touch-none border border-amber-950 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)] bg-gradient-to-b from-[#d5b06a] via-[#e5c385] to-[#c19a52]"
        >
          {/* Subtle Brass Plate Texture */}
          <div className="absolute inset-0 opacity-15 pointer-events-none bg-[repeating-linear-gradient(0deg,#000_0px,#000_1px,transparent_1px,transparent_3px)]" />

          {/* Engraved Center Groove / Brass Ruler markings */}
          <div className="absolute inset-y-1.5 left-1/2 -translate-x-1/2 w-8 border-x border-amber-800/40 bg-amber-600/10 pointer-events-none flex flex-col justify-between items-center py-1 text-[9px] font-serif font-bold text-amber-950/70 select-none">
            {[
              { val: 40, label: '慢 40' },
              { val: 60, label: '60' },
              { val: 80, label: '80' },
              { val: 108, label: '行 108' },
              { val: 144, label: '144' },
              { val: 180, label: '快 180' },
            ].map((mark) => (
              <div key={mark.val} className="w-full flex items-center justify-between px-0.5">
                <span className="w-1.5 h-[1px] bg-amber-900/60" />
                <span className="tabular-nums tracking-tighter">{mark.label}</span>
                <span className="w-1.5 h-[1px] bg-amber-900/60" />
              </div>
            ))}
          </div>

          {/* Left / Right Speed Guide Labels */}
          <div className="absolute top-2 left-2 text-[10px] font-serif text-amber-950/70 space-y-3 pointer-events-none">
            <div>慢板 Largo</div>
            <div>行板 Andante</div>
          </div>
          <div className="absolute top-2 right-2 text-right text-[10px] font-serif text-amber-950/70 space-y-3 pointer-events-none">
            <div>中速 Moderato</div>
            <div>快板 Allegro</div>
          </div>

          {/* Swinging Pendulum Group */}
          <div
            className="absolute bottom-3 left-1/2 w-0 h-[88%] pointer-events-none"
            style={{
              transformOrigin: 'bottom center',
              transform: `rotate(${angle}deg)`,
              willChange: 'transform',
            }}
          >
            {/* Pendulum Shadow */}
            <div
              className="absolute top-0 -left-1 w-2 h-full bg-black/20 blur-xs rounded-full"
              style={{
                transform: `rotate(${angle * 0.4}deg)`,
              }}
            />

            {/* Stainless Steel Pendulum Rod */}
            <div className="absolute top-0 -left-1 w-2 h-full rounded-full bg-gradient-to-r from-stone-300 via-white to-stone-400 shadow-md border-x border-stone-500/30" />

            {/* Brass Sliding Weight */}
            <div
              className="absolute -left-5 w-10 h-6 rounded-sm pointer-events-auto cursor-ns-resize transition-all duration-75"
              style={{
                top: `${weightPercent}%`,
                transform: 'translateY(-50%)',
              }}
            >
              <div className="w-full h-full rounded-md bg-gradient-to-r from-amber-700 via-amber-300 to-amber-700 shadow-md border border-amber-900/60 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-red-700/90" />
                <span className="relative z-10 text-[9px] font-black text-amber-950 bg-amber-300/90 px-1 rounded-sm tabular-nums">
                  {bpm}
                </span>
              </div>
            </div>

            {/* Top Tip */}
            <div className="absolute -top-1 -left-1.5 w-3 h-3 rounded-full bg-amber-400 border border-amber-600 shadow" />
          </div>

          {/* Bottom Pivot Base */}
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-br from-amber-600 via-amber-300 to-amber-800 border border-amber-950/70 shadow flex items-center justify-center pointer-events-none">
            <div className="w-2 h-2 rounded-full bg-stone-900" />
          </div>
        </div>
      </div>
    </div>
  );
};
