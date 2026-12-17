(() => {
  if (sessionStorage.getItem("secondbay-demo-auth") !== "true") {
    window.location.replace("login.html");
    return;
  }

  const email = (sessionStorage.getItem("secondbay-demo-email") || "").trim().toLowerCase();
  const ordersList = document.getElementById("orders-list");
  const statusMessage = document.getElementById("orders-status");
  const statusLabels = {
    awaiting_payment: "支払い待ち",
    paid: "支払い済み",
    shipped: "発送済み",
    delivered: "配達済み",
    completed: "取引完了",
    cancelled: "キャンセル",
  };
  const paymentLabels = {
    not_started: "未開始",
    pending: "処理中",
    succeeded: "決済済み",
    failed: "失敗",
    refunded: "返金済み",
  };
  const orders = [
    {
      id: 1001,
      product: "テスト用ワイヤレスイヤホン",
      category: "家電・オーディオ",
      icon: "🎧",
      sellerEmail: "seller@secondbay.test",
      sellerName: "テスト出品者",
      buyerEmail: "buyer@secondbay.test",
      buyerName: "テスト購入者",
      status: "awaiting_payment",
      paymentStatus: "pending",
      paymentMethod: "simulation",
      itemPrice: 3500,
      shippingFee: 0,
      shippingMethod: "らくらく配送（テスト）",
      recipientName: "テスト購入者",
      recipientPhone: "000-0000-0000",
      postalCode: "000-0000",
      prefecture: "東京都",
      city: "テスト市",
      addressLine1: "テスト町1-1",
      addressLine2: "",
      trackingNumber: "",
      orderedLabel: "本日",
      history: [
        { status: "awaiting_payment", note: "テスト取引を作成", date: "本日" },
      ],
    },
    {
      id: 1002,
      product: "取引完了済みテストカメラ",
      category: "家電・カメラ",
      icon: "📷",
      sellerEmail: "seller@secondbay.test",
      sellerName: "テスト出品者",
      buyerEmail: "buyer@secondbay.test",
      buyerName: "テスト購入者",
      status: "completed",
      paymentStatus: "succeeded",
      paymentMethod: "simulation",
      itemPrice: 5000,
      shippingFee: 0,
      shippingMethod: "宅配便（テスト）",
      recipientName: "テスト購入者",
      recipientPhone: "000-0000-0000",
      postalCode: "000-0000",
      prefecture: "東京都",
      city: "テスト市",
      addressLine1: "テスト町1-1",
      addressLine2: "",
      trackingNumber: "",
      orderedLabel: "5日前",
      history: [
        { status: "awaiting_payment", note: "テスト取引を作成", date: "5日前" },
        { status: "paid", note: "テスト決済完了", date: "5日前" },
        { status: "shipped", note: "テスト発送", date: "4日前" },
        { status: "delivered", note: "テスト配達完了", date: "3日前" },
        { status: "completed", note: "テスト取引完了", date: "2日前" },
      ],
    },
  ];

  let activeMode = email === "seller@secondbay.test" ? "sales" : "purchase";

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[character];
    });
  }

  function formatPrice(value) {
    return new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency: "JPY",
      maximumFractionDigits: 0,
    }).format(value);
  }

  function renderOrders() {
    const visibleOrders = orders.filter((order) =>
      activeMode === "purchase"
        ? order.buyerEmail === email
        : order.sellerEmail === email,
    );
    statusMessage.textContent = visibleOrders.length
      ? `${visibleOrders.length}件の取引を表示しています。`
      : "";

    document.querySelectorAll("[data-order-mode]").forEach((button) => {
      const selected = button.dataset.orderMode === activeMode;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("btn-success", selected);
      button.classList.toggle("btn-outline-success", !selected);
    });

    if (visibleOrders.length === 0) {
      ordersList.innerHTML = `
        <div class="profile-empty-state orders-empty-state">
          <span aria-hidden="true">▧</span>
          <p>${activeMode === "purchase" ? "購入した商品はまだありません。" : "出品中の取引はまだありません。"}</p>
          <small>取引が始まると、ここに注文状況が表示されます。</small>
          <a class="btn btn-outline-success btn-sm" href="index.html">商品を見に行く</a>
        </div>
      `;
      return;
    }

    ordersList.innerHTML = visibleOrders.map((order) => {
      const otherParty = activeMode === "purchase" ? order.sellerName : order.buyerName;
      const status = statusLabels[order.status] || "状態不明";
      const history = order.history.map((entry) => `
        <li class="order-history-item">
          <span class="order-history-dot ${entry.status === order.status ? "is-current" : ""}" aria-hidden="true"></span>
          <div>
            <strong>${escapeHTML(statusLabels[entry.status] || entry.status)}</strong>
            <span>${escapeHTML(entry.date)}</span>
            <p>${escapeHTML(entry.note)}</p>
          </div>
        </li>
      `).join("");

      return `
        <article class="order-card">
          <div class="order-card-heading">
            <div>
              <span class="order-number">注文番号 #${order.id}</span>
              <span class="order-date">${escapeHTML(order.orderedLabel)}に注文</span>
            </div>
            <span class="badge rounded-pill order-status status-${order.status}">${escapeHTML(status)}</span>
          </div>
          <div class="order-product">
            <div class="order-product-art" aria-hidden="true">${order.icon}</div>
            <div class="order-product-copy">
              <span>${escapeHTML(order.category)}</span>
              <h2>${escapeHTML(order.product)}</h2>
              <p>${activeMode === "purchase" ? "出品者" : "購入者"}：${escapeHTML(otherParty)}</p>
            </div>
            <strong class="order-total">${formatPrice(order.itemPrice + order.shippingFee)}</strong>
          </div>
          <div class="order-details-grid">
            <div><span>決済状況</span><strong>${escapeHTML(paymentLabels[order.paymentStatus] || "状態不明")}</strong></div>
            <div><span>決済方法</span><strong>${escapeHTML(order.paymentMethod)}</strong></div>
            <div><span>配送方法</span><strong>${escapeHTML(order.shippingMethod)}</strong></div>
            <div><span>送料</span><strong>${formatPrice(order.shippingFee)}</strong></div>
            ${order.trackingNumber ? `<div><span>追跡番号</span><strong>${escapeHTML(order.trackingNumber)}</strong></div>` : ""}
          </div>
          <div class="order-shipping-snapshot">
            <span>注文時のお届け先</span>
            <strong>${escapeHTML(order.recipientName)} · 〒${escapeHTML(order.postalCode)}</strong>
            <p>${escapeHTML(order.prefecture)} ${escapeHTML(order.city)} ${escapeHTML(order.addressLine1)} ${escapeHTML(order.addressLine2)}</p>
            <small>${escapeHTML(order.recipientPhone)}</small>
          </div>
          <details class="order-history">
            <summary>注文ステータスの履歴 <span aria-hidden="true">⌄</span></summary>
            <ol>${history}</ol>
          </details>
        </article>
      `;
    }).join("");
  }

  document.querySelectorAll("[data-order-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      activeMode = button.dataset.orderMode;
      renderOrders();
    });
  });

  document.getElementById("orders-logout").addEventListener("click", () => {
    sessionStorage.removeItem("secondbay-demo-auth");
    sessionStorage.removeItem("secondbay-demo-email");
    window.location.replace("login.html");
  });

  renderOrders();
})();
