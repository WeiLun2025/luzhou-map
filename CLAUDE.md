# 蘆洲平行世界

蘆洲北側都市計畫的議題追蹤與情境推演網站，由在地居民自發整理。正式網址在 Vercel：https://luzhou-map.vercel.app/

## 內容規則

- 立場中立：兩個情境的利與弊都要寫。
- 事實必須附來源；找不到來源的數字與引言不寫。
- 區分「已查證事實」、「居民推演」、「尚未確定」，用語見 `GLOSSARY.md`。
- 內容使用台灣繁體中文與白話文，讀者包含長輩。
- 遇到不確定的事實或立場問題，先問維護者，不要猜測。

## 技術規則

- 純 HTML/CSS/JS 加 Leaflet，不使用前端框架或建置工具。
- 使用瀏覽器原生 ES 模組，進入點為 `js/main.js`。
- 改完執行測試：`node --test "tests/*.test.js"`。
- 資源使用相對路徑，GitHub Pages 部署在子路徑下。
- 網站用 `fetch()` 讀取資料，需經由 HTTP 伺服器開啟：`python -m http.server 8000`。

## Git

- 直接在 `main` 提交，訊息用繁體中文。
- push 會自動更新正式網站，每次 push 前先取得維護者同意。

## Agent skills

### Issue tracker

規格與任務票是 `.scratch/` 下的本機 Markdown 檔，不進版本控制。見 `docs/agents/issue-tracker.md`。

### Domain docs

單一情境：根目錄的 `GLOSSARY.md` 與 `docs/adr/`。見 `docs/agents/domain.md`。
