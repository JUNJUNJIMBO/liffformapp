# Liffform

自分をたまごっちみたいなキャラとして育てるパーソナルアプリ（Expo / React Native）。

## セットアップ

```bash
npm install
npx expo start
```

- `w` … Web（UI / 保存フローの確認）
- 共有シートの実機確認は **開発ビルド必須**（Expo Go 不可）→ [docs/SHARE.md](./docs/SHARE.md)

```bash
npx expo prebuild --clean
npx expo run:ios   # または run:android
```

## 主な機能

1. **ホーム** — キャラ全身・歩行 / リアクション（見た目は当面プレースホルダ）
2. **キャラをつくる / 着せ替え**
3. **保存** — URL 手入力・ペースト、**他アプリからの共有で保存**、アプリ内プレビュー

## 共有で保存

Instagram / X / Safari の共有シート → Liffform。  
詳細・制限・テスト手順: [docs/SHARE.md](./docs/SHARE.md)

## AI 生成（任意）

```bash
EXPO_PUBLIC_OPENAI_API_KEY=...
```

未設定でもローカル stylize で動きます。

## ストア向け

- Bundle ID: `app.liffform.personal`
- `eas.json`（development / preview / production）
- Share Extension / Intent は `expo-share-intent` plugin（`app.json`）
