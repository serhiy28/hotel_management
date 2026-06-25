const bookingDetailState = {
    authUser: null,
    bookingId: null,
    booking: null,
    room: null,
    hotel: null,
    payment: null,
    review: null,
    countries: []
};

const bookingRefs = {};
let bookingMapsApiPromise = null;

document.addEventListener("DOMContentLoaded", () => {
    cacheBookingRefs();
    bindBookingEvents();
    bootstrapBookingPage();
});

function cacheBookingRefs() {
    bookingRefs.bookingTitle = document.getElementById("bookingTitle");
    bookingRefs.bookingSubtitle = document.getElementById("bookingSubtitle");
    bookingRefs.bookingBadges = document.getElementById("bookingBadges");
    bookingRefs.sessionStatus = document.getElementById("sessionStatus");
    bookingRefs.sessionHint = document.getElementById("sessionHint");
    bookingRefs.loginPageButton = document.getElementById("loginPageButton");
    bookingRefs.hotelPageButton = document.getElementById("hotelPageButton");
    bookingRefs.logoutButton = document.getElementById("logoutButton");
    bookingRefs.bookingPageMessage = document.getElementById("bookingPageMessage");
    bookingRefs.bookingMetrics = document.getElementById("bookingMetrics");
    bookingRefs.bookingActions = document.getElementById("bookingActions");
    bookingRefs.hotelInfoCard = document.getElementById("hotelInfoCard");
    bookingRefs.bookingMapCanvas = document.getElementById("bookingMapCanvas");
    bookingRefs.bookingMapFrame = document.getElementById("bookingMapFrame");
    bookingRefs.bookingMapFallback = document.getElementById("bookingMapFallback");
    bookingRefs.roomInfoCard = document.getElementById("roomInfoCard");
    bookingRefs.paymentInfoCard = document.getElementById("paymentInfoCard");
    bookingRefs.reviewInfoCard = document.getElementById("reviewInfoCard");
    bookingRefs.reviewForm = document.getElementById("reviewForm");
    bookingRefs.reviewRatingInput = document.getElementById("reviewRatingInput");
    bookingRefs.reviewCommentInput = document.getElementById("reviewCommentInput");
    bookingRefs.reviewMessage = document.getElementById("reviewMessage");
}

function bindBookingEvents() {
    bookingRefs.logoutButton.addEventListener("click", logout);
    bookingRefs.bookingActions.addEventListener("click", handleBookingActionClick);
    bookingRefs.reviewForm.addEventListener("submit", handleReviewSubmit);
}

async function bootstrapBookingPage() {
    bookingDetailState.bookingId = resolveBookingIdFromUrl();
    if (!bookingDetailState.bookingId) {
        showFeedback(bookingRefs.bookingPageMessage, "Не вказано ідентифікатор бронювання.", "error");
        return;
    }

    try {
        await Promise.all([restoreSession(), loadCountries()]);
        await loadBookingDetails();
        renderBookingPage();
    } catch (error) {
        showFeedback(bookingRefs.bookingPageMessage, error.message, "error");
    }
}

function resolveBookingIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const rawValue = params.get("bookingId");
    const bookingId = rawValue ? Number(rawValue) : NaN;
    return Number.isFinite(bookingId) && bookingId > 0 ? bookingId : null;
}

async function restoreSession() {
    try {
        bookingDetailState.authUser = normalizeUser(await apiFetch("/user/me"));
    } catch {
        bookingDetailState.authUser = null;
    }
    renderSession();
}

function renderSession() {
    if (!bookingDetailState.authUser) {
        bookingRefs.sessionStatus.textContent = "Гість";
        bookingRefs.sessionHint.textContent = "Увійди в систему, щоб працювати з деталями бронювання, оплатою та відгуком.";
        bookingRefs.loginPageButton.classList.remove("hidden");
        bookingRefs.logoutButton.classList.add("hidden");
        return;
    }

    bookingRefs.sessionStatus.textContent = `${bookingDetailState.authUser.firstName} ${bookingDetailState.authUser.lastName}`;
    bookingRefs.sessionHint.textContent = `Роль користувача: ${getRoleLabel(bookingDetailState.authUser.role)}. Баланс: ${formatMoney(bookingDetailState.authUser.balance || 0)}.`;
    bookingRefs.loginPageButton.classList.add("hidden");
    bookingRefs.logoutButton.classList.remove("hidden");
}

