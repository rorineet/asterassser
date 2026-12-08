# 技術変更履歴

> 対象期間: 2026年7月頃〜11月5日
> 基準日: 2026年11月6日
> 本書はGit履歴、アプリ内Changelog、11月5日時点のリポジトリスナップショット、および基準日に取得されたReplitチェックポイント一覧を整理した技術記録である。

## 記録方法と確度

- Gitコミットは記録された日付を採用する。チェックポイントは「○か月前」という相対表示のみ提供されているため、月単位の概算として扱う。
- アプリ内Changelogの日付は、画面に記載された日付であり、Gitのコミット日時とは独立した記録として扱う。
- チェックポイント名から分かるのは変更の主題までであり、詳細な実装内容、品質、完了状態はタイトルだけでは判断しない。
- Gitでは2026年9月24日のコミットの次が11月5日の大規模スナップショットであり、その間の中間コミットは確認できない。チェックポイント一覧はこの期間の作業時期を月単位で補足するが、各変更の正確な順序や日付までは特定できない。
- 11月5日のスナップショットでは1,159ファイルが変更され、10,460行追加、2,113行削除。バックアップ素材も変更ファイル数に含まれる。
- 同一変更のコミットが複数ブランチに記録されている箇所は、独立した変更として重複計上していない。

## 2026年7月頃 — ゲーム状態、描画、HUDの基盤整備

チェックポイント表示「4か月前」からの概算。以下のタイトルが記録されている。

- “Update game state and HUD components with minor logic refinements”
- “Remove unused import and fix update logic in game renderer”
- “Fix HUD rendering and synchronize game state updates with renderer”
- “Refactor Chat component layout and update Game initialization logic”
- “Refactor chat and HUD components while expanding game logic and simplifying renderer implementation”
- “Add player position validation to game update logic”
- “Implement garden map system with enhanced renderer and game state updates”
- “Add cell merging mechanics and update game state handling”
- “Refactor game rendering and update logic with improved efficiency”

タイトルから、ゲーム状態とHUDの同期、チャットおよび初期化処理の整理、プレイヤー座標検証、Gardenマップ、セル結合、描画・更新処理の改修が進められたと判断できる。各変更の詳細な実装内容はチェックポイントの差分を確認できないため未確定。

## 2026年8月頃 — アセット定義とゲームロジック

チェックポイント表示「3か月前」からの概算。

- “Add new asset data file”
- “Implement core game logic and renderer updates”

アセットデータファイルの追加と、ゲームロジックおよび描画処理の更新が記録されている。具体的な対象アセットやロジックの範囲はタイトルだけでは特定できない。

## 2026年9月頃 — 衝突物理、プレイヤー素材、インベントリ

チェックポイント表示「2か月前」からの概算。

- “Implement collision resolution physics and update game logic”
- “Refactor game renderer logic”
- “Add flower player assets and update renderer logic”
- “Update inventory panel and game state integration”
- “Refactor inventory and game components”

衝突解決と物理処理、レンダラーの整理、プレイヤー用Flower素材、インベントリとゲーム状態の連携が変更対象として記録されている。月は概算であり、9月24日のGitコミットとの前後関係は確定できない。

## 2026年10月頃 — モブ素材

チェックポイント表示「1か月前」からの概算。

- “Update mob asset files”

モブ素材ファイルの更新が記録されている。変更対象や内容はタイトルだけでは特定できない。

## 2026年9月24日 — Gitで日付を確認できる変更

- モブSVG素材と定義を更新し、body・jaw・leg・wingなどのパーツ素材を扱う描画・読み込み処理を追加、整理。
- `hel centipede`をモブ定義と素材から削除。
- アセット読み込み画面を追加し、ゲーム開始前に読み込みを行う流れを導入。
- ゲーム状態、アセット構成、ゲームコンポーネントを更新。

同時期の開発依頼記録には、モブパーツの重なり順と不足時の扱い、SVGの縦横比、centipedeのhead素材、モブの向き、プレイヤーサイズ、ペタル軌道距離の調整が含まれる。また、`/spawn all`による全モブのテスト配置と、起動時の一括アセット読み込みが依頼された。これらの依頼項目すべてについて、当時の実行時挙動がGitから個別に検証できるわけではない。

## 2026年9月26〜29日 — アプリ内Changelogの記録

`ChangelogPanel.tsx`に保存された日付と項目。Git上のコミット日時とは別の、アプリ内更新履歴として記録されている。

