define([], function () {
  // ArcGIS 標準 Popup に対して、ヘッダーとは独立したドラッグハンドルを後付けする。
  // この実装は ArcGIS JS 4.23 の DOM 構造を前提にしている。
  var MAIN_CONTAINER_SELECTOR = ".esri-popup__main-container";
  var HEADER_SELECTOR = ".esri-popup__header";
  var HANDLE_CLASS = "app-popup-drag-handle";
  var ACTIVE_CLASS = "app-popup-dragging";
  // わずかなマウスぶれではクリック扱いのままにし、意図しないドラッグ開始を防ぐ。
  var THRESHOLD = 4;

  /**
   * ArcGIS Popup のルート DOM を取得する。
   * この画面では 4.23 の view.popup.container が利用できる前提で扱う。
   *
   * @param {esri/views/MapView} view マップビュー
   * @returns {Element|null} Popup ルート要素
   */
  function popupRoot(view) {
    return view.popup && view.popup.container && view.popup.container.nodeType === 1
      ? view.popup.container
      : null;
  }

  /**
   * ドラッグハンドルを差し込む Popup 本体コンテナを返す。
   *
   * @param {esri/views/MapView} view マップビュー
   * @returns {Element|null} Popup の main container
   */
  function popupMainContainer(view) {
    var root = popupRoot(view);
    return root && root.querySelector(MAIN_CONTAINER_SELECTOR);
  }

  /**
   * 現在のドラッグ移動量を取得する。
   * transform 文字列の再解析を避けるため、data 属性を正本として扱う。
   *
   * @param {Element} root Popup ルート要素
   * @returns {{x: number, y: number}} 現在のオフセット
   */
  function currentOffset(root) {
    // transform の文字列解析を避けるため、現在の移動量は data 属性にも保持しておく。
    return {
      x: parseFloat(root.getAttribute("data-drag-x") || "0"),
      y: parseFloat(root.getAttribute("data-drag-y") || "0")
    };
  }

  /**
   * Popup にドラッグ移動量を反映する。
   * ArcGIS 側の標準配置は維持し、追加移動分だけ translate でずらす。
   *
   * @param {Element} root Popup ルート要素
   * @param {number} x X 方向オフセット
   * @param {number} y Y 方向オフセット
   */
  function applyOffset(root, x, y) {
    // ArcGIS 側の position / inset 計算は残したまま、追加分だけ translate でずらす。
    root.setAttribute("data-drag-x", String(x));
    root.setAttribute("data-drag-y", String(y));
    root.style.transform = "translate(" + x + "px, " + y + "px)";
  }

  /**
   * Popup のドラッグ状態と移動量を初期化する。
   * Popup の再オープンや feature 切替時に前回位置を引き継がないための処理。
   *
   * @param {esri/views/MapView} view マップビュー
   */
  function resetOffset(view) {
    var root = popupRoot(view);
    if (!root) {
      return;
    }

    root.classList.remove(ACTIVE_CLASS);
    applyOffset(root, 0, 0);
  }

  /**
   * ドラッグハンドル要素を生成し、必要な pointer イベントを結びつける。
   *
   * @param {esri/views/MapView} view マップビュー
   * @param {Object} state ドラッグ中の共有状態
   * @returns {HTMLDivElement} ドラッグハンドル要素
   */
  function createHandle(view, state) {
    var handle = document.createElement("div");

    handle.className = HANDLE_CLASS;
    handle.setAttribute("role", "button");
    handle.setAttribute("tabindex", "0");
    handle.setAttribute("aria-label", "ポップアップをドラッグして移動");
    handle.innerHTML = "<span class='app-popup-drag-grip'></span>";

    handle.addEventListener("pointerdown", function (event) {
      var root = popupRoot(view);
      var offset;

      if (!root || event.button !== 0) {
        return;
      }

      // ドラッグ開始時点のオフセットを起点にすることで、複数回の移動を自然につなぐ。
      offset = currentOffset(root);
      state.pointerId = event.pointerId;
      state.startX = event.clientX;
      state.startY = event.clientY;
      state.originX = offset.x;
      state.originY = offset.y;
      state.dragging = false;

      if (handle.setPointerCapture) {
        handle.setPointerCapture(event.pointerId);
      }

      event.preventDefault();
      event.stopPropagation();
    });

    handle.addEventListener("pointermove", function (event) {
      var root = popupRoot(view);
      var dx;
      var dy;

      if (!root || state.pointerId !== event.pointerId) {
        return;
      }

      dx = event.clientX - state.startX;
      dy = event.clientY - state.startY;

      // しきい値を超えるまでは通常クリック相当として扱う。
      if (!state.dragging && Math.abs(dx) < THRESHOLD && Math.abs(dy) < THRESHOLD) {
        return;
      }

      state.dragging = true;
      root.classList.add(ACTIVE_CLASS);
      applyOffset(root, state.originX + dx, state.originY + dy);

      event.preventDefault();
      event.stopPropagation();
    });

    handle.addEventListener("pointerup", function (event) {
      endDrag(view, state, handle, event);
    });
    handle.addEventListener("pointercancel", function (event) {
      endDrag(view, state, handle, event);
    });

    return handle;
  }

  /**
   * ドラッグ操作を終了し、Pointer Capture と状態を解放する。
   *
   * @param {esri/views/MapView} view マップビュー
   * @param {Object} state ドラッグ中の共有状態
   * @param {Element} handle ドラッグハンドル要素
   * @param {PointerEvent} event ポインタイベント
   */
  function endDrag(view, state, handle, event) {
    var root = popupRoot(view);

    if (state.pointerId !== event.pointerId) {
      return;
    }

    if (root) {
      root.classList.remove(ACTIVE_CLASS);
    }

    if (handle.hasPointerCapture && handle.hasPointerCapture(event.pointerId)) {
      handle.releasePointerCapture(event.pointerId);
    }

    state.pointerId = null;
    state.dragging = false;

    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * Popup にドラッグハンドルを 1 回だけ追加し、ドラッグイベントを結びつける。
   * Popup の再描画によりこの関数は何度も呼ばれるため、二重挿入防止も担う。
   *
   * @param {esri/views/MapView} view マップビュー
   * @param {Object} state ドラッグ中の共有状態
   */
  function ensureHandle(view, state) {
    var container = popupMainContainer(view);
    var handle;
    var header;

    if (!container) {
      return;
    }

    // Popup の内容更新ごとにこの関数が再実行されるため、二重挿入を防ぐ。
    handle = container.querySelector("." + HANDLE_CLASS);
    if (handle) {
      return;
    }

    // ヘッダー自体には折りたたみ等の既存イベントがあるため、その直前に専用ハンドルを置く。
    header = container.querySelector(HEADER_SELECTOR);
    if (!header) {
      return;
    }

    handle = createHandle(view, state);

    // 見た目は Popup 最上部、ただしヘッダー本体とは分離した位置に差し込む。
    container.insertBefore(handle, header);
  }

  /**
   * 指定 view の標準 Popup にドラッグハンドル機能を有効化する。
   * Popup の表示状態・内容更新・DOM 再描画を監視し、必要に応じてハンドルを再同期する。
   *
   * @param {esri/views/MapView} view マップビュー
   */
  function enable(view) {
    var state;

    // 同じ view に複数回バインドされるとイベント監視が増殖するためガードする。
    if (view.__popupDraggerEnabled) {
      return;
    }

    view.__popupDraggerEnabled = true;
    state = {
      pointerId: null,
      startX: 0,
      startY: 0,
      originX: 0,
      originY: 0,
      dragging: false
    };

    /**
     * Popup の内部描画が落ち着いたタイミングでハンドル存在を再確認する。
     */
    function syncHandle() {
      // Popup は visible/content 更新直後に内部 DOM を描画するため、次フレームで差し込む。
      window.requestAnimationFrame(function () {
        if (view.popup.visible) {
          ensureHandle(view, state);
        }
      });
    }

    view.popup.watch("visible", function (visible) {
      if (!visible) {
        // 閉じた後に前回位置を引きずらないよう、非表示時に移動量を初期化する。
        resetOffset(view);
        return;
      }

      resetOffset(view);
      syncHandle();
    });

    view.popup.watch("content", function () {
      if (!view.popup.visible) {
        return;
      }

      // content 更新で Popup 内部 DOM が再生成されるため、そのたびに再確認する。
      syncHandle();
    });
  }

  return {
    enable: enable
  };
});
