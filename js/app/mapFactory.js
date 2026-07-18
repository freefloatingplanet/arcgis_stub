define([
  "esri/Map",
  "esri/Basemap",
  "esri/views/MapView",
  "esri/layers/GraphicsLayer",
  "esri/layers/TileLayer",
  "esri/layers/ImageryLayer"
], function (Map, Basemap, MapView, GraphicsLayer, TileLayer, ImageryLayer) {
  function create(config) {
    var tileLayer = new TileLayer({
      url: config.basemapUrl,
      title: "WireMock Mock Basemap"
    });

    var basemap = new Basemap({
      baseLayers: [tileLayer],
      title: "WireMock Basemap",
      id: "wiremock-basemap"
    });

    var imageLayer = new ImageryLayer({
      url: config.imageServiceUrl,
      title: "Mock ImageService",
      opacity: 0.55
    });

    var polygonLayer = new GraphicsLayer({ title: "Mock Polygons" });
    var lineLayer = new GraphicsLayer({ title: "Mock Lines" });
    var pointLayer = new GraphicsLayer({ title: "Mock Points" });

    var map = new Map({
      basemap: basemap,
      layers: [imageLayer, polygonLayer, lineLayer, pointLayer]
    });

    var view = new MapView({
      container: "viewDiv",
      map: map,
      center: config.view.center,
      zoom: config.view.zoom,
      popup: {
        dockEnabled: false
      }
    });

    return {
      map: map,
      view: view,
      imageLayer: imageLayer,
      polygonLayer: polygonLayer,
      lineLayer: lineLayer,
      pointLayer: pointLayer
    };
  }

  return {
    create: create
  };
});
