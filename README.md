# Liffform

自分をたまごっちみたいなキャラとして育てるパーソナルアプリ（Expo / React Native）。

この PR スライス: **キャラ生成＋着せ替え**。

## 要件

- Node.js 20+
- Expo Go（実機）またはシミュレータ / Web

## セットアップ

```bash
npm install
npx expo start
```

- `i` … iOS シミュレータ
- `a` … Android エミュレータ
- `w` … Web（デモ確認向け）
- QR を Expo Go で読み取り

## 主な画面

1. **ホーム** — 待機モーション付きキャラ表示
2. **キャラをつくる** — 写真 / イラスト選択 → stylize（または AI）
3. **着せ替え** — 服装・アクセの着脱、AsyncStorage で永続化

## AI 生成（任意）

キーがあれば本物の生成を試します。未設定でもローカル stylize で製品らしい MVP になります。

```bash
EXPO_PUBLIC_OPENAI_API_KEY=...
# またはカスタム
EXPO_PUBLIC_IMAGE_API_URL=...
EXPO_PUBLIC_IMAGE_API_KEY=...
```

## ストア向けメモ

- Bundle ID: `app.liffform.personal`
- `eas.json` に development / preview / production プロファイルあり
- 写真・カメラ権限は `app.json` の config plugin で設定済み
