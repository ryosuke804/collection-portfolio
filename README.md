# Pokemon Portfolio Web

既存の `pokemon-portfolio` を複製した Web 用サービスです。

## 起動

```powershell
cd "c:\Users\ryosu\OneDrive\ドキュメント\R_OneDrive\trading-card_portfolio\pokemon-portfolio-web"
npm install
npm run dev:all
```

ブラウザで `http://localhost:8081` を開きます。

## 補足

- 元のモバイル版 (`pokemon-portfolio`) には影響しません。
- Web 版の既定起動は `expo start --web` です。
- ネイティブ起動したい場合は `npm run start:native` を使います。
- 検索機能は `tools/snkrdunk-proxy.mjs` 経由で動きます（CORS回避）。

## 本番環境

- 本番では `EXPO_PUBLIC_SNKR_PROXY_ORIGIN` を検索プロキシのURLに設定してください。
- 例: `https://your-proxy.example.com`
- 未設定時は `http://localhost:8787` を使用します。