- **9月26日:** `tnpk.to.unpk`。項目の意味は記録内容だけでは特定できない。
- **9月27日:** “Added Changelog.”
- **9月28日:** “Added Guild panel.”、“Added Mob Gallery.”、“Added Achievements list.”
- **9月29日:** “Added mob targeting system.”
- 9月29日には別の空に近い項目`a`も登録されているが、機能変更を表す記述とは判断できないため、変更一覧には含めていない。

## 2026年9月24日〜11月5日 — スナップショットから確認できる技術構成

以下は11月5日のリポジトリ状態で確認できる。各機能の導入日は特定できない。

### 描画アーキテクチャ

- 描画全体のWebGL置換ではなく、Canvas 2DとWebGL2の併用構成。
- Gardenの背景・タイル・壁は`TileRenderer`でWebGL2描画。WebGL2やシェーダーを利用できない場合はCanvas 2D描画へフォールバックする。
- モブ本体とパーツは`MobRenderer`でWebGL2描画し、テクスチャ配列とインスタンス描画を使用する。
- HUD、名前・HP表示、ダメージ表示などはCanvas 2D側に残る。
- WebGLコンテキストの消失・復元に対応する処理がある。開発用切替として`?render=canvas`、`?mobgl=0`を確認できる。

### 衝突、物理、性能診断

- Gardenの壁に輪郭形状を扱う`WallShape`と形状ベースの衝突処理を追加。タイル判定へ切り替える`?wallshape=0`も存在する。
- 壁内部からの押し出し、壁方向への速度制限、プレイヤーの壁沿い移動を滑らかにする処理、ノックバック時の反射を実装。
- 視界外モブの描画省略と、可視・省略数の集計を実装。
- フレーム、描画、衝突、索敵などの時間計測を含むデバッグ表示、および読み込み通信の内訳を出す`?perf`レポートを実装。

### ペタル配置とBubbleの推進

- ペタル配置用に、スロット角度、個数の奇偶によるオフセット、軌道方向などの計算処理を追加。
- ゲーム本体では装備中のペタルをリングとスロットに割り当て、各ペタルに軌道方向を設定する。
- Bubbleは防御中に破裂し、表示アニメーションとセカンドリロードが完了したBubbleの方向ベクトルをプレイヤーのノックバック速度へ加算する。
- `bubbleBoost`では各Bubbleの方向角から負のcos/sin成分を合算する。方向ベクトルの合成処理は確認できる。
- Desmos式の全パラメーターがゲーム本体に反映されたとは確認できない。ゲーム本体のリング配置には独自の角度計算があり、`a_shift`・`b_shift`を式どおりに調整する入力は見当たらない。推進距離`450`はコード内で仮値とされているため、式全体との一致および最終調整は未確認。

### UIとアセット構成

- スタート画面、HUD、チャット、インベントリ、ゲームオーバー画面を更新。
- Settings、Account、Changelog、Achievements、Guild、Mob Galleryの各パネルと、メニューからの表示経路を追加。
- スタート画面の背景演出とゲーム画面の左下ボタンを追加。
- ペタル素材を`ui`用と`ingame`用に分け、旧配置の素材を`_asset_backup`以下に保持。
- アセット読み込みはアプリ起動時に行われ、UI向けペタル素材は別途バックグラウンドで先読みされる。
- ロード画面は黒背景、白い進捗バー、薄いアイボリー色の線アニメーションで構成される。進捗率とアセット名はアクセシビリティ属性に設定されるが、画面上のテキストとしては表示されない。進捗バーには角丸が残るため、白黒化・角丸除去の要件は完全には満たしていない。
- 各パネルの存在と画面からの呼び出しは確認できるが、アカウント保存やギルド機能など、永続化・外部連携を伴う機能の完成度はスナップショットからは判断できない。

## 実装状況の要約

- **起動時ロード:** アプリ起動時にアセット先読みを行い、ロード画面を表示する構成を確認。
- **ロード画面の視覚要件:** 黒背景と白い進捗バーは確認できる。線アニメーションは完全な白黒ではなく、バーの角丸も残る。読み込み中の名前や割合は画面上に表示されない。
- **全モブスポーンと`hel centipede`:** 開発依頼記録と削除コミットを確認。`/spawn all`の現行挙動はこの履歴作成時点では個別に再実行・検証していない。
- **Bubble:** 防御中の破裂と方向ベクトル合算を確認。Desmos式との完全一致および推進距離の確定は未確認。
