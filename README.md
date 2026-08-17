# Cicada Synth Lab

Web Audio APIでセミの発音機構を分解し、耳で検証するためのセミ・シンセサイザーです。React + TypeScript + Viteで実装し、サーバーや外部APIを使わずGitHub Pages上で動作します。

## 音響モデル

Phase 1では、セミの一声を次の固定シグナルチェーンとして簡略化しています。

```text
IMPULSE / EXCITER -> RESONATOR -> VCA -> MASTER -> OUTPUT
                                      ^
                                      |
                                LFO + ENVELOPE
```

- **Exciter**: tymbalの高速な励振を、周期的に並ぶ短い双極性インパルスとしてモデル化
- **Resonator**: 身体・腹部による共鳴をband-pass filterとしてモデル化
- **LFO**: 発音群の周期変化をVCAへの低周波振幅変調としてモデル化
- **Envelope**: 一声全体の立ち上がり、保持、減衰をAHR包絡としてモデル化
- **Master**: 低い初期ゲイン、mute、compressorによる安全な出力管理

これは生物学的な完全再現ではありません。発音機構についての仮説を簡略化した音響モデルであり、各要素を独立に操作して構造と聴感の関係を実験することを目的としています。録音素材は使用していません。

## Phase 1

- 固定ルーティングのExciter / Resonator / VCA / Master
- sine / triangle / square / sawtooth LFO
- attack / hold / release envelopeとloop
- Higurashi Experiment / Drone / Pulse Study presets
- waveform / spectrum analyser
- AudioContext autoplay制限に対応した明示的なSTART AUDIO
- 2系統まで拡張できるResonator内部構造
- スマートフォン対応UI

`Higurashi Experiment`はヒグラシの正確な再現をうたうものではなく、「高速パルス -> 共鳴 -> 低速振幅変調」を検証する実験的プリセットです。

## 開発環境

- Node.js 22以降
- npm 10以降
- Web Audio APIをサポートするモダンブラウザ

```bash
npm install
npm run dev
```

開発サーバーが表示したURLをブラウザで開き、`START AUDIO`を押してAudioContextを開始します。

## 品質確認

```bash
npm test
npm run lint
npm run build
```

production buildは`dist/`へ出力されます。`vite.config.ts`の相対base設定により、GitHub Pagesのプロジェクトサイト配下でも静的アセットを解決できます。

## GitHub Pagesへのdeploy

1. GitHubリポジトリの **Settings > Pages > Build and deployment** でSourceを **GitHub Actions** に設定します。
2. `main` branchへpushするか、Actions画面から`Deploy GitHub Pages` workflowを手動実行します。
3. workflowがtest、lint、buildを実行し、`dist/`をPages artifactとしてdeployします。

workflow定義は[`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)にあります。

## 設計

Reactは`CicadaPatch`の状態を管理し、`CicadaAudioEngine`へ変更を渡します。AudioNodeはUIコンポーネントに保持せず、Exciter、Resonator、VCA、Masterの各モジュールが所有します。パルス生成、パラメータ制約、プリセットデータはAudioContext非依存でテストできます。

## 今後の予定

- AudioWorkletによる低ジッターの独自Exciter
- Resonatorの複数系統UIとstereo positioning
- Noise Exciter、FM / AM、stochastic modulation
- 複数個体と複数種のプリセット
- ドラッグ式patch cableとモジュール追加・削除
- patch JSON import / export
- WAV録音 / export

現在はPhase 1です。自由配線、録音、複数個体、独自AudioWorkletは未実装です。
