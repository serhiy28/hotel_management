const state = {
    user: null
};

const refs = {};

document.addEventListener("DOMContentLoaded", () => {
    cacheRefs();
    bindEvents();
    restoreSession();
});

function cacheRefs() {
    refs.auditIdentityTitle = document.getElementById("auditIdentityTitle");
    refs.auditIdentityHint = document.getElementById("auditIdentityHint");
    refs.loadMyAuditButton = document.getElementById("loadMyAuditButton");
    refs.loadAllAuditButton = document.getElementById("loadAllAuditButton");
    refs.auditMessage = document.getElementById("auditMessage");
    refs.auditTimeline = document.getElementById("auditTimeline");
}

function bindEvents() {
    refs.loadMyAuditButton.addEventListener("click", loadMyAudit);
    refs.loadAllAuditButton.addEventListener("click", loadAllAudit);
}

async function restoreSession() {
    try {
        state.user = await apiFetch("/user/me");
        refs.auditIdentityTitle.textContent = `${state.user.firstName} ${state.user.lastName}`;
        refs.auditIdentityHint.textContent = `Роль користувача: ${getRoleLabel(state.user.role)}. На цій сторінці відображається журнал дій, доступний для поточної сесії.`;
        refs.loadAllAuditButton.classList.toggle("hidden", state.user.role !== "ADMIN");
        await loadMyAudit();
    } catch (error) {
        renderGuest();
        showFeedback(refs.auditMessage, error.message, "error");
    }
}

function renderGuest() {
    refs.auditIdentityTitle.textContent = "Гість";
    refs.auditIdentityHint.textContent = "Щоб побачити журнал дій, спочатку увійди в систему.";
    refs.loadAllAuditButton.classList.add("hidden");
    refs.auditTimeline.innerHTML = `<article class="timeline-item"><strong>Активна сесія відсутня</strong><p>Перейдіть на сторінку входу, щоб отримати доступ до журналу аудиту.</p></article>`;
}

async function loadMyAudit() {
    if (!state.user) {
        showFeedback(refs.auditMessage, "Спочатку увійди в систему.", "error");
        return;
    }

    try {
        const logs = await apiFetch(`/audit/user/${state.user.id}`);
        renderAuditTimeline(logs);
        showFeedback(refs.auditMessage, "Відображено персональний журнал дій.", "success");
    } catch (error) {
        showFeedback(refs.auditMessage, error.message, "error");
    }
}

async function loadAllAudit() {
    if (!state.user || state.user.role !== "ADMIN") {
        showFeedback(refs.auditMessage, "Повний аудит доступний лише адміністратору.", "error");
        return;
    }

    try {
        const logs = await apiFetch("/audit/");
        renderAuditTimeline(logs);
        showFeedback(refs.auditMessage, "Відображено повний журнал аудиту.", "success");
    } catch (error) {
        showFeedback(refs.auditMessage, error.message, "error");
    }
}

function renderAuditTimeline(logs) {
    if (!Array.isArray(logs) || !logs.length) {
        refs.auditTimeline.innerHTML = `<article class="timeline-item"><strong>Записи відсутні</strong><p>Коли в системі з'являться події, вони будуть відображені в цьому розділі.</p></article>`;
        return;
    }

    refs.auditTimeline.innerHTML = logs.map((log) => `
        <article class="timeline-item">
            <div class="entity-meta">
                <span class="pill">${escapeHtml(log.action || "ACTION")}</span>
                <span class="pill">${escapeHtml(log.entityName || "ENTITY")}</span>
                ${log.userId ? `<span class="pill">User #${log.userId}</span>` : ""}
            </div>
            <h3>${escapeHtml(log.entityName || "System event")} #${log.entityId ?? "-"}</h3>
            <p>${escapeHtml(log.details || "Без деталей")}</p>
            <small>${formatDateTime(log.createdAt)}</small>
        </article>
    `).join("");
}

async function apiFetch(path) {
    const response = await fetch(path, {
        credentials: "include",
        headers: {
            Accept: "application/json"
        }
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

function formatDateTime(value) {
    return new Date(value).toLocaleString("uk-UA");
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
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
