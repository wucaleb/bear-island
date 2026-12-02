# 小濤與胖胖的步行素材

兩隻角色使用「整理小熊的素材包」V2 的高解析四向站姿原稿，每格 320 × 320 像素。遊戲由原稿分開繪製左右腳的支撐與抬腳，身體方向及足底錨點沿用各自的原圖，步態以移動距離推進。

- 小濤使用 `bear-01-stance-hd.webp`，從原高解析站姿保留正面、左側、右側與背面。以左右腳交替的動畫取代早期補畫的同側步態。
- 胖胖使用 `bear-02-motion.webp`。兩隻在 `src/walking-art.js` 載入時各建立四列站姿與步行影格。

## 小濤早期步態草稿的生成提示

> Use case: game-assets. Generate one square transparent sprite atlas for a short WALK cycle in a cozy overhead three-quarter island game. Image is the exact character reference and four direction appearance guide. Copy body proportions, fabric, facial embroidery, colors and garment details tightly, including left/right distinctions. Only one bear identity, full body in every frame. EXACTLY 16 separate small figures laid out as a clean 4-by-4 uniform matrix, identical scale, every figure fully contained in one square cell, ample empty gutters. Row 1 front facing screen, row 2 strict side facing LEFT, row 3 strict side facing RIGHT, row 4 fully facing AWAY. Each row is FOUR true consecutive WALK poses, columns represent: left foot in front touching ground, left stance with right foot passing and lifting, right foot in front touching ground, right stance with left foot passing and lifting. Footfalls distinct, small normal walking strides, not running, no exaggerated ballet poses. Opposite arm makes a small counter-swing, body centered and head steady, fabric remains richly detailed, plush pencil illustration/matte rendering matching reference. For side views draw two distinct legs and feet in every frame, allowing normal occlusion but never fusing the feet. Same common baseline and cell centering. Transparent only, no ground plane, no detached shadows, no labels, no borders or text, crisp soft fabric detail. Output as large/high-res as possible. Exact same 小濤 as supplied: pink plush, cream snout and soles, red strawberry cap and white pompom, striped scarf and tiny strawberry bag in correct directions.
