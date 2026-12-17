(() => {
if (sessionStorage.getItem("secondbay-demo-auth") !== "true") {
  window.location.replace("login.html");
  return;
}
const categories = [
  { name: "すべて", icon: "✦" },
  { name: "ファッション", icon: "🧥" },
  { name: "家電", icon: "🎧" },
  { name: "本・書籍", icon: "📚" },
  { name: "ホビー", icon: "🎲" },
];

const categoryVisuals = {
  ファッション: { art: "art-fashion", emoji: "🧥" },
  家電: { art: "art-electronics", emoji: "🎧" },
  "本・書籍": { art: "art-books", emoji: "📚" },
  ホビー: { art: "art-hobby", emoji: "🎲" },
};

const products = [
  {
    id: 1,
    title: "さらっと着られるリネンシャツ",
    category: "ファッション",
    condition: "目立った傷や汚れなし",
    price: 2400,
    description: "軽い着心地のリネンシャツです。これからの季節にぴったり。大切に着ていたので状態は良好です。",
    seller: "mori",
    art: "art-fashion",
    emoji: "👕",
    addedAt: Date.now() - 1000,
  },
  {
    id: 2,
    title: "コンパクトなワイヤレスヘッドホン",
    category: "家電",
    condition: "やや傷や汚れあり",
    price: 4200,
    description: "動作確認済みです。小さな擦れがありますが、音質に問題はありません。充電ケーブル付き。",
    seller: "tomo",
    art: "art-electronics",
    emoji: "🎧",
    addedAt: Date.now() - 2000,
  },
  {
    id: 3,
    title: "はじめてのSQL データベース入門",
    category: "本・書籍",
    condition: "目立った傷や汚れなし",
    price: 1200,
    description: "読み終えた技術書を出品します。書き込みや折れはありません。",
    seller: "kiyo",
    art: "art-books",
    emoji: "📘",
    addedAt: Date.now() - 3000,
  },
  {
    id: 4,
    title: "手づくり風のマグカップ 2個セット",
    category: "ホビー",
    condition: "目立った傷や汚れなし",
    price: 1800,
    description: "やさしい色合いのマグカップです。食器棚の整理のため出品します。",
    seller: "nana",
    art: "art-hobby",
    emoji: "☕",
    addedAt: Date.now() - 4000,
  },
  {
    id: 5,
    title: "レトロなフィルムカメラ",
    category: "家電",
    condition: "やや傷や汚れあり",
    price: 6900,
    description: "レトロな雰囲気が魅力のカメラです。シャッター動作を確認しています。",
    seller: "sora",
    art: "art-electronics",
    emoji: "📷",
    addedAt: Date.now() - 5000,
  },
  {
    id: 6,
    title: "お部屋になじむフラワーベース",
    category: "ホビー",
    condition: "新品、未使用",
    price: 1600,
    description: "いただきものですが使用機会がないため出品します。シンプルなデザインです。",
    seller: "yui",
    art: "art-hobby",
    emoji: "🏺",
    addedAt: Date.now() - 6000,
  },
  {
    id: 7,
    title: "週末に遊べるボードゲーム",
    category: "ホビー",
    condition: "目立った傷や汚れなし",
    price: 2800,
    description: "家族や友人と楽しめるゲームです。内容物はすべてそろっています。",
    seller: "ren",
    art: "art-hobby",
    emoji: "🎲",
    addedAt: Date.now() - 7000,
  },
  {
    id: 8,
    title: "毎日使えるキャンバストート",
    category: "ファッション",
    condition: "目立った傷や汚れなし",
    price: 3200,
    description: "A4サイズが入る使いやすいトートバッグです。目立つ汚れはありません。",
    seller: "aki",
    art: "art-fashion",
    emoji: "👜",
    addedAt: Date.now() - 8000,
  },
];

const favorites = new Set();
let activeCategory = "すべて";
let favoritesOnly = false;
let toastTimer;

const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const categoryFilters = document.getElementById("category-filters");
const favoritesFilter = document.getElementById("favorites-filter");
const sortSelect = document.getElementById("sort-select");
const resultCount = document.getElementById("result-count");
const emptyState = document.getElementById("empty-state");
const listingDialog = document.getElementById("listing-dialog");
const listingForm = document.getElementById("listing-form");
const productDialog = document.getElementById("product-dialog");
const productDetail = document.getElementById("product-detail");
const toast = document.getElementById("toast");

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

function formatPrice(price) {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(price);
}

function renderCategories() {
  categoryFilters.innerHTML = categories
    .map(
      ({ name, icon }) => `
        <button
          class="category-chip btn"
          type="button"
          data-category="${escapeHTML(name)}"
          aria-pressed="${activeCategory === name}"
        >
          <span class="category-icon" aria-hidden="true">${icon}</span>
          <span class="category-name">${escapeHTML(name)}</span>
        </button>
      `,
    )
    .join("");
}

function getVisibleProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase("ja");
  const visible = products.filter((product) => {
    const matchesCategory =
      activeCategory === "すべて" || product.category === activeCategory;
    const matchesFavorite = !favoritesOnly || favorites.has(product.id);
    const searchableText = `${product.title} ${product.description} ${product.category}`
      .toLocaleLowerCase("ja");
    return matchesCategory && matchesFavorite && searchableText.includes(query);
  });

  if (sortSelect.value === "price-low") {
    visible.sort((a, b) => a.price - b.price);
  } else if (sortSelect.value === "price-high") {
    visible.sort((a, b) => b.price - a.price);
  } else {
    visible.sort((a, b) => b.addedAt - a.addedAt);
  }

  return visible;
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  resultCount.textContent = `${visibleProducts.length}件`;
  emptyState.hidden = visibleProducts.length > 0;
  productGrid.hidden = visibleProducts.length === 0;

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card card">
          <div class="product-art ${product.art}">
            <button
              class="product-open btn"
              type="button"
              data-open-product="${product.id}"
              aria-label="${escapeHTML(product.title)}の詳細を見る"
            >
              <span class="product-art-emoji" aria-hidden="true">${product.emoji}</span>
            </button>
            <button
              class="favorite-toggle btn"
              type="button"
              data-favorite="${product.id}"
              aria-label="${favorites.has(product.id) ? "お気に入りを解除" : "お気に入りに追加"}"
              aria-pressed="${favorites.has(product.id)}"
            >${favorites.has(product.id) ? "♥" : "♡"}</button>
          </div>
          <div class="product-info">
            <p class="product-category badge rounded-pill">${escapeHTML(product.category)}</p>
            <button class="product-title" type="button" data-open-product="${product.id}">
              ${escapeHTML(product.title)}
            </button>
            <div class="product-bottom">
              <span class="product-price">${formatPrice(product.price)}</span>
              <span class="product-condition">${escapeHTML(product.condition)}</span>
            </div>
          </div>
        </article>
      `,
    )
    .join("");

  renderCategories();
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

function toggleFavorite(productId) {
  if (favorites.has(productId)) {
    favorites.delete(productId);
    showToast("お気に入りから削除しました");
  } else {
    favorites.add(productId);
    showToast("お気に入りに追加しました");
  }
  renderProducts();
}

function openProduct(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  productDetail.innerHTML = `
    <div class="detail-art product-art ${product.art}">
      <span class="product-art-emoji" aria-hidden="true">${product.emoji}</span>
    </div>
    <div class="detail-content">
      <p class="product-category">${escapeHTML(product.category)}</p>
      <h2>${escapeHTML(product.title)}</h2>
      <div class="detail-meta">
        <span>${escapeHTML(product.condition)}</span>
        <span>出品者 ${escapeHTML(product.seller)}</span>
      </div>
      <p class="detail-price">${formatPrice(product.price)}</p>
      <p class="detail-description">${escapeHTML(product.description)}</p>
      <div class="detail-actions">
        <button
          class="secondary-button btn btn-outline-secondary"
          type="button"
          data-favorite="${product.id}"
          aria-pressed="${favorites.has(product.id)}"
        >${favorites.has(product.id) ? "♥ お気に入り済み" : "♡ お気に入り"}</button>
        <button class="sell-button btn btn-success" type="button" data-demo-purchase>購入手続きへ</button>
      </div>
    </div>
  `;
  productDialog.showModal();
}

categoryFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  favoritesOnly = false;
  favoritesFilter.setAttribute("aria-pressed", "false");
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    toggleFavorite(Number(favoriteButton.dataset.favorite));
    return;
  }

  const productButton = event.target.closest("[data-open-product]");
  if (productButton) openProduct(Number(productButton.dataset.openProduct));
});

productDetail.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite]");
  if (favoriteButton) {
    const productId = Number(favoriteButton.dataset.favorite);
    toggleFavorite(productId);
    openProduct(productId);
    return;
  }

  if (event.target.closest("[data-demo-purchase]")) {
    showToast("購入機能はデモ画面です。取引処理は未接続です。");
  }
});

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  renderProducts();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

favoritesFilter.addEventListener("click", () => {
  favoritesOnly = !favoritesOnly;
  favoritesFilter.setAttribute("aria-pressed", String(favoritesOnly));
  renderProducts();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("open-listing").addEventListener("click", () => {
  listingDialog.showModal();
});

document.getElementById("logout").addEventListener("click", () => {
  sessionStorage.removeItem("secondbay-demo-auth");
  sessionStorage.removeItem("secondbay-demo-email");
  window.location.replace("login.html");
});

listingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!listingForm.reportValidity()) return;

  const formData = new FormData(listingForm);
  const category = formData.get("category");
  const visual = categoryVisuals[category] ?? categoryVisuals["ホビー"];
  const newProduct = {
    id: Date.now(),
    title: formData.get("title").trim(),
    category,
    condition: formData.get("condition"),
    price: Number(formData.get("price")),
    description: formData.get("description").trim(),
    seller: "あなた",
    art: visual.art,
    emoji: visual.emoji,
    addedAt: Date.now(),
  };

  products.push(newProduct);
  activeCategory = "すべて";
  favoritesOnly = false;
  searchInput.value = "";
  sortSelect.value = "newest";
  favoritesFilter.setAttribute("aria-pressed", "false");
  listingForm.reset();
  listingDialog.close();
  renderProducts();
  showToast("商品を登録しました（この画面のデモに反映）");
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById(button.dataset.close).close();
  });
});

document.getElementById("clear-filters").addEventListener("click", () => {
  activeCategory = "すべて";
  favoritesOnly = false;
  searchInput.value = "";
  sortSelect.value = "newest";
  favoritesFilter.setAttribute("aria-pressed", "false");
  renderProducts();
});

renderProducts();
})();
