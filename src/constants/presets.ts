/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TempoPreset, TimeSignature, TempoMarking } from '../types';

export const TIME_SIGNATURES: TimeSignature[] = [
  {
    beats: 4,
    noteValue: 4,
    name: '4/4 拍',
    pattern: '强 · 弱 · 次强 · 弱',
    description: '吹管绝大多数抒情曲专用，如《大鱼》《鸿雁》《莫斯科郊外》。',
  },
  {
    beats: 3,
    noteValue: 4,
    name: '3/4 拍',
    pattern: '强 · 弱 · 弱',
    description: '圆舞曲三步（蓬恰恰），如吹管《友谊地久天长》《多瑙河之波》。',
  },
  {
    beats: 2,
    noteValue: 4,
    name: '2/4 拍',
    pattern: '强 · 弱',
    description: '二拍子进行曲与欢快民歌，如《赛马》《步步高》《敖包相会》。',
  },
  {
    beats: 6,
    noteValue: 8,
    name: '6/8 拍',
    pattern: '强 · 弱 · 弱 · 次强 · 弱 · 弱',
    description: '摇篮曲与江南丝竹风格，流动感强。',
  },
  {
    beats: 1,
    noteValue: 4,
    name: '单拍 (无重音)',
    pattern: '均匀滴答',
    description: '纯节拍无重音，最适合电吹管单音超长音持气吹奏。',
  },
];

export const TEMPO_MARKINGS: TempoMarking[] = [
  { minBpm: 30, maxBpm: 56, chinese: '广板', italian: 'Largo', explanation: '深沉宽广 · 最宜练习电吹管超长音持气' },
  { minBpm: 57, maxBpm: 66, chinese: '慢板', italian: 'Adagio', explanation: '深情缓慢 · 适合吹管初学认简谱熟悉指法' },
  { minBpm: 67, maxBpm: 76, chinese: '柔板', italian: 'Lento', explanation: '柔和连贯 · 适合《大鱼》《鸿雁》等抒情金曲' },
  { minBpm: 77, maxBpm: 108, chinese: '行板', italian: 'Andante', explanation: '从容步行 · 适合《莫斯科》《可可托海》中速曲目' },
  { minBpm: 109, maxBpm: 120, chinese: '中速', italian: 'Moderato', explanation: '精神饱满 · 适合《步步高》《民歌联奏》' },
  { minBpm: 121, maxBpm: 168, chinese: '快板', italian: 'Allegro', explanation: '欢腾轻快 · 挑战吹管双吐与手指灵活度' },
  { minBpm: 169, maxBpm: 240, chinese: '急板', italian: 'Presto', explanation: '飞速跃动 · 专业管乐快速吐音练习' },
];

