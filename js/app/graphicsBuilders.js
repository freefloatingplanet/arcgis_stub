define([
  "esri/Graphic",
  "esri/geometry/Polyline",
  "esri/geometry/Polygon"
  ,"esri/geometry/support/webMercatorUtils"
], function (Graphic, Polyline, Polygon, webMercatorUtils) {

  function pointPopup() {
    return {
      title: "{name}",
      content:
        "<table class='table table-condensed' style='margin-bottom:0;'>" +
        "<tr><th>分類</th><td>{category}</td></tr>" +
        "<tr><th>説明</th><td>{description}</td></tr>" +
        "<tr><th>座標</th><td>緯度 {lat} / 経度 {lon}</td></tr>" +
        "</table>"
    };
  }

  function linePopup() {
    return {
      title: "{name}",
      content:
        "<table class='table table-condensed' style='margin-bottom:0;'>" +
        "<tr><th>分類</th><td>{category}</td></tr>" +
        "<tr><th>説明</th><td>{description}</td></tr>" +
        "</table>"
    };
  }

  function polygonPopup() {
    return linePopup();
  }

  function createPointGraphics(features) {
    return features.map(function (feature) {
      return new Graphic({
        geometry: {
          type: "point",
          longitude: feature.attributes.lon,
          latitude: feature.attributes.lat
        },
        symbol: {
          type: "simple-marker",
          color: "#d9534f",
          size: 12,
          outline: {
            color: "#ffffff",
            width: 1.5
          }
        },
        attributes: feature.attributes,
        popupTemplate: pointPopup()
      });
    });
  }

  function createLineGraphics(features) {
    return features.map(function (feature) {
      var geographicGeometry = new Polyline({
        paths: feature.geometry.paths,
        spatialReference: {
          wkid: 4326
        }
      });
      var geometry = webMercatorUtils.geographicToWebMercator(geographicGeometry);

      return new Graphic({
        geometry: geometry,
        symbol: {
          type: "simple-line",
          color: "#3498db",
          width: 5
        },
        attributes: feature.attributes,
        popupTemplate: linePopup()
      });
    });
  }

  function createPolygonGraphics(features) {
    return features.map(function (feature) {
      var geographicGeometry = new Polygon({
        rings: feature.geometry.rings,
        spatialReference: {
          wkid: 4326
        }
      });
      var geometry = webMercatorUtils.geographicToWebMercator(geographicGeometry);

      return new Graphic({
        geometry: geometry,
        symbol: {
          type: "simple-fill",
          color: [46, 204, 113, 90],
          outline: {
            color: [39, 174, 96, 255],
            width: 3
          }
        },
        attributes: feature.attributes,
        popupTemplate: polygonPopup()
      });
    });
  }

  return {
    createPointGraphics: createPointGraphics,
    createLineGraphics: createLineGraphics,
    createPolygonGraphics: createPolygonGraphics
  };
});
