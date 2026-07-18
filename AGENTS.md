# AGENTS.md

## このリポジトリの前提
- これは npm / package manager ベースのアプリではなく、`sample4.23.html` を中心にした ArcGIS API for JavaScript 4.23 の静的サンプルです。`package.json` や CI はありません。
- 画面ロジックは `js/app/*.js` の AMD モジュールに分割されています。`sample4.23.html` では `dojoConfig.packages` で `app` パッケージを `js/app` に向けているので、JS を増やすときは同じ AMD 形式で追加します。
- 右パネルやレイヤ追加は `js/app/main.js` が実質の画面エントリです。URL定義は `js/app/config.js`、地図生成は `js/app/mapFactory.js`、右パネル描画は `js/app/panelRenderer.js` に寄せています。

## WireMock の運用
- WireMock の起動コマンドはこれが正です: `java -jar wiremock-standalone-3.13.2.jar --port 8080 --root-dir wiremock`
- mock データはサービス単位で `wiremock/mappings/services/<service>/` と `wiremock/__files/services/<service>/` を対にして追加します。新しいサービスを作るときは flat には置かないでください。
- 既存の ArcGIS 系 mock は `mock-basemap`, `mock-image`, `mock-points`, `mock-lines`, `mock-polygons`, `mock-identify`, `mock-legend` です。単純 API は `mock-json`, `mock-xml` です。
- ArcGIS 系 service は root だけで足りないことがあります。特に `ImageServer` は `keyProperties` のような追加 endpoint を 4.23 が読みに行くので、404 が出たら要求 URL をそのまま stub 化する方針で進めてください。

## 変更時の注意
- `sample4.23.html` は分割しない前提ですが、JS はモジュール分割を維持します。HTML にロジックを戻さないでください。
- 背景地図は WireMock の `mock-basemap` を前提にしており、ズーム可能範囲は `wiremock/__files/services/mock-basemap/mapserver/root.json` の LOD 定義に依存します。ズーム問題はまずここを疑ってください。
- `mock-image` は固定 PNG を `ImageServer/exportImage` で返す最小構成です。見え方調整はまず `sample-image.png` と `mapFactory.js` の `ImageryLayer.opacity` を確認します。

## 確認コマンド
- 最低限の確認は WireMock 起動後に `sample4.23.html` をブラウザで再読み込みすることです。
- 個別 endpoint 確認は `curl` で直接叩くのが最速です。例:
  - `curl "http://localhost:8080/mock/json"`
  - `curl "http://localhost:8080/mock/xml"`
  - `curl "http://localhost:8080/arcgis/rest/services/mock-image/ImageServer?f=pjson"`

## 更新時に一緒に見るファイル
- mock 追加・変更時は `wiremock/README.md` も更新します。ここがサービス一覧の唯一の簡易索引です。