export const EWI_PRESETS: TempoPreset[] = [
  // --- 吹管基本功专项 ---
  {
    id: 'ewi_long_tone',
    name: '吹管长音持气练习',
    bpm: 50,
    meter: 4,
    subdivision: 1,
    category: 'ewi_skill',
    tag: '气息基本功',
    description: '一口气吹满 4 拍或 8 拍，锻炼胸腹式呼吸，让音色如水流般平稳不抖动。',
    ewiTip: '【吹奏要领】喉头放松，下唇轻轻包住吹嘴，不要死咬牙齿；气流集中稳定，音头用轻舌“Tu”开启。',
    iconName: 'Sun',
  },
  {
    id: 'ewi_single_tongue',
    name: '吹管单吐颗粒练习',
    bpm: 66,
    meter: 4,
    subdivision: 2,
    category: 'ewi_skill',
    tag: '吐音打底',
    description: '一拍吹两下（八分音符），练习舌头点吹嘴气孔的敏捷度，字字清脆。',
    ewiTip: '【吹奏要领】舌尖轻轻触碰吹口内壁，发“特(Tu)”音。舌头动作要小，不要大动下巴。',
    iconName: 'Sparkles',
  },
  {
    id: 'ewi_breath_transition',
    name: '换气偷气防抢拍',
    bpm: 72,
    meter: 4,
    subdivision: 1,
    category: 'ewi_skill',
    tag: '换气技巧',
    description: '练习在第 4 拍的后半拍快速用口角吸气，第 1 拍强拍准时进音。',
    ewiTip: '【吹奏要领】换气切忌等到气完全吐尽才吸；小节末尾留半拍空档，嘴角自然松开快速“哈”气进腹。',
    iconName: 'Flame',
  },
  {
    id: 'ewi_double_tongue',
    name: '吹管双吐进阶 (Tu-Ku)',
    bpm: 92,
    meter: 4,
    subdivision: 4,
    category: 'ewi_skill',
    tag: '进阶双吐',
    description: '练习“吐-库-吐-库”十六分音符，突破快速吐音瓶颈。',
    ewiTip: '【吹奏要领】舌尖“吐(Tu)”与舌根“库(Ku)”力度均匀，先用慢速打牢颗粒感，不可含糊。',
    iconName: 'Flame',
  },

  // --- 电吹管热门名曲一键配置 ---
  {
    id: 'ewi_song_dayu',
    name: '《大鱼》抒情长音',
    bpm: 68,
    meter: 4,
    category: 'ewi_classic',
    tag: '经典金曲',
    description: '旋律空灵悠扬，适合调配葫芦丝、尺八或柔音萨克斯音色。',
    ewiTip: '【吹奏提示】注意乐句开头渐强，长音尾巴缓缓收气，指法抬落要轻柔贴键。',
    iconName: 'Music',
  },
  {
    id: 'ewi_song_hongyan',
    name: '《鸿雁》草原长调',
    bpm: 64,
    meter: 4,
    category: 'ewi_classic',
    tag: '蒙古民歌',
    description: '辽阔深沉，适合马头琴、双簧管或内录弦乐音色，考验底气。',
    ewiTip: '【吹奏提示】每一小节的强拍一定要给足气息支撑，乐句之间从容换气，不可赶拍。',
    iconName: 'Music',
  },
  {
    id: 'ewi_song_keketuohai',
    name: '《可可托海的牧羊人》',
    bpm: 80,
    meter: 4,
    category: 'ewi_classic',
    tag: '流行名曲',
    description: '中速伤感情歌，吹管次中音萨克斯（Tenor Sax）经典曲目。',
    ewiTip: '【吹奏提示】第 2 拍和第 4 拍有轻微附点节奏，注意踩准节拍器次强拍与弱拍。',
    iconName: 'Music',
  },
  {
    id: 'ewi_song_moscow',
    name: '《莫斯科郊外的晚上》',
    bpm: 88,
    meter: 4,
    category: 'ewi_classic',
    tag: '抒情手风琴',
    description: '旋律优美起伏，适合手风琴、单簧管或双音色重奏。',
    ewiTip: '【吹奏提示】前八后十六音符较多，舌头轻巧吐音，保持旋律线如流水般歌唱。',
    iconName: 'Music',
  },
  {
    id: 'ewi_song_muyangqu',
    name: '《牧羊曲》少林插曲',
    bpm: 76,
    meter: 4,
    category: 'ewi_classic',
    tag: '清新竹笛',
    description: '甜美秀丽，最适合用电吹管的中国竹笛或排箫音色吹奏。',
    ewiTip: '【吹奏提示】结合电吹管的颤音条（弯音轮/气颤音），营造微波荡漾的生动感。',
    iconName: 'Music',
  },
  {
    id: 'ewi_song_liangzhu',
    name: '《梁祝·化蝶》慢板',
    bpm: 62,
    meter: 4,
    category: 'ewi_classic',
    tag: '中国提琴',
    description: '深情绵长，适合小提琴、二胡音色，最考验音准与换气不露痕迹。',
    ewiTip: '【吹奏提示】从容慢练，每一拍的拍点都要踩实，连音线内千万不要额外吐音。',
    iconName: 'Music',
  },
  {
    id: 'ewi_song_saima',
    name: '《赛马》欢腾快板',
    bpm: 126,
    meter: 2,
    category: 'ewi_classic',
    tag: '高难快板',
    description: '二胡战马嘶鸣风格，二拍子进行，检验电吹管手速与双吐。',
    ewiTip: '【吹奏提示】初学者切忌一开始就开126速，建议先从 80 BPM 慢练，指音同步再加速！',
    iconName: 'Flame',
  },
];

export function getTempoMarking(bpm: number): TempoMarking {
  for (const item of TEMPO_MARKINGS) {
    if (bpm >= item.minBpm && bpm <= item.maxBpm) {
      return item;
    }
  }
  return TEMPO_MARKINGS[2];
}
