    const $ = (selector) => document.querySelector(selector);
    const forms = ["loginForm","registerForm","forgotForm","resetForm"];
    let resetToken = "";
    let verifyToken = "";
    const requestedNext = new URLSearchParams(location.search).get("next") || "";
    const pendingNextKey = "bskd_auth_pending_next";

    // Only return to a same-origin destination. Never send an authenticated
    // visitor back to the login route itself, which would create a redirect loop.
    function normalizeSafeNext(value) {
      if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "";
      try {
        const target = new URL(value, location.origin);
        if (target.origin !== location.origin) return "";
        if (["/account", "/account/", "/account.html"].includes(target.pathname)) return "";
        if (target.pathname === "/api/auth" || target.pathname.startsWith("/api/auth/")) return "";
        return target.pathname + target.search + target.hash;
      } catch {
        return "";
      }
    }

    let safeNext = normalizeSafeNext(requestedNext);
    try {
      if (requestedNext) {
        if (safeNext) {
          localStorage.setItem(pendingNextKey, JSON.stringify({
            path: safeNext,
            expiresAt: Date.now() + 2 * 60 * 60 * 1000
          }));
        } else {
          // Discard stale or recursive login destinations from earlier visits.
          localStorage.removeItem(pendingNextKey);
        }
      } else {
        const pending = JSON.parse(localStorage.getItem(pendingNextKey) || "null");
        const pendingPath = pending && pending.expiresAt > Date.now()
          ? normalizeSafeNext(pending.path)
          : "";
        if (pendingPath) {
          safeNext = pendingPath;
        } else {
          localStorage.removeItem(pendingNextKey);
        }
      }
    } catch {
      safeNext = "";
    }

    function setMessage(message, type) {
      const el = $("#message");
      el.textContent = message || "";
      el.className = "message" + (message ? " show" : "") + (type ? " " + type : "");
    }

    function showMode(mode) {
      $("#authForms").classList.remove("hidden");
      $("#signedIn").classList.add("hidden");
      for (const id of forms) $("#" + id).classList.toggle("hidden", id !== mode);
      $("#tabs").classList.toggle("hidden", mode === "forgotForm" || mode === "resetForm");
      $("#loginTab").classList.toggle("active", mode === "loginForm");
      $("#registerTab").classList.toggle("active", mode === "registerForm");
      $("#heading").textContent = mode === "registerForm" ? "Buat akun baru" :
        mode === "forgotForm" ? "Lupa password" :
        mode === "resetForm" ? "Atur password baru" : "Selamat datang kembali";
      $("#subtitle").textContent = mode === "registerForm" ? "Daftar menggunakan email dan password." :
        mode === "forgotForm" ? "Kami akan mengirim link reset ke email kamu." :
        mode === "resetForm" ? "Pilih password baru untuk akunmu." :
        "Masuk ke akun Belajar SKD 2026.";
      setMessage("", "");
    }

    async function api(path, body) {
      const response = await fetch(path, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Permintaan belum berhasil. Coba lagi.");
      return data;
    }

    function setBusy(form, busy) {
      const button = form.querySelector('button[type="submit"]');
      if (!button) return;
      button.disabled = busy;
      button.dataset.originalText ||= button.textContent;
      button.textContent = busy ? "Memproses..." : button.dataset.originalText;
    }

    async function submitForm(form, action, payload, successMessage) {
      setBusy(form, true);
      setMessage("", "");
      try {
        const result = await api(action, payload);
        setMessage(result.message || successMessage, "success");
        return result;
      } catch (error) {
        setMessage(error.message, "error");
        return null;
      } finally {
        setBusy(form, false);
      }
    }

    $("#loginTab").addEventListener("click", () => showMode("loginForm"));
    $("#registerTab").addEventListener("click", () => showMode("registerForm"));
    $("#forgotLink").addEventListener("click", () => {
      $("#forgotEmail").value = $("#loginEmail").value;
      showMode("forgotForm");
    });
    $("#resendLink").addEventListener("click", async () => {
      const email = $("#loginEmail").value.trim();
      if (!email) return setMessage("Isi email dulu, lalu klik kirim ulang verifikasi.", "error");
      await submitForm($("#loginForm"), "/api/auth/resend-verification", { email },
        "Kalau akun belum terverifikasi, link baru akan dikirim ke inbox.");
    });
    $("#backToLogin1").addEventListener("click", () => showMode("loginForm"));

    $("#loginForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      const result = await submitForm(event.currentTarget, "/api/auth/login", {
        email: $("#loginEmail").value.trim(),
        password: $("#loginPassword").value
      }, "Login berhasil.");
      if (result?.ok) await loadSession();
      else if (result?.code === "EMAIL_NOT_VERIFIED") setMessage(result.error, "error");
    });

    $("#registerForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      if (Array.from($("#registerPassword").value.normalize("NFKC")).length < 15) {
        return setMessage("Password minimal 15 karakter. Kamu bisa memakai frasa sandi yang mudah diingat.", "error");
      }
      const result = await submitForm(event.currentTarget, "/api/auth/register", {
        display_name: $("#registerName").value.trim(),
        email: $("#registerEmail").value.trim(),
        password: $("#registerPassword").value
      }, "Cek email untuk verifikasi akun.");
      if (result?.ok) event.currentTarget.reset();
    });

    $("#forgotForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      await submitForm(event.currentTarget, "/api/auth/forgot-password", {
        email: $("#forgotEmail").value.trim()
      }, "Kalau email terdaftar, link reset akan dikirim ke inbox.");
    });

    $("#resetForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      const password = $("#newPassword").value;
      if (Array.from(password.normalize("NFKC")).length < 15) return setMessage("Password minimal 15 karakter.", "error");
      if (password !== $("#confirmPassword").value) return setMessage("Konfirmasi password belum sama.", "error");
      const result = await submitForm(event.currentTarget, "/api/auth/reset-password", {
        token: resetToken,
        password
      }, "Password berhasil diganti. Silakan login.");
      if (result?.ok) {
        resetToken = "";
        history.replaceState({}, "", "/account.html");
        showMode("loginForm");
      }
    });

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json();
        if (!result.ok || !result.user) return;
        $("#authForms").classList.add("hidden");
        $("#signedIn").classList.remove("hidden");
        $("#userEmail").textContent = result.user.email;
        $("#userName").textContent = result.user.displayName || "Akun Belajar SKD 2026";
        if (safeNext) {
          try { localStorage.removeItem(pendingNextKey); } catch {}
          location.replace(safeNext);
        }
      } catch {}
    }

    $("#logoutButton").addEventListener("click", async () => {
      try {
        const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        if (!response.ok) throw new Error("Server belum berhasil mencabut sesi.");
        $("#signedIn").classList.add("hidden");
        $("#authForms").classList.remove("hidden");
        showMode("loginForm");
        setMessage("Kamu sudah keluar dari akun.", "success");
      } catch {
        setMessage("Belum bisa keluar. Coba lagi.", "error");
      }
    });

    async function start() {
      const queryParams = new URLSearchParams(location.search);
      const hashParams = new URLSearchParams(location.hash.startsWith("#") ? location.hash.slice(1) : "");
      // New links use fragments so tokens are not sent in HTTP requests or referrers.
      // Query parsing remains for email links sent before this rollout.
      verifyToken = hashParams.get("verify") || queryParams.get("verify") || "";
      resetToken = hashParams.get("reset") || queryParams.get("reset") || "";
      if (verifyToken) {
        history.replaceState({}, "", "/account.html");
        showMode("loginForm");
        setMessage("Sedang memverifikasi email...", "");
        try {
          const result = await api("/api/auth/verify-email", { token: verifyToken });
          setMessage(result.message || "Email berhasil diverifikasi. Silakan login.", "success");
        } catch (error) {
          setMessage(error.message, "error");
        }
        verifyToken = "";
      } else if (resetToken) {
        // Remove the one-time reset secret from the address bar and browser
        // history before the user interacts with the password form.
        history.replaceState({}, "", "/account.html");
        showMode("resetForm");
        setMessage("Link reset aktif. Buat password baru.", "success");
      } else {
        showMode("loginForm");
        await loadSession();
      }
    }

    start();
