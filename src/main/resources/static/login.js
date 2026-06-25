const refs = {};

document.addEventListener("DOMContentLoaded", () => {
    cacheRefs();
    bindEvents();
    restoreSession();
    handleOauthStatus();
    loadProviderAvailability();
});

function cacheRefs() {
    refs.identityTitle = document.getElementById("identityTitle");
    refs.identityHint = document.getElementById("identityHint");
    refs.loginForm = document.getElementById("loginForm");
    refs.registerForm = document.getElementById("registerForm");
    refs.loginUsername = document.getElementById("loginUsername");
    refs.loginPassword = document.getElementById("loginPassword");
    refs.registerRole = document.getElementById("registerRole");
    refs.registerUsername = document.getElementById("registerUsername");
    refs.registerFirstName = document.getElementById("registerFirstName");
    refs.registerLastName = document.getElementById("registerLastName");
    refs.registerEmail = document.getElementById("registerEmail");
    refs.registerPassword = document.getElementById("registerPassword");
    refs.registerPhone = document.getElementById("registerPhone");
    refs.loginMessage = document.getElementById("loginMessage");
    refs.registerMessage = document.getElementById("registerMessage");
    refs.oauthMessage = document.getElementById("oauthMessage");
    refs.googleLoginButton = document.getElementById("googleLoginButton");
}

function bindEvents() {
    refs.loginForm.addEventListener("submit", handleLogin);
    refs.registerForm.addEventListener("submit", handleRegister);
}

async function restoreSession() {
    try {
        const user = await apiFetch("/user/me");
        refs.identityTitle.textContent = `${user.firstName} ${user.lastName}`;
        refs.identityHint.textContent = `Активна сесія користувача з роллю ${getRoleLabel(user.role)}. Можна перейти на головну сторінку для подальшої роботи.`;
        showFeedback(refs.loginMessage, "Сеанс уже активний.", "success");
    } catch {
        renderGuest();
    }
}

async function loadProviderAvailability() {
    try {
        const providers = await apiFetch("/auth/providers");
        if (!providers.googleEnabled && refs.googleLoginButton) {
            refs.googleLoginButton.classList.add("disabled");
            refs.googleLoginButton.setAttribute("aria-disabled", "true");
            refs.googleLoginButton.addEventListener("click", preventDisabledGoogleLogin);
            showFeedback(refs.oauthMessage, "Вхід через Google ще не налаштований у середовищі застосунку.", "error");
        }
    } catch {
        // Keep the page usable even if this optional check fails.
    }
}

function preventDisabledGoogleLogin(event) {
    event.preventDefault();
}

function handleOauthStatus() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("oauth") === "error") {
        showFeedback(refs.oauthMessage, "Не вдалося завершити вхід через Google.", "error");
    }
}

function renderGuest() {
    refs.identityTitle.textContent = "Гість";
    refs.identityHint.textContent = "Увійди або створи акаунт, щоб працювати з бронюваннями, готелями та звітами.";
}

async function handleLogin(event) {
    event.preventDefault();
    try {
        const user = await apiFetch("/auth/login", {
            method: "POST",
            body: {
                username: refs.loginUsername.value.trim(),
                password: refs.loginPassword.value
            }
        });
        refs.identityTitle.textContent = `${user.firstName} ${user.lastName}`;
        refs.identityHint.textContent = `Авторизація успішна. Роль користувача: ${getRoleLabel(user.role)}. Зараз буде відкрито головну сторінку.`;
        showFeedback(refs.loginMessage, "Вхід виконано успішно.", "success");
        setTimeout(() => {
            window.location.href = "/";
        }, 500);
    } catch (error) {
        showFeedback(refs.loginMessage, error.message, "error");
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const payload = {
        username: refs.registerUsername.value.trim(),
        firstName: refs.registerFirstName.value.trim(),
        lastName: refs.registerLastName.value.trim(),
        email: refs.registerEmail.value.trim(),
        password: refs.registerPassword.value,
        phone: refs.registerPhone.value.trim()
    };
    const role = refs.registerRole.value;
    const endpoint = role === "HOTEL_OWNER" ? "/user/owner" : "/user/";

    try {
        await apiFetch(endpoint, {
            method: "POST",
            body: payload
        });

        showFeedback(refs.registerMessage, "Обліковий запис створено. Виконується автоматичний вхід.", "success");
        const user = await apiFetch("/auth/login", {
            method: "POST",
            body: {
                username: payload.username,
                password: payload.password
            }
        });
        refs.identityTitle.textContent = `${user.firstName} ${user.lastName}`;
        refs.identityHint.textContent = `Реєстрація виконана успішно. Роль користувача: ${getRoleLabel(user.role)}. Зараз буде відкрито головну сторінку.`;
        refs.registerForm.reset();
        setTimeout(() => {
            window.location.href = "/";
        }, 700);
    } catch (error) {
        showFeedback(refs.registerMessage, error.message, "error");
    }
}

async function apiFetch(path, options = {}) {
    const headers = {
        Accept: "application/json"
    };

    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(path, {
        method: options.method || "GET",
        headers,
        credentials: "include",
        body: options.body ? JSON.stringify(options.body) : undefined
    });
    const text = await response.text();
    const payload = tryParseJson(text);
    if (!response.ok) {
        throw new Error(payload?.message || payload?.error || text || `HTTP ${response.status}`);
    }
    return payload;
}

function getRoleLabel(role) {
    if (role === "HOTEL_OWNER") {
        return "Менеджер готелю";
    }
    if (role === "ADMIN") {
        return "Адміністратор";
    }
    if (role === "CLIENT") {
        return "Клієнт";
    }
    return role;
}

function showFeedback(element, message, type = "") {
    element.textContent = message || "";
    element.classList.remove("success", "error");
    if (type) {
        element.classList.add(type);
    }
}

function tryParseJson(text) {
    if (!text) {
        return null;
    }
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}
