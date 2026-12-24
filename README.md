# chem-exam

靜態網頁，資料存放於使用者自己的 Google 雲端硬碟，需 Google 登入。

## practice/：學生線上練習版

網址 https://easontseng56.github.io/qbank/practice/ 。選章節作答、看詳解、錯題本；紀錄只存在學生的瀏覽器。
題目只收段考網站（chem-exam）已公開的卷。更新題目：

    python3 practice/tools/build_practice.py <Tier2_段考 資料夾> <chem-exam/index.html> practice --diff 難度.json --sizes 圖片尺寸.json
