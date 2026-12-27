# 银发乐韵 · 经典机械节拍器 (Metronome)

> 专为中老年音乐与电吹管（EWI）爱好者打造的开源拟物化经典机械节拍器。
> A senior-friendly skeuomorphic mechanical metronome built with React, TypeScript, and the Web Audio API.

## 项目简介

市面上的节拍器 App 往往字体偏小、界面复杂、广告较多，对中老年音乐爱好者以及正在练习电吹管（EWI）、民乐和管乐的朋友并不友好。

**银发乐韵**以「大字清晰、红木黄铜拟物摆锤、操作直观、零广告」为核心设计理念，基于浏览器原生 Web Audio API 实现高精度节拍调度，无需下载复杂插件，打开网页即可练琴。

## 核心特性

- **拟物化经典机械界面**：红木与黄铜质感的经典摆锤动画，搭配高对比度大字体与大按键，方便中老年用户在手机屏幕上轻松看清和操作。
- **高精度 Web Audio 调度引擎**：采用 `25ms` lookahead 前瞻调度算法（`scheduleAheadSec = 0.1s`），避免普通 `setInterval` 定时器带来的节奏抖动和卡顿。
- **4 种实用音色模式**：
  - `mechanical`：经典机械摆锤滴答声
  - `voice`：中文报拍音色
  - `electronic`：电子提示音
  - `penetrating`：高穿透力音色（适合合奏或较吵环境）
- **细分节奏练习（Subdivision）**：支持四分音符（一拍一下）、八分音符（一拍两下/双吐练法）、三连音（一拍三下）、十六分音符（一拍四下/快吐）。
- **5 种常用拍号**：支持 `4/4`、`3/4`、`2/4`、`6/8` 以及单拍无重音（适合电吹管单音长音持气练习）。
- **电吹管预备拍（Count-in）**：支持开拍前 1 小节预备拍，方便吹管演奏者吸气进音。
- **内置曲目与技巧预设**：预置常见拍号强弱口诀、速度术语对照以及电吹管经典曲目与技巧练习预设。
- **移动端体验优化**：支持安卓设备节拍触觉震动反馈（重拍/弱拍区分强度）、`Screen Wake Lock` 练习时保持屏幕常亮、一键全屏模式。
- **多分辨率弹性适配（v1.1.0）**：针对不同尺寸与分辨率的老年机优化全页面流体排版（`100dvh` + `clamp()` 自适应高度/字号、窄屏自动折行、刻度尺密度按容器高度动态调整、口诀改为悬浮弹窗），并在 Android WebView 中固定 `textZoom = 100`，避免系统“超大字体/关怀模式”二次放大导致拥挤或裁切。
- **Capacitor Android 打包支持**：内置 `android/` 原生工程配置（不含签名密钥与 `.apk` 产物），可直接同步构建安卓安装包。

## 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite
- **样式与图标**：Tailwind CSS v4 + Lucide React + Motion
- **音频引擎**：Web Audio API（纯前端高精度合成与调度）

## 快速开始

### 环境要求

- Node.js 18+

### 本地运行

```bash
git clone https://github.com/Vanext/Metronome.git
cd Metronome
npm install
npm run dev
```

启动后在浏览器访问终端显示的地址即可使用。

### 生产构建与类型检查

```bash
npm run lint
npm run build
npm run preview
```

## 目录结构

```text
src/
├── App.tsx                             # 主页面与状态协调
├── types.ts                            # 类型定义（音色、拍号、细分、预设）
├── constants/
│   └── presets.ts                      # 拍号说明、速度术语与电吹管预设
├── components/
│   ├── SkeuomorphicMetronome.tsx       # 拟物化机械摆锤组件
│   ├── ControlPanel.tsx                # 大按键控制面板
│   ├── PresetDrawer.tsx                # 预设抽屉
│   ├── SettingsModal.tsx               # 音色与高级设置弹窗
│   └── SeniorGuideModal.tsx            # 适老化使用指南弹窗
└── utils/
    ├── audioEngine.ts                  # Web Audio API 调度引擎
    └── deviceFeatures.ts               # 震动反馈、屏幕常亮与全屏工具
```

## 开源协议

本项目基于 [Apache License 2.0](./LICENSE) 开源。
