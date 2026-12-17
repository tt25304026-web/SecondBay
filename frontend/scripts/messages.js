(() => {
  if (sessionStorage.getItem("secondbay-demo-auth") !== "true") {
    window.location.replace("login.html");
    return;
  }

  const email = (sessionStorage.getItem("secondbay-demo-email") || "").trim().toLowerCase();
  const conversationList = document.getElementById("conversation-list");
  const threadHeading = document.getElementById("thread-heading");
  const messageStream = document.getElementById("message-stream");
  const messageForm = document.getElementById("message-form");
  const messageInput = document.getElementById("message-input");
  const statusMessage = document.getElementById("messages-status");
  const messageStorageKey = "secondbay-demo-messages:conversation-1";
  const buyerEmail = "buyer@secondbay.test";
  const sellerEmail = "seller@secondbay.test";
  const isParticipant = email === buyerEmail || email === sellerEmail;
  const currentName = email === buyerEmail ? "テスト購入者" : "テスト出品者";
  const otherName = email === buyerEmail ? "テスト出品者" : "テスト購入者";
  const seededMessages = [
    {
      senderEmail: buyerEmail,
      senderName: "テスト購入者",
      body: "購入前に商品の状態を確認したいです。（テスト）",
      createdLabel: "今日 10:30",
    },
    {
      senderEmail: sellerEmail,
      senderName: "テスト出品者",
      body: "動作確認済みです。（テスト）",
      createdLabel: "今日 10:42",
    },
  ];

  function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.classList.toggle("is-error", isError);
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

  function loadMessages() {
    const stored = localStorage.getItem(messageStorageKey);
    if (!stored) return [...seededMessages];

    try {
      const messages = JSON.parse(stored);
      const valid = Array.isArray(messages) && messages.every((message) =>
        message &&
        typeof message.senderEmail === "string" &&
        typeof message.senderName === "string" &&
        typeof message.body === "string" &&
        typeof message.createdLabel === "string",
      );
      if (!valid) throw new TypeError("Saved messages have an invalid format.");
      return messages;
    } catch (error) {
      console.error("Unable to read demo messages.", error);
      showStatus("保存されたメッセージを読み込めませんでした。", true);
      return [...seededMessages];
    }
  }

  let messages = loadMessages();

  function saveMessages() {
    try {
      localStorage.setItem(messageStorageKey, JSON.stringify(messages));
      return true;
    } catch (error) {
      console.error("Unable to save demo messages.", error);
      showStatus("メッセージを保存できませんでした。ブラウザーのストレージ設定をご確認ください。", true);
      return false;
    }
  }

  function renderConversation() {
    document.getElementById("conversation-count").textContent = isParticipant ? "1" : "0";
    if (!isParticipant) {
      conversationList.innerHTML = `
        <div class="message-empty-state">
          <span aria-hidden="true">✉</span>
          <p>会話はまだありません。</p>
          <small>商品ページから出品者へ問い合わせできます。</small>
        </div>
      `;
      threadHeading.innerHTML = `
        <div class="message-thread-placeholder">
          <span aria-hidden="true">✉</span>
          <p>会話を選ぶと、ここにメッセージが表示されます。</p>
        </div>
      `;
      messageStream.hidden = true;
      messageForm.hidden = true;
      return;
    }

    conversationList.innerHTML = `
      <button class="conversation-item is-active" type="button" aria-current="true">
        <span class="conversation-avatar" aria-hidden="true">${escapeHTML(otherName.slice(0, 1))}</span>
        <span class="conversation-copy">
          <strong>${escapeHTML(otherName)}</strong>
          <span>テスト用ワイヤレスイヤホン</span>
        </span>
        <span class="conversation-unread" aria-label="会話"></span>
      </button>
    `;
    threadHeading.innerHTML = `
      <div class="conversation-avatar" aria-hidden="true">${escapeHTML(otherName.slice(0, 1))}</div>
      <div>
        <h2>${escapeHTML(otherName)}</h2>
        <p>テスト用ワイヤレスイヤホンについて</p>
      </div>
      <span class="message-thread-product">取引前の相談</span>
    `;
    messageStream.hidden = false;
    messageForm.hidden = false;
    renderMessages();
  }

  function renderMessages() {
    messageStream.innerHTML = messages.map((message) => {
      const isMine = message.senderEmail === email;
      return `
        <article class="message-row ${isMine ? "is-mine" : ""}">
          ${isMine ? "" : `<span class="message-avatar" aria-hidden="true">${escapeHTML(message.senderName.slice(0, 1))}</span>`}
          <div class="message-content">
            ${isMine ? "" : `<span class="message-sender">${escapeHTML(message.senderName)}</span>`}
            <p class="message-bubble">${escapeHTML(message.body)}</p>
            <time>${escapeHTML(message.createdLabel)}</time>
          </div>
        </article>
      `;
    }).join("");
    messageStream.scrollTop = messageStream.scrollHeight;
  }

  messageForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isParticipant) return;

    const body = messageInput.value.trim();
    if (!body) {
      messageInput.setCustomValidity("メッセージを入力してください。");
      messageInput.reportValidity();
      return;
    }
    messageInput.setCustomValidity("");

    messages.push({
      senderEmail: email,
      senderName: currentName,
      body,
      createdLabel: "たった今",
    });
    if (!saveMessages()) return;

    renderMessages();
    messageForm.reset();
    showStatus("メッセージを保存しました（このブラウザーのデモ）。");
  });

  document.getElementById("messages-logout").addEventListener("click", () => {
    sessionStorage.removeItem("secondbay-demo-auth");
    sessionStorage.removeItem("secondbay-demo-email");
    window.location.replace("login.html");
  });

  renderConversation();
})();
