define(["esri/request"], function (esriRequest) {
  function fetchJson(url, query) {
    return esriRequest(url, {
      query: query,
      responseType: "json"
    }).then(function (response) {
      return response.data;
    });
  }

  function fetchText(url, query) {
    return esriRequest(url, {
      query: query,
      responseType: "text"
    }).then(function (response) {
      return response.data;
    });
  }

  return {
    fetchJson: fetchJson,
    fetchText: fetchText
  };
});