async function loadCountries() {
    bookingDetailState.countries = (await apiFetch("/country/")).map((country) => ({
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

async function loadBookingDetails() {
    const booking = normalizeBooking(await apiFetch(`/booking/${bookingDetailState.bookingId}`));
    const room = normalizeRoom(await apiFetch(`/room/${booking.roomId}`));
    const hotel = normalizeHotel(await apiFetch(`/hotel/${room.hotelId}`));

    let payment = null;
    try {
        payment = normalizePayment(await apiFetch(`/payment/booking/${booking.id}`));
    } catch {
        payment = null;
    }

    let review = null;
    if (booking.reviewId) {
        try {
            review = normalizeReview(await apiFetch(`/review/${booking.reviewId}`));
        } catch {
            review = null;
        }
    }

    bookingDetailState.booking = booking;
    bookingDetailState.room = room;
    bookingDetailState.hotel = hotel;
    bookingDetailState.payment = payment;
    bookingDetailState.review = review;
}

function renderBookingPage() {
    renderBookingHeader();
    renderBookingMetrics();
    renderBookingActions();
    renderHotelInfo();
    renderBookingMap();
    renderRoomInfo();
    renderPaymentInfo();
    renderReviewInfo();
}

function renderBookingHeader() {
    const booking = bookingDetailState.booking;
    const hotel = bookingDetailState.hotel;
    const room = bookingDetailState.room;

    bookingRefs.bookingTitle.textContent = hotel ? `${hotel.name} · бронювання №${booking.id}` : `Бронювання №${booking.id}`;
    bookingRefs.bookingSubtitle.textContent = `Період проживання: ${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)}.`;
    bookingRefs.bookingBadges.innerHTML = `
        <span>${escapeHtml(booking.status)}</span>
        <span>Номер №${escapeHtml(room?.roomNumber || booking.roomId)}</span>
        <span>${escapeHtml(room?.roomType || "Тип номера не вказано")}</span>
    `;

    if (hotel?.id) {
        bookingRefs.hotelPageButton.href = `/hotel.html?hotelId=${hotel.id}`;
        bookingRefs.hotelPageButton.classList.remove("hidden");
    }
}

function renderBookingMetrics() {
    const booking = bookingDetailState.booking;
    const currentBalance = Number(bookingDetailState.authUser?.balance || 0);
    bookingRefs.bookingMetrics.innerHTML = [
        ["Статус", booking.status],
        ["Дата створення", formatDateTime(booking.bookingDate)],
        ["Сума бронювання", formatMoney(booking.totalPrice)],
        ["Поточний баланс", formatMoney(currentBalance)]
    ].map(([label, value]) => `<article class="metric-card"><p>${escapeHtml(label)}</p><strong>${escapeHtml(value)}</strong></article>`).join("");
}

function renderBookingActions() {
    const booking = bookingDetailState.booking;
    const payment = bookingDetailState.payment;
    const review = bookingDetailState.review;
    const currentBalance = Number(bookingDetailState.authUser?.balance || 0);
    const canPay = !payment && booking.status !== "CANCELLED" && currentBalance >= booking.totalPrice && ["CLIENT", "ADMIN"].includes(getRole());
    const canCancel = booking.status !== "CANCELLED" && ["CLIENT", "ADMIN", "HOTEL_OWNER"].includes(getRole());
    const canReview = !review
        && booking.status === "CONFIRMED"
        && new Date(booking.checkOutDate) <= new Date()
        && ["CLIENT", "ADMIN"].includes(getRole());

    bookingRefs.bookingActions.innerHTML = `
        ${canPay ? `<button class="ghost-button" type="button" data-booking-page-action="pay">Оплатити з балансу</button>` : ""}
        ${canCancel ? `<button class="ghost-button" type="button" data-booking-page-action="cancel">Скасувати бронювання</button>` : ""}
        <a class="ghost-link card-link-action" href="/">Повернутися до кабінету</a>
    `;

    bookingRefs.reviewForm.classList.toggle("hidden", !canReview);
}

function renderHotelInfo() {
    const hotel = bookingDetailState.hotel;
    if (!hotel) {
        bookingRefs.hotelInfoCard.innerHTML = "<p>Дані готелю недоступні.</p>";
        return;
    }

    const cityName = getCityName(hotel.cityId);
    const countryName = getCountryName(getCityCountryId(hotel.cityId));
    bookingRefs.hotelInfoCard.innerHTML = `
        <div class="entity-meta">
            <span class="pill">${"★".repeat(Math.max(hotel.stars, 1))}</span>
            <span class="pill">${escapeHtml(cityName)}</span>
            <span class="pill">${escapeHtml(countryName)}</span>
        </div>
        <h3>${escapeHtml(hotel.name)}</h3>
        <p>${escapeHtml(hotel.address || "Адреса не вказана")}</p>
        <div class="card-actions">
            <a class="ghost-link card-link-action" href="/hotel.html?hotelId=${hotel.id}">Відкрити сторінку готелю</a>
        </div>
    `;
}

function renderBookingMap() {
    const hotel = bookingDetailState.hotel;
    if (!hotel) {
        return;
    }

    const canRenderInteractiveMap = hotel.mapJavascriptApiUrl
        && Number.isFinite(hotel.latitude)
        && Number.isFinite(hotel.longitude);

    if (canRenderInteractiveMap) {
        renderInteractiveBookingMap(hotel).catch(() => {
            renderBookingMapEmbedFallback(hotel);
        });
        return;
    }

    renderBookingMapEmbedFallback(hotel);
}

async function renderInteractiveBookingMap(hotel) {
    await loadGoogleMapsApi(hotel.mapJavascriptApiUrl);
    const { Map, InfoWindow } = await google.maps.importLibrary("maps");
    const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

    const position = {
        lat: Number(hotel.latitude),
        lng: Number(hotel.longitude)
    };

    bookingRefs.bookingMapCanvas.classList.remove("hidden");
    bookingRefs.bookingMapFrame.classList.add("hidden");
    bookingRefs.bookingMapFallback.classList.add("hidden");

    const map = new Map(bookingRefs.bookingMapCanvas, {
        center: position,
        zoom: 15,
        mapId: "DEMO_MAP_ID"
    });

    const marker = new AdvancedMarkerElement({
        map,
        position,
        title: hotel.name
    });

    const infoWindow = new InfoWindow({
        content: `
            <div style="max-width:220px">
                <strong>${escapeHtml(hotel.name)}</strong><br>
                <span>${escapeHtml(hotel.address || "Адреса не вказана")}</span>
            </div>
        `
    });

    marker.addListener?.("click", () => {
        infoWindow.open({ map, anchor: marker });
    });
    infoWindow.open({ map, anchor: marker });
}

function renderBookingMapEmbedFallback(hotel) {
    if (hotel.mapEmbedUrl) {
        bookingRefs.bookingMapCanvas.classList.add("hidden");
        bookingRefs.bookingMapFrame.src = hotel.mapEmbedUrl;
        bookingRefs.bookingMapFrame.classList.remove("hidden");
        bookingRefs.bookingMapFallback.classList.add("hidden");
        return;
    }

    bookingRefs.bookingMapCanvas.classList.add("hidden");
    bookingRefs.bookingMapFrame.removeAttribute("src");
    bookingRefs.bookingMapFrame.classList.add("hidden");
    bookingRefs.bookingMapFallback.classList.remove("hidden");
}

function loadGoogleMapsApi(scriptUrl) {
    if (!scriptUrl) {
        return Promise.reject(new Error("Google Maps JavaScript API is not configured"));
    }
    if (window.google?.maps?.importLibrary) {
        return Promise.resolve();
    }
    if (bookingMapsApiPromise) {
        return bookingMapsApiPromise;
    }

    bookingMapsApiPromise = new Promise((resolve, reject) => {
        const existingScript = document.querySelector('script[data-google-maps-api="booking-page"]');
        if (existingScript) {
            existingScript.addEventListener("load", () => resolve(), { once: true });
            existingScript.addEventListener("error", () => reject(new Error("Failed to load Google Maps script")), { once: true });
            return;
        }

        const script = document.createElement("script");
        script.src = scriptUrl;
        script.async = true;
        script.defer = true;
        script.dataset.googleMapsApi = "booking-page";
        script.addEventListener("load", () => resolve(), { once: true });
        script.addEventListener("error", () => reject(new Error("Failed to load Google Maps script")), { once: true });
        document.head.appendChild(script);
    });

    return bookingMapsApiPromise;
}

function renderRoomInfo() {
    const room = bookingDetailState.room;
    const booking = bookingDetailState.booking;
    if (!room) {
        bookingRefs.roomInfoCard.innerHTML = "<p>Дані номера недоступні.</p>";
        return;
    }

    const bookingRoomStatus = resolveBookedRoomStatus(room, booking);

    bookingRefs.roomInfoCard.innerHTML = `
        <div class="entity-meta">
            <span class="pill">Кімната №${escapeHtml(room.roomNumber)}</span>
            <span class="pill">${escapeHtml(room.roomType || "Тип не вказано")}</span>
            <span class="pill">${room.capacity} гостей</span>
            <span class="status-pill ${bookingRoomStatus.className}">${bookingRoomStatus.label}</span>
        </div>
        <h3>Характеристики номера</h3>
        <ul class="booking-detail-list">
            <li>Тип номера: <strong>${escapeHtml(room.roomType || "Не вказано")}</strong></li>
            <li>Місткість: <strong>${room.capacity} гостей</strong></li>
            <li>Ціна за ніч: <strong>${formatMoney(room.pricePerNight)}</strong></li>
            <li>Технічний статус номера: <strong>${room.isAvailable === false ? "тимчасово вимкнений у системі" : "активний у системі"}</strong></li>
        </ul>
    `;
}

function renderPaymentInfo() {
    const booking = bookingDetailState.booking;
    const payment = bookingDetailState.payment;
    const currentBalance = Number(bookingDetailState.authUser?.balance || 0);
    if (!payment) {
        const missingAmount = Math.max(booking.totalPrice - currentBalance, 0);
        bookingRefs.paymentInfoCard.innerHTML = `
            <h3>Оплату ще не виконано</h3>
            <p>Поточний баланс користувача: <strong>${formatMoney(currentBalance)}</strong></p>
            <p>${missingAmount > 0 ? `Для оплати потрібно поповнити баланс щонайменше на ${formatMoney(missingAmount)}.` : "Баланс достатній для оплати."}</p>
        `;
        return;
    }

    bookingRefs.paymentInfoCard.innerHTML = `
        <div class="entity-meta">
            <span class="status-pill ${String(payment.paymentStatus).toLowerCase()}">${escapeHtml(payment.paymentStatus)}</span>
            <span class="pill">${escapeHtml(payment.paymentMethod)}</span>
        </div>
        <h3>Оплату виконано</h3>
        <ul class="booking-detail-list">
            <li>Сума: <strong>${formatMoney(payment.amount)}</strong></li>
            <li>Метод: <strong>${escapeHtml(payment.paymentMethod)}</strong></li>
            <li>Дата: <strong>${formatDateTime(payment.paymentDate)}</strong></li>
        </ul>
    `;
}

function renderReviewInfo() {
    const review = bookingDetailState.review;
    if (!review) {
        bookingRefs.reviewInfoCard.innerHTML = `
            <h3>Відгук ще не залишено</h3>
            <p>Після завершення проживання та підтвердження бронювання можна додати оцінку і коментар.</p>
        `;
        return;
    }

    bookingRefs.reviewInfoCard.innerHTML = `
        <div class="entity-meta">
            <span class="pill">${review.rating}/5</span>
        </div>
        <h3>Збережений відгук</h3>
        <p>${escapeHtml(review.comment || "Без коментаря")}</p>
        <p>Створено: <strong>${formatDateTime(review.createdAt)}</strong></p>
    `;
}

async function handleBookingActionClick(event) {
    const actionButton = event.target.closest("[data-booking-page-action]");
    if (!actionButton) {
        return;
    }

    try {
        if (actionButton.dataset.bookingPageAction === "pay") {
            await apiFetch("/payment/", {
                method: "POST",
                body: {
                    bookingId: bookingDetailState.booking.id,
                    paymentMethod: "CARD",
                    paymentStatus: "PAID"
                }
            });
            showFeedback(bookingRefs.bookingPageMessage, "Оплату успішно виконано з балансу користувача.", "success");
        }

        if (actionButton.dataset.bookingPageAction === "cancel") {
            await apiFetch(`/booking/cancel/${bookingDetailState.booking.id}`, { method: "PUT" });
            showFeedback(bookingRefs.bookingPageMessage, "Бронювання успішно скасовано.", "success");
        }

        await refreshAfterAction();
    } catch (error) {
        showFeedback(bookingRefs.bookingPageMessage, error.message, "error");
    }
}

async function handleReviewSubmit(event) {
    event.preventDefault();
    if (!bookingDetailState.authUser || !bookingDetailState.hotel || !bookingDetailState.booking) {
        return;
    }

    const rating = Number(bookingRefs.reviewRatingInput.value);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        showFeedback(bookingRefs.reviewMessage, "Оцінка має бути цілим числом від 1 до 5.", "error");
        return;
    }

    try {
        await apiFetch("/review/", {
            method: "POST",
            body: {
                userId: bookingDetailState.authUser.id,
                hotelId: bookingDetailState.hotel.id,
                bookingId: bookingDetailState.booking.id,
                rating,
                comment: bookingRefs.reviewCommentInput.value.trim()
            }
        });
        bookingRefs.reviewForm.reset();
        showFeedback(bookingRefs.reviewMessage, "Відгук успішно збережено.", "success");
        await refreshAfterAction();
    } catch (error) {
        showFeedback(bookingRefs.reviewMessage, error.message, "error");
    }
}

async function refreshAfterAction() {
    await restoreSession();
    await loadBookingDetails();
    renderBookingPage();
}

function normalizeUser(user) {
    return {
        id: Number(user.id),
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        balance: Number(user.balance || 0)
    };
}

function normalizeBooking(booking) {
    return {
        id: Number(booking.id),
        userId: Number(booking.userId),
        roomId: Number(booking.roomId),
        checkInDate: booking.checkInDate,
        checkOutDate: booking.checkOutDate,
        totalPrice: Number(booking.totalPrice || 0),
        bookingDate: booking.bookingDate,
        status: booking.status,
        paymentId: booking.paymentId || null,
        reviewId: booking.reviewId || null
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

function resolveBookedRoomStatus(room, booking) {
    if (booking?.status === "CANCELLED") {
        return { label: "Бронювання скасовано", className: "cancelled" };
    }
    if (booking?.status === "CONFIRMED") {
        return { label: "Заброньовано і підтверджено", className: "confirmed" };
    }
    if (booking?.status === "PENDING") {
        return { label: "Заброньовано, очікує підтвердження", className: "pending" };
    }
    if (room.isAvailable === false) {
        return { label: "Тимчасово недоступний", className: "cancelled" };
    }
    return { label: "Активний номер", className: "confirmed" };
}

function normalizeHotel(hotel) {
    return {
        id: Number(hotel.id),
        name: hotel.hotel_name || hotel.name,
        address: hotel.address || "",
        stars: Number(hotel.stars_rating || hotel.star_rating || 0),
        cityId: Number(hotel.cityId || hotel.city?.id || 0),
        latitude: hotel.latitude != null ? Number(hotel.latitude) : null,
        longitude: hotel.longitude != null ? Number(hotel.longitude) : null,
        placeId: hotel.placeId || hotel.place_id || null,
        mapEmbedUrl: hotel.mapEmbedUrl || null,
        mapExternalUrl: hotel.mapExternalUrl || null,
        mapJavascriptApiUrl: hotel.mapJavascriptApiUrl || null
    };
}

function normalizePayment(payment) {
    return {
        id: Number(payment.id),
        bookingId: Number(payment.bookingId),
        amount: Number(payment.amount || 0),
        paymentMethod: payment.paymentMethod,
        paymentStatus: payment.paymentStatus,
        paymentDate: payment.paymentDate
    };
}

function normalizeReview(review) {
    return {
        id: Number(review.id),
        bookingId: Number(review.bookingId),
        hotelId: Number(review.hotelId),
        rating: Number(review.rating || 0),
        comment: review.comment || "",
        createdAt: review.createdAt
    };
}

function getRole() {
    return bookingDetailState.authUser?.role || "GUEST";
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
    return bookingDetailState.countries.flatMap((country) => country.cities);
}

function getCityName(cityId) {
    return getAllCities().find((city) => city.id === cityId)?.name || "Невідоме місто";
}

function getCityCountryId(cityId) {
    return getAllCities().find((city) => city.id === cityId)?.countryId || null;
}

function getCountryName(countryId) {
    return bookingDetailState.countries.find((country) => country.id === countryId)?.name || "Невідома країна";
}

function showFeedback(element, message, tone = "") {
    element.textContent = message || "";
    element.classList.remove("success", "error");
    if (tone) {
        element.classList.add(tone);
    }
}

function formatDate(value) {
    if (!value) {
        return "—";
    }
    return new Intl.DateTimeFormat("uk-UA").format(new Date(value));
}

function formatDateTime(value) {
    if (!value) {
        return "—";
    }
    return new Intl.DateTimeFormat("uk-UA", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(new Date(value));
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

async function logout() {
    await fetch("/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" }
    }).catch(() => null);
    bookingDetailState.authUser = null;
    renderSession();
    showFeedback(bookingRefs.bookingPageMessage, "Сесію завершено.", "success");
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
