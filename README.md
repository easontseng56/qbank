# chem-exam

靜態網頁，資料存放於使用者自己的 Google 雲端硬碟，需 Google 登入。

## practice/：學生線上練習版

網址 https://easontseng56.github.io/qbank/practice/ 。選章節作答、看詳解、錯題本；紀錄只存在學生的瀏覽器。
題目只收段考網站（chem-exam）已公開的卷。更新題目：

    python3 practice/tools/build_practice.py <Tier2_段考 資料夾> <chem-exam/index.html> practice --diff 難度.json --sizes 圖片尺寸.json

## 出題系統（根目錄 index.html）

網址 https://easontseng56.github.io/qbank/ 。四步驟：範圍與題數、手動挑題、預覽試題、試卷設定。
每題可存好題、寫備註、回報勘誤（`app/marks.js`），資料存在雲端 `題庫池\07_紀錄\` 的 `好題精選`、`題目備註`、`勘誤`，不改題庫 JSON。
改 `app/` 的檔案時，`index.html` 裡對應的 `?v=` 要一起改；`app/chapters.js`、`data.js`、`render.js` 也供 `practice/`、`picks/`、`errata/` 使用。
