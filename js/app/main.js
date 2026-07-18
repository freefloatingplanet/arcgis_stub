define([
  "app/config",
  "app/requestUtils",
  "app/graphicsBuilders",
  "app/panelRenderer",
  "app/mapFactory",
  "app/popupDragger"
], function (config, requestUtils, graphicsBuilders, panelRenderer, mapFactory, popupDragger) {
  function addGraphics(layer, graphics) {
    graphics.forEach(function (graphic) {
      layer.add(graphic);
    });
  }

  function allGraphics(app) {
    return []
      .concat(app.pointLayer.graphics.toArray())
      .concat(app.lineLayer.graphics.toArray())
      .concat(app.polygonLayer.graphics.toArray());
  }

  function loadGeometryStatuses() {
    var endpoints = [
      { name: "root", url: config.geometryServerUrl, query: { f: "json" } },
      { name: "project", url: config.geometryProjectUrl, query: { f: "json" } },
      { name: "simplify", url: config.geometrySimplifyUrl, query: { f: "json" } },
      { name: "buffer", url: config.geometryBufferUrl, query: { f: "json" } },
      { name: "intersect", url: config.geometryIntersectUrl, query: { f: "json" } },
      { name: "union", url: config.geometryUnionUrl, query: { f: "json" } },
      { name: "areasAndLengths", url: config.geometryAreasAndLengthsUrl, query: { f: "json" } },
      { name: "lengths", url: config.geometryLengthsUrl, query: { f: "json" } },
      { name: "labelPoints", url: config.geometryLabelPointsUrl, query: { f: "json" } },
      { name: "relation", url: config.geometryRelationUrl, query: { f: "json" } },
      { name: "offset", url: config.geometryOffsetUrl, query: { f: "json" } }
    ];

    return Promise.all(
      endpoints.map(function (endpoint) {
        return requestUtils.fetchJson(endpoint.url, endpoint.query)
          .then(function () {
            return { name: endpoint.name, status: "OK" };
          })
          .catch(function () {
            return { name: endpoint.name, status: "NG" };
          });
      })
    );
  }

  function loadGpServerStatus() {
    return Promise.all([
      requestUtils.fetchJson(config.gpServerUrl, { f: "json" }),
      requestUtils.fetchJson(config.gpTaskUrl, { f: "json" }),
      requestUtils.fetchJson(config.gpExecuteUrl, { f: "json" })
    ]);
  }

  function start() {
    var app = mapFactory.create(config);

    app.view.when(function () {
      // マップビューができたら、ポップアップのドラッグを有効化する
      popupDragger.enable(app.view);

      app.view.on("pointer-move", function (event) {
        var mapPoint = app.view.toMap({
          x: event.x,
          y: event.y
        });

        if (mapPoint) {
          panelRenderer.renderCursor(mapPoint);
        }
      });

      app.view.popup.open({
        title: "サンプルの使い方",
        content: "ポイント・ライン・ポリゴンをクリックするとポップアップを確認できます。",
        location: {
          type: "point",
          longitude: config.view.center[0],
          latitude: config.view.center[1]
        }
      });

      loadGeometryStatuses().then(function (items) {
        panelRenderer.renderGeometryServiceStatuses(items);
      }).catch(function () {
        document.getElementById("geometryServicePanel").innerHTML = "読み込み失敗";
      });

      loadGpServerStatus().then(function (results) {
        panelRenderer.renderGpServer(results[0], results[1], results[2]);
      }).catch(function () {
        document.getElementById("gpServerPanel").innerHTML = "読み込み失敗";
      });

      Promise.all([
        requestUtils.fetchJson(config.pointsQueryUrl, {
          f: "json",
          where: "1=1",
          returnGeometry: true,
          outFields: "*"
        }),
        requestUtils.fetchJson(config.linesQueryUrl, {
          f: "json",
          where: "1=1",
          returnGeometry: true,
          outFields: "*"
        }),
        requestUtils.fetchJson(config.polygonsQueryUrl, {
          f: "json",
          where: "1=1",
          returnGeometry: true,
          outFields: "*"
        }),
        requestUtils.fetchJson(config.identifyUrl, {
          f: "json",
          geometry: "15558802.402,4256843.187"
        }),
        requestUtils.fetchJson(config.legendUrl, {
          f: "json"
        }),
        requestUtils.fetchJson(config.imageServiceUrl, {
          f: "json"
        }),
        requestUtils.fetchJson(config.featureServerUrl, {
          f: "json"
        }),
        requestUtils.fetchJson(config.featureServerLayerUrl, {
          f: "json"
        }),
        requestUtils.fetchJson(config.featureServerQueryUrl, {
          f: "json",
          where: "1=1",
          returnGeometry: true,
          outFields: "*"
        }),
        requestUtils.fetchJson(config.mockJsonUrl, {}),
        requestUtils.fetchText(config.mockXmlUrl, {})
      ])
        .then(function (results) {
          var points = results[0];
          var lines = results[1];
          var polygons = results[2];
          var identify = results[3];
          var legend = results[4];
          var imageService = results[5];
          var featureServerRoot = results[6];
          var featureServerLayer = results[7];
          var featureServerQuery = results[8];
          var mockJson = results[9];
          var mockXml = results[10];

          addGraphics(app.pointLayer, graphicsBuilders.createPointGraphics(points.features || []));
          addGraphics(app.lineLayer, graphicsBuilders.createLineGraphics(lines.features || []));
          addGraphics(app.polygonLayer, graphicsBuilders.createPolygonGraphics(polygons.features || []));

          app.view.goTo(allGraphics(app), {
            padding: 40
          }).catch(function () {
          });

          panelRenderer.renderIdentify(identify.results || []);
          panelRenderer.renderLegend(legend.layers || []);
          panelRenderer.renderImageService(imageService);
          panelRenderer.renderFeatureServer(featureServerRoot, featureServerLayer, featureServerQuery);
          panelRenderer.renderMockJson(mockJson);
          panelRenderer.renderMockXml(mockXml);
        })
        .catch(function (error) {
          console.error("WireMock サービスの読み込みに失敗しました", error);
          document.getElementById("identifyPanel").innerHTML = "読み込み失敗";
          document.getElementById("legendPanel").innerHTML = "読み込み失敗";
          document.getElementById("imageServicePanel").innerHTML = "読み込み失敗";
          document.getElementById("featureServerPanel").innerHTML = "読み込み失敗";
          document.getElementById("geometryServicePanel").innerHTML = "読み込み失敗";
          document.getElementById("cursorPanel").innerHTML = "読み込み失敗";
          document.getElementById("jsonPanel").innerHTML = "読み込み失敗";
          document.getElementById("xmlPanel").innerHTML = "読み込み失敗";
        });
    });
  }

  return {
    start: start
  };
});
