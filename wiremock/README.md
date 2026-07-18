# WireMock ArcGIS スタブ

ArcGIS API for JavaScript 4.23 向けの mock サービスを、サービス単位で階層化して配置しています。

## 起動例

```bash
java -jar wiremock-standalone-3.13.2.jar --port 8080 --root-dir wiremock
```

## エンドポイント

- `http://localhost:8080/arcgis/rest/services/mock-basemap/MapServer`
- `http://localhost:8080/arcgis/rest/services/mock-basemap/MapServer/tile/{z}/{y}/{x}`
- `http://localhost:8080/arcgis/rest/services/mock-image/ImageServer`
- `http://localhost:8080/arcgis/rest/services/mock-image/ImageServer/keyProperties`
- `http://localhost:8080/arcgis/rest/services/mock-image/ImageServer/exportImage`
- `http://localhost:8080/arcgis/rest/services/mock-points/MapServer`
- `http://localhost:8080/arcgis/rest/services/mock-points/MapServer/0`
- `http://localhost:8080/arcgis/rest/services/mock-points/MapServer/0/query`
- `http://localhost:8080/arcgis/rest/services/mock-features/FeatureServer`
- `http://localhost:8080/arcgis/rest/services/mock-features/FeatureServer/0`
- `http://localhost:8080/arcgis/rest/services/mock-features/FeatureServer/0/query`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/project`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/simplify`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/buffer`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/intersect`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/union`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/areasAndLengths`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/lengths`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/labelPoints`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/relation`
- `http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/offset`
- `http://localhost:8080/arcgis/rest/services/mock-gp/GPServer`
- `http://localhost:8080/arcgis/rest/services/mock-gp/GPServer/SampleTask`
- `http://localhost:8080/arcgis/rest/services/mock-gp/GPServer/SampleTask/execute`
- `http://localhost:8080/arcgis/rest/services/mock-lines/MapServer`
- `http://localhost:8080/arcgis/rest/services/mock-lines/MapServer/0/query`
- `http://localhost:8080/arcgis/rest/services/mock-polygons/MapServer`
- `http://localhost:8080/arcgis/rest/services/mock-polygons/MapServer/0/query`
- `http://localhost:8080/arcgis/rest/services/mock-identify/MapServer/identify`
- `http://localhost:8080/arcgis/rest/services/mock-legend/MapServer/legend`
- `http://localhost:8080/mock/json`
- `http://localhost:8080/mock/xml`

## ディレクトリ構成

```text
wiremock/
├── mappings/
│   └── services/
│       ├── mock-basemap/
│       ├── mock-image/
│       ├── mock-features/
│       ├── mock-geometry/
│       ├── mock-gp/
│       ├── mock-identify/
│       ├── mock-json/
│       ├── mock-legend/
│       ├── mock-lines/
│       ├── mock-points/
│       ├── mock-xml/
│       └── mock-polygons/
└── __files/
    └── services/
        ├── mock-basemap/
        ├── mock-image/
        ├── mock-features/
        ├── mock-geometry/
        ├── mock-gp/
        ├── mock-identify/
        ├── mock-json/
        ├── mock-legend/
        ├── mock-lines/
        ├── mock-points/
        ├── mock-xml/
        └── mock-polygons/
```

## タイル構成

- ズームレベル `0` 〜 `3`
- 256x256 PNG
- 色付きのダミータイル
- `tiles-all-levels/` に元の生成タイル群を保持
- 現在は `tiles/placeholder.png` を全タイル要求に返却

## サービス概要

- `mock-points`: 東京都庁 / 東京タワー / 東京駅 の 3 点を返却
- `mock-features`: FeatureServer 形式のサンプルポイント 2 件を返却
- `mock-geometry`: GeometryServer の固定パターン応答を返却
- `mock-gp`: execute 型の GPServer 固定応答を返却
- `mock-image`: 固定の半透明画像を ImageService 風に返却
- `mock-lines`: 東京都内のサンプルポリライン 1 件を返却
- `mock-polygons`: 東京都内のサンプルポリゴン 1 件を返却
- `mock-identify`: identify 結果 2 件を返却
- `mock-legend`: legend 情報を返却
- `mock-json`: 固定 JSON レスポンスを返却
- `mock-xml`: 固定 XML レスポンスを返却

## オフライン環境の実 API をもとに mock を作る手順

実環境に持っていったときは、まずブラウザの Network タブまたは `curl` で「実際に 4.23 が叩いた URL」を採取してから stub 化します。ArcGIS 系は推測で作ると不足 endpoint が出やすいので、要求 URL をそのまま写すのが最短です。

### 例: `MapServer` の point 系サービスを mock 化する

1. 実 API の root / layer / query を採取する
   - 例:
     - `.../MapServer?f=pjson`
     - `.../MapServer/0?f=pjson`
     - `.../MapServer/layers?f=json`
     - `.../MapServer/0/query?...`
2. `wiremock/mappings/services/<service>/` に URL ごとの mapping を作る
   - 例: `root.json`, `layer0.json`, `layers.json`, `query.json`, `fallback.json`
3. `wiremock/__files/services/<service>/` に実レスポンスを保存する
   - `mapserver/root.json`
   - `mapserver/layer0.json`
   - `mapserver/layers.json`
   - `mapserver/query.json`
4. sample 側の URL を `js/app/config.js` に追加し、必要なら `main.js` / `graphicsBuilders.js` で描画処理を足す
5. WireMock を再起動して、まず `curl` で各 endpoint が 200 を返すことを確認してからブラウザで確認する

### サービス別の注意点

#### `MapServer` (`mock-points`, `mock-lines`, `mock-polygons`)
- root だけでは足りません。少なくとも `MapServer`, `MapServer/0`, `MapServer/layers`, `MapServer/0/query` は出る前提で見た方が安全です。
- geometry の空間参照は sample 側の描画方法と揃えてください。座標が見えないときは、レスポンスの `spatialReference` と実データの座標系を最初に疑ってください。
- `fields` には `Shape` の geometry field を入れておく方が 4.23 の警告回避に有効です。

#### `ImageServer` (`mock-image`)
- `ImageServer?f=pjson` と `exportImage` だけでは足りないことがあります。4.23 は `keyProperties` のような追加 endpoint を読みます。
- 404 が出たら、まずその URL をそのまま mapping に追加してください。`ImageServer/info`, `ImageServer/keyProperties` は最低候補です。
- 最初は bbox に応じた動的生成をせず、固定 PNG を `exportImage` で返す最小構成から始める方が切り分けしやすいです。

#### `identify` (`mock-identify`)
- `identify` は query とは別 endpoint です。`MapServer/identify` を独立 service として切っておくと管理しやすいです。
- 返却 shape は `results` 配列で、`layerId`, `layerName`, `attributes`, `geometry` を揃えておくと sample 側で扱いやすいです。

#### `legend` (`mock-legend`)
- `legend` は `MapServer/legend` を単独で持ち、`layers[].legend[]` の構造を保ってください。
- 画像は `imageData` の base64 埋め込みにしておくと外部ファイル依存が減ります。

#### 単純 API (`mock-json`, `mock-xml`)
- ArcGIS REST ではないので、`/mock/json`, `/mock/xml` のように単純 endpoint で十分です。
- XML は `Content-Type: application/xml; charset=UTF-8` を忘れないでください。

## 追加・更新時のチェック順

1. `curl` で対象 endpoint を直接確認
2. WireMock ログとブラウザ Console の 404 を確認
3. 不足 URL を mapping 追加
4. `wiremock/README.md` の一覧を更新
