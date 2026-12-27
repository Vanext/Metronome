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
  const [scaleHeight, setScaleHeight] = useState(220);

  // Track available scale height so ticks adapt cleanly on short senior phones
  useEffect(() => {
    const el = scaleRef.current;
    if (!el) return;
    const updateHeight = () => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) setScaleHeight(h);
    };
    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isCompactScale = scaleHeight < 175;
  const showSideGuides = scaleHeight >= 180;
  const rulerMarks = isCompactScale
    ? [
        { val: 40, label: '庄板' },
        { val: 60, label: '慢练' },
        { val: 84, label: '行板' },
        { val: 132, label: '快板' },
        { val: 208, label: '极快' },
      ]
    : [
        { val: 40, label: '庄板' },
        { val: 60, label: '慢练' },
        { val: 72, label: '合唱' },
        { val: 84, label: '行板' },
        { val: 108, label: '中速' },
        { val: 132, label: '快板' },
        { val: 160, label: '原速' },
        { val: 184, label: '急板' },
        { val: 208, label: '极快' },
      ];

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
    <div className="relative w-full max-w-md mx-auto select-none flex-1 flex flex-col min-h-0 min-w-0">
      {/* Visual Flash effect overlay */}
      {screenFlash && isPlaying && (
        <div
          className={`absolute -inset-1.5 sm:-inset-2 rounded-2xl transition-opacity duration-100 pointer-events-none z-30 ${
            isDownbeat
              ? 'bg-amber-400/30 ring-4 sm:ring-8 ring-amber-400/40'
              : 'bg-amber-100/10'
          }`}
        />
      )}

      {/* Realistic Pyramidal Wood Metronome Body - Elastic Vertical Room */}
      <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-amber-900/80 bg-gradient-to-b from-[#3d1e0f] via-[#2a1207] to-[#1a0a03] p-2.5 sm:p-3 text-amber-100 flex-1 flex flex-col justify-between min-h-0">
        {/* Subtle wood gloss */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-200 via-amber-800 to-transparent" />

        {/* Top Header Row: Big BPM display & Brass Bell Toggle */}
        <div className="relative mb-[clamp(6px,1dvh,10px)] flex flex-wrap items-center justify-between gap-x-2 gap-y-1 shrink-0 min-w-0">
          {/* Big BPM & Speed Term Tag */}
          <div className="flex items-baseline gap-1.5 sm:gap-2.5 min-w-0">
            <span className="text-[clamp(1.85rem,8.5vw,3rem)] leading-none font-black text-amber-300 font-mono tracking-tight tabular-nums drop-shadow-md">
              {bpm}
            </span>
            <span className="text-[clamp(10px,2.8vw,12px)] font-bold text-amber-400/80 uppercase tracking-wider">BPM</span>
            <span className="text-[clamp(10px,2.8vw,12px)] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-amber-900/90 text-amber-200 font-bold border border-amber-700/60 shadow-xs whitespace-nowrap">
              {tempoMarking.chinese}
            </span>
          </div>

          {/* Brass Bell Toggle Button */}
          <button
            onClick={onToggleBell}
            type="button"
            className={`px-2.5 py-1 sm:px-3 sm:py-1.5 text-[clamp(11px,3vw,13px)] font-extrabold rounded-xl transition-all flex items-center gap-1 border shrink-0 shadow-md whitespace-nowrap ${
              bellEnabled
                ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-amber-950 border-amber-200 shadow-amber-900/50'
                : 'bg-stone-800/90 text-amber-400/50 border-stone-700'
            }`}
          >
            <span>{bellEnabled ? '🔔 重音铃开' : '🔕 纯木钟'}</span>
          </button>
        </div>

        {/* Visual Beat Indicator Lights - Elastic height & width for 6/8 on narrow phones */}
        <div className="relative grid grid-flow-col auto-cols-fr gap-1 sm:gap-2 items-center mb-[clamp(6px,1dvh,10px)] shrink-0">
          {Array.from({ length: beatsPerBar }).map((_, idx) => {
            const isActive = isPlaying && currentBeat === idx;
            const isFirst = idx === 0 && beatsPerBar > 1;

            return (
              <div
                key={idx}
                className={`h-[clamp(30px,4.5dvh,42px)] rounded-xl flex items-center justify-center font-black text-[clamp(13px,3.6vw,16px)] transition-all duration-75 border-2 min-w-0 ${
                  isActive
                    ? isFirst
                      ? 'bg-gradient-to-b from-rose-500 to-red-600 text-white border-red-200 shadow-[0_0_16px_rgba(239,68,68,0.9)] scale-[1.03] ring-2 ring-red-400/50'
                      : 'bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 border-amber-100 shadow-[0_0_14px_rgba(245,158,11,0.85)] scale-[1.03] ring-2 ring-amber-300/50'
                    : 'bg-stone-900/90 text-amber-400/40 border-stone-800'
                }`}
              >
                <span className="tabular-nums">{idx + 1}</span>
                {idx === 0 && beatsPerBar > 1 && (
                  <span className={`${beatsPerBar > 4 ? 'hidden min-[380px]:inline' : 'inline'} text-[10px] ml-0.5 font-bold ${isActive ? 'text-red-100' : 'text-red-200/70'}`}>
                    强
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Elastic Brass Scale & Mechanical Swinging Pendulum */}
        <div
          ref={scaleRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          className="relative flex-1 min-h-[148px] sm:min-h-[180px] w-full rounded-xl overflow-hidden cursor-ns-resize touch-none border border-amber-950 shadow-[inset_0_3px_14px_rgba(0,0,0,0.85)] bg-gradient-to-b from-[#d5b06a] via-[#e5c385] to-[#c19a52]"
        >
          {/* Subtle Brass Plate Texture */}
          <div className="absolute inset-0 opacity-15 pointer-events-none bg-[repeating-linear-gradient(0deg,#000_0px,#000_1px,transparent_1px,transparent_3px)]" />

          {/* Engraved Center Groove / Split Ruler Markings (clear of the steel rod) */}
          <div className="absolute inset-y-2 left-1/2 -translate-x-1/2 w-28 sm:w-32 border-x border-amber-800/35 bg-amber-600/10 pointer-events-none flex flex-col justify-between py-2 text-[10px] font-bold text-amber-950/90 select-none">
            {rulerMarks.map((mark) => (
              <div key={mark.val} className="w-full grid grid-cols-[1fr_14px_1fr] items-center">
                <div className="flex items-center justify-end gap-1 pr-0.5">
                  <span className="tabular-nums text-[10px] sm:text-[11px] font-mono font-extrabold text-amber-950 leading-none">
                    {mark.val}
                  </span>
                  <span className="w-2 h-[1.5px] bg-amber-900/75 shrink-0" />
                </div>
                <span aria-hidden="true" />
                <div className="flex items-center justify-start gap-1 pl-0.5">
                  <span className="w-2 h-[1.5px] bg-amber-900/75 shrink-0" />
                  <span className="text-[10px] sm:text-[11px] font-serif font-bold text-amber-950/90 leading-none whitespace-nowrap">
                    {mark.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Left / Right Speed Guide Labels (hidden on narrow or short screens to prevent overlap) */}
          {showSideGuides && (
            <>
              <div className="hidden min-[380px]:block absolute top-3 left-2.5 text-[11px] font-serif font-bold text-amber-950/75 space-y-3.5 pointer-events-none">
                <div>慢板 Largo</div>
                <div>行板 Andante</div>
                <div>小快板 Allegretto</div>
              </div>
              <div className="hidden min-[380px]:block absolute top-3 right-2.5 text-right text-[11px] font-serif font-bold text-amber-950/75 space-y-3.5 pointer-events-none">
                <div>中速 Moderato</div>
                <div>快板 Allegro</div>
                <div>急板 Presto</div>
              </div>
            </>
          )}

          {/* Swinging Pendulum Group */}
          <div
            className="absolute bottom-3.5 sm:bottom-4 left-1/2 w-0 h-[86%] pointer-events-none"
            style={{
              transformOrigin: 'bottom center',
              transform: `rotate(${angle}deg)`,
              willChange: 'transform',
            }}
          >
            {/* Pendulum Shadow */}
            <div
              className="absolute top-0 -left-1.5 w-3 h-full bg-black/25 blur-xs rounded-full"
              style={{
                transform: `rotate(${angle * 0.4}deg)`,
              }}
            />

            {/* Stainless Steel Pendulum Rod */}
            <div className="absolute top-0 -left-1 w-2.5 h-full rounded-full bg-gradient-to-r from-stone-200 via-white to-stone-400 shadow-md border-x border-stone-500/40" />

            {/* Brass Sliding Weight - Scaled for narrow phones with enlarged touch hit area */}
            <div
              className="absolute -left-6 sm:-left-7 w-12 h-7 sm:w-14 sm:h-8 rounded-sm pointer-events-auto cursor-ns-resize transition-all duration-75"
              style={{
                top: `${weightPercent}%`,
                transform: 'translateY(-50%)',
              }}
            >
              {/* Invisible touch expander for senior finger touch */}
              <div className="absolute -inset-3" />
              <div className="w-full h-full rounded-md bg-gradient-to-r from-amber-700 via-amber-200 to-amber-700 shadow-lg border-2 border-amber-900/80 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-red-600/90 z-10" />
                <span className="relative z-20 text-[10px] sm:text-[11px] font-black text-amber-950 bg-amber-300/95 px-1.5 py-0.5 rounded shadow-xs tabular-nums border border-amber-600/40">
                  {bpm}
                </span>
              </div>
            </div>

            {/* Top Tip */}
            <div className="absolute -top-1.5 -left-2 w-4 h-4 rounded-full bg-gradient-to-b from-amber-300 to-amber-600 border border-amber-700 shadow-md" />
          </div>

          {/* Bottom Pivot Base */}
          <div className="absolute bottom-1.5 sm:bottom-2 left-1/2 -translate-x-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-amber-600 via-amber-200 to-amber-900 border-2 border-amber-950/80 shadow-lg flex items-center justify-center pointer-events-none">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-stone-900 border border-amber-600/50" />
          </div>
        </div>
      </div>
    </div>
  );
};
