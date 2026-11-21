# 有點意思照片工具箱（獨立版）

照片壓縮、縮放、格式轉換、九宮格切圖、LINE 貼圖規格輸出。全部在裝置上處理，不需要帳號、不連任何伺服器，也不再依賴 Base44。

## 送審前要改的地方

1. `src/config.js`：把 `supportEmail` 換成公司客服信箱。
2. `public/privacy.html`：最後一段的信箱也一起換掉。
3. `resources/icon.png`：目前是暫用的品牌圖示，可以直接打包測試。正式送審前可換成用「上架總計畫」圖片指令產生的 1024×1024 圖示（PNG、不透明、無圓角），同名覆蓋即可。

## 沒有 Mac：用 Codemagic 打包（全部在網頁上完成）

Codemagic 個人帳號每月有 500 分鐘免費的雲端 Mac，打包一次約 10–20 分鐘。以下只需要做一次，之後每次更新只要把新檔案傳到 GitHub、按一下 Start new build。

### 1. 把專案放到 GitHub（免費）
1. 到 github.com 註冊帳號，按右上角 + → New repository，名稱填 `photo-toolbox`，選 Private，建立。
2. 在新倉庫頁面按 uploading an existing file，把這個資料夾**裡面的所有檔案**拖進去（不是拖整個資料夾），按 Commit changes。

### 2. 在 Apple 建立 App Store Connect API 金鑰
1. 到 appstoreconnect.apple.com → 使用者與存取權限 → 整合 → App Store Connect API → 產生 API 金鑰。
2. 名稱隨意，存取權選「App 管理」。產生後**下載 .p8 檔（只能下載一次）**，並記下 Issuer ID 和 Key ID。

### 3. 在 Apple 開發者網站登記 App ID
1. 到 developer.apple.com → Certificates, Identifiers & Profiles → Identifiers → +。
2. 選 App IDs → App，Bundle ID 選 Explicit，填 `tw.yiys.phototoolbox`，說明填 `照片工具箱`，註冊。

### 4. 在 App Store Connect 建立 App
1. appstoreconnect.apple.com → App → + → 新增 App。
2. 平台勾 iOS，名稱填「有點意思照片工具箱」，主要語言選繁體中文，套件 ID 選剛才的 `tw.yiys.phototoolbox`，SKU 隨意填（例如 `photo-toolbox`）。

### 5. 設定 Codemagic
1. 到 codemagic.io 用 GitHub 帳號登入，按 Add application，選剛才的倉庫，專案類型選 Ionic Capacitor App。
2. 右上頭像 → Personal Account → Integrations → Developer Portal → Manage keys → Add key：填入金鑰名稱、Issuer ID、Key ID，上傳 .p8。
3. 同一頁的 codemagic.yaml settings → Code signing identities：
   - iOS certificates → Generate certificate，類型選 Apple Distribution，取個參考名稱。
4. 回到 developer.apple.com → Profiles → +，選 App Store Connect（Distribution），App ID 選 `tw.yiys.phototoolbox`，憑證選 Codemagic 剛產生的那張，名稱填 `photo-toolbox AppStore`，產生。
5. 回到 Codemagic → Code signing identities → iOS provisioning profiles → Fetch profiles，勾選剛才的描述檔，取參考名稱後儲存。
6. 金鑰名稱請填 `yiys`（設定檔已預先寫好這個名稱）。

### 6. 開始打包
Codemagic 專案頁 → Start new build → 選 `ios-release` 工作流程。成功後會自動上傳到 App Store Connect 的 TestFlight，你可以先用自己的 iPhone 安裝 TestFlight 試用，確認沒問題再到 App Store Connect 填上架資料、送審。

失敗的話，把 Codemagic 的錯誤畫面截圖給我看。

## 隱私權政策網址（放在 yiys.tw）

把這個資料夾放到 Cloudflare Pages（免費）：

- Build command：`npm run build`
- Output directory：`dist`
- 自訂網域：`photo.yiys.tw`

完成後，App Store Connect 裡的隱私權政策網址填 `https://photo.yiys.tw/privacy.html`。

## App Store 上架資料建議

- 價格：買斷 NT$90（App Store Connect → 價格與供應狀況）
- 類別：攝影與錄影
- App 隱私權：選「不收集資料」
- 年齡分級：4+
