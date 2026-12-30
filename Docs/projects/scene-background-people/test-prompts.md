# 背景人物出圖字句與觀察(2026-12-30)

模型:Comfy Cloud Z-Image-Turbo,3:4、1K、各 1 張;Asian Mix LoKr 與 Radiance LoRA 開啟(沿用 Cooper 原設定)。
固定 seed:商店街(西門町)1111、月台 2222、二手書店 3333。共 10 張。
A/B/C 字句:`node Docs/projects/scene-background-people/make-prompts.mjs`。

- A:現行(`An everyday flow of people through the space.`)
- B:改寫(寫出身分、穿著、動作;前景路人是完整人物)
- C:同 B,移到人物句後(月台、書店沒有其他句子可讓位,與 B 相同,未另出)
- D:刪掉現行句,在 `...same perspective and ambient light.` 之後插入:

共同開頭:`She is the main subject, in sharp focus and the closest complete figure to the camera.`

- 商店街:`Only the blurred shoulder and arm of a passing office worker in a white shirt enters one frame edge. Behind her, two students talk beside a storefront and an older shopper with canvas bags walks by, all smaller and softer than her.`
- 月台:`Only the blurred backpack and arm of a passing commuter enters one frame edge. Behind her, a woman in a beige coat checks her phone and a small group in mixed work clothes queues farther along the platform, all smaller and softer than her.`
- 書店:`Only the blurred cardigan sleeve of another customer enters one frame edge. Behind her, a student crouches reading a paperback and the elderly shop owner in a knit vest sorts books farther back, both smaller and softer than her.`

## 觀察(各 1 張,單一 seed)

| 版本 | 結果 |
| --- | --- |
| A | 路人少、集中在遠景;月台與書店幾乎看不清是誰 |
| B/C | 描述的人物都畫出來了,但前景路人搶主角:商店街的男性佔大面積;書店的主角被「伸手拿書的客人」取代。商店街主角手上多了飲料瓶(路人道具跑到主角身上)。B 與 C 差異很小 |
| D | 三個場景主角都保住;中景出現學生、長者、米色外套女性、排隊人群、蹲著看書的人;前景只在畫面邊緣 |

限制:每版只出 1 張,未測「換 seed 的變化量」、擁擠人潮、角色卡主角、其他模型;D 商店街的前景男性仍偏大。
