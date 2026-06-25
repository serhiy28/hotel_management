const detailState = {
    authUser: null,
    hotelId: null,
    hotel: null,
    countries: [],
    allRooms: [],
    visibleRooms: [],
    availableRoomIds: new Set()
};

const detailRefs = {};
let hotelMapsApiPromise = null;

document.addEventListener("DOMContentLoaded", () => {
    cacheDetailRefs();
    bindDetailEvents();
    seedStayDates();
    bootstrapHotelPage();
});

function cacheDetailRefs() {
    detailRefs.hotelTitle = document.getElementById("hotelTitle");
    detailRefs.hotelSubtitle = document.getElementById("hotelSubtitle");
    detailRefs.hotelBadges = document.getElementById("hotelBadges");
    detailRefs.hotelMetrics = document.getElementById("hotelMetrics");
    detailRefs.hotelMapCanvas = document.getElementById("hotelMapCanvas");
    detailRefs.hotelMapFrame = document.getElementById("hotelMapFrame");
    detailRefs.hotelMapFallback = document.getElementById("hotelMapFallback");
    detailRefs.hotelPageMessage = document.getElementById("hotelPageMessage");
    detailRefs.roomFilterForm = document.getElementById("roomFilterForm");
    detailRefs.roomFilterMessage = document.getElementById("roomFilterMessage");
    detailRefs.roomMetrics = document.getElementById("roomMetrics");
    detailRefs.roomResults = document.getElementById("roomResults");
    detailRefs.roomTypeInput = document.getElementById("roomTypeInput");
    detailRefs.capacityInput = document.getElementById("capacityInput");
    detailRefs.minPriceInput = document.getElementById("minPriceInput");
    detailRefs.maxPriceInput = document.getElementById("maxPriceInput");
    detailRefs.checkInInput = document.getElementById("checkInInput");
    detailRefs.checkOutInput = document.getElementById("checkOutInput");
    detailRefs.sessionStatus = document.getElementById("sessionStatus");
    detailRefs.sessionHint = document.getElementById("sessionHint");
    detailRefs.loginPageButton = document.getElementById("loginPageButton");
    detailRefs.logoutButton = document.getElementById("logoutButton");
}

function bindDetailEvents() {
    detailRefs.roomFilterForm.addEventListener("submit", handleRoomSearch);
    detailRefs.roomResults.addEventListener("click", handleRoomActions);
    detailRefs.logoutButton.addEventListener("click", logout);
    document.addEventListener("click", handleRoomPaginationClick);
}

function seedStayDates() {
    const today = new Date();
    detailRefs.checkInInput.value = toDateInputValue(offsetDate(today, 1));
    detailRefs.checkOutInput.value = toDateInputValue(offsetDate(today, 3));
}

async function bootstrapHotelPage() {
    detailState.hotelId = resolveHotelIdFromUrl();
    if (!detailState.hotelId) {
        showFeedback(
            detailRefs.hotelPageMessage,
            "Не вказано ідентифікатор готелю. Повернись на головну сторінку та обери готель повторно.",
            "error"
        );
        detailRefs.roomFilterForm.classList.add("hidden");
        removeRoomPaginationControls();
        return;
    }

    try {
        await Promise.all([restoreSession(), loadCountries(), loadHotel()]);
        renderHotelSummary();
        await refreshRooms();
    } catch (error) {
        showFeedback(detailRefs.hotelPageMessage, error.message, "error");
    }
}

function resolveHotelIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const rawValue = params.get("hotelId");
    const hotelId = rawValue ? Number(rawValue) : NaN;
    return Number.isFinite(hotelId) && hotelId > 0 ? hotelId : null;
}

async function restoreSession() {
    try {
        detailState.authUser = normalizeUser(await apiFetch("/user/me"));
    } catch {
        detailState.authUser = null;
    }
    renderSession();
}

