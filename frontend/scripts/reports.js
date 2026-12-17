(() => {
  if (sessionStorage.getItem("secondbay-demo-auth") !== "true") {
    window.location.replace("login.html");
    return;
  }

  const email = (sessionStorage.getItem("secondbay-demo-email") || "").trim().toLowerCase();
  const accessDenied = document.getElementById("report-access-denied");
  const adminView = document.getElementById("report-admin-view");
  const reportList = document.getElementById("report-list");
  const reportFilter = document.getElementById("report-filter");
  const statusMessage = document.getElementById("reports-status");
  const storageKey = "secondbay-demo-reports";
  const statusLabels = {
    open: "未対応",
    reviewing: "確認中",
    resolved: "解決",
    dismissed: "却下",
  };
  const validStatuses = new Set(Object.keys(statusLabels));
  const seededReports = [
    {
      id: 1,
      reporter: "テスト購入者",
      targetType: "商品",
      target: "テスト用SQL入門書",
      reason: "テスト通報",
      details: "管理画面表示確認用のデータです。",
      status: "open",
      handledBy: "",
      resolutionNote: "",
      createdLabel: "本日",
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

  if (email !== "admin@secondbay.test") {
    accessDenied.hidden = false;
    document.getElementById("reports-logout").addEventListener("click", logout);
    return;
  }

  adminView.hidden = false;

  function readReports() {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [...seededReports];

    try {
      const reports = JSON.parse(stored);
      const requiredTextFields = [
        "reporter",
        "targetType",
        "target",
        "reason",
        "details",
        "resolutionNote",
        "handledBy",
        "createdLabel",
      ];
      const valid = Array.isArray(reports) && reports.every((report) =>
        report &&
        Number.isSafeInteger(Number(report.id)) &&
        validStatuses.has(report.status) &&
        requiredTextFields.every((field) => typeof report[field] === "string"),
      );
      if (!valid) throw new TypeError("Saved reports have an invalid format.");
      return reports.map((report) => ({ ...report, id: Number(report.id) }));
    } catch (error) {
      console.error("Unable to read demo reports.", error);
      showStatus("保存された通報を読み込めませんでした。", true);
      return [...seededReports];
    }
  }

  let reports = readReports();

  function saveReports() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(reports));
      return true;
    } catch (error) {
      console.error("Unable to save demo reports.", error);
      showStatus("対応内容を保存できませんでした。ブラウザーのストレージ設定をご確認ください。", true);
      return false;
    }
  }

  function renderSummary() {
    const openCount = reports.filter((report) => report.status === "open").length;
    const reviewingCount = reports.filter((report) => report.status === "reviewing").length;
    document.getElementById("report-summary").innerHTML = `
      <span><strong>${openCount}</strong> 未対応</span>
      <span><strong>${reviewingCount}</strong> 確認中</span>
      <span><strong>${reports.length}</strong> 合計</span>
    `;
  }

  function renderReports() {
    renderSummary();
    const filter = reportFilter.value;
    const visibleReports = reports.filter((report) => filter === "all" || report.status === filter);

    if (visibleReports.length === 0) {
      reportList.innerHTML = `
        <div class="profile-empty-state">
          <span aria-hidden="true">✓</span>
          <p>該当する通報はありません。</p>
        </div>
      `;
      return;
    }

    reportList.innerHTML = visibleReports.map((report) => `
      <article class="report-card">
        <div class="report-card-heading">
          <div>
            <span class="report-reference">通報 #${report.id} · ${escapeHTML(report.createdLabel)}</span>
            <h2>${escapeHTML(report.targetType)}：${escapeHTML(report.target)}</h2>
          </div>
          <span class="badge rounded-pill report-status status-${report.status}">${escapeHTML(statusLabels[report.status])}</span>
        </div>
        <div class="report-details-grid">
          <div><span>通報者</span><strong>${escapeHTML(report.reporter)}</strong></div>
          <div><span>理由</span><strong>${escapeHTML(report.reason)}</strong></div>
          <div class="report-description"><span>詳細</span><p>${escapeHTML(report.details || "詳細の記載はありません。")}</p></div>
        </div>
        <form class="report-response-form" data-report-id="${escapeHTML(report.id)}">
          <label>
            対応状況
            <select class="form-select form-select-sm" name="status">
              ${Object.entries(statusLabels).map(([value, label]) => `
                <option value="${value}" ${report.status === value ? "selected" : ""}>${label}</option>
              `).join("")}
            </select>
          </label>
          <label>
            対応メモ
            <textarea class="form-control" name="resolution_note" rows="2" maxlength="1000" placeholder="対応内容を記録">${escapeHTML(report.resolutionNote || "")}</textarea>
          </label>
          <div class="report-response-footer">
            <span>${report.handledBy ? `担当：${escapeHTML(report.handledBy)}` : "未割り当て"}</span>
            <button class="btn btn-success btn-sm" type="submit">対応を保存</button>
          </div>
        </form>
      </article>
    `).join("");
  }

  reportList.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-report-id]");
    if (!form) return;
    event.preventDefault();

    const reportId = Number(form.dataset.reportId);
    const report = reports.find((item) => item.id === reportId);
    if (!report) {
      showStatus("対象の通報が見つかりません。画面を再読み込みしてください。", true);
      return;
    }

    const formData = new FormData(form);
    const nextStatus = String(formData.get("status"));
    if (!validStatuses.has(nextStatus)) {
      showStatus("選択された対応状況が不正です。", true);
      return;
    }

    const previous = { ...report };
    report.status = nextStatus;
    report.resolutionNote = String(formData.get("resolution_note")).trim();
    report.handledBy = email;
    if (!saveReports()) {
      Object.assign(report, previous);
      return;
    }

    renderReports();
    showStatus("通報への対応を保存しました（このブラウザーのデモ）。");
  });

  reportFilter.addEventListener("change", renderReports);
  document.getElementById("reports-logout").addEventListener("click", logout);

  function logout() {
    sessionStorage.removeItem("secondbay-demo-auth");
    sessionStorage.removeItem("secondbay-demo-email");
    window.location.replace("login.html");
  }

  renderReports();
})();
