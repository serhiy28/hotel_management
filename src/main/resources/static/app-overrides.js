function renderHotelSearchResults(hotels) {
    if (!hotels.length) {
        refs.searchResults.innerHTML = `<article class="entity-card"><h3>Нічого не знайдено</h3><p>Спробуйте змінити країну, місто, рейтинг або назву готелю.</p></article>`;
        refs.selectedHotelSection.classList.add("hidden");
        refs.selectedHotelMeta.innerHTML = "";
        return;
    }

    refs.searchResults.innerHTML = hotels.map((hotel) => {
        const cityName = getCityName(hotel.cityId);
        const countryName = getCountryName(getCityCountryId(hotel.cityId));
        const minPriceText = hotel.minAvailablePrice != null
            ? `${formatMoney(hotel.minAvailablePrice)} за ніч`
            : "Ціни не вказані";

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="pill">${"★".repeat(Math.max(hotel.stars, 1))}</span>
                    <span class="pill">${escapeHtml(cityName)}</span>
                    <span class="pill">${escapeHtml(countryName)}</span>
                </div>
                <h3>${escapeHtml(hotel.name)}</h3>
                <p>${escapeHtml(hotel.address || "Адреса не вказана")}</p>
                <p>Усього номерів: <strong>${hotel.totalRooms}</strong>. Активних номерів у системі: <strong>${hotel.availableRooms}</strong>.</p>
                <p>Мінімальна ціна номера: <strong>${escapeHtml(minPriceText)}</strong></p>
                <div class="card-actions">
                    <a class="accent-link" href="/hotel.html?hotelId=${hotel.id}">Переглянути номери цього готелю</a>
                </div>
            </article>
        `;
    }).join("");
}

var BOUND_CARD_GRID_PAGE_SIZE = window.BOUND_CARD_GRID_PAGE_SIZE || 10; window.BOUND_CARD_GRID_PAGE_SIZE = BOUND_CARD_GRID_PAGE_SIZE;
state.boundCardGridPages = state.boundCardGridPages || {};

function renderLegacyBoundCardGridPagination(grid, key) {
    if (!grid || !key) {
        return;
    }

    grid.dataset.manualPagination = "true";
    grid.dataset.paginationKey = key;

    const cards = Array.from(grid.children).filter((child) => child.classList?.contains("entity-card"));
    const controlsId = `${key}Pagination`;
    let controls = document.getElementById(controlsId);

    if (!cards.length) {
        if (controls) {
            controls.remove();
        }
        state.boundCardGridPages[key] = 1;
        return;
    }

    const totalPages = Math.ceil(cards.length / BOUND_CARD_GRID_PAGE_SIZE);
    const currentPage = Math.min(
        Math.max(Number(state.boundCardGridPages[key] || 1), 1),
        totalPages
    );
    state.boundCardGridPages[key] = currentPage;

    const startIndex = (currentPage - 1) * BOUND_CARD_GRID_PAGE_SIZE;
    const endIndex = startIndex + BOUND_CARD_GRID_PAGE_SIZE;

    cards.forEach((card, index) => {
        card.hidden = index < startIndex || index >= endIndex;
    });

    if (totalPages <= 1) {
        if (controls) {
            controls.remove();
        }
        return;
    }

    if (!controls) {
        controls = document.createElement("div");
        controls.id = controlsId;
        controls.className = "pagination-controls";
        grid.insertAdjacentElement("afterend", controls);
    }

    controls.innerHTML = `
        <span class="pagination-summary">Сторінка ${currentPage} із ${totalPages}</span>
        <div class="pagination-pages">
            <button class="pagination-button" type="button" data-bound-pagination-key="${key}" data-bound-pagination-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>Назад</button>
            ${Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;
                return `
                    <button class="pagination-button ${page === currentPage ? "active" : ""}" type="button" data-bound-pagination-key="${key}" data-bound-pagination-page="${page}">
                        ${page}
                    </button>
                `;
            }).join("")}
            <button class="pagination-button" type="button" data-bound-pagination-key="${key}" data-bound-pagination-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Далі</button>
        </div>
    `;

    controls.querySelectorAll("[data-bound-pagination-key][data-bound-pagination-page]").forEach((button) => {
        button.addEventListener("click", () => {
            const requestedKey = button.dataset.boundPaginationKey;
            const requestedPage = Number(button.dataset.boundPaginationPage);
            if (!requestedKey || !Number.isFinite(requestedPage) || requestedPage < 1) {
                return;
            }

            state.boundCardGridPages[requestedKey] = requestedPage;
            const targetGrid = document.querySelector(`.card-grid[data-pagination-key="${requestedKey}"]`);
            if (targetGrid) {
                renderBoundCardGridPagination(targetGrid, requestedKey);
                targetGrid.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });
}

function renderHotelSearchCardsBound(hotels) {
    return hotels.map((hotel) => {
        const cityName = getCityName(hotel.cityId);
        const countryName = getCountryName(getCityCountryId(hotel.cityId));
        const minPriceText = hotel.minAvailablePrice != null
            ? `${formatMoney(hotel.minAvailablePrice)} за ніч`
            : "Ціни не вказані";

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="pill">${"★".repeat(Math.max(hotel.stars, 1))}</span>
                    <span class="pill">${escapeHtml(cityName)}</span>
                    <span class="pill">${escapeHtml(countryName)}</span>
                </div>
                <h3>${escapeHtml(hotel.name)}</h3>
                <p>${escapeHtml(hotel.address || "Адреса не вказана")}</p>
                <p>Усього номерів: <strong>${hotel.totalRooms}</strong>. Активних номерів у системі: <strong>${hotel.availableRooms}</strong>.</p>
                <p>Мінімальна ціна номера: <strong>${escapeHtml(minPriceText)}</strong></p>
                <div class="card-actions">
                    <a class="accent-link" href="/hotel.html?hotelId=${hotel.id}">Переглянути номери цього готелю</a>
                </div>
            </article>
        `;
    }).join("");
}

renderHotelSearchResults = function (hotels) {
    const normalizedHotels = Array.isArray(hotels) ? hotels : [];
    refs.searchResults.dataset.manualPagination = "true";
    refs.searchResults.dataset.paginationKey = "searchResults";
    state.boundCardGridPages.searchResults = 1;

    const oldSearchControls = document.getElementById("searchResultsPagination");
    if (oldSearchControls) {
        oldSearchControls.remove();
    }

    if (!normalizedHotels.length) {
        refs.searchResults.innerHTML = `<article class="entity-card"><h3>Нічого не знайдено</h3><p>Спробуйте змінити країну, місто, рейтинг або назву готелю.</p></article>`;
        renderBoundCardGridPagination(refs.searchResults, "searchResults");
        refs.selectedHotelSection.classList.add("hidden");
        refs.selectedHotelMeta.innerHTML = "";
        renderSearchHotelMap([]);
        return;
    }

    refs.searchResults.innerHTML = renderHotelSearchCardsBound(normalizedHotels);
    renderBoundCardGridPagination(refs.searchResults, "searchResults");
    renderSearchHotelMap(resolveHotelsForSearchMap(normalizedHotels));
};

if (typeof renderBookings === "function") {
    const originalRenderBookingsBound = renderBookings;
    renderBookings = function (...args) {
        const result = originalRenderBookingsBound.apply(this, args);
        renderBoundCardGridPagination(refs.bookingList, "bookingList");
        return result;
    };
}

if (typeof renderManagerHotels === "function") {
    const originalRenderManagerHotelsBound = renderManagerHotels;
    renderManagerHotels = function (...args) {
        const result = originalRenderManagerHotelsBound.apply(this, args);
        renderBoundCardGridPagination(refs.managerHotelsList, "managerHotelsList");
        return result;
    };
}

