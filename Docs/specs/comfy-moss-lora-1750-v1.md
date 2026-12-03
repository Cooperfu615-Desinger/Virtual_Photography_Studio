# DLL：MOSS LoRA 1750-step 新選項

日期：2026-12-03。先完成本機實作與 Cloud 權重匯入；Git 交付及部署結果以實際發布紀錄為準。

## 使用行為

- 「Comfy Cloud · MOSS-Image SFT INT8」維持同一個模型選單入口。舊的「套用 MOSS LoRA」仍為 2000-step、固定強度 0.7；另新增「套用 MOSS LoRA 新版（1750）」、固定強度 0.8。兩個選項互斥，均未勾選時使用原基底。首次選模型預設不套用 LoRA。
- 依作者對新版的建議，使用固定 0.8；本次不新增強度滑桿。兩版都在送出的 Prompt 前自動加入一次 `moss_xvstyle`，使用者已輸入完整觸發詞時不重複；顯示的 Prompt、草稿及既有歷史原文不改寫。兩版與基底的負面詞均為空白。
- 沿用 1K、六比例、30 steps、CFG 3、Euler／simple、單次 job 一張，以及 DLL 預設一張／可選兩張依序生成。基底、舊版與新版各自保留 modelKey、快照、歷史還原與額度樣本；舊版模型名稱與原有 ID 保持。
- 快速面板及完整版使用相同選擇規則；新 variant 保存為 `comfyMossImageSftInt8Lora1750`／`mossImageSftInt8Lora1750`。舊後端不認得新 key，會在 claim／付費提交前拒絕，不靜默回退舊版。

## 權重與 Cloud

- 作者來源為 [MOSS-Image NSFW Uncensored LoRA](https://huggingface.co/axiomofmind/Moss-image-nsfw-uncensored-lora?not-for-all-audiences=true) 的 1750-step ComfyUI 檔案，固定來源 revision `5f24e258ebb2a7d8aa77ee4940504dd57b54d5b9`；作者模型卡公布的 SHA-256 為 `4480e3154fd663d5ee6daa86ac59d0fd211ce495b9dfeedfb914c38f777f3a0b`。
- 經使用者要求接入，已從上述公開固定版本匯入 Cloud 的 `loras`，取得 loader path `axiomofmind__Moss-image-nsfw-uncensored-lora__MOSS-Image-NSFW-Uncensored-LoRA-ComfyUI.safetensors`。2026-12-03 09:17（台北）以 DLL 的 Cloud 憑證唯讀確認新舊兩份權重同時存在，新版大小 74,379,592 bytes，所需九個核心節點及 `moss_image` 文字編碼類型存在。[Cloud 查詢紀錄](../reports/moss-lora-1750-2026-12-03/cloud-import.json)。
- 來源 SHA-256 為作者資料；Cloud API 本次未提供可獨立驗證該 SHA-256 的證據，不能以檔名與大小當作位元組雜湊驗證。未付費出圖，模型實際載入、圖像品質、速度、扣額與下載均待獨立驗收。

## 驗證與發布邊界

- 固定 Seed 42 比較現有 21 個模型工作流，全部與變更前相同。新版測試固定檔名／0.8、觸發詞去重、空白負面詞、六比例、每 job 一張、拒絕任意強度、兩張 Seed 42／43，以及新舊額度樣本隔離。
- 新增 `moss1750Replay` 僅對本次兩個 DLL UI/client 檔的精確版本進行歷史反向投影，再交回既有 C2 replay 鏈；原封存與歷史基準不改，未知來源仍拒絕。
- Functions 完整測試 161／161 通過，lint 通過；前端以 Node 22 執行與 `npm test` 相同的完整測試集合（並行數 2），2,497／2,497 通過，lint 與 build 通過。建置保留 Vite 對部分既有大型 chunks 的提示。
- 本機 `?dllAcceptance=1` 於 1440×1000、390×900 操作完整版與三個快速面板的新舊互斥、草稿重載、排隊快照及沿用設定；新版核取方塊可用鍵盤切換，模擬兩張的 Seed 42／43 正常。六工作區桌面／手機無文件橫向溢位，console warning/error 為零。模擬素材不是實際模型產圖。
- 正式使用前端及後端均需交付；涉及 `comfyCloudSubmit`、`comfyCloudWorkspaceSubmit`、`comfyCloudStatus`、`comfyCloudQuota`。推送 main 後，CI 成功時可能自動部署 Pages，須事先安排前後端發布順序與確認部署來源。若新版前端先於 Functions 上線，舊後端不認得新 key，會在 claim／付費提交前拒絕。實際付費生成及使用者驗收另行確認。
