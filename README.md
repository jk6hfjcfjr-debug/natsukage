# NATSUKAGE

平成初期の架空の町「夏影町」を一人称で歩く、スマホブラウザ向けの3D探索ゲームです。
描画は three.js (r188、`vendor/three/` に同梱) です。町の形は起動時にコードで作ります。

## 構成

- `index.html` : ビルド済みのゲーム本体 (`src/` から生成。直接編集しない)
- `src/` : ソース。編集後に `python3 src/build.py`
- `vendor/three/` : three.js 本体とGLTFLoader (MITライセンス)
- `models/` : 差し替え用の3Dモデル

ES モジュールを使うため、`index.html` を直接開いても動きません。
GitHub Pages か、手元では `python3 -m http.server` で開いてください。

## 3Dモデルを差し込む

1. GLB (または glTF) を `models/` に置く
2. `models/manifest.json` に書く

```json
{
  "heisei": [{ "file": "house-a.glb" }, { "file": "house-b.glb", "rotate": 180 }],
  "car":    [{ "file": "kei.glb", "rotate": 90 }]
}
```

- `heisei` : 二階建て住宅を置き換える (複数指定すると順番に使う)
- `car` : 駐車している車を置き換える
- `rotate` : 向きの調整 (度)。正面が +Z になるように
- `scale` : 省略すると敷地の大きさに合わせて自動調整

公開リポジトリに置くので、再配布が許可されているモデル (CC0 など) だけを使ってください。
Draco 圧縮と KTX2 テクスチャには未対応です。