function renderSession() {
    if (!detailState.authUser) {
        detailRefs.sessionStatus.textContent = "Гість";
        detailRefs.sessionHint.textContent = "Увійди в систему, щоб бронювати номери цього готелю та працювати з власними заявками.";
        detailRefs.loginPageButton.classList.remove("hidden");
        detailRefs.logoutButton.classList.add("hidden");
        return;
    }

    detailRefs.sessionStatus.textContent = `${detailState.authUser.firstName} ${detailState.authUser.lastName}`;
    detailRefs.sessionHint.textContent = `Роль користувача: ${getRoleLabel(detailState.authUser.role)}. Баланс: ${formatMoney(detailState.authUser.balance || 0)}.`;
    detailRefs.loginPageButton.classList.add("hidden");
    detailRefs.logoutButton.classList.remove("hidden");
}

async function loadCountries() {
    detailState.countries = (await apiFetch("/country/")).map((country) => ({
        id: Number(country.id),
        name: country.country_name || country.name,
        cities: Array.isArray(country.cities)
            ? country.cities.map((city) => ({
                id: Number(city.id),
                name: city.city_name || city.name,
                countryId: Number(city.countryId || city.country?.id || 0)
            }))
            : []
    }));
}

async function loadHotel() {
    detailState.hotel = normalizeHotel(await apiFetch(`/hotel/${detailState.hotelId}`));
}

function renderHotelSummary() {
    if (!detailState.hotel) {
        return;
    }

    const cityName = getCityName(detailState.hotel.cityId);
    const countryName = getCountryName(getCityCountryId(detailState.hotel.cityId));

    detailRefs.hotelTitle.textContent = detailState.hotel.name;
    detailRefs.hotelSubtitle.textContent = detailState.hotel.address || "Адреса готелю не вказана.";
    detailRefs.hotelBadges.innerHTML = `
        <span>${"★".repeat(Math.max(detailState.hotel.stars, 1))}</span>
        <span>${escapeHtml(cityName)}</span>
        <span>${escapeHtml(countryName)}</span>
    `;
    renderHotelMap();
}

function renderHotelMap() {
    if (!detailState.hotel) {
        return;
    }

    const canRenderInteractiveMap = detailState.hotel.mapJavascriptApiUrl
        && Number.isFinite(detailState.hotel.latitude)
        && Number.isFinite(detailState.hotel.longitude);

    if (canRenderInteractiveMap) {
        renderInteractiveHotelMap().catch(() => {
            renderHotelEmbedFallback();
        });
        return;
    }

    renderHotelEmbedFallback();
}

async function renderInteractiveHotelMap() {
    await loadGoogleMapsApi(detailState.hotel.mapJavascriptApiUrl);
    const { Map, InfoWindow } = await google.maps.importLibrary("maps");
    const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

    const position = {
        lat: Number(detailState.hotel.latitude),
        lng: Number(detailState.hotel.longitude)
    };

    detailRefs.hotelMapCanvas.classList.remove("hidden");
    detailRefs.hotelMapFrame.classList.add("hidden");
    detailRefs.hotelMapFallback.classList.add("hidden");

    const map = new Map(detailRefs.hotelMapCanvas, {
        center: position,
        zoom: 15,
        mapId: "DEMO_MAP_ID"
    });

    const marker = new AdvancedMarkerElement({
        map,
        position,
        title: detailState.hotel.name
    });

    const infoWindow = new InfoWindow({
        content: `
            <div style="max-width:220px">
                <strong>${escapeHtml(detailState.hotel.name)}</strong><br>
                <span>${escapeHtml(detailState.hotel.address || "Адреса не вказана")}</span>
            </div>
        `
    });

    marker.addListener?.("click", () => {
        infoWindow.open({ map, anchor: marker });
    });
    infoWindow.open({ map, anchor: marker });
}

