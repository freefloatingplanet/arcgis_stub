define(function () {
  return {
    basemapUrl: "http://localhost:8080/arcgis/rest/services/mock-basemap/MapServer",
    imageServiceUrl: "http://localhost:8080/arcgis/rest/services/mock-image/ImageServer",
    featureServerUrl: "http://localhost:8080/arcgis/rest/services/mock-features/FeatureServer",
    featureServerLayerUrl: "http://localhost:8080/arcgis/rest/services/mock-features/FeatureServer/0",
    featureServerQueryUrl: "http://localhost:8080/arcgis/rest/services/mock-features/FeatureServer/0/query",
    geometryServerUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer",
    geometryProjectUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/project",
    geometrySimplifyUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/simplify",
    geometryBufferUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/buffer",
    geometryIntersectUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/intersect",
    geometryUnionUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/union",
    geometryAreasAndLengthsUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/areasAndLengths",
    geometryLengthsUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/lengths",
    geometryLabelPointsUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/labelPoints",
    geometryRelationUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/relation",
    geometryOffsetUrl: "http://localhost:8080/arcgis/rest/services/mock-geometry/GeometryServer/offset",
    gpServerUrl: "http://localhost:8080/arcgis/rest/services/mock-gp/GPServer",
    gpTaskUrl: "http://localhost:8080/arcgis/rest/services/mock-gp/GPServer/SampleTask",
    gpExecuteUrl: "http://localhost:8080/arcgis/rest/services/mock-gp/GPServer/SampleTask/execute",
    pointsQueryUrl: "http://localhost:8080/arcgis/rest/services/mock-points/MapServer/0/query",
    linesQueryUrl: "http://localhost:8080/arcgis/rest/services/mock-lines/MapServer/0/query",
    polygonsQueryUrl: "http://localhost:8080/arcgis/rest/services/mock-polygons/MapServer/0/query",
    identifyUrl: "http://localhost:8080/arcgis/rest/services/mock-identify/MapServer/identify",
    legendUrl: "http://localhost:8080/arcgis/rest/services/mock-legend/MapServer/legend",
    mockJsonUrl: "http://localhost:8080/mock/json",
    mockXmlUrl: "http://localhost:8080/mock/xml",
    view: {
      center: [139.7414, 35.6806],
      zoom: 11
    }
  };
});
