define(function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderIdentify(results) {
    var container = document.getElementById("identifyPanel");
    if (!results || !results.length) {
      container.innerHTML = "結果なし";
      return;
    }

    container.innerHTML = results
      .map(function (result) {
        return (
          "<div class='well well-sm' style='margin-bottom:8px;'>" +
          "<strong>" + escapeHtml(result.attributes.name) + "</strong><br>" +
          "分類: " + escapeHtml(result.attributes.category) + "<br>" +
          escapeHtml(result.attributes.description) +
          "</div>"
        );
      })
      .join("");
  }

  function renderLegend(layers) {
    var container = document.getElementById("legendPanel");
    if (!layers || !layers.length || !layers[0].legend) {
      container.innerHTML = "結果なし";
      return;
    }

    container.innerHTML =
      "<div class='legend-list'>" +
      layers[0].legend
        .map(function (item) {
          return (
            "<div class='legend-item'>" +
            "<img alt='' src='data:" + item.contentType + ";base64," + item.imageData + "'>" +
            "<span>" + escapeHtml(item.label) + "</span>" +
            "</div>"
          );
        })
        .join("") +
      "</div>";
  }

  function renderCursor(point) {
    var container = document.getElementById("cursorPanel");
    if (!point) {
      container.innerHTML = "座標なし";
      return;
    }

    container.innerHTML =
      "緯度: " + point.latitude.toFixed(6) + "<br>" +
      "経度: " + point.longitude.toFixed(6);
  }

  function renderMockJson(data) {
    var container = document.getElementById("jsonPanel");
    if (!data) {
      container.innerHTML = "結果なし";
      return;
    }

    container.innerHTML =
      "<div><strong>status:</strong> " + escapeHtml(data.status) + "</div>" +
      "<div><strong>generatedAt:</strong> " + escapeHtml(data.generatedAt) + "</div>" +
      "<ul class='service-list'>" +
      (data.items || [])
        .map(function (item) {
          return "<li>" + escapeHtml(item.id + ": " + item.name + " / enabled=" + item.enabled) + "</li>";
        })
        .join("") +
      "</ul>";
  }

  function renderMockXml(xmlText) {
    var container = document.getElementById("xmlPanel");
    if (!xmlText) {
      container.innerHTML = "結果なし";
      return;
    }

    container.innerHTML = "<pre style='white-space:pre-wrap; word-break:break-word; margin:0;'>" + escapeHtml(xmlText) + "</pre>";
  }

  function renderImageService(info) {
    var container = document.getElementById("imageServicePanel");
    if (!info) {
      container.innerHTML = "結果なし";
      return;
    }

    container.innerHTML =
      "<div><strong>name:</strong> " + escapeHtml(info.name || "") + "</div>" +
      "<div><strong>status:</strong> 読み込み成功</div>" +
      "<div><strong>extent:</strong> " +
      escapeHtml(info.extent.xmin + ", " + info.extent.ymin + " - " + info.extent.xmax + ", " + info.extent.ymax) +
      "</div>" +
      "<div><strong>format:</strong> " + escapeHtml(info.format || "png") + "</div>" +
      "<div><strong>bandCount:</strong> " + escapeHtml(info.bandCount) + "</div>";
  }

  function renderFeatureServer(root, layer, query) {
    var container = document.getElementById("featureServerPanel");
    if (!root || !layer || !query) {
      container.innerHTML = "結果なし";
      return;
    }

    container.innerHTML =
      "<div><strong>service:</strong> " + escapeHtml(root.description || "") + "</div>" +
      "<div><strong>layer:</strong> " + escapeHtml(layer.name || "") + "</div>" +
      "<div><strong>features:</strong> " + escapeHtml((query.features || []).length) + "</div>" +
      "<ul class='service-list'>" +
      (query.features || [])
        .map(function (feature) {
          return "<li>" + escapeHtml(feature.attributes.OBJECTID + ": " + feature.attributes.name) + "</li>";
        })
        .join("") +
      "</ul>";
  }

  function renderGeometryServiceStatuses(items) {
    var container = document.getElementById("geometryServicePanel");
    if (!items || !items.length) {
      container.innerHTML = "結果なし";
      return;
    }

    container.innerHTML =
      "<ul class='service-list'>" +
      items.map(function (item) {
        return "<li>" + escapeHtml(item.name + ": " + item.status) + "</li>";
      }).join("") +
      "</ul>";
  }

  function renderGpServer(root, task, executeResult) {
    var container = document.getElementById("gpServerPanel");
    if (!root || !task || !executeResult) {
      container.innerHTML = "結果なし";
      return;
    }

    var resultValue = (((executeResult.results || [])[0] || {}).value || "");

    container.innerHTML =
      "<ul class='service-list'>" +
      "<li>root: OK</li>" +
      "<li>task: " + escapeHtml(task.name || "") + "</li>" +
      "<li>execute: OK</li>" +
      "<li>result: " + escapeHtml(resultValue) + "</li>" +
      "</ul>";
  }

  return {
    renderIdentify: renderIdentify,
    renderLegend: renderLegend,
    renderCursor: renderCursor,
    renderMockJson: renderMockJson,
    renderMockXml: renderMockXml,
    renderImageService: renderImageService,
    renderFeatureServer: renderFeatureServer,
    renderGeometryServiceStatuses: renderGeometryServiceStatuses,
    renderGpServer: renderGpServer
  };
});