function renderHotelEmbedFallback() {
    if (detailState.hotel.mapEmbedUrl) {
        detailRefs.hotelMapCanvas.classList.add("hidden");
        detailRefs.hotelMapFrame.src = detailState.hotel.mapEmbedUrl;
        detailRefs.hotelMapFrame.classList.remove("hidden");
        detailRefs.hotelMapFallback.classList.add("hidden");
        return;
    }

    detailRefs.hotelMapCanvas.classList.add("hidden");
    detailRefs.hotelMapFrame.removeAttribute("src");
    detailRefs.hotelMapFrame.classList.add("hidden");
    detailRefs.hotelMapFallback.classList.remove("hidden");
}

function loadGoogleMapsApi(scriptUrl) {
    if (!scriptUrl) {
        return Promise.reject(new Error("Google Maps JavaScript API is not configured"));
    }
    if (window.google?.maps?.importLibrary) {
        return Promise.resolve();
    }
    if (hotelMapsApiPromise) {
        return hotelMapsApiPromise;
    }

    hotelMapsApiPromise = new Promise((resolve, reject) => {
        const existingScript = document.querySelector('script[data-google-maps-api="hotel-page"]');
        if (existingScript) {
            existingScript.addEventListener("load", () => resolve(), { once: true });
            existingScript.addEventListener("error", () => reject(new Error("Failed to load Google Maps script")), { once: true });
            return;
        }

        const script = document.createElement("script");
        script.src = scriptUrl;
        script.async = true;
        script.defer = true;
        script.dataset.googleMapsApi = "hotel-page";
        script.addEventListener("load", () => resolve(), { once: true });
        script.addEventListener("error", () => reject(new Error("Failed to load Google Maps script")), { once: true });
        document.head.appendChild(script);
    });

    return hotelMapsApiPromise;
}

async function handleRoomSearch(event) {
    event.preventDefault();
    await refreshRooms();
}

async function refreshRooms(options = {}) {
    if (!detailState.hotel) {
        return;
    }

    const roomCriteria = getRoomCriteria();
    const allRooms = await apiFetch(`/room/hotel/${detailState.hotel.id}`);
    detailState.allRooms = allRooms.map(normalizeRoom);

    const query = new URLSearchParams({ hotelId: String(detailState.hotel.id) });
    if (roomCriteria.roomType) {
        query.set("roomType", roomCriteria.roomType);
    }
    if (roomCriteria.capacity) {
        query.set("capacity", String(roomCriteria.capacity));
    }
    if (roomCriteria.minPrice != null) {
        query.set("minPrice", String(roomCriteria.minPrice));
    }
    if (roomCriteria.maxPrice != null) {
        query.set("maxPrice", String(roomCriteria.maxPrice));
    }
    if (roomCriteria.checkInDate) {
        query.set("checkInDate", roomCriteria.checkInDate);
    }
    if (roomCriteria.checkOutDate) {
        query.set("checkOutDate", roomCriteria.checkOutDate);
    }

    const availableRooms = await apiFetch(`/room/search?${query.toString()}`);
    detailState.availableRoomIds = new Set(availableRooms.map((room) => Number(room.id)));
    detailState.visibleRooms = detailState.allRooms.filter((room) => matchesRoomCriteria(room, roomCriteria));

    renderRoomMetrics();
    renderRoomResults();

    if (!options.skipSuccessMessage) {
        showFeedback(detailRefs.roomFilterMessage, "Перелік номерів оновлено для вибраного готелю.", "success");
    }
}

function renderRoomMetrics() {
    const roomCriteria = getRoomCriteria();
    const availableCount = detailState.visibleRooms.filter((room) => detailState.availableRoomIds.has(room.id)).length;

    detailRefs.hotelMetrics.innerHTML = [
        ["Місто", getCityName(detailState.hotel.cityId)],
        ["Країна", getCountryName(getCityCountryId(detailState.hotel.cityId))],
        ["Рейтинг", `${detailState.hotel.stars} зірок`],
        ["Менеджер", detailState.hotel.ownerId ? `ID ${detailState.hotel.ownerId}` : "Не призначено"]
    ].map(([label, value]) => `<article class="metric-card"><p>${escapeHtml(label)}</p><strong>${escapeHtml(value)}</strong></article>`).join("");

    detailRefs.roomMetrics.innerHTML = [
        ["Усього номерів", String(detailState.allRooms.length)],
        ["Номерів після фільтра", String(detailState.visibleRooms.length)],
        ["Вільних для бронювання", String(availableCount)],
        ["Дати проживання", formatStayRange(roomCriteria.checkInDate, roomCriteria.checkOutDate)]
    ].map(([label, value]) => `<article class="metric-card"><p>${escapeHtml(label)}</p><strong>${escapeHtml(value)}</strong></article>`).join("");
}