if (typeof renderManagedBookings === "function") {
    const originalRenderManagedBookingsBound = renderManagedBookings;
    renderManagedBookings = function (...args) {
        const result = originalRenderManagedBookingsBound.apply(this, args);
        renderBoundCardGridPagination(refs.managedBookingList, "managedBookingList");
        return result;
    };
}

if (typeof renderUserManagement === "function") {
    const originalRenderUserManagementBound = renderUserManagement;
    renderUserManagement = function (...args) {
        const result = originalRenderUserManagementBound.apply(this, args);
        renderBoundCardGridPagination(refs.userManagementList, "userManagementList");
        return result;
    };
}

if (typeof renderReportHotels === "function") {
    const originalRenderReportHotelsBound = renderReportHotels;
    renderReportHotels = function (...args) {
        const result = originalRenderReportHotelsBound.apply(this, args);
        renderBoundCardGridPagination(refs.reportHotels, "reportHotels");
        return result;
    };
}

if (typeof renderHotelManagerAssignments === "function") {
    const originalRenderHotelManagerAssignmentsBound = renderHotelManagerAssignments;
    renderHotelManagerAssignments = function (...args) {
        const result = originalRenderHotelManagerAssignmentsBound.apply(this, args);
        renderBoundCardGridPagination(refs.hotelManagerAssignmentList, "hotelManagerAssignmentList");
        return result;
    };
}

if (typeof renderSelectedHotelRooms === "function") {
    const originalRenderSelectedHotelRoomsBound = renderSelectedHotelRooms;
    renderSelectedHotelRooms = async function (...args) {
        const result = await originalRenderSelectedHotelRoomsBound.apply(this, args);
        renderBoundCardGridPagination(refs.selectedHotelRooms, "selectedHotelRooms");
        return result;
    };
}

state.cardGridPagination = state.cardGridPagination || {};

const CARD_GRID_PAGE_SIZE = 10;
let cardGridPaginationObserver = null;
let cardGridPaginationRefreshTimer = null;
let cardGridPaginationBound = false;

function scheduleCardGridPaginationRefresh() {
    if (cardGridPaginationRefreshTimer) {
        window.clearTimeout(cardGridPaginationRefreshTimer);
    }
    cardGridPaginationRefreshTimer = window.setTimeout(() => {
        refreshAllCardGridPaginations();
    }, 0);
}

function refreshAllCardGridPaginations() {
    document.querySelectorAll(".card-grid").forEach((grid, index) => {
        applyCardGridPagination(grid, index);
    });
}

function applyCardGridPagination(grid, index) {
    if (!grid) {
        return;
    }

    if (grid.dataset.manualPagination === "true") {
        const paginationKey = grid.dataset.paginationKey || grid.id || `card-grid-${index}`;
        const controls = document.getElementById(`${paginationKey}Pagination`);
        if (controls) {
            controls.remove();
        }
        return;
    }

    const cards = Array.from(grid.children).filter((child) => child.classList?.contains("entity-card"));
    const paginationKey = grid.id || grid.dataset.paginationKey || `card-grid-${index}`;
    grid.dataset.paginationKey = paginationKey;

    const controlsId = `${paginationKey}Pagination`;
    let controls = document.getElementById(controlsId);

    if (!cards.length) {
        cards.forEach((card) => {
            card.hidden = false;
        });
        if (controls) {
            controls.remove();
        }
        delete state.cardGridPagination[paginationKey];
        return;
    }

    const totalPages = Math.ceil(cards.length / CARD_GRID_PAGE_SIZE);
    const previousCount = Number(grid.dataset.paginationCount || 0);
    if (previousCount !== cards.length) {
        state.cardGridPagination[paginationKey] = 1;
    }
    grid.dataset.paginationCount = String(cards.length);

    const currentPage = Math.min(
        Math.max(Number(state.cardGridPagination[paginationKey] || 1), 1),
        totalPages
    );
    state.cardGridPagination[paginationKey] = currentPage;

    const startIndex = (currentPage - 1) * CARD_GRID_PAGE_SIZE;
    const endIndex = startIndex + CARD_GRID_PAGE_SIZE;

    cards.forEach((card, cardIndex) => {
        card.hidden = cardIndex < startIndex || cardIndex >= endIndex;
    });

    if (totalPages <= 1) {
        if (controls) {
            controls.remove();
        }
        return;
    }

    if (!controls) {
        controls = document.createElement("div");
        controls.id = controlsId;
        controls.className = "pagination-controls";
        controls.dataset.paginationFor = paginationKey;
        grid.insertAdjacentElement("afterend", controls);
    }

    controls.innerHTML = `
        <span class="pagination-summary">Сторінка ${currentPage} із ${totalPages}</span>
        <div class="pagination-pages">
            <button class="pagination-button" type="button" data-pagination-target="${paginationKey}" data-pagination-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>Назад</button>
            ${buildPaginationPageButtons(paginationKey, currentPage, totalPages)}
            <button class="pagination-button" type="button" data-pagination-target="${paginationKey}" data-pagination-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Далі</button>
        </div>
    `;
    bindCardGridPaginationButtons(controls);
}

function buildPaginationPageButtons(paginationKey, currentPage, totalPages) {
    return Array.from({ length: totalPages }, (_, index) => {
        const page = index + 1;
        return `
            <button class="pagination-button ${page === currentPage ? "active" : ""}" type="button" data-pagination-target="${paginationKey}" data-pagination-page="${page}">
                ${page}
            </button>
        `;
    }).join("");
}

