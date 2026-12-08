# 共有で保存（Share to Save）

## 製品方針

- Instagram / X / Safari などから **システムの共有シート** で Liffform を選び、URL/テキストを保存一覧へ追加する。
- **Instagram「保存済み」コレクションの非公式スクレイピング／完全自動同期は行わない**（規約・審査・安定性）。
- 既存の URL 手入力・ペーストもそのまま使える。

## 実装

| 平台 | 仕組み |
| --- | --- |
| iOS | `expo-share-intent` が Share Extension を prebuild 時に生成。URL / WebPage / Text を受信し、メインアプリの `/shareintent` へ |
| Android | `SEND` intent filter（`text/*`）。共有するとアプリが起動し `/shareintent` で処理 |
| Web / Expo Go | ネイティブ共有は不可。保存画面の「共有受信をシミュレート」または `/shareintent?url=` で摂取経路を検証 |

設定: `app.json` → `plugins` → `expo-share-intent`

## 実機テスト手順

1. **開発ビルドが必要**（Expo Go では Share Extension / Intent は動かない）

```bash
npx expo prebuild --clean
npx expo run:ios
# または
npx expo run:android
```

2. Instagram / X / Safari で URL を開き、**共有 → Liffform** を選択
3. アプリが開き、保存タブに `via: 共有` の項目が追加される
4. タップでアプリ内プレビュー（別アプリは開かない）

## 制限

- 共有元アプリが URL ではなく画像のみを渡す場合は保存対象外（現状は text/URL）
- Instagram がアプリ内ブラウザで URL を渡さないケースがある → その場合はリンクをコピーして手入力
- EAS Build では Share Extension 資格情報が必要な場合あり（`eas.json` の production プロファイルを使用）
