# NATSUKAGE

平成初期の架空の町「夏影町」を一人称で歩く、スマホブラウザ向けの3D探索ゲームです。
ライブラリを使わない自作の WebGL2 描画で、`index.html` 単体で動きます。

## 構成

- `index.html` : ビルド済みのゲーム本体
- `src/` : 分割したソース。編集後に `python3 src/build.py` で `index.html` を作り直します
