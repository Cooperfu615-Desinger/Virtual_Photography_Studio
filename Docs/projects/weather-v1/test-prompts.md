# 雨／雪字句出圖測試

日期：2026-12-29。狀態：出圖測試完成，結果已做進產品；最終字句以 `webapp/src/lib/engine/weatherState.js` 為準。
設定：DLL_PIC Pro，Comfy Cloud Z-Image-Turbo，9:16，1K，Seed 20261229，每組 1 張。
A 是現行產品的天氣句，B 只加雨或雪，C 再加人物狀態。其餘字句完全相同。

## 共用段落
人物與衣著（放在開頭）：

```
A photorealistic portrait of a 25-year-old Japanese woman with long dark hair, standing on a quiet Tokyo side street, wearing a beige cotton trench coat over a white knit top, framed from the thighs up, facing the camera, natural film colour.
```

## A1 雨・現行
```
A photorealistic portrait of a 25-year-old Japanese woman with long dark hair, standing on a quiet Tokyo side street, wearing a beige cotton trench coat over a white knit top, framed from the thighs up, facing the camera, natural film colour. Rainy overcast ambience with damp air and cold muted daylight.
```

## B1 雨・加雨絲
```
A photorealistic portrait of a 25-year-old Japanese woman with long dark hair, standing on a quiet Tokyo side street, wearing a beige cotton trench coat over a white knit top, framed from the thighs up, facing the camera, natural film colour. Steady rain falling through cold grey daylight, visible rain streaks in the air, rain splashes and puddle reflections on the wet street.
```

## C1 雨・加人物淋濕
```
A photorealistic portrait of a 25-year-old Japanese woman with long dark hair, standing on a quiet Tokyo side street, wearing a beige cotton trench coat over a white knit top, framed from the thighs up, facing the camera, natural film colour. Steady rain falling through cold grey daylight, visible rain streaks in the air, rain splashes and puddle reflections on the wet street. Damp hair strands clinging to her cheeks, water droplets on her skin, rain-darkened patches on the shoulders of her coat.
```

## A2 雪・現行
```
A photorealistic portrait of a 25-year-old Japanese woman with long dark hair, standing on a quiet Tokyo side street, wearing a beige cotton trench coat over a white knit top, framed from the thighs up, facing the camera, natural film colour. Cold winter ambience with cool ambient brightness from snow.
```

## B2 雪・加飄雪
```
A photorealistic portrait of a 25-year-old Japanese woman with long dark hair, standing on a quiet Tokyo side street, wearing a beige cotton trench coat over a white knit top, framed from the thighs up, facing the camera, natural film colour. Snow falling through cold winter air, visible snowflakes drifting in front of and behind her, fresh snow settled on the ground and nearby ledges.
```

## C2 雪・加人物沾雪
```
A photorealistic portrait of a 25-year-old Japanese woman with long dark hair, standing on a quiet Tokyo side street, wearing a beige cotton trench coat over a white knit top, framed from the thighs up, facing the camera, natural film colour. Snow falling through cold winter air, visible snowflakes drifting in front of and behind her, fresh snow settled on the ground and nearby ledges. Snowflakes caught in her hair and on her shoulders, a faint cold flush on her cheeks and nose.
```

## 觀察重點
雨絲、雪花看不看得到；人物是否真的濕或沾雪；衣服是否維持不透膚；臉部是否被雨雪遮住太多。

## 結果
2026-12-29 以線上版出圖，792×1408，額度 4,086 → 4,074（共 12 Credits）。對照圖：[雨](compare-rain.jpg)、[雪](compare-snow.jpg)。每組只有 1 張，換 Seed 的穩定度未驗證。

| 圖 | 觀察 |
| --- | --- |
| A1 現行雨天 | 地面濕、天色陰，看不出正在下雨 |
| B1 加雨絲 | 有雨絲（偏淡，深色背景處才明顯），路面積水反光增強 |
| C1 加淋濕 | 頭髮明顯濕透成束，風衣有少量水珠；衣服未透膚。「雨打深色塊」沒有畫出來。頭髮濕的程度接近淋透，V 領比 A1／B1 深 |
| A2 現行雪地 | 有積雪，沒有飄雪 |
| B2 加飄雪 | 雪花清楚可見，積雪更厚，髮上也已沾少量雪 |
| C2 加沾雪 | 頭髮與肩部積雪明顯，臉頰泛紅清楚 |

附帶現象：B2、C2 多了瀏海（A2 沒有），推測為同 Seed 下字句變動造成，未驗證。

## 第二輪：調整雨句（2026-12-29）

三張共用段落把 `white knit top` 改為 `white crew-neck knit top`，固定領口。其餘設定同第一輪。

雨句（D）：

```
Heavy steady rain pouring down, dense bright rain streaks clearly visible across the whole frame in front of and behind her, raindrops splashing on the wet street, puddle reflections, cold grey daylight.
```

人物句（E，接在雨句後）：

```
Her hair is slightly damp with a few loose strands sticking to her cheek, small water droplets on her face, dark wet spots scattered over the shoulders and upper sleeves of her beige coat.
```

對照圖：[雨第二輪](compare-rain-r2.jpg)。額度剩 4,069。

| 圖 | 觀察 |
| --- | --- |
| D（Seed 20261229） | 雨絲清楚，比第一輪明顯 |
| E（Seed 20261229） | 雨絲清楚；肩部與手臂有深色水點；頭髮仍偏濕透，`slightly damp` 降幅有限；衣服未透膚；領口維持圓領 |
| E（Seed 20261230） | 雨絲清楚；頭髮濕度較輕；臉上水珠看得到，衣服水點很淡 |

限制：E 只比了 2 個 Seed；衣服水點的明顯程度隨 Seed 變動。

## 第三輪：人物狀態分三段（2026-12-29）

天氣句用 D，之後接人物句。Seed 20261229，各 1 張成品列於 [三段對照](compare-rain-levels.jpg)。本輪共生成 5 張，額度剩 4,055。

只濕頭髮（採用版）：

```
Her hair keeps its volume and is mostly dry, with just a few damp strands at her temples; her face and clothing are dry.
```

全身淋濕（採用版）：

```
She is completely drenched by the rain: soaked hair plastered to her cheeks and neck, water running down her face, her outer clothing soaked through and turned a much darker wet shade than when dry, with large glossy water-stained patches across the shoulders, chest and sleeves, the fabric remaining fully opaque.
```

- 「只濕頭髮」實際畫面仍是明顯濕髮，但臉與衣服是乾的；「mostly dry」未被模型遵守。草圖改寫為描述實際畫面的句子（damp hair、wet strands），改寫版未出圖。
- 淘汰版 `Only her hair is damp from the rain, with a few wet strands sticking to her cheek, while her clothing stays dry.`：頭髮濕透。
- 「全身淋濕」有臉上水流與風衣水漬，衣色加深不明顯，未透膚。淘汰版（drenched、dripping from sleeves and hem）風衣看起來接近乾的。
