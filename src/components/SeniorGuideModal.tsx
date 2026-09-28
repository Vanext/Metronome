/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, BookOpen, Volume2, ShieldCheck, Heart, Sparkles } from 'lucide-react';

interface SeniorGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SeniorGuideModal: React.FC<SeniorGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-gradient-to-b from-[#381a0b] via-[#2a1308] to-[#1c0c05] border-2 border-amber-500/60 rounded-3xl p-4 sm:p-5 max-h-[90vh] flex flex-col shadow-2xl text-amber-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-amber-900/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-amber-900/60 border border-amber-600/50">
              <BookOpen className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-amber-100">节拍器使用与音乐小常识</h3>
              <p className="text-xs text-amber-300/70">老年乐友简易上手指南</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-stone-900/80 text-amber-300 hover:text-white border border-amber-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto py-3 space-y-4 text-sm flex-1 pr-1">
          {/* Card 1: 什么是节拍与BPM */}
          <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-800/40">
            <h4 className="font-bold text-amber-200 flex items-center gap-1.5 mb-1.5 text-base">
              <Sparkles className="w-4 h-4 text-amber-400" />
              什么是速度 (BPM)？
            </h4>
            <p className="text-xs text-amber-100/90 leading-relaxed">
              <strong>BPM</strong> 就是“每分钟跳动的拍数”。例如 <strong>60 BPM</strong> 表示一分钟跳 60 下，也就是刚好一秒跳一下。数字越小代表越慢，数字越大代表越快。
            </p>
            <div className="mt-2 text-xs text-amber-300/80 bg-amber-900/40 p-2 rounded-lg">
              💡 <strong>初学经验谈：</strong>刚学新谱子或者新指法时，先从 <strong>50~60 慢速</strong>开始练熟，双手不打架了，再逐渐加到原曲速度。
            </div>
          </div>

          {/* Card 2: 常见拍号与口诀 */}
          <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-800/40">
            <h4 className="font-bold text-amber-200 flex items-center gap-1.5 mb-2 text-base">
              <Heart className="w-4 h-4 text-rose-400" />
              常见拍号与强弱口诀
            </h4>
            <div className="space-y-2 text-xs">
              <div className="border-l-2 border-amber-500 pl-2">
                <span className="font-bold text-amber-300">2/4 拍（二拍子）</span>
                <p className="text-amber-100/80">强 - 弱（如：<strong>咚 哒</strong>）。代表乐曲：进行曲、欢快秧歌、广场舞步。</p>
              </div>
              <div className="border-l-2 border-amber-500 pl-2">
                <span className="font-bold text-amber-300">3/4 拍（三拍子）</span>
                <p className="text-amber-100/80">强 - 弱 - 弱（如：<strong>蓬 恰 恰</strong>）。代表乐曲：圆舞曲、交谊舞慢三步。</p>
              </div>
              <div className="border-l-2 border-amber-500 pl-2">
                <span className="font-bold text-amber-300">4/4 拍（四拍子）</span>
                <p className="text-amber-100/80">强 - 弱 - 次强 - 弱。合唱歌曲与抒情民歌绝大多数都是四拍子。</p>
              </div>
            </div>
          </div>

          {/* Card 3: 专为红米手机与老年人优化的功能 */}
          <div className="p-3.5 rounded-2xl bg-amber-950/50 border border-amber-800/40">
            <h4 className="font-bold text-amber-200 flex items-center gap-1.5 mb-1.5 text-base">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              贴心适老功能
            </h4>
            <ul className="text-xs text-amber-100/90 space-y-1.5 list-disc list-inside">
              <li><strong>防熄屏常亮：</strong>开启常亮后，练琴时手机不会自动黑屏关机。</li>
              <li><strong>真人中文报拍：</strong>开启后会清楚播报“一、二、三、四”，再也不担心数乱。</li>
              <li><strong>视觉节拍灯：</strong>强拍大红灯，弱拍黄灯，伴奏或听力不佳时看灯也能踩准。</li>
              <li><strong>手机震动辅助：</strong>手握或放在琴架上有节奏感。</li>
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-amber-900/60">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-amber-950 font-bold text-base active:scale-98 shadow-lg"
          >
            知道了，开始练习
          </button>
        </div>
      </div>
    </div>
  );
};
