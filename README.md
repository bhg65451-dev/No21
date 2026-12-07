# 客語職場學習平台 API

提供給 32 歲上班族、中級客語學習者使用的四縣腔優先練習後端，同時保留海陸腔對照。使用 Node.js 20、Express、TypeScript、Prisma 與 PostgreSQL，可部署至 Render。

## 本機啟動

需求：Node.js 20 以上、npm、PostgreSQL。

1. 複製 `.env.example` 為 `.env`，將 `DATABASE_URL` 改成自己的 PostgreSQL 連線字串。
2. 安裝相依套件並產生 Prisma Client：

   ```sh
   npm install
   npm run db:generate
   ```

3. 建立資料表並寫入使用者與 12 張示範卡片：

   ```sh
   npx prisma migrate deploy
   npm run db:seed
   ```

4. 開發模式啟動：

   ```sh
   npm run dev
   ```

預設服務位於 `http://localhost:3000`。範例使用者 ID 為 `00000000-0000-4000-8000-000000000001`。Seed 可重複執行，會更新同主題、同詞目的卡片，不會重複新增。

## API

### `GET /api/health`

回報服務與資料庫連線狀態；Render health check 使用此路徑。

### `GET /api/cards?topic=職場簡報&q=AI`

依主題部分比對、或以關鍵字搜尋華語詞、混合說法與兩腔例句，回傳 `{ cards, total }`。

### `POST /api/roleplay/reply`

JSON body：`{ "scenario": "向主管同步專案進度", "userInput": "我們今天一起開會" }`。回傳改寫、拼音、說明、來源與 turn/session ID，並保存練習紀錄。未設定 `LLM_API_KEY` 時直接使用本機規則式 mock；設定相容 Chat Completions 的金鑰後會嘗試呼叫 LLM，呼叫失敗也會回退至 mock。Mock 是練習提示，不是完整翻譯器。

### `GET /api/checkins?userId=<uuid>`

列出指定使用者最近 100 筆錄音。省略 userId 時使用預設示範使用者。

### `POST /api/study-logs`

使用 JSON `{ "activityType": "card", "minutes": 5 }` 建立學習紀錄；activityType 限 card、roleplay、checkin，minutes 為 1–1440 整數，userId 可省略。角色扮演與錄音上傳也會自動記一分鐘。

### `POST /api/checkins`

使用 `multipart/form-data`，欄位為 `audio`（mp3、m4a、wav、ogg、webm、aac，最多 2 MB）、`promptTitle`、`durationSec`（1–20 的整數），可選 `userId`。音檔寫入 `UPLOAD_DIR` 並由 `/uploads/...` 提供存取。成功上傳會建立一分鐘 checkin 學習紀錄。

### `POST /api/checkins/:id/like`

將該錄音的喜歡數加一，回傳最新計數。

### `GET /api/weekly-summary?userId=<uuid>`

回傳使用者本週（週一至下週週一、左閉右開）累積分鐘、目標、達成率（可超過 100%）及一張附長輩驗證提示的練習卡。時區由 `WEEK_TIME_ZONE` 設定，預設 `Asia/Taipei`。

`study_logs` 供卡片、角色扮演及錄音等學習活動累積使用；可由應用端依活動建立紀錄。`minutes` 是整數分鐘。

## Render 部署

根目錄的 `render.yaml` 描述 Web Service、PostgreSQL、資料庫 migration、seed、health check，以及 `/var/data` 持久磁碟。將此 repo 連接 Render 後使用 Blueprint 建立服務。Render 會在預部署階段執行 `npx prisma migrate deploy` 與 seed。若需呼叫 LLM，於 Render 設定 `LLM_API_KEY`；不設定可直接使用 mock。

音檔存於 Render 持久磁碟，`UPLOAD_DIR` 預設設為 `/var/data/uploads`。本範本的 Blueprint 使用付費 Web Service 與資料庫規格，可依預算調整 Render plan。

## 資料表

Prisma schema 位於 `prisma/schema.prisma`；初始 migration 將五張表映射為 snake_case，並在 PostgreSQL 對 `voice_checkins.duration_sec` 加上 1–20 秒 CHECK constraint。





## Docker

專案根目錄提供 Dockerfile。先設定 .env 中的 DATABASE_URL，再建置並啟動：

```sh
docker build -t hakka-learning-api .
docker run --env-file .env -p 3000:3000 -v hakka-uploads:/app/uploads hakka-learning-api
```

容器建置階段只用暫用 `DATABASE_URL` 產生 Prisma Client，不會連線資料庫；啟動容器時必須提供正式 `DATABASE_URL`，容器會先執行 migrations 與 seed，再啟動 API。

