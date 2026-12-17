(() => {
  if (sessionStorage.getItem("secondbay-demo-auth") !== "true") {
    window.location.replace("login.html");
    return;
  }

  const email = (sessionStorage.getItem("secondbay-demo-email") || "").trim().toLowerCase();
  const userKey = email || "demo-user";
  const profileStorageKey = `secondbay-profile:${userKey}`;
  const addressStorageKey = `secondbay-addresses:${userKey}`;
  const seededProfiles = {
    "seller@secondbay.test": { displayName: "テスト出品者", role: "user" },
    "buyer@secondbay.test": { displayName: "テスト購入者", role: "user" },
    "admin@secondbay.test": { displayName: "テスト管理者", role: "admin" },
  };
  const defaultProfile = {
    displayName: seededProfiles[email]?.displayName || "SecondBayユーザー",
    profileImageUrl: "",
    bio: "",
    role: seededProfiles[email]?.role || "user",
    accountStatus: "active",
    identityVerificationStatus: "unverified",
  };
  const profileStatus = document.getElementById("profile-status");
  const profileDialog = document.getElementById("profile-dialog");
  const addressDialog = document.getElementById("address-dialog");
  const profileForm = document.getElementById("profile-form");
  const addressForm = document.getElementById("address-form");
  const addressList = document.getElementById("address-list");
  const listingList = document.getElementById("listing-list");
  const reviewList = document.getElementById("review-list");
  document.getElementById("reports-nav").hidden = email !== "admin@secondbay.test";

  function showStatus(message, isError = false) {
    profileStatus.textContent = message;
    profileStatus.classList.toggle("is-error", isError);
  }

  function readStoredValue(key, fallback, expectedType) {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;

    try {
      const value = JSON.parse(stored);
      const isValid = expectedType === "array"
        ? Array.isArray(value)
        : value && typeof value === "object" && !Array.isArray(value);
      if (!isValid) throw new TypeError("Unexpected saved data format");
      return value;
    } catch (error) {
      console.error(`Unable to read ${key} from local storage.`, error);
      showStatus("保存データを読み込めませんでした。内容を確認してから再度お試しください。", true);
      return fallback;
    }
  }

  function saveStoredValue(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Unable to save ${key} to local storage.`, error);
      showStatus("ブラウザーに保存できませんでした。ストレージ設定をご確認ください。", true);
      return false;
    }
  }

  let profile = {
    ...defaultProfile,
    ...readStoredValue(profileStorageKey, {}, "object"),
  };
  let addresses = readStoredValue(
    addressStorageKey,
    email === "buyer@secondbay.test"
      ? [{
          id: 1,
          recipient_name: "テスト購入者",
          phone: "000-0000-0000",
          postal_code: "000-0000",
          prefecture: "東京都",
          city: "テスト市",
          address_line1: "テスト町1-1",
          address_line2: "",
          is_default: true,
        }]
      : [],
    "array",
  );

  function verificationLabel(status) {
    const labels = {
      unverified: "本人確認未完了",
      pending: "本人確認中",
      verified: "本人確認済み",
      rejected: "本人確認要確認",
    };
    return labels[status] || "本人確認未完了";
  }

  function renderProfile() {
    const name = profile.displayName || defaultProfile.displayName;
    const emailLabel = email || "demo-user@secondbay.test";
    const roleLabel = profile.role === "admin" ? "管理者" : "一般ユーザー";
    const accountStatusLabels = {
      active: "利用中",
      suspended: "利用停止",
      deleted: "退会済み",
    };

    document.getElementById("profile-name").textContent = name;
    document.getElementById("profile-email").textContent = emailLabel;
    document.getElementById("account-display-name").textContent = name;
    document.getElementById("account-email").textContent = emailLabel;
    document.getElementById("account-status").textContent =
      accountStatusLabels[profile.accountStatus] || "状態不明";
    document.getElementById("account-role").textContent = roleLabel;
    document.getElementById("identity-status").textContent =
      verificationLabel(profile.identityVerificationStatus);
    document.getElementById("identity-status").classList.toggle(
      "is-verified",
      profile.identityVerificationStatus === "verified",
    );
    document.getElementById("account-bio").textContent =
      profile.bio || "自己紹介はまだ登録されていません。";

    const avatar = document.getElementById("profile-avatar");
    avatar.replaceChildren();
    const imageUrl = profile.profileImageUrl?.trim();
    if (imageUrl && /^https?:\/\//i.test(imageUrl)) {
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = "";
      image.addEventListener("error", () => {
        avatar.textContent = name.slice(0, 1).toUpperCase();
      }, { once: true });
      avatar.append(image);
    } else {
      avatar.textContent = name.slice(0, 1).toUpperCase();
    }
  }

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

  function renderAddresses() {
    if (addresses.length === 0) {
      addressList.innerHTML = `
        <div class="profile-empty-state">
          <span aria-hidden="true">⌖</span>
          <p>お届け先はまだ登録されていません。</p>
          <small>購入手続きの前に住所を追加できます。</small>
        </div>
      `;
      return;
    }

    addressList.innerHTML = addresses.map((address) => `
      <article class="profile-address-card">
        <div class="profile-address-heading">
          <strong>${escapeHTML(address.recipient_name)}</strong>
          ${address.is_default ? '<span class="badge rounded-pill bg-success-subtle text-success-emphasis">既定</span>' : ""}
        </div>
        <p>〒${escapeHTML(address.postal_code)} ${escapeHTML(address.prefecture)} ${escapeHTML(address.city)}</p>
        <p>${escapeHTML(address.address_line1)} ${escapeHTML(address.address_line2 || "")}</p>
        ${address.phone ? `<p class="profile-address-phone">電話番号：${escapeHTML(address.phone)}</p>` : ""}
        <div class="profile-address-actions">
          ${address.is_default ? "" : `<button class="btn btn-link btn-sm" type="button" data-default-address="${address.id}">既定にする</button>`}
          <button class="btn btn-link btn-sm text-danger" type="button" data-remove-address="${address.id}">削除</button>
        </div>
      </article>
    `).join("");
  }

  const seededListings = [
    { title: "テスト用ワイヤレスイヤホン", category: "家電", price: 3500, status: "reserved", condition: "良好" },
    { title: "テスト用SQL入門書", category: "本・書籍", price: 1200, status: "listed", condition: "未使用に近い" },
    { title: "取引完了済みテストカメラ", category: "家電", price: 5000, status: "sold", condition: "使用感あり" },
  ];
  const sellerListings = email === "seller@secondbay.test" ? seededListings : [];
  const listingStatuses = {
    listed: "出品中",
    reserved: "取引中",
    sold: "売却済み",
  };

  function renderListings() {
    document.getElementById("listing-count").textContent = String(
      sellerListings.filter((item) => item.status === "listed" || item.status === "reserved").length,
    );

    if (sellerListings.length === 0) {
      listingList.innerHTML = `
        <div class="profile-empty-state">
          <span aria-hidden="true">▧</span>
          <p>出品した商品はまだありません。</p>
          <a class="btn btn-outline-success btn-sm" href="index.html">商品を出品する</a>
        </div>
      `;
      return;
    }

    listingList.innerHTML = sellerListings.map((item) => `
      <article class="profile-listing-card">
        <div class="profile-listing-art" aria-hidden="true">${item.category === "家電" ? "🎧" : "📚"}</div>
        <div class="profile-listing-copy">
          <span class="profile-listing-category">${escapeHTML(item.category)} · ${escapeHTML(item.condition)}</span>
          <h3>${escapeHTML(item.title)}</h3>
          <strong>¥${item.price.toLocaleString("ja-JP")}</strong>
        </div>
        <span class="badge rounded-pill profile-listing-status status-${item.status}">${listingStatuses[item.status]}</span>
      </article>
    `).join("");
  }

  const seededReviews = {
    "seller@secondbay.test": [
      { reviewer: "テスト購入者", rating: 5, comment: "スムーズな取引でした。（テスト）" },
    ],
    "buyer@secondbay.test": [
      { reviewer: "テスト出品者", rating: 5, comment: "ありがとうございました。（テスト）" },
    ],
  };
  const reviews = seededReviews[email] || [];

  function renderReviews() {
    document.getElementById("review-count").textContent = String(reviews.length);
    document.getElementById("review-average").textContent = reviews.length
      ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
      : "—";

    if (reviews.length === 0) {
      reviewList.innerHTML = `
        <div class="profile-empty-state">
          <span aria-hidden="true">☆</span>
          <p>受け取った評価はまだありません。</p>
        </div>
      `;
      return;
    }

    reviewList.innerHTML = reviews.map((review) => `
      <article class="profile-review-card">
        <div class="profile-review-avatar" aria-hidden="true">${escapeHTML(review.reviewer.slice(0, 1))}</div>
        <div>
          <div class="profile-review-heading">
            <strong>${escapeHTML(review.reviewer)}</strong>
            <span class="profile-review-stars" aria-label="${review.rating}点">${"★".repeat(review.rating)}</span>
          </div>
          <p>${escapeHTML(review.comment)}</p>
        </div>
      </article>
    `).join("");
  }

  document.getElementById("edit-profile").addEventListener("click", () => {
    profileForm.elements.display_name.value = profile.displayName;
    profileForm.elements.profile_image_url.value = profile.profileImageUrl || "";
    profileForm.elements.bio.value = profile.bio || "";
    profileDialog.showModal();
  });

  document.querySelectorAll("[data-open-profile-editor]").forEach((button) => {
    button.addEventListener("click", () => document.getElementById("edit-profile").click());
  });

  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!profileForm.reportValidity()) return;

    const formData = new FormData(profileForm);
    const nextProfile = {
      ...profile,
      displayName: String(formData.get("display_name")).trim(),
      profileImageUrl: String(formData.get("profile_image_url")).trim(),
      bio: String(formData.get("bio")).trim(),
    };
    if (!nextProfile.displayName) return;
    if (!saveStoredValue(profileStorageKey, nextProfile)) return;

    profile = nextProfile;
    renderProfile();
    profileDialog.close();
    showStatus("プロフィールを保存しました。");
  });

  document.getElementById("add-address").addEventListener("click", () => addressDialog.showModal());

  addressForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!addressForm.reportValidity()) return;

    const formData = new FormData(addressForm);
    const shouldBeDefault = formData.get("is_default") === "on" || addresses.length === 0;
    const nextAddresses = addresses.map((address) => ({
      ...address,
      is_default: shouldBeDefault ? false : address.is_default,
    }));
    nextAddresses.push({
      id: Date.now(),
      recipient_name: String(formData.get("recipient_name")).trim(),
      phone: String(formData.get("phone")).trim(),
      postal_code: String(formData.get("postal_code")).trim(),
      prefecture: String(formData.get("prefecture")).trim(),
      city: String(formData.get("city")).trim(),
      address_line1: String(formData.get("address_line1")).trim(),
      address_line2: String(formData.get("address_line2")).trim(),
      is_default: shouldBeDefault,
    });
    if (!saveStoredValue(addressStorageKey, nextAddresses)) return;

    addresses = nextAddresses;
    renderAddresses();
    addressForm.reset();
    addressDialog.close();
    showStatus("お届け先を保存しました。");
  });

  addressList.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-address]");
    const defaultButton = event.target.closest("[data-default-address]");
    let nextAddresses = addresses;

    if (removeButton) {
      const removedId = Number(removeButton.dataset.removeAddress);
      nextAddresses = addresses.filter((address) => address.id !== removedId);
      if (addresses.some((address) => address.id === removedId && address.is_default) && nextAddresses.length > 0) {
        nextAddresses[0].is_default = true;
      }
    } else if (defaultButton) {
      const defaultId = Number(defaultButton.dataset.defaultAddress);
      nextAddresses = addresses.map((address) => ({
        ...address,
        is_default: address.id === defaultId,
      }));
    } else {
      return;
    }

    if (!saveStoredValue(addressStorageKey, nextAddresses)) return;
    addresses = nextAddresses;
    renderAddresses();
    showStatus(removeButton ? "お届け先を削除しました。" : "既定のお届け先を変更しました。");
  });

  document.querySelectorAll("[data-close-dialog]").forEach((button) => {
    button.addEventListener("click", () => {
      document.getElementById(button.dataset.closeDialog).close();
    });
  });

  document.getElementById("profile-logout").addEventListener("click", () => {
    sessionStorage.removeItem("secondbay-demo-auth");
    sessionStorage.removeItem("secondbay-demo-email");
    window.location.replace("login.html");
  });

  renderProfile();
  renderAddresses();
  renderListings();
  renderReviews();
})();
