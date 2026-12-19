# 小熊島開發計畫與驗收（V0.5）

## 設計定位與核心原則

- **體驗核心**：以溫馨、自由探索、角色陪伴與島嶼生活感為核心，不強調重度競爭或時間壓力。
- **技術與架構**：採用 Phaser 3 與原生 JavaScript 模組，透過本機靜態或多人 HTTP／WebSocket 伺服器啟動，並可打包為單檔離線版；世界座標維持 900 × 600、室內邏輯座標維持 900 × 300。
- **資料與相容性**：角色使用穩定的槽位 ID（`bear-01`–`bear-05`），場景與家具碰撞以 JSON 管理，自動／手動存檔具備安全出生點與壞檔復原機制。

## 已完成項目（V0.1–V0.5 現況）

1. **島嶼探索、光影與基礎生活循環（V0.1–V0.2 奠基）**
   - 保留水彩繪本風格島嶼底圖與步道碰撞，加入海岸泡沫、水光、植物與場景小物（花草、路燈、長椅、路標、郵筒）及角色腳點排序。
   - 支援晴／陰／雨天氣切換、日夜光影循環、路燈與窗光效果、Web Audio 合成環境音與輕音樂開關，以及本機自動／手動存檔與探索手札。
2. **16 個連通場景與 5 間裝潢住宅**
   - 透過 `assets/interiors/rooms.json` 管理 16 個連通場景（14 間室內與 2 處 `kind: "outdoor"` 獨立戶外區），對應島上 14 個頂層入口（市政廳 2F、3F 經由 1F 大廳樓梯與電梯連通）：
     - 西側住宅區 5 間：小熊住宅（`home`，日式和室）、海風木屋（`home-2`，北歐海岸屋）、花葉木屋（`home-3`，玻璃植栽房）、書香木屋（`home-4`，深木書房）、拼布木屋（`home-5`，復古裁縫室）。
     - 海濱商店街 4 間：海濱咖啡廳（`cafe`）、晨光麵包店（`bakery`）、潮風雜貨店（`grocer`）、暖陽服裝店（`clothing-shop`）。
     - 中央廣場市政廳 3 層：1F 公共大廳（`hall`）、2F 島務辦公區（`hall-2f`）、3F 市長辦公室（`hall-3f`）。
     - 東北海角與南岸 2 間：海角燈室（`lighthouse`）、港口候船室（`harbor`）。
     - 獨立戶外區域 2 處：環島操場（`park`）、貝殼沙灘（`beach`）。
3. **5 隻可玩小熊、專用坐姿與 25 個睡覺場景**
   - 提供 `bear-01` 小濤、`bear-02` 胖胖、`bear-03` 紅毛熊美美、`bear-04` 哈瑞寶小熊（V0.5 重製高畫質站姿／坐姿／睡姿）與 `bear-05` zion（與小濤同住海風木屋 `home-2`）共 5 隻可玩主角，可隨時透過選角切換主角並與島上居民角色互換。
   - 實作依移動距離推進的左右腳步態、正向（`front`）與斜向（`frontLeft`）專用坐姿與椅面接觸陰影，並補齊 5 間住宅 × 5 隻小熊共 **25 個 2D 睡覺場景**（`sleep-2d-<room>-<bear>.webp`）。
4. **天氣對話變體與生活手札整合**
   - `src/activities.js` 的 `weatherLines` 為 5 隻小熊提供 `sunny`、`cloudy`、`rain` 多句對話與 `indoors`／`night` 變體，並整合 `residentDialogue` 呈現日常、天氣與選戰互動。
   - 手札整合今日島嶼心願、友誼點心袋、明信片相簿、釣魚與收藏圖鑑，以及歷任島長紀錄。
5. **小熊島選戰（Election V2.1）與賽跑榜**
   - 於 `src/election.js`、`src/election-ui.js` 與 `assets/election/campaign.json` 實作 3 天選戰流程，含 3 位候選人（小濤、紅毛熊美美、哈瑞寶小熊）、6 位附肖像與政見偏好的島民、6 項政見、每日焦點事件、重複活動遞減與開票揭曉；結果保存於 `src/save.js` 並連動市政廳 3F 市長座位與公告。
   - 於 `src/activities.js`、`src/interface.js` 與 `src/main.js` 實作操場雙圈競速（`startTrackRace`）、環島 5 檢查點慢跑計時、`RACE_BENCHMARKS` 五熊標竿紀錄與個人前 5 名賽跑榜（`buildRaceLeaderboard`），維持輕鬆自由的探索節奏。
6. **多人連線與單檔離線打包**
   - 內建零相依性 HTTP + WebSocket 伺服器（`server.mjs`），支援多玩家位置／坐姿同步、進出同一室內空間、天氣與時段同步（`onWorldSync` 連動 `syncResidentVisibility()`）、角色佔用檢查、頭頂暱稱／表情／聊天氣泡與 `?island=` 私人房號。
   - 透過 `python3 build-offline.py` 打包單檔離線版 `bear-island-dev-offline.html`。

## 未來計畫（V0.5 之後）

1. **居民完整作息系統**：目前居民僅具備基本散步循環、依晴雨／日夜切換位置與短句；後續依溫馨陪伴方向逐步充實各角色的時段作息與室內外互動行為。
2. **環島正式賽事**：目前已有操場雙圈競速、環島 5 檢查點計時與個人／標竿賽跑榜；環島多人或正式完整賽事列為後續擴充項目，設計上仍以輕鬆同樂為主軸，不引入高壓競技。
3. **正式美術切圖與真實環境音**：目前島上建築仍繪於原型底圖、音效為 Web Audio 暫時合成音；待正式素材交付後，逐步以 `groundPatch`／`art` 補齊逐棟建築、屋簷、樹幹與家具前景遮擋圖層，並替換為實錄 OGG／WAV 海浪、風聲與腳步聲。
4. **手機實機測試與單頁效能重測**：尚未於 iOS／Android 實體手機驗證觸控手勢、揚聲器音色、效能與本機檔案存檔，亦待以單一前景分頁重新量測 V0.5 實際效能（目前僅有 V0.2 內嵌預覽多分頁之參考數據）。

## 驗收與自動化檢查

1. **GitHub Actions CI（`.github/workflows/test.yml`）檢查項目**
   - JavaScript 語法檢查：`node --check` 驗證 `server.mjs`、`src/*.js`、`src/*.mjs` 與 `tests/*.mjs`。
   - 場景與角色資料：`node tests/world.mjs`（16 個連通場景、14 個頂層入口、5 隻可玩小熊與坐／睡姿素材、碰撞、A* 尋路與環島 43 段路線）。
   - 移動與步伐：`node tests/movement.mjs`。
   - 多人連線同步：`node tests/multiplayer.mjs`。
   - 島長選戰：`node tests/election.mjs`。
   - 天氣對話變體：`node tests/dialogue.mjs`。
   - 單檔離線打包：`python3 build-offline.py` 產出 `bear-island-dev-offline.html` 並以 `node --check` 驗證內嵌 JS。
2. **本機工具與實機驗證**
   - 自動巡檢腳本測試：`node tests/auto-dev-watch.mjs`（驗證 `tools/auto-dev-watch.sh`，未納入 CI）。
   - 操作驗證：於桌面與窄版／手機版面實際測試 16 個場景進出、家具互動、坐下／起身／睡覺、存檔重載與多人連線同步。
