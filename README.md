# Cicada Synth Lab

Web Audio APIでセミの発音機構を分解し、耳で検証するためのセミ・シンセサイザーです。React + TypeScript + Viteで実装し、サーバーや外部APIを使わずGitHub Pages上で動作します。

## 音響モデル

セミの一声を次の固定シグナルチェーンとして簡略化しています。

```text
IMPULSE / EXCITER -> RESONATOR -> ENVELOPE GAIN -> LFO GAIN -> MASTER
                                                                  |
                                                          COMPRESSOR -> OUTPUT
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

## Phase 1.5: Module Experiment

Phase 1.5では音色を作る機能ではなく、既存DSPの各段が最終音へ与える寄与を切り分ける比較実験機能を追加しています。

### Module Bypass

Resonator、Envelope、LFOは個別かつ複数同時にBypassできます。各段にはprocessed pathとunity dry pathがあり、パラメータを擬似的に変更するのではなく信号経路を25 msのGainNode crossfadeで切り替えます。

EnvelopeをBypassするとAHR Gainはdry pathへ切り替わります。独立したAudition Gateが一声の開始・終了だけを短くfadeするため、One Shot、Loop、Stopは引き続き機能します。

### Module Solo

Soloは一般的なDAWのSoloではなく、「発音チェーンのこの段階までを聴く」操作です。同時に選べるSoloは1つです。

| Solo | 聴取する経路 |
| --- | --- |
| Exciter | Exciter -> Master |
| Resonator | Exciter -> Resonator -> Master |
| Envelope | Exciter -> Resonator -> Envelope -> Master |
| LFO | Exciter -> Resonator -> LFO modulation -> Master |

明示的なBypassはSolo経路内でも維持されます。例えばEnvelope SoloとResonator Bypassを組み合わせれば、共鳴を除いたEnvelope段階を比較できます。

### A/B Comparison

A/Bは現在のBypassとSoloだけを一時保存します。空のA/Bボタンを押すと初回保存され、保存後はA/Bボタンだけで瞬時にrecallできます。隣の保存アイコンで現在状態を上書きできます。Patchパラメータは保存しないため、同じ音色のままrouting条件だけを比較できます。

これらを使い、`Raw Exciter -> + Resonator -> + Envelope -> + LFO`の順に、セミ音が構築される過程を耳で確認できます。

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

Reactは音色を表す`CicadaPatch`と、比較操作を表す`ExperimentState`を分離して管理し、`CicadaAudioEngine`へ変更を渡します。`ExperimentState`はResonator / Envelope / LFOのBypass booleanと、単一のSolo module IDだけを保持します。Presetは音色の再現性を保つため`CicadaPatch`のみを変更し、実験条件は変更しません。

AudioNodeはUIコンポーネントに保持せず、Exciter、Resonator、VCA、Audition Gate、Masterの各モジュールが所有します。Solo / Bypass routing、signal flow、A/B snapshotはAudioContext非依存の純粋関数で計算し、unit testできます。

## 今後の予定

- AudioWorkletによる低ジッターの独自Exciter
- Resonatorの複数系統UIとstereo positioning
- Noise Exciter、FM / AM、stochastic modulation
- 複数個体と複数種のプリセット
- ドラッグ式patch cableとモジュール追加・削除
- patch JSON import / export
- WAV録音 / export

現在はPhase 1.5です。自由配線、録音、JSON import / export、2nd Resonator UI、複数個体、独自AudioWorkletは未実装です。