function renderRoomResults() {
    if (!detailState.visibleRooms.length) {
        detailRefs.roomResults.innerHTML = `
            <article class="entity-card">
                <h3>Номерів не знайдено</h3>
                <p>Для обраних фільтрів у цьому готелі немає відповідних номерів.</p>
            </article>
        `;
        return;
    }

    detailRefs.roomResults.innerHTML = detailState.visibleRooms.map((room) => {
        const availability = resolveRoomAvailability(room);
        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="pill">${escapeHtml(room.roomType || "Standard")}</span>
                    <span class="pill">${room.capacity} гостей</span>
                    <span class="pill">Кімната №${escapeHtml(room.roomNumber)}</span>
                    <span class="status-pill ${availability.className}">${escapeHtml(availability.label)}</span>
                </div>
                <h3>${escapeHtml(detailState.hotel.name)}</h3>
                <p>${escapeHtml(detailState.hotel.address || "Адреса не вказана")}</p>
                <p>Ціна за ніч: <strong>${formatMoney(room.pricePerNight)}</strong></p>
                <div class="card-actions">
                    <button class="accent-button" type="button" data-room-id="${room.id}" ${canBookRoom(room) ? "" : "disabled"}>${getRoomActionLabel(room)}</button>
                </div>
            </article>
        `;
    }).join("");
    applyRoomResultsPagination();
}

const ROOM_RESULTS_PAGE_SIZE = 10;
let roomResultsCurrentPage = 1;

function applyRoomResultsPagination() {
    if (!detailRefs.roomResults) {
        return;
    }

    const cards = Array.from(detailRefs.roomResults.children).filter((child) => child.classList?.contains("entity-card"));
    const totalPages = Math.ceil(cards.length / ROOM_RESULTS_PAGE_SIZE);
    const previousCount = Number(detailRefs.roomResults.dataset.paginationCount || 0);
    if (previousCount !== cards.length) {
        roomResultsCurrentPage = 1;
    }
    detailRefs.roomResults.dataset.paginationCount = String(cards.length);

    const safePage = Math.min(Math.max(roomResultsCurrentPage, 1), Math.max(totalPages, 1));
    roomResultsCurrentPage = safePage;
    const startIndex = (safePage - 1) * ROOM_RESULTS_PAGE_SIZE;
    const endIndex = startIndex + ROOM_RESULTS_PAGE_SIZE;

    cards.forEach((card, index) => {
        card.hidden = index < startIndex || index >= endIndex;
    });

    if (totalPages <= 1) {
        removeRoomPaginationControls();
        return;
    }

    let controls = document.getElementById("roomResultsPagination");
    if (!controls) {
        controls = document.createElement("div");
        controls.id = "roomResultsPagination";
        controls.className = "pagination-controls";
        detailRefs.roomResults.insertAdjacentElement("afterend", controls);
    }

    controls.innerHTML = `
        <span class="pagination-summary">Сторінка ${safePage} із ${totalPages}</span>
        <div class="pagination-pages">
            <button class="pagination-button" type="button" data-room-page="${safePage - 1}" ${safePage === 1 ? "disabled" : ""}>Назад</button>
            ${Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;
                return `
                    <button class="pagination-button ${page === safePage ? "active" : ""}" type="button" data-room-page="${page}">
                        ${page}
                    </button>
                `;
            }).join("")}
            <button class="pagination-button" type="button" data-room-page="${safePage + 1}" ${safePage === totalPages ? "disabled" : ""}>Далі</button>
        </div>
    `;
}

function removeRoomPaginationControls() {
    document.getElementById("roomResultsPagination")?.remove();
}

function handleRoomPaginationClick(event) {
    const button = event.target.closest("[data-room-page]");
    if (!button) {
        return;
    }

    const requestedPage = Number(button.dataset.roomPage);
    if (!Number.isFinite(requestedPage) || requestedPage < 1) {
        return;
    }

    roomResultsCurrentPage = requestedPage;
    applyRoomResultsPagination();
    detailRefs.roomResults.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function handleRoomActions(event) {
    const roomButton = event.target.closest("button[data-room-id]");
    if (!roomButton) {
        return;
    }

    const roomId = Number(roomButton.dataset.roomId);
    if (!["CLIENT", "ADMIN"].includes(getRole())) {
        showFeedback(detailRefs.roomFilterMessage, "Для бронювання потрібно увійти як клієнт або адміністратор.", "error");
        return;
    }

    const roomCriteria = getRoomCriteria();
    if (!roomCriteria.checkInDate || !roomCriteria.checkOutDate) {
        showFeedback(detailRefs.roomFilterMessage, "Щоб забронювати номер, вкажіть дату заїзду та дату виїзду.", "error");
        return;
    }

    try {
        const bookedRoom = detailState.visibleRooms.find((room) => room.id === roomId);
        await apiFetch("/booking/", {
            method: "POST",
            body: {
                userId: detailState.authUser.id,
                roomId,
                checkInDate: roomCriteria.checkInDate,
                checkOutDate: roomCriteria.checkOutDate
            }
        });
        await refreshCurrentUserState();
        await refreshRooms({ skipSuccessMessage: true });
        const roomLabel = bookedRoom?.roomNumber ? ` для кімнати №${bookedRoom.roomNumber}` : "";
        showFeedback(detailRefs.roomFilterMessage, `Бронювання${roomLabel} успішно створено.`, "success");
    } catch (error) {
        showFeedback(detailRefs.roomFilterMessage, error.message, "error");
    }
}

async function refreshCurrentUserState() {
    if (!detailState.authUser) {
        return;
    }
    detailState.authUser = normalizeUser(await apiFetch("/user/me"));
    renderSession();
}

function getRoomCriteria() {
    return {
        roomType: detailRefs.roomTypeInput.value.trim(),
        capacity: detailRefs.capacityInput.value ? Number(detailRefs.capacityInput.value) : null,
        minPrice: detailRefs.minPriceInput.value ? Number(detailRefs.minPriceInput.value) : null,
        maxPrice: detailRefs.maxPriceInput.value ? Number(detailRefs.maxPriceInput.value) : null,
        checkInDate: detailRefs.checkInInput.value || null,
        checkOutDate: detailRefs.checkOutInput.value || null
    };
}

function normalizeRoom(room) {
    return {
        id: Number(room.id),
        roomNumber: room.room_number || room.roomNumber || "",
        roomType: room.room_type || room.roomType || "",
        pricePerNight: Number(room.price_per_night || room.pricePerNight || 0),
        capacity: Number(room.capacity || 0),
        isAvailable: normalizeAvailabilityValue(room),
        hotelId: Number(room.hotelId || room.hotel?.id || 0)
    };
}

function normalizeHotel(hotel) {
    return {
        id: Number(hotel.id),
        name: hotel.hotel_name || hotel.name,
        address: hotel.address || "",
        stars: Number(hotel.stars_rating || hotel.star_rating || 0),
        cityId: Number(hotel.cityId || hotel.city?.id || 0),
        ownerId: hotel.ownerId != null ? Number(hotel.ownerId) : null,
        latitude: hotel.latitude != null ? Number(hotel.latitude) : null,
        longitude: hotel.longitude != null ? Number(hotel.longitude) : null,
        placeId: hotel.placeId || hotel.place_id || null,
        mapEmbedUrl: hotel.mapEmbedUrl || null,
        mapExternalUrl: hotel.mapExternalUrl || null,
        mapJavascriptApiUrl: hotel.mapJavascriptApiUrl || null
    };
}

function normalizeAvailabilityValue(room) {
    const rawValue = room.is_available ?? room.isAvailable ?? room.available;
    if (typeof rawValue === "boolean") {
        return rawValue;
    }
    if (typeof rawValue === "string") {
        return rawValue.toLowerCase() === "true";
    }
    if (typeof rawValue === "number") {
        return rawValue !== 0;
    }
    return null;
}

function normalizeUser(user) {
    return {
        id: Number(user.id),
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || "",
        role: user.role,
        blocked: Boolean(user.blocked),
        balance: Number(user.balance || 0)
    };
}

function matchesRoomCriteria(room, roomCriteria) {
    const normalizedRoomType = (room.roomType || "").toLowerCase();
    const requestedRoomType = (roomCriteria.roomType || "").toLowerCase();
    return (!requestedRoomType || normalizedRoomType.includes(requestedRoomType))
        && (roomCriteria.capacity == null || room.capacity >= roomCriteria.capacity)
        && (roomCriteria.minPrice == null || room.pricePerNight >= roomCriteria.minPrice)
        && (roomCriteria.maxPrice == null || room.pricePerNight <= roomCriteria.maxPrice);
}

function canBookRoom(room) {
    return ["CLIENT", "ADMIN"].includes(getRole()) && detailState.availableRoomIds.has(room.id);
}

function getRoomActionLabel(room) {
    if (!["CLIENT", "ADMIN"].includes(getRole())) {
        return "Бронювання доступне після входу";
    }
    if (!detailState.availableRoomIds.has(room.id)) {
        if (room.isAvailable === false) {
            return "Номер тимчасово недоступний";
        }
        return "Недоступний на обрані дати";
    }
    return "Забронювати цей номер";
}

function resolveRoomAvailability(room) {
    if (detailState.availableRoomIds.has(room.id)) {
        return { label: "Вільний для бронювання", className: "confirmed" };
    }
    if (room.isAvailable === false) {
        return { label: "Тимчасово недоступний", className: "cancelled" };
    }
    return { label: "Недоступний на обрані дати", className: "pending" };
}

function getRole() {
    return detailState.authUser?.role || "GUEST";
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

function getAllCities() {
    return detailState.countries.flatMap((country) => country.cities);
}

function getCityName(cityId) {
    return getAllCities().find((city) => city.id === cityId)?.name || "Невідоме місто";
}

function getCityCountryId(cityId) {
    return getAllCities().find((city) => city.id === cityId)?.countryId || null;
}

function getCountryName(countryId) {
    return detailState.countries.find((country) => country.id === countryId)?.name || "Невідома країна";
}

function formatStayRange(checkInDate, checkOutDate) {
    if (!checkInDate || !checkOutDate) {
        return "Дати не задані";
    }
    return `${formatDate(checkInDate)} - ${formatDate(checkOutDate)}`;
}

function formatDate(value) {
    if (!value) {
        return "—";
    }
    return new Intl.DateTimeFormat("uk-UA").format(new Date(value));
}

function formatMoney(value) {
    return new Intl.NumberFormat("uk-UA", {
        style: "currency",
        currency: "UAH",
        maximumFractionDigits: 2
    }).format(Number(value || 0));
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;")
        .replaceAll("'", "&#39;");
}

function showFeedback(element, message, tone = "") {
    element.textContent = message || "";
    element.classList.remove("success", "error");
    if (tone) {
        element.classList.add(tone);
    }
}

function toDateInputValue(date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function offsetDate(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
}

async function logout() {
    await fetch("/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" }
    }).catch(() => null);
    detailState.authUser = null;
    renderSession();
    showFeedback(detailRefs.roomFilterMessage, "Сесію завершено.", "success");
}

async function apiFetch(path, options = {}) {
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
