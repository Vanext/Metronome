/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SoundType = 'mechanical' | 'voice' | 'electronic' | 'penetrating' | 'mute';

// 细分音符：1 = 四分音符(♩ 一拍一下), 2 = 八分音符(♫ 一拍两下/双吐练法), 3 = 三连音(一拍三下), 4 = 十六分音符(♬ 一拍四下/快吐)
export type Subdivision = 1 | 2 | 3 | 4;

export interface TimeSignature {
  beats: number;      // 拍数 (如 4, 3, 2, 6, 1)
  noteValue: number;  // 音符基数 (通常为 4 或 8)
  name: string;       // 中文名称
  pattern: string;    // 强弱口诀，如 "强 - 弱 - 次强 - 弱"
  description: string;// 通俗说明
}

export interface TempoPreset {
  id: string;
  name: string;
  bpm: number;
  meter: number; // beats per bar
  subdivision?: Subdivision;
  tag: string;
  category: 'ewi_classic' | 'ewi_skill' | 'general';
  description: string;
  ewiTip?: string; // 电吹管吹奏要领（指法、吐音、换气）
  iconName?: string;
}

export interface TempoMarking {
  minBpm: number;
  maxBpm: number;
  chinese: string;
  italian: string;
  explanation: string;
}
