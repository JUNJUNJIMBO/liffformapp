# Mii-ne（ミーネ）

**Me + いいね** —— 自分がいいねした記録や日常が、ベージュの部屋に静かに集まっていくパーソナルライフスタイルアプリ（Expo / React Native）。

> Me + likes, gathered calmly. Local-first companion app (Expo / React Native).

表示名: **Mii-ne** · パッケージ: `app.liffform.personal`（識別子は互換のため維持）

## セットアップ

```bash
npm install
npx expo start
```

- `w` … Web（UI 確認）
- Home の 3D 歩行は **Expo Go で確認可**（手続き型メッシュ）。GLTF 化や共有シートは開発ビルド寄り → [docs/CHARACTER_3D.md](./docs/CHARACTER_3D.md) · [docs/SHARE.md](./docs/SHARE.md)
- 共有シートの実機確認は **開発ビルド必須**（Expo Go 不可）→ [docs/SHARE.md](./docs/SHARE.md)

```bash
npx expo prebuild --clean
npx expo run:ios    # または run:android
```

## コンセプト

派手な育成ゲームではなく、歩数・ToDo・気分・カレンダーなど「いいね」した日々が、デザイナーズトイの佇まいのキャラと日当たりの部屋につながる体験です。データは当面端末内中心。アカウントは必須ではありません。

## タブ

| Tab | 内容 |
| --- | --- |
| **Home** | 部屋・**3D歩行キャラ**（expo-gl）、Steps / Missions、吹き出し tip、ケア／貯金箱 |
| **Library** | あとで見る・ダイジェスト・買い物リスト |
| **Plans** | カレンダー、メモ vault、周期・サブスク・カード、生活／ソーシャルスタブ |
| **Shop** | ウィッシュリスト（値下がりモック）、着せ替え・部屋への導線 |
| **Me** | テーマ・言語、法務ドラフト、オンボーディング再生 |

## テーマ

Me から切替可能です。

- **Orbit（default）** … クリーム `#F4F1EA` / セージ / クレイ
- **Night** … ダーク
- **和風** … washi 寄りの色と角丸
- **ピクセル** … グリッド背景・Nunito

## その他の画面

- `/onboarding` … 初回 3 ステップ
- `/create` · `/dress-up` … キャラ生成（初期はベージュフーディ＋ヘッドホン）と着せ替え
- `/edit-room` … 家具 On/Off
- `/legal/privacy` · `/legal/terms` … 端末内の法務ドラフト

## AI 生成（任意）

```bash
EXPO_PUBLIC_OPENAI_API_KEY=...
```

未設定でもローカル stylize で動作します。

## ストア向けドキュメント

リポジトリ外の作業メモ（エージェントストア）:

- App Store: `docs/app-store-prep.md`
- Google Play: `docs/google-play-prep.md`
- プライバシー / 利用規約ドラフト: `docs/privacy-policy.md` · `docs/terms-of-use.md`

EAS: `eas.json`（development / preview / production）。本番は `npx eas-cli@latest build --profile production`。