function bindCardGridPaginationButtons(container) {
    if (!container) {
        return;
    }

    container.querySelectorAll("[data-pagination-target][data-pagination-page]").forEach((button) => {
        button.addEventListener("click", () => {
            const targetKey = button.dataset.paginationTarget;
            const requestedPage = Number(button.dataset.paginationPage);
            if (!targetKey || !Number.isFinite(requestedPage) || requestedPage < 1) {
                return;
            }

            state.cardGridPagination[targetKey] = requestedPage;
            const grid = document.querySelector(`.card-grid[data-pagination-key="${targetKey}"]`);
            if (grid) {
                applyCardGridPagination(grid, 0);
                grid.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });
}

function setupCardGridPagination() {
    if (cardGridPaginationBound) {
        scheduleCardGridPaginationRefresh();
        return;
    }

    cardGridPaginationBound = true;
    cardGridPaginationObserver = new MutationObserver(() => {
        scheduleCardGridPaginationRefresh();
    });
    cardGridPaginationObserver.observe(document.body, {
        childList: true,
        subtree: true
    });
    scheduleCardGridPaginationRefresh();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupCardGridPagination);
} else {
    setupCardGridPagination();
}

function getRoomBookingActionLabel(room, availableRoomIds) {
    if (!["CLIENT", "ADMIN"].includes(getRole())) {
        return "Бронювання доступне після входу";
    }
    if (!hasStayDatesSelected()) {
        if (!room.isAvailable) {
            return "Номер тимчасово недоступний";
        }
        return "Оберіть дати для бронювання";
    }
    if (!availableRoomIds.has(room.id)) {
        return "Недоступний на обрані дати";
    }
    return "Забронювати цей номер";
}

function resolveRoomAvailabilityLabel(room, availableRoomIds) {
    if (!hasStayDatesSelected()) {
        if (!room.isAvailable) {
            return "Тимчасово недоступний";
        }
        return availableRoomIds.has(room.id) ? "Активний номер" : "Не відповідає фільтру";
    }
    if (availableRoomIds.has(room.id)) {
        return "Вільний на обрані дати";
    }
    return "Недоступний на обрані дати";
}

function resolveRoomAvailabilityClass(room, availableRoomIds) {
    if (!hasStayDatesSelected() && !room.isAvailable) {
        return "cancelled";
    }
    return availableRoomIds.has(room.id) ? "confirmed" : "pending";
}

state.walletTransactions = state.walletTransactions || [];

document.addEventListener("DOMContentLoaded", () => {
    ensureWalletTransactionSection();
    ensureBulkRoomImportSection();
    ensureAdminHotelManagerAssignmentSection();
    ensureAdminHotelOwnerSelect();
    ensureSearchMapSection();
});

bootstrap = async function () {
    try {
        await loadCountries();
        await loadHotels();
        renderCountryOptions();
        populateOwnerCityOptions();
        await restoreSession();
        renderSearchHotelMap(resolveHotelsForSearchMap(state.hotels || []));
    } catch (error) {
        showFeedback(refs.searchMessage, error.message, "error");
    }
};

function ensureWalletTransactionSection() {
    if (document.getElementById("walletTransactionSection")) {
        refs.walletTransactionSection = document.getElementById("walletTransactionSection");
        refs.walletTransactionList = document.getElementById("walletTransactionList");
        refs.walletTransactionMessage = document.getElementById("walletTransactionMessage");
        return;
    }

    const profileWorkspace = document.getElementById("profileWorkspace");
    if (!profileWorkspace) {
        return;
    }

    const section = document.createElement("div");
    section.id = "walletTransactionSection";
    section.className = "stack-form";
    section.innerHTML = `
        <h3>Історія фінансових операцій</h3>
        <p class="section-note">У цьому блоці зберігаються всі поповнення балансу, оплати бронювань і повернення коштів.</p>
        <p id="walletTransactionMessage" class="feedback"></p>
        <div id="walletTransactionList" class="timeline"></div>
    `;

    profileWorkspace.appendChild(section);
    refs.walletTransactionSection = section;
    refs.walletTransactionList = document.getElementById("walletTransactionList");
    refs.walletTransactionMessage = document.getElementById("walletTransactionMessage");
}

async function refreshWalletTransactionHistory() {
    ensureWalletTransactionSection();
    if (!state.auth || !state.auth.user || !refs.walletTransactionList) {
        return;
    }

    try {
        const transactions = await apiFetch("/wallet-transaction/me", { auth: true });
        state.walletTransactions = transactions.map(normalizeWalletTransaction);
        renderWalletTransactions();
        showFeedback(refs.walletTransactionMessage, "", "");
    } catch (error) {
        showFeedback(refs.walletTransactionMessage, error.message, "error");
    }
}

var BOUND_CARD_GRID_PAGE_SIZE = window.BOUND_CARD_GRID_PAGE_SIZE || 10; window.BOUND_CARD_GRID_PAGE_SIZE = BOUND_CARD_GRID_PAGE_SIZE;
state.boundCardGridPages = state.boundCardGridPages || {};

function renderBoundCardGridPagination(grid, key) {
    if (!grid) {
        return;
    }

    grid.dataset.manualPagination = "true";
    grid.dataset.paginationKey = key;

    const autoControls = document.getElementById(`${key}Pagination`);
    if (autoControls) {
        autoControls.remove();
    }

    const controlsId = `${key}BoundPagination`;
    let controls = document.getElementById(controlsId);
    const cards = Array.from(grid.children).filter((child) => child.classList?.contains("entity-card"));

    if (!cards.length) {
        if (controls) {
            controls.innerHTML = "";
        }
        return;
    }

    const totalPages = Math.ceil(cards.length / BOUND_CARD_GRID_PAGE_SIZE);
    const currentPage = Math.min(
        Math.max(Number(state.boundCardGridPages[key] || 1), 1),
        Math.max(totalPages, 1)
    );
    state.boundCardGridPages[key] = currentPage;

    const startIndex = (currentPage - 1) * BOUND_CARD_GRID_PAGE_SIZE;
    const endIndex = startIndex + BOUND_CARD_GRID_PAGE_SIZE;
    cards.forEach((card, index) => {
        card.hidden = index < startIndex || index >= endIndex;
    });

    if (!controls) {
        controls = document.createElement("div");
        controls.id = controlsId;
        controls.className = "pagination-controls";
        grid.insertAdjacentElement("afterend", controls);
    }

    if (totalPages <= 1) {
        controls.innerHTML = "";
        return;
    }

    controls.innerHTML = `
        <span class="pagination-summary">Сторінка ${currentPage} із ${totalPages}</span>
        <div class="pagination-pages">
            <button class="pagination-button" type="button" data-bound-grid="${key}" data-bound-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>Назад</button>
            ${Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;
                return `
                    <button class="pagination-button ${page === currentPage ? "active" : ""}" type="button" data-bound-grid="${key}" data-bound-page="${page}">
                        ${page}
                    </button>
                `;
            }).join("")}
            <button class="pagination-button" type="button" data-bound-grid="${key}" data-bound-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Далі</button>
        </div>
    `;

    controls.querySelectorAll("[data-bound-grid][data-bound-page]").forEach((button) => {
        button.addEventListener("click", () => {
            const requestedPage = Number(button.dataset.boundPage);
            if (!Number.isFinite(requestedPage) || requestedPage < 1) {
                return;
            }

            state.boundCardGridPages[key] = requestedPage;
            renderBoundCardGridPagination(grid, key);
            grid.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
}

const originalRenderBookingsForPagination = renderBookings;
legacyRenderBookingsForPagination = function () {
    originalRenderBookingsForPagination();
    renderLegacyBoundCardGridPagination(refs.bookingList, "bookingList");
};

const originalRenderManagerHotelsForPagination = renderManagerHotels;
legacyRenderManagerHotelsForPagination = function () {
    originalRenderManagerHotelsForPagination();
    renderLegacyBoundCardGridPagination(refs.managerHotelsList, "managerHotelsList");
};

const originalRenderManagedBookingsForPagination = renderManagedBookings;
legacyRenderManagedBookingsForPagination = function () {
    originalRenderManagedBookingsForPagination();
    renderLegacyBoundCardGridPagination(refs.managedBookingList, "managedBookingList");
};

const originalRenderUserManagementForPagination = renderUserManagement;
legacyRenderUserManagementForPagination = function () {
    originalRenderUserManagementForPagination();
    renderLegacyBoundCardGridPagination(refs.userManagementList, "userManagementList");
};

const originalRenderReportHotelsForPagination = renderReportHotels;
legacyRenderReportHotelsForPagination = function (hotels) {
    originalRenderReportHotelsForPagination(hotels);
    renderLegacyBoundCardGridPagination(refs.reportHotels, "reportHotels");
};

const originalRenderHotelManagerAssignmentsForPagination = renderHotelManagerAssignments;
legacyRenderHotelManagerAssignmentsForPagination = function () {
    originalRenderHotelManagerAssignmentsForPagination();
    renderLegacyBoundCardGridPagination(refs.hotelManagerAssignmentList, "hotelManagerAssignmentList");
};

const originalRenderSelectedHotelRoomsForPagination = renderSelectedHotelRooms;
legacyRenderSelectedHotelRoomsForPagination = async function (...args) {
    await originalRenderSelectedHotelRoomsForPagination(...args);
    renderLegacyBoundCardGridPagination(refs.selectedHotelRooms, "selectedHotelRooms");
};

if (cardGridPaginationObserver) {
    cardGridPaginationObserver.disconnect();
}
setupCardGridPagination = function () {};
applyCardGridPagination = function () {};

function normalizeWalletTransaction(transaction) {
    return {
        id: Number(transaction.id),
        userId: Number(transaction.userId),
        transactionType: transaction.transactionType,
        amount: Number(transaction.amount || 0),
        balanceAfter: Number(transaction.balanceAfter || 0),
        description: transaction.description || "",
        createdAt: transaction.createdAt
    };
}

function renderWalletTransactions() {
    if (!refs.walletTransactionList) {
        return;
    }

    if (!state.walletTransactions.length) {
        refs.walletTransactionList.innerHTML = `<article class="timeline-item"><strong>Операції відсутні</strong><p>Після поповнення балансу, оплати або повернення коштів тут з'явиться історія руху грошей.</p></article>`;
        return;
    }

    refs.walletTransactionList.innerHTML = state.walletTransactions.map((transaction) => `
        <article class="timeline-item">
            <strong>${escapeHtml(getWalletTransactionLabel(transaction.transactionType))}</strong>
            <p>${escapeHtml(transaction.description || "Без опису операції")}</p>
            <p>Сума: <strong>${formatMoney(transaction.amount)}</strong></p>
            <p>Баланс після операції: <strong>${formatMoney(transaction.balanceAfter)}</strong></p>
            <small>${formatDateTime(transaction.createdAt)}</small>
        </article>
    `).join("");
}

function getWalletTransactionLabel(transactionType) {
    if (transactionType === "TOP_UP") {
        return "Поповнення балансу";
    }
    if (transactionType === "BOOKING_PAYMENT") {
        return "Оплата бронювання";
    }
    if (transactionType === "BOOKING_REFUND") {
        return "Повернення коштів";
    }
    return transactionType;
}

function formatDateTime(value) {
    if (!value) {
        return "Дата не вказана";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return new Intl.DateTimeFormat("uk-UA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(date);
}

const originalRefreshPrivateWorkspaces = refreshPrivateWorkspaces;
refreshPrivateWorkspaces = async function () {
    await originalRefreshPrivateWorkspaces();
    await refreshWalletTransactionHistory();
};

const originalRefreshCurrentUserState = refreshCurrentUserState;
refreshCurrentUserState = async function () {
    await originalRefreshCurrentUserState();
    await refreshWalletTransactionHistory();
};

const originalHandleBalanceTopUp = handleBalanceTopUp;
handleBalanceTopUp = async function (event) {
    await originalHandleBalanceTopUp(event);
    await refreshWalletTransactionHistory();
};

const originalPayBooking = payBooking;
payBooking = async function (bookingId) {
    await originalPayBooking(bookingId);
    await refreshWalletTransactionHistory();
};

restoreSession = async function () {
    try {
        state.auth.user = normalizeUser(await apiFetch("/user/me"));
        renderSession();
        await refreshPrivateWorkspaces();
    } catch (error) {
        state.auth.user = null;
        renderSession();
        renderGuestWorkspaces();
        if (error && !String(error.message || "").includes("Authentication is required")) {
            showFeedback(
                refs.searchMessage,
                `Не вдалося відновити авторизовану сесію: ${error.message}`,
                "error"
            );
        }
    }
};

refreshCurrentUserState = async function () {
    if (!state.auth.user) {
        return;
    }

    state.auth.user = normalizeUser(await apiFetch("/user/me"));
    renderSession();
    fillProfileForm();
    await refreshWalletTransactionHistory();
};

logout = function (silent = false) {
    apiFetch("/auth/logout", { method: "POST" }).catch(() => null).finally(() => {
        state.auth.user = null;
        state.selectedHotelId = null;
        refs.selectedHotelSection.classList.add("hidden");
        refs.selectedHotelRooms.innerHTML = "";
        renderGuestWorkspaces();
        renderSession();
        if (!silent) {
            showFeedback(refs.searchMessage, "Сесію завершено.", "success");
        }
    });
};

renderBookings = function () {
    if (!state.bookings.length) {
        refs.bookingList.innerHTML = `<article class="entity-card"><h3>Бронювання відсутні</h3><p>Після створення першого бронювання воно з'явиться в цьому розділі.</p></article>`;
        return;
    }

    const paymentMap = new Map(state.payments.map((payment) => [payment.bookingId, payment]));
    const reviewMap = new Map(state.reviews.map((review) => [review.bookingId, review]));
    const roomMap = getBookingRoomMap();
    const hotelMap = getBookingHotelMap();

    refs.bookingList.innerHTML = state.bookings.map((booking) => {
        const payment = paymentMap.get(booking.id);
        const review = reviewMap.get(booking.id);
        const room = roomMap.get(booking.roomId);
        const hotel = room ? hotelMap.get(room.hotelId) : null;
        const canReview = !review && booking.status === "CONFIRMED" && new Date(booking.checkOutDate) <= new Date();
        const canCancel = booking.status !== "CANCELLED";
        const currentBalance = Number(state.auth.user?.balance || 0);
        const hasEnoughBalance = currentBalance >= booking.totalPrice;
        const canPay = !payment && booking.status !== "CANCELLED" && hasEnoughBalance;
        const missingAmount = Math.max(booking.totalPrice - currentBalance, 0);
        const hotelLink = room?.hotelId ? `/hotel.html?hotelId=${room.hotelId}` : "";
        const bookingLink = `/booking.html?bookingId=${booking.id}`;

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="status-pill ${booking.status.toLowerCase()}">${booking.status}</span>
                    <span class="pill">Бронювання №${booking.id}</span>
                    <span class="pill">Номер №${escapeHtml(room?.roomNumber || booking.roomId)}</span>
                </div>
                <h3>${escapeHtml(hotel?.name || "Деталі бронювання")}</h3>
                <p>${escapeHtml(getBookingHotelLocation(hotel))}</p>
                <ul class="booking-detail-list">
                    <li>Кімната: <strong>№${escapeHtml(room?.roomNumber || booking.roomId)}</strong></li>
                    <li>Тип номера: <strong>${escapeHtml(room?.roomType || "Не вказано")}</strong></li>
                    <li>Місткість: <strong>${room?.capacity ? `${room.capacity} гостей` : "Не вказано"}</strong></li>
                    <li>Ціна за ніч: <strong>${room ? formatMoney(room.pricePerNight) : "Не вказано"}</strong></li>
                    <li>Період проживання: <strong>${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)}</strong></li>
                </ul>
                <p>Загальна сума: <strong>${formatMoney(booking.totalPrice)}</strong></p>
                <p>Поточний баланс: <strong>${formatMoney(currentBalance)}</strong></p>
                ${payment
                    ? `<p>Оплата: ${escapeHtml(payment.paymentStatus)} · ${escapeHtml(payment.paymentMethod)} · ${formatMoney(payment.amount)}</p>`
                    : `<p>Оплата ще не виконана.${hasEnoughBalance ? "" : ` Для оплати потрібно поповнити баланс щонайменше на ${formatMoney(missingAmount)}.`}</p>`}
                ${review
                    ? `<p>Відгук: ${review.rating}/5 · ${escapeHtml(review.comment || "Без коментаря")}</p>`
                    : `<p>Відгук ще не залишений.</p>`}
                <div class="card-actions">
                    <a class="ghost-link card-link-action" href="${bookingLink}">Сторінка деталей бронювання</a>
                    ${hotelLink ? `<a class="ghost-link card-link-action" href="${hotelLink}">Сторінка готелю</a>` : ""}
                    ${!payment && booking.status !== "CANCELLED"
                        ? `<button class="ghost-button" type="button" data-booking-action="pay" data-booking-id="${booking.id}" ${canPay ? "" : "disabled"}>${hasEnoughBalance ? "Оплатити з балансу" : "Недостатньо коштів"}</button>`
                        : ""}
                    ${canCancel ? `<button class="ghost-button" type="button" data-booking-action="cancel" data-booking-id="${booking.id}">Скасувати бронювання</button>` : ""}
                    ${canReview ? `<button class="ghost-button" type="button" data-booking-action="review" data-booking-id="${booking.id}">Залишити відгук</button>` : ""}
                </div>
            </article>
        `;
    }).join("");
};

apiFetch = async function (path, options = {}) {
    const headers = { Accept: "application/json" };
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
};

const originalNormalizeHotelForMap = normalizeHotel;
normalizeHotel = function (hotel) {
    const normalized = originalNormalizeHotelForMap(hotel);
    normalized.ownerId = hotel.ownerId != null ? Number(hotel.ownerId) : normalized.ownerId ?? null;
    normalized.cityName = hotel.cityName || hotel.city_name || null;
    normalized.countryName = hotel.countryName || hotel.country_name || null;
    normalized.latitude = hotel.latitude != null ? Number(hotel.latitude) : null;
    normalized.longitude = hotel.longitude != null ? Number(hotel.longitude) : null;
    normalized.placeId = hotel.placeId || hotel.place_id || null;
    normalized.mapJavascriptApiUrl = hotel.mapJavascriptApiUrl || null;
    normalized.mapEmbedUrl = hotel.mapEmbedUrl || null;
    normalized.mapExternalUrl = hotel.mapExternalUrl || null;
    return normalized;
};

const originalNormalizeUserForAdminAssignments = normalizeUser;
normalizeUser = function (user) {
    const normalized = originalNormalizeUserForAdminAssignments(user);
    normalized.username = user.username || normalized.username || "";
    return normalized;
};

let searchMapInstance = null;
let searchMapMarkers = [];
let searchMapApiPromise = null;

const originalLoadHotelsForMap = loadHotels;
loadHotels = async function () {
    await originalLoadHotelsForMap();
    ensureSearchMapSection();
    renderSearchHotelMap(resolveHotelsForSearchMap(state.hotels));
};

renderHotelSearchResults = function (hotels) {
    if (!hotels.length) {
        refs.searchResults.innerHTML = `<article class="entity-card"><h3>Нічого не знайдено</h3><p>Спробуйте змінити країну, місто, рейтинг або назву готелю.</p></article>`;
        refs.selectedHotelSection.classList.add("hidden");
        refs.selectedHotelMeta.innerHTML = "";
        renderSearchHotelMap([]);
        return;
    }

    refs.searchResults.innerHTML = hotels.map((hotel) => {
        const cityName = getCityName(hotel.cityId);
        const countryName = getCountryName(getCityCountryId(hotel.cityId));
        const minPriceText = hotel.minAvailablePrice != null
            ? `${formatMoney(hotel.minAvailablePrice)} за ніч`
            : "Ціни не вказані";

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="pill">${"★".repeat(Math.max(hotel.stars, 1))}</span>
                    <span class="pill">${escapeHtml(cityName)}</span>
                    <span class="pill">${escapeHtml(countryName)}</span>
                </div>
                <h3>${escapeHtml(hotel.name)}</h3>
                <p>${escapeHtml(hotel.address || "Адреса не вказана")}</p>
                <p>Усього номерів: <strong>${hotel.totalRooms}</strong>. Активних номерів у системі: <strong>${hotel.availableRooms}</strong>.</p>
                <p>Мінімальна ціна номера: <strong>${escapeHtml(minPriceText)}</strong></p>
                <div class="card-actions">
                    <a class="accent-link" href="/hotel.html?hotelId=${hotel.id}">Переглянути номери цього готелю</a>
                </div>
            </article>
        `;
    }).join("");

    renderSearchHotelMap(resolveHotelsForSearchMap(hotels));
};

const SEARCH_RESULTS_PAGE_SIZE = 10;

function renderSearchResultsPage() {
    const hotels = Array.isArray(state.searchResultHotels) ? state.searchResultHotels : [];
    const totalPages = Math.max(1, Math.ceil(hotels.length / SEARCH_RESULTS_PAGE_SIZE));
    const currentPage = Math.min(Math.max(Number(state.searchResultPage || 1), 1), totalPages);
    state.searchResultPage = currentPage;

    const startIndex = (currentPage - 1) * SEARCH_RESULTS_PAGE_SIZE;
    const visibleHotels = hotels.slice(startIndex, startIndex + SEARCH_RESULTS_PAGE_SIZE);

    refs.searchResults.innerHTML = visibleHotels.map((hotel) => {
        const cityName = getCityName(hotel.cityId);
        const countryName = getCountryName(getCityCountryId(hotel.cityId));
        const minPriceText = hotel.minAvailablePrice != null
            ? `${formatMoney(hotel.minAvailablePrice)} за ніч`
            : "Ціни не вказані";

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="pill">${"★".repeat(Math.max(hotel.stars, 1))}</span>
                    <span class="pill">${escapeHtml(cityName)}</span>
                    <span class="pill">${escapeHtml(countryName)}</span>
                </div>
                <h3>${escapeHtml(hotel.name)}</h3>
                <p>${escapeHtml(hotel.address || "Адреса не вказана")}</p>
                <p>Усього номерів: <strong>${hotel.totalRooms}</strong>. Активних номерів у системі: <strong>${hotel.availableRooms}</strong>.</p>
                <p>Мінімальна ціна номера: <strong>${escapeHtml(minPriceText)}</strong></p>
                <div class="card-actions">
                    <a class="accent-link" href="/hotel.html?hotelId=${hotel.id}">Переглянути номери цього готелю</a>
                </div>
            </article>
        `;
    }).join("");

    renderSearchResultsPagination(hotels);
}

function renderSearchResultsPagination(hotels) {
    let controls = document.getElementById("searchResultsPagination");
    if (!controls) {
        controls = document.createElement("div");
        controls.id = "searchResultsPagination";
        controls.className = "pagination-controls";
        refs.searchResults.insertAdjacentElement("afterend", controls);
    }

    if (!hotels.length) {
        controls.innerHTML = "";
        return;
    }

    const totalPages = Math.ceil(hotels.length / SEARCH_RESULTS_PAGE_SIZE);
    if (totalPages <= 1) {
        controls.innerHTML = "";
        return;
    }

    const currentPage = Math.min(Math.max(Number(state.searchResultPage || 1), 1), totalPages);
    controls.innerHTML = `
        <span class="pagination-summary">Сторінка ${currentPage} із ${totalPages}</span>
        <div class="pagination-pages">
            <button class="pagination-button" type="button" data-search-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>Назад</button>
            ${Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;
                return `
                    <button class="pagination-button ${page === currentPage ? "active" : ""}" type="button" data-search-page="${page}">
                        ${page}
                    </button>
                `;
            }).join("")}
            <button class="pagination-button" type="button" data-search-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Далі</button>
        </div>
    `;

    controls.querySelectorAll("[data-search-page]").forEach((button) => {
        button.addEventListener("click", () => {
            const requestedPage = Number(button.dataset.searchPage);
            if (!Number.isFinite(requestedPage) || requestedPage < 1) {
                return;
            }

            state.searchResultPage = requestedPage;
            renderSearchResultsPage();
            refs.searchResults.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
}

renderHotelSearchResults = function (hotels) {
    state.searchResultHotels = Array.isArray(hotels) ? [...hotels] : [];
    state.searchResultPage = 1;
    refs.searchResults.dataset.manualPagination = "true";

    if (!hotels.length) {
        refs.searchResults.innerHTML = `<article class="entity-card"><h3>Нічого не знайдено</h3><p>Спробуйте змінити країну, місто, рейтинг або назву готелю.</p></article>`;
        renderSearchResultsPagination([]);
        refs.selectedHotelSection.classList.add("hidden");
        refs.selectedHotelMeta.innerHTML = "";
        renderSearchHotelMap([]);
        return;
    }

    renderSearchResultsPage();
    renderSearchHotelMap(resolveHotelsForSearchMap(hotels));
};

function ensureSearchMapSection() {
    if (refs.searchMapSection) {
        return;
    }

    const existingSection = document.getElementById("searchMapSection");
    if (existingSection) {
        refs.searchMapSection = existingSection;
        refs.searchMapCanvas = document.getElementById("searchMapCanvas");
        refs.searchMapMessage = document.getElementById("searchMapMessage");
        return;
    }

    const section = document.createElement("section");
    section.id = "searchMapSection";
    section.className = "panel";
    section.innerHTML = `
        <div class="panel-heading">
            <p class="section-kicker">Карта</p>
            <h2>Пошук готелів на карті</h2>
        </div>
        <p class="section-note">На карті показуються лише готелі з бази даних цієї системи. Натискання на червоний маркер відкриває сторінку вибраного готелю з його номерами.</p>
        <p id="searchMapMessage" class="feedback"></p>
        <div class="map-card">
            <div id="searchMapCanvas" class="map-frame"></div>
        </div>
    `;

    const searchWorkspace = refs.searchWorkspace || document.getElementById("searchWorkspace");
    const searchResults = refs.searchResults || document.getElementById("searchResults");
    const sectionHost = searchWorkspace || searchResults?.parentElement;
    if (!sectionHost || !searchResults) {
        return;
    }

    sectionHost.insertBefore(section, searchResults);
    refs.searchMapSection = section;
    refs.searchMapCanvas = document.getElementById("searchMapCanvas");
    refs.searchMapMessage = document.getElementById("searchMapMessage");
}

function resolveHotelsForSearchMap(sourceHotels) {
    const baseHotels = Array.isArray(sourceHotels) ? sourceHotels : [];
    return baseHotels
        .map((hotel) => {
            const fullHotel = (state.hotels || []).find((candidate) => candidate.id === hotel.id);
            return fullHotel ? { ...fullHotel, ...hotel } : hotel;
        })
        .filter((hotel) => hotel && hotel.id);
}

async function renderSearchHotelMap(hotels) {
    ensureSearchMapSection();
    if (!refs.searchMapCanvas || !refs.searchMapMessage) {
        return;
    }

    const hotelsWithCoordinates = hotels.filter((hotel) =>
        Number.isFinite(hotel.latitude) && Number.isFinite(hotel.longitude)
    );

    if (!hotels.length) {
        refs.searchMapCanvas.classList.add("hidden");
        showFeedback(refs.searchMapMessage, "На карті немає готелів для відображення за поточними параметрами пошуку.", "error");
        clearSearchMapMarkers();
        return;
    }

    if (!hotelsWithCoordinates.length) {
        refs.searchMapCanvas.classList.add("hidden");
        showFeedback(refs.searchMapMessage, "Для знайдених готелів поки не підготовлені координати, тому карта тимчасово недоступна.", "error");
        clearSearchMapMarkers();
        return;
    }

    const apiUrl = hotelsWithCoordinates.find((hotel) => hotel.mapJavascriptApiUrl)?.mapJavascriptApiUrl;
    if (!apiUrl) {
        refs.searchMapCanvas.classList.add("hidden");
        showFeedback(refs.searchMapMessage, "Ключ Google Maps JavaScript API не налаштовано для карти пошуку.", "error");
        clearSearchMapMarkers();
        return;
    }

    try {
        await loadSearchMapApi(apiUrl);
        const { Map } = await google.maps.importLibrary("maps");
        const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker");

        refs.searchMapCanvas.classList.remove("hidden");

        const center = {
            lat: Number(hotelsWithCoordinates[0].latitude),
            lng: Number(hotelsWithCoordinates[0].longitude)
        };

        if (!searchMapInstance) {
            searchMapInstance = new Map(refs.searchMapCanvas, {
                center,
                zoom: hotelsWithCoordinates.length > 1 ? 4 : 14,
                mapId: "DEMO_MAP_ID"
            });
        } else {
            searchMapInstance.setCenter(center);
            searchMapInstance.setZoom(hotelsWithCoordinates.length > 1 ? 4 : 14);
        }

        clearSearchMapMarkers();

        const bounds = new google.maps.LatLngBounds();
        hotelsWithCoordinates.forEach((hotel) => {
            const position = {
                lat: Number(hotel.latitude),
                lng: Number(hotel.longitude)
            };

            const pin = new PinElement({
                background: "#d6432f",
                borderColor: "#8f2618",
                glyphColor: "#ffffff"
            });

            const marker = new AdvancedMarkerElement({
                map: searchMapInstance,
                position,
                title: hotel.name,
                content: pin.element
            });

            marker.addListener?.("click", () => {
                window.location.href = `/hotel.html?hotelId=${hotel.id}`;
            });

            searchMapMarkers.push(marker);
            bounds.extend(position);
        });

        if (hotelsWithCoordinates.length > 1) {
            searchMapInstance.fitBounds(bounds, 80);
        }

        const skippedHotels = hotels.length - hotelsWithCoordinates.length;
        const message = skippedHotels > 0
            ? `На карті показано ${hotelsWithCoordinates.length} готелів із ${hotels.length}. Для решти ще не підготовлені координати.`
            : `На карті показано ${hotelsWithCoordinates.length} готелів із бази даних. Натисни на маркер, щоб перейти до номерів.`;
        showFeedback(refs.searchMapMessage, message, "success");
    } catch (error) {
        refs.searchMapCanvas.classList.add("hidden");
        clearSearchMapMarkers();
        showFeedback(refs.searchMapMessage, `Не вдалося завантажити карту пошуку: ${error.message}`, "error");
    }
}

function ensureAdminHotelManagerAssignmentSection() {
    if (refs.hotelManagerAssignmentForm) {
        return;
    }

    const adminWorkspace = document.getElementById("adminWorkspace");
    if (!adminWorkspace) {
        return;
    }

    const ownerGrid = adminWorkspace.querySelector(".owner-grid");
    if (!ownerGrid) {
        return;
    }

    let section = document.getElementById("hotelManagerAssignmentSection");
    if (!section) {
        section = document.createElement("div");
        section.id = "hotelManagerAssignmentSection";
        section.className = "stack-form";
        section.innerHTML = `
            <h3>Перепризначення менеджера готелю</h3>
            <p class="section-note">Адміністратор може вибрати вже створений готель і призначити йому іншого менеджера з роллю менеджера готелю.</p>
            <form id="hotelManagerAssignmentForm" class="nested-form">
                <label>
                    <span>Готель</span>
                    <select id="hotelManagerHotelSelect" required></select>
                </label>
                <label>
                    <span>Новий менеджер</span>
                    <select id="hotelManagerOwnerSelect" required></select>
                </label>
                <button class="accent-button" type="submit">Перепризначити менеджера</button>
                <p id="hotelManagerAssignmentMessage" class="feedback"></p>
            </form>
            <div id="hotelManagerAssignmentList" class="card-grid"></div>
        `;
        ownerGrid.insertBefore(section, ownerGrid.lastElementChild);
    }

    refs.hotelManagerAssignmentSection = section;
    refs.hotelManagerAssignmentForm = document.getElementById("hotelManagerAssignmentForm");
    refs.hotelManagerHotelSelect = document.getElementById("hotelManagerHotelSelect");
    refs.hotelManagerOwnerSelect = document.getElementById("hotelManagerOwnerSelect");
    refs.hotelManagerAssignmentMessage = document.getElementById("hotelManagerAssignmentMessage");
    refs.hotelManagerAssignmentList = document.getElementById("hotelManagerAssignmentList");

    if (!refs.hotelManagerAssignmentForm.dataset.bound) {
        refs.hotelManagerAssignmentForm.addEventListener("submit", handleHotelManagerAssignment);
        refs.hotelManagerAssignmentForm.dataset.bound = "true";
    }
}

function ensureBulkRoomImportSection() {
    if (refs.bulkRoomImportButton) {
        return;
    }

    const adminWorkspace = document.getElementById("adminWorkspace");
    if (!adminWorkspace) {
        return;
    }

    const ownerGrid = adminWorkspace.querySelector(".owner-grid");
    if (!ownerGrid) {
        return;
    }

    let section = document.getElementById("bulkRoomImportSection");
    if (!section) {
        section = document.createElement("div");
        section.id = "bulkRoomImportSection";
        section.className = "stack-form";
        section.innerHTML = `
            <h3>Імпорт 1000 кімнат із файлу</h3>
            <p class="section-note">Блок читає CSV-файл із ресурсів проєкту та додає нові записи в таблицю rooms. Існуючі кімнати не видаляються, а дублікати автоматично пропускаються.</p>
            <button id="bulkRoomImportButton" class="accent-button" type="button">Імпортувати кімнати з файлу</button>
            <p id="bulkRoomImportMessage" class="feedback"></p>
        `;
        ownerGrid.insertBefore(section, ownerGrid.lastElementChild);
    }

    refs.bulkRoomImportSection = section;
    refs.bulkRoomImportButton = document.getElementById("bulkRoomImportButton");
    refs.bulkRoomImportMessage = document.getElementById("bulkRoomImportMessage");

    if (!refs.bulkRoomImportButton.dataset.bound) {
        refs.bulkRoomImportButton.addEventListener("click", handleBulkRoomImport);
        refs.bulkRoomImportButton.dataset.bound = "true";
    }
}

function ensureAdminHotelOwnerSelect() {
    if (refs.hotelOwnerSelect) {
        return;
    }

    const ownerInput = document.getElementById("hotelOwnerIdInput");
    if (!ownerInput) {
        return;
    }

    const ownerLabel = ownerInput.closest("label");
    if (!ownerLabel) {
        return;
    }

    ownerInput.type = "hidden";

    let select = document.getElementById("hotelOwnerSelect");
    if (!select) {
        select = document.createElement("select");
        select.id = "hotelOwnerSelect";
        select.required = true;
        ownerInput.insertAdjacentElement("afterend", select);
    }

    refs.hotelOwnerSelect = select;

    if (!select.dataset.bound) {
        select.addEventListener("change", () => {
            refs.hotelOwnerIdInput.value = refs.hotelOwnerSelect.value;
        });
        select.dataset.bound = "true";
    }
}

const originalRefreshAdminWorkspaceWithHotelManagers = refreshAdminWorkspace;
refreshAdminWorkspace = async function () {
    if (!state.hotels.length) {
        await originalLoadHotelsForMap();
    }
    await originalRefreshAdminWorkspaceWithHotelManagers();
    ensureAdminHotelOwnerSelect();
    ensureBulkRoomImportSection();
    ensureAdminHotelManagerAssignmentSection();
    populateAdminManagerSelects();
    populateHotelManagerAssignmentOptions();
    renderHotelManagerAssignments();
};

const originalRefreshManagerWorkspaceWithDeferredHotels = refreshManagerWorkspace;
refreshManagerWorkspace = async function () {
    await originalRefreshManagerWorkspaceWithDeferredHotels();
    if (!state.hotels.length && getRole() === "HOTEL_OWNER") {
        state.hotels = [...state.managerHotels];
    }
};

async function handleHotelManagerAssignment(event) {
    event.preventDefault();

    ensureAdminHotelManagerAssignmentSection();

    try {
        const hotelId = Number(refs.hotelManagerHotelSelect.value);
        const ownerId = Number(refs.hotelManagerOwnerSelect.value);
        await apiFetch(`/hotel/${hotelId}/manager?ownerId=${ownerId}`, {
            method: "PUT",
            auth: true
        });
        await loadHotels();
        await refreshAdminWorkspace();
        showFeedback(refs.hotelManagerAssignmentMessage, "Менеджера для вибраного готелю успішно змінено.", "success");
    } catch (error) {
        showFeedback(refs.hotelManagerAssignmentMessage, error.message, "error");
    }
}

async function handleBulkRoomImport() {
    ensureBulkRoomImportSection();

    try {
        refs.bulkRoomImportButton.disabled = true;
        showFeedback(refs.bulkRoomImportMessage, "Імпорт із файлу виконується...", "success");
        const summary = await apiFetch("/room/import/file", {
            method: "POST",
            auth: true
        });
        await loadHotels();
        await refreshAdminWorkspace();
        showFeedback(
            refs.bulkRoomImportMessage,
            `Імпорт завершено: оброблено ${summary.totalRecords}, додано ${summary.importedRecords}, пропущено дублікатів ${summary.duplicateRecords}, без готелю ${summary.missingHotelRecords}, невалідних ${summary.invalidRecords}.`,
            "success"
        );
    } catch (error) {
        showFeedback(refs.bulkRoomImportMessage, error.message, "error");
    } finally {
        refs.bulkRoomImportButton.disabled = false;
    }
}

function populateHotelManagerAssignmentOptions() {
    if (!refs.hotelManagerHotelSelect || !refs.hotelManagerOwnerSelect) {
        return;
    }

    const hotels = [...(state.hotels || [])].sort((left, right) => left.name.localeCompare(right.name, "uk"));
    refs.hotelManagerHotelSelect.innerHTML = hotels.length
        ? hotels.map((hotel) => `<option value="${hotel.id}">${escapeHtml(hotel.name)} (ID ${hotel.id})</option>`).join("")
        : `<option value="">Готелі відсутні</option>`;

    const managers = (state.users || [])
        .filter((user) => user.role === "HOTEL_OWNER" && !user.blocked)
        .sort((left, right) => `${left.firstName} ${left.lastName}`.localeCompare(`${right.firstName} ${right.lastName}`, "uk"));
    refs.hotelManagerOwnerSelect.innerHTML = managers.length
        ? managers.map((user) => `<option value="${user.id}">${escapeHtml(getManagerOptionLabel(user))}</option>`).join("")
        : `<option value="">Активні менеджери відсутні</option>`;

    const selectedHotel = hotels.find((hotel) => hotel.id === Number(refs.hotelManagerHotelSelect.value)) || hotels[0];
    if (selectedHotel) {
        refs.hotelManagerHotelSelect.value = String(selectedHotel.id);
        if (selectedHotel.ownerId != null && managers.some((user) => user.id === selectedHotel.ownerId)) {
            refs.hotelManagerOwnerSelect.value = String(selectedHotel.ownerId);
        }
    }

    if (!refs.hotelManagerHotelSelect.dataset.bound) {
        refs.hotelManagerHotelSelect.addEventListener("change", syncHotelManagerSelection);
        refs.hotelManagerHotelSelect.dataset.bound = "true";
    }
}

function populateAdminManagerSelects() {
    ensureAdminHotelOwnerSelect();
    if (!refs.hotelOwnerSelect) {
        return;
    }

    const managers = (state.users || [])
        .filter((user) => user.role === "HOTEL_OWNER" && !user.blocked)
        .sort((left, right) => `${left.firstName} ${left.lastName}`.localeCompare(`${right.firstName} ${right.lastName}`, "uk"));

    refs.hotelOwnerSelect.innerHTML = managers.length
        ? managers.map((user) => `<option value="${user.id}">${escapeHtml(getManagerOptionLabel(user))}</option>`).join("")
        : `<option value="">Активні менеджери відсутні</option>`;

    if (refs.hotelOwnerSelect.value) {
        refs.hotelOwnerIdInput.value = refs.hotelOwnerSelect.value;
    } else if (managers[0]) {
        refs.hotelOwnerSelect.value = String(managers[0].id);
        refs.hotelOwnerIdInput.value = String(managers[0].id);
    }
}

function getManagerOptionLabel(user) {
    const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    if (fullName && user.username) {
        return `${fullName} · @${user.username}`;
    }
    if (fullName) {
        return fullName;
    }
    if (user.username) {
        return `@${user.username}`;
    }
    return user.email || `Користувач ${user.id}`;
}

function syncHotelManagerSelection() {
    const selectedHotel = (state.hotels || []).find((hotel) => hotel.id === Number(refs.hotelManagerHotelSelect.value));
    if (!selectedHotel || selectedHotel.ownerId == null) {
        return;
    }

    const hasManagerOption = Array.from(refs.hotelManagerOwnerSelect.options).some(
        (option) => Number(option.value) === selectedHotel.ownerId
    );
    if (hasManagerOption) {
        refs.hotelManagerOwnerSelect.value = String(selectedHotel.ownerId);
    }
}

function renderHotelManagerAssignments() {
    if (!refs.hotelManagerAssignmentList) {
        return;
    }

    if (!(state.hotels || []).length) {
        refs.hotelManagerAssignmentList.innerHTML = `<article class="entity-card"><h3>Готелі відсутні</h3><p>Спочатку створіть готель, після чого його можна буде перепризначити іншому менеджеру.</p></article>`;
        return;
    }

    refs.hotelManagerAssignmentList.innerHTML = state.hotels.map((hotel) => {
        const owner = (state.users || []).find((user) => user.id === hotel.ownerId);
        const ownerLabel = owner
            ? `${owner.firstName} ${owner.lastName} (ID ${owner.id})`
            : hotel.ownerId != null
                ? `Менеджер ID ${hotel.ownerId}`
                : "Менеджера не призначено";

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="pill">Готель ID ${hotel.id}</span>
                    <span class="pill">${escapeHtml(getCityName(hotel.cityId))}</span>
                </div>
                <h3>${escapeHtml(hotel.name)}</h3>
                <p>${escapeHtml(hotel.address || "Адреса не вказана")}</p>
                <p>Поточний менеджер: <strong>${escapeHtml(ownerLabel)}</strong></p>
            </article>
        `;
    }).join("");
}

function clearSearchMapMarkers() {
    searchMapMarkers.forEach((marker) => {
        marker.map = null;
    });
    searchMapMarkers = [];
}

function loadSearchMapApi(scriptUrl) {
    if (window.google?.maps?.importLibrary) {
        return Promise.resolve();
    }
    if (searchMapApiPromise) {
        return searchMapApiPromise;
    }

    searchMapApiPromise = new Promise((resolve, reject) => {
        const existingScript = document.querySelector('script[data-google-maps-api="search-map"]');
        if (existingScript) {
            existingScript.addEventListener("load", () => resolve(), { once: true });
            existingScript.addEventListener("error", () => reject(new Error("Failed to load Google Maps script")), { once: true });
            return;
        }

        const script = document.createElement("script");
        script.src = scriptUrl;
        script.async = true;
        script.defer = true;
        script.dataset.googleMapsApi = "search-map";
        script.addEventListener("load", () => resolve(), { once: true });
        script.addEventListener("error", () => reject(new Error("Failed to load Google Maps script")), { once: true });
        document.head.appendChild(script);
    });

    return searchMapApiPromise;
}

let searchMapGeocoder = null;

async function resolveSearchMapHotelLocation(hotel) {
    if (!hotel) {
        return null;
    }

    if (Number.isFinite(hotel.latitude) && Number.isFinite(hotel.longitude)) {
        return hotel;
    }

    const geocodedHotel = await geocodeSearchMapHotel(hotel);
    if (!geocodedHotel) {
        return hotel;
    }

    if (Array.isArray(state.hotels)) {
        const storedHotel = state.hotels.find((candidate) => candidate.id === geocodedHotel.id);
        if (storedHotel) {
            storedHotel.latitude = geocodedHotel.latitude;
            storedHotel.longitude = geocodedHotel.longitude;
        }
    }

    return geocodedHotel;
}

async function geocodeSearchMapHotel(hotel) {
    const query = buildSearchMapAddressQuery(hotel);
    if (!query || !window.google?.maps?.Geocoder) {
        return null;
    }

    if (!searchMapGeocoder) {
        searchMapGeocoder = new google.maps.Geocoder();
    }

    try {
        const response = await searchMapGeocoder.geocode({ address: query });
        const result = response?.results?.[0];
        const location = result?.geometry?.location;
        if (!location) {
            return null;
        }

        return {
            ...hotel,
            latitude: location.lat(),
            longitude: location.lng()
        };
    } catch (error) {
        return null;
    }
}

function buildSearchMapAddressQuery(hotel) {
    const parts = [
        hotel?.name,
        hotel?.address,
        hotel?.cityName || getCityName(hotel?.cityId),
        hotel?.countryName || getCountryName(getCityCountryId(hotel?.cityId))
    ].filter((part) => typeof part === "string" && part.trim());

    return parts.join(", ");
}

async function renderSearchHotelMap(hotels) {
    ensureSearchMapSection();
    if (!refs.searchMapCanvas || !refs.searchMapMessage) {
        return;
    }

    if (!hotels.length) {
        refs.searchMapCanvas.classList.add("hidden");
        showFeedback(refs.searchMapMessage, "На карті немає готелів для відображення за поточними параметрами пошуку.", "error");
        clearSearchMapMarkers();
        return;
    }

    const apiUrl = hotels.find((hotel) => hotel.mapJavascriptApiUrl)?.mapJavascriptApiUrl;
    if (!apiUrl) {
        refs.searchMapCanvas.classList.add("hidden");
        showFeedback(refs.searchMapMessage, "Ключ Google Maps JavaScript API не налаштовано для карти пошуку.", "error");
        clearSearchMapMarkers();
        return;
    }

    try {
        await loadSearchMapApi(apiUrl);
        const { Map } = await google.maps.importLibrary("maps");
        const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker");

        const hotelsWithCoordinates = (await Promise.all(
            hotels.map((hotel) => resolveSearchMapHotelLocation(hotel))
        )).filter((hotel) =>
            Number.isFinite(hotel?.latitude) && Number.isFinite(hotel?.longitude)
        );

        if (!hotelsWithCoordinates.length) {
            refs.searchMapCanvas.classList.add("hidden");
            showFeedback(refs.searchMapMessage, "Для знайдених готелів не вдалося отримати координати для карти.", "error");
            clearSearchMapMarkers();
            return;
        }

        refs.searchMapCanvas.classList.remove("hidden");

        const center = {
            lat: Number(hotelsWithCoordinates[0].latitude),
            lng: Number(hotelsWithCoordinates[0].longitude)
        };

        if (!searchMapInstance) {
            searchMapInstance = new Map(refs.searchMapCanvas, {
                center,
                zoom: hotelsWithCoordinates.length > 1 ? 4 : 14,
                mapId: "DEMO_MAP_ID"
            });
        } else {
            searchMapInstance.setCenter(center);
            searchMapInstance.setZoom(hotelsWithCoordinates.length > 1 ? 4 : 14);
        }

        clearSearchMapMarkers();

        const bounds = new google.maps.LatLngBounds();
        hotelsWithCoordinates.forEach((hotel) => {
            const position = {
                lat: Number(hotel.latitude),
                lng: Number(hotel.longitude)
            };

            const pin = new PinElement({
                background: "#d6432f",
                borderColor: "#8f2618",
                glyphColor: "#ffffff"
            });

            const marker = new AdvancedMarkerElement({
                map: searchMapInstance,
                position,
                title: hotel.name,
                content: pin.element
            });

            marker.addListener?.("click", () => {
                window.location.href = `/hotel.html?hotelId=${hotel.id}`;
            });

            searchMapMarkers.push(marker);
            bounds.extend(position);
        });

        if (hotelsWithCoordinates.length > 1) {
            searchMapInstance.fitBounds(bounds, 80);
        }

        const skippedHotels = hotels.length - hotelsWithCoordinates.length;
        const message = skippedHotels > 0
            ? `На карті показано ${hotelsWithCoordinates.length} готелів із ${hotels.length}. Для решти не вдалося підготувати координати.`
            : `На карті показано ${hotelsWithCoordinates.length} готелів із бази даних. Натисни на маркер, щоб перейти до номерів цього готелю.`;
        showFeedback(refs.searchMapMessage, message, "success");
    } catch (error) {
        refs.searchMapCanvas.classList.add("hidden");
        clearSearchMapMarkers();
        showFeedback(refs.searchMapMessage, `Не вдалося завантажити карту пошуку: ${error.message}`, "error");
    }
}
