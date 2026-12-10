
(() => {
  const $ = (s) => document.querySelector(s);
  const rupiah = (value) => "Rp" + Number(value || 0).toLocaleString("id-ID");
  let activeOrder = "";
  let pollTimer = null;
  let currentAccess = null;

  function message(text, type) {
    const el = $("#message");
    el.textContent = text || "";
    el.className = "message" + (text ? " show" : "") + (type ? " " + type : "");
  }
  function stopPolling() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = null;
  }
  function showInvoice(payment) {
    $("#invoice").classList.add("show");
    $("#amountDue").textContent = rupiah(payment.amountDue || payment.amount_due);
    $("#invoiceTitle").textContent = payment.status === "PAID" ? "Donasi berhasil diterima" : "Selesaikan pembayaran";
    const imageUrl = payment.qrisImage || payment.qris_image || payment.qrisUrl || payment.qris_url || "";
    const qr = $("#qrImage");
    qr.hidden = true;
    qr.removeAttribute("src");
    if (/^https:\/\//i.test(imageUrl) || /^data:image\//i.test(imageUrl)) {
      qr.src = imageUrl;
      qr.hidden = false;
    }
    const qrLink = $("#qrLink");
    const link = payment.qrisUrl || payment.qris_url;
    qrLink.hidden = !/^https:\/\//i.test(link || "");
    if (!qrLink.hidden) qrLink.href = link;
    const direct = $("#directLink");
    direct.hidden = !/^https:\/\//i.test(payment.directUrl || payment.direct_url || "");
    if (!direct.hidden) direct.href = payment.directUrl || payment.direct_url;
    $("#invoiceStatus").textContent = payment.status === "PAID"
      ? "Pembayaran terverifikasi. Akses penuh akunmu sudah aktif permanen."
      : payment.status === "EXPIRED" ? "QRIS kedaluwarsa. Buat donasi baru untuk mendapatkan kode pembayaran."
      : payment.status === "FAILED" ? "Invoice gagal dibuat. Silakan coba transaksi baru."
      : "Menunggu pembayaran terkonfirmasi dari KlikQRIS.";
  }
  async function loadAccess() {
    try {
      const response = await fetch("/api/access", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      currentAccess = data;
      if (!data.paymentEnabled) {
        $("#donationLayout").hidden = true;
        $("#donationUnavailable").hidden = false;
        return;
      }
      if (data.paymentMode === "live") $("#liveWarning").classList.add("show");
      if (!data.authenticated) {
        $("#authGate").classList.add("show");
        $("#donationForm").hidden = true;
      }
      if (data.donated) {
        $("#accessStatus").hidden = false;
        $("#accessStatus").textContent = "Donasi sudah tercatat — akses penuh permanen aktif.";
        $("#accessStatus").className = "status";
      }
    } catch {
      message("Status akun tidak dapat diperiksa. Muat ulang halaman dan coba lagi.", "error");
      $("#donationForm").hidden = true;
    }
  }
  async function paymentStatus(orderId) {
    try {
      const response = await fetch("/api/payments/" + encodeURIComponent(orderId), {
        credentials: "same-origin", cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.payment) throw new Error(data.error || "Status pembayaran belum tersedia.");
      const payment = data.payment;
      showInvoice(payment);
      if (payment.status === "PAID") {
        stopPolling();
        await loadAccess();
        message("Donasi berhasil. Semua fitur sudah terbuka di akunmu.", "success");
      } else if (payment.status === "EXPIRED" || payment.status === "FAILED") {
        stopPolling();
        message("Invoice tidak lagi aktif. Kamu bisa membuat donasi baru.", "error");
      }
      return payment;
    } catch (error) {
      message(error.message, "error");
      return null;
    }
  }
  async function createDonation(event) {
    event.preventDefault();
    if (!currentAccess?.authenticated) {
      $("#authGate").classList.add("show");
      return;
    }
    if (!currentAccess.paymentEnabled) {
      $("#paymentGate").classList.add("show");
      return;
    }
    const amount = Number($("#amount").value);
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 9999000) {
      return message("Masukkan nominal Rupiah dari Rp1 sampai Rp9.999.000.", "error");
    }
    const button = $("#createButton");
    button.disabled = true;
    button.textContent = "Membuat invoice...";
    message("", "");
    try {
      const key = crypto.randomUUID().replace(/-/g, "");
      const response = await fetch("/api/checkout/create", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key },
        body: JSON.stringify({ amount, idempotency_key: key })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ok) throw new Error(data.error || "Invoice belum berhasil dibuat.");
      activeOrder = data.orderId;
      history.replaceState({}, "", "/donate.html?order=" + encodeURIComponent(activeOrder));
      showInvoice(data);
      message("Invoice siap. Selesaikan pembayaran dan halaman ini akan memeriksa statusnya otomatis.", "success");
      const checked = await paymentStatus(activeOrder);
      stopPolling();
      if (checked?.status === "PENDING") pollTimer = setInterval(() => paymentStatus(activeOrder), 5000);
    } catch (error) {
      message(error.message, "error");
    } finally {
      button.disabled = !currentAccess?.paymentEnabled;
      button.textContent = "Lanjut ke pembayaran QRIS";
    }
  }

  $("#donationForm").addEventListener("submit", createDonation);
  (async () => {
    await loadAccess();
    const order = new URLSearchParams(location.search).get("order");
    if (order && currentAccess?.authenticated) {
      activeOrder = order;
      const payment = await paymentStatus(order);
      if (payment?.status === "PENDING") pollTimer = setInterval(() => paymentStatus(activeOrder), 5000);
    }
  })();
})();
