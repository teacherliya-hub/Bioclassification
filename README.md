# 國一下「生物分類」15 關互動學習網（114 翰林 CH3：3-2～3-5）

本專案沿用 `bioecosystem2` 的 React + Vite + Vercel + Google Apps Script（GAS）架構，將國一下生物分類章節轉化為 15 關互動探索學習網（AI 挑戰模組目前先暫時隱藏，保留日後啟用彈性）。

## 特色亮點
- **科學嚴謹、零反科學迷思**：全程採用純構造特徵分類、保留「大多」限定詞、全題庫通過答案唯一性檢查、禁用目的論與高等／低等階梯論。
- **減 C 友善設計**：每關明確區分「必做（過關條件）」與「選做（加分 +50）」；自動 `localStorage` 存檔支援跨 3～4 節課續玩；答錯第 2 次自動彈出 `⚠ 別搞混` 提示卡；中繼站答錯顯示理由 3 秒並洗牌重抽。
- **可安心公開部署的合法素材**：50 張真實物種照片皆為經驗證的 Wikimedia Commons 創用 CC（CC0 / CC BY / CC BY-SA / Public Domain）並附完整頁尾出處清單；實驗 3-1 昆蟲檢索表、病毒構造、蕨類構造與單雙子葉器官皆為原創向量 SVG。
- **教師演示模式**：頁尾提供「教師演示模式」一鍵解鎖全部關卡，方便課堂投影跳頁示範。

## 本機開發
```bash
npm install
npm run dev
```

## Vercel 與 GAS 部署設定
1. **Google Apps Script（試算表＆排行榜）**：
   - 建立新的 Google 試算表 → 擴充功能 → Apps Script → 貼上 [`google-apps-script.js`](./google-apps-script.js)。
   - 部署為網頁應用程式（執行身分：我；誰可以存取：所有人），取得部署網址。
   - 支援四個分頁：`總評量成績`、`生物歸位戰成績`、`特徵神探成績`、`AI挑戰紀錄`（含「老師調整分數」欄供覆核）。
2. **Vercel 環境變數**：
   - `GEMINI_API_KEY`：Gemini API 金鑰（供第 15 關 `/api/grade` 批改使用）
   - `GEMINI_MODEL`（選填，預設 `gemini-2.5-flash`）
   - `VITE_GAS_DEPLOY_URL`：上述 GAS 部署網址
