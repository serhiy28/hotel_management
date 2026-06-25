const state = {
    countries: [],
    hotels: [],
    bookingRooms: [],
    bookingHotels: [],
    activeWorkspace: "search",
    auth: {
        user: null
    },
    searchCriteria: null,
    selectedHotelId: null,
    managerHotels: [],
    bookings: [],
    payments: [],
    reviews: [],
    managedBookings: [],
    users: []
};

const refs = {};

document.addEventListener("DOMContentLoaded", () => {
    cacheRefs();
    bindEvents();
    seedDates();
    bootstrap();
});

function cacheRefs() {
    refs.sessionStatus = document.getElementById("sessionStatus");
    refs.sessionHint = document.getElementById("sessionHint");
    refs.loginPageButton = document.getElementById("loginPageButton");
    refs.auditPageButton = document.getElementById("auditPageButton");
    refs.logoutButton = document.getElementById("logoutButton");
    refs.workspaceTabs = document.getElementById("workspaceTabs");
    refs.workspaceButtons = Array.from(document.querySelectorAll("[data-workspace-tab]"));
    refs.searchWorkspace = document.getElementById("searchWorkspace");

    refs.searchForm = document.getElementById("searchForm");
    refs.countrySelect = document.getElementById("countrySelect");
    refs.citySelect = document.getElementById("citySelect");
    refs.starRatingInput = document.getElementById("starRatingInput");
    refs.hotelNameSearchInput = document.getElementById("hotelNameSearchInput");
    refs.selectedHotelFilterForm = document.getElementById("selectedHotelFilterForm");
    refs.roomTypeSearchInput = document.getElementById("roomTypeSearchInput");
    refs.capacityInput = document.getElementById("capacityInput");
    refs.minPriceInput = document.getElementById("minPriceInput");
    refs.maxPriceInput = document.getElementById("maxPriceInput");
    refs.checkInInput = document.getElementById("checkInInput");
    refs.checkOutInput = document.getElementById("checkOutInput");
    refs.searchMessage = document.getElementById("searchMessage");
    refs.searchResults = document.getElementById("searchResults");
    refs.selectedHotelSection = document.getElementById("selectedHotelSection");
    refs.selectedHotelTitle = document.getElementById("selectedHotelTitle");
    refs.selectedHotelHint = document.getElementById("selectedHotelHint");
    refs.selectedHotelMeta = document.getElementById("selectedHotelMeta");
    refs.selectedHotelRooms = document.getElementById("selectedHotelRooms");

    refs.clientWorkspace = document.getElementById("clientWorkspace");
    refs.bookingMessage = document.getElementById("bookingMessage");
    refs.bookingList = document.getElementById("bookingList");
    refs.refreshBookingsButton = document.getElementById("refreshBookingsButton");
    refs.profileWorkspace = document.getElementById("profileWorkspace");
    refs.profileForm = document.getElementById("profileForm");
    refs.profileMessage = document.getElementById("profileMessage");
    refs.profileUsernameInput = document.getElementById("profileUsernameInput");
    refs.profileFirstNameInput = document.getElementById("profileFirstNameInput");
    refs.profileLastNameInput = document.getElementById("profileLastNameInput");
    refs.profileEmailInput = document.getElementById("profileEmailInput");
    refs.profilePhoneInput = document.getElementById("profilePhoneInput");
    refs.profilePasswordForm = document.getElementById("profilePasswordForm");
    refs.profilePasswordInput = document.getElementById("profilePasswordInput");
    refs.profilePasswordConfirmInput = document.getElementById("profilePasswordConfirmInput");
    refs.profilePasswordMessage = document.getElementById("profilePasswordMessage");
    refs.profilePasswordHint = document.getElementById("profilePasswordHint");
    refs.profileBalanceValue = document.getElementById("profileBalanceValue");
    refs.balanceTopUpForm = document.getElementById("balanceTopUpForm");
    refs.balanceTopUpAmountInput = document.getElementById("balanceTopUpAmountInput");
    refs.balanceTopUpMessage = document.getElementById("balanceTopUpMessage");

    refs.managerWorkspace = document.getElementById("managerWorkspace");
    refs.adminWorkspace = document.getElementById("adminWorkspace");
    refs.createHotelForm = document.getElementById("createHotelForm");
    refs.createRoomForm = document.getElementById("createRoomForm");
    refs.hotelCitySelect = document.getElementById("hotelCitySelect");
    refs.roomHotelSelect = document.getElementById("roomHotelSelect");
    refs.managerHotelsList = document.getElementById("managerHotelsList");
    refs.adminHotelMessage = document.getElementById("adminHotelMessage");
    refs.managerRoomMessage = document.getElementById("managerRoomMessage");
    refs.managerBookingMessage = document.getElementById("managerBookingMessage");
    refs.managedBookingList = document.getElementById("managedBookingList");
    refs.refreshManagedBookingsButton = document.getElementById("refreshManagedBookingsButton");
    refs.userManagementList = document.getElementById("userManagementList");
    refs.userAdminMessage = document.getElementById("userAdminMessage");
    refs.refreshUsersButton = document.getElementById("refreshUsersButton");
    refs.hotelOwnerIdInput = document.getElementById("hotelOwnerIdInput");
    refs.hotelNameInput = document.getElementById("hotelNameInput");
    refs.hotelAddressInput = document.getElementById("hotelAddressInput");
    refs.hotelStarsInput = document.getElementById("hotelStarsInput");
    refs.roomNumberInput = document.getElementById("roomNumberInput");
    refs.roomTypeInput = document.getElementById("roomTypeInput");
    refs.roomPriceInput = document.getElementById("roomPriceInput");
    refs.roomCapacityInput = document.getElementById("roomCapacityInput");
    refs.roomAvailabilityInput = document.getElementById("roomAvailabilityInput");

    refs.reportWorkspace = document.getElementById("reportWorkspace");
    refs.reportForm = document.getElementById("reportForm");
    refs.reportMessage = document.getElementById("reportMessage");
    refs.reportSummary = document.getElementById("reportSummary");
    refs.reportHotels = document.getElementById("reportHotels");
    refs.reportFromInput = document.getElementById("reportFromInput");
    refs.reportToInput = document.getElementById("reportToInput");
    refs.reportOwnerField = document.getElementById("reportOwnerField");
    refs.reportOwnerIdInput = document.getElementById("reportOwnerIdInput");
}

function bindEvents() {
    refs.searchForm.addEventListener("submit", handleSearch);
    refs.countrySelect.addEventListener("change", handleCountryChange);
    refs.searchResults.addEventListener("click", handleSearchResultActions);
    refs.selectedHotelRooms.addEventListener("click", handleSearchResultActions);
    refs.selectedHotelFilterForm.addEventListener("submit", handleSelectedHotelRoomSearch);
    refs.workspaceTabs.addEventListener("click", handleWorkspaceTabClick);
    refs.refreshBookingsButton.addEventListener("click", refreshBookingWorkspace);
    refs.bookingList.addEventListener("click", handleBookingActions);
    refs.profileForm.addEventListener("submit", handleProfileUpdate);
    refs.profilePasswordForm.addEventListener("submit", handleProfilePasswordUpdate);
    refs.balanceTopUpForm.addEventListener("submit", handleBalanceTopUp);
    refs.createHotelForm.addEventListener("submit", handleCreateHotel);
    refs.createRoomForm.addEventListener("submit", handleCreateRoom);
    refs.refreshManagedBookingsButton.addEventListener("click", refreshManagedBookingsWorkspace);
    refs.managedBookingList.addEventListener("click", handleManagedBookingActions);
    refs.refreshUsersButton.addEventListener("click", refreshAdminWorkspace);
    refs.userManagementList.addEventListener("click", handleUserManagementActions);
    refs.reportForm.addEventListener("submit", handleReportBuild);
    refs.logoutButton.addEventListener("click", logout);
}

function seedDates() {
    const today = new Date();
    refs.checkInInput.value = toDateInputValue(offsetDate(today, 1));
    refs.checkOutInput.value = toDateInputValue(offsetDate(today, 3));
    refs.reportFromInput.value = toDateInputValue(offsetDate(today, -30));
    refs.reportToInput.value = toDateInputValue(today);
}

async function bootstrap() {
    try {
        await Promise.all([loadCountries(), loadHotels()]);
        renderCountryOptions();
        populateOwnerCityOptions();
        await restoreSession();
    } catch (error) {
        showFeedback(refs.searchMessage, error.message, "error");
    }
}

async function restoreSession() {
    try {
        state.auth.user = normalizeUser(await apiFetch("/user/me"));
        renderSession();
        await refreshPrivateWorkspaces();
    } catch {
        renderSession();
        renderGuestWorkspaces();
    }
}

async function refreshCurrentUserState() {
    if (!state.auth.user) {
        return;
    }

    state.auth.user = normalizeUser(await apiFetch("/user/me"));
    renderSession();
    fillProfileForm();
}

async function loadCountries() {
    state.countries = (await apiFetch("/country/")).map(normalizeCountry);
}

async function loadHotels() {
    state.hotels = (await apiFetch("/hotel/")).map(normalizeHotel);
}

function handleCountryChange() {
    populateCityOptions(refs.countrySelect.value ? Number(refs.countrySelect.value) : null);
}

async function handleSearch(event) {
    event.preventDefault();
    state.searchCriteria = {
        countryId: refs.countrySelect.value ? Number(refs.countrySelect.value) : null,
        cityId: refs.citySelect.value ? Number(refs.citySelect.value) : null,
        starRating: refs.starRatingInput.value ? Number(refs.starRatingInput.value) : null,
        hotelName: refs.hotelNameSearchInput.value.trim(),
        capacity: refs.capacityInput.value ? Number(refs.capacityInput.value) : null,
        checkInDate: refs.checkInInput.value,
        checkOutDate: refs.checkOutInput.value,
        hotels: []
    };
    state.selectedHotelId = null;
    refs.selectedHotelMeta.innerHTML = "";
    refs.selectedHotelRooms.innerHTML = "";
    refs.selectedHotelSection.classList.add("hidden");
    showFeedback(refs.searchMessage, "");
    showFeedback(refs.selectedHotelHint, "");

    try {
        await reloadSearchResults();
        showFeedback(refs.searchMessage, "Пошук завершено. Оберіть готель, щоб переглянути доступні номери.", "success");
    } catch (error) {
        refs.searchResults.innerHTML = "";
        showFeedback(refs.searchMessage, error.message, "error");
    }
}

async function reloadSearchResults() {
    if (!state.searchCriteria) {
        return;
    }

    const query = new URLSearchParams({
        checkInDate: state.searchCriteria.checkInDate,
        checkOutDate: state.searchCriteria.checkOutDate
    });
    if (state.searchCriteria.cityId) {
        query.set("cityId", state.searchCriteria.cityId);
    }
    if (state.searchCriteria.capacity) {
        query.set("capacity", state.searchCriteria.capacity);
    }

    state.searchCriteria.rooms = [];
    const rooms = (await apiFetch(`/room/search?${query.toString()}`)).map(normalizeRoom);
    renderHotelSearchResults(rooms);

    if (state.selectedHotelId) {
        renderSelectedHotelRooms(state.selectedHotelId);
    }
}

function handleSearchResultActions(event) {
    const hotelButton = event.target.closest("button[data-hotel-id]");
    if (hotelButton) {
        renderSelectedHotelRooms(Number(hotelButton.dataset.hotelId));
        return;
    }

    const roomButton = event.target.closest("button[data-room-id]");
    if (roomButton) {
        createBooking(Number(roomButton.dataset.roomId));
    }
}

async function createBooking(roomId) {
    if (!requireRole(["CLIENT", "ADMIN"], "Для бронювання увійди як клієнт або адміністратор.")) {
        return;
    }

    try {
        await apiFetch("/booking/", {
            method: "POST",
            auth: true,
            body: {
                userId: state.auth.user.id,
                roomId,
                checkInDate: state.searchCriteria.checkInDate,
                checkOutDate: state.searchCriteria.checkOutDate
            }
        });
        await reloadSearchResults();
        await refreshCurrentUserState();
        await refreshBookingWorkspace();
        showFeedback(refs.searchMessage, "Бронювання успішно створено. Перелік доступних номерів оновлено.", "success");
    } catch (error) {
        if (error.message.includes("Room is already booked for the selected dates")) {
            await reloadSearchResults().catch(() => null);
            showFeedback(refs.searchMessage, "Номер уже зайнятий на ці дати. Результати пошуку оновлено.", "error");
            return;
        }
        showFeedback(refs.searchMessage, error.message, "error");
    }
}

async function handleBookingActions(event) {
    const button = event.target.closest("button[data-booking-action]");
    if (!button) {
        return;
    }

    const bookingId = Number(button.dataset.bookingId);
    const action = button.dataset.bookingAction;

    if (action === "cancel") {
        await cancelBooking(bookingId);
        return;
    }
    if (action === "pay") {
        await payBooking(bookingId);
        return;
    }
    if (action === "review") {
        await createReviewForBooking(bookingId);
    }
}

async function handleManagedBookingActions(event) {
    const button = event.target.closest("button[data-managed-action]");
    if (!button) {
        return;
    }

    const bookingId = Number(button.dataset.bookingId);
    const action = button.dataset.managedAction;

    try {
        if (action === "confirm") {
            await apiFetch(`/booking/confirm/${bookingId}`, { method: "PUT", auth: true });
            showFeedback(refs.managerBookingMessage, "Бронювання підтверджено менеджером.", "success");
        }
        if (action === "cancel") {
            await apiFetch(`/booking/cancel/${bookingId}`, { method: "PUT", auth: true });
            showFeedback(refs.managerBookingMessage, "Бронювання скасовано менеджером.", "success");
        }
        await refreshManagedBookingsWorkspace();
    } catch (error) {
        showFeedback(refs.managerBookingMessage, error.message, "error");
    }
}

async function handleUserManagementActions(event) {
    const button = event.target.closest("button[data-user-action]");
    if (!button) {
        return;
    }

    const userId = Number(button.dataset.userId);
    const action = button.dataset.userAction;

    try {
        if (action === "delete") {
            await apiFetch(`/user/${userId}`, { method: "DELETE", auth: true });
            showFeedback(refs.userAdminMessage, "Користувача видалено.", "success");
        }
        if (action === "block") {
            await apiFetch(`/user/${userId}/block`, { method: "PUT", auth: true });
            showFeedback(refs.userAdminMessage, "Користувача заблоковано.", "success");
        }
        if (action === "unblock") {
            await apiFetch(`/user/${userId}/unblock`, { method: "PUT", auth: true });
            showFeedback(refs.userAdminMessage, "Користувача розблоковано.", "success");
        }
        if (action === "role") {
            const role = button.dataset.role;
            await apiFetch(`/user/${userId}/role?role=${role}`, { method: "PUT", auth: true });
            showFeedback(refs.userAdminMessage, "Роль користувача оновлено.", "success");
        }
        await refreshAdminWorkspace();
    } catch (error) {
        showFeedback(refs.userAdminMessage, error.message, "error");
    }
}

async function handleProfileUpdate(event) {
    event.preventDefault();
    const previousEmail = state.auth.user.email;

    try {
        const updatedUser = normalizeUser(await apiFetch("/user/me", {
            method: "PUT",
            auth: true,
            body: {
                firstName: refs.profileFirstNameInput.value.trim(),
                lastName: refs.profileLastNameInput.value.trim(),
                email: refs.profileEmailInput.value.trim(),
                phone: refs.profilePhoneInput.value.trim()
            }
        }));

        state.auth.user = updatedUser;
        renderSession();
        fillProfileForm();

        if (previousEmail !== updatedUser.email) {
            showFeedback(refs.profileMessage, "Профіль оновлено. Оскільки email змінено, потрібно увійти повторно.", "success");
            setTimeout(() => {
                logout(true);
                window.location.href = "/login.html";
            }, 1200);
            return;
        }

        showFeedback(refs.profileMessage, "Дані профілю успішно оновлено.", "success");
    } catch (error) {
        showFeedback(refs.profileMessage, error.message, "error");
    }
}

async function handleProfilePasswordUpdate(event) {
    event.preventDefault();

    const password = refs.profilePasswordInput.value;
    const passwordConfirmation = refs.profilePasswordConfirmInput.value;

    if (password !== passwordConfirmation) {
        showFeedback(refs.profilePasswordMessage, "Підтвердження пароля не збігається з новим паролем.", "error");
        return;
    }

    try {
        const updatedUser = normalizeUser(await apiFetch("/user/me/password", {
            method: "PUT",
            auth: true,
            body: {
                newPassword: password
            }
        }));

        state.auth.user = updatedUser;
        refs.profilePasswordForm.reset();
        renderSession();
        fillProfileForm();
        showFeedback(refs.profilePasswordMessage, "Локальний пароль успішно збережено. Тепер можна входити через username і пароль.", "success");
    } catch (error) {
        showFeedback(refs.profilePasswordMessage, error.message, "error");
    }
}

async function handleBalanceTopUp(event) {
    event.preventDefault();

    try {
        const updatedUser = normalizeUser(await apiFetch("/user/me/top-up", {
            method: "POST",
            auth: true,
            body: {
                amount: Number(refs.balanceTopUpAmountInput.value)
            }
        }));

        state.auth.user = updatedUser;
        refs.balanceTopUpForm.reset();
        renderSession();
        fillProfileForm();
        renderBookings();
        showFeedback(refs.balanceTopUpMessage, "Баланс успішно поповнено.", "success");
    } catch (error) {
        showFeedback(refs.balanceTopUpMessage, error.message, "error");
    }
}

async function cancelBooking(bookingId) {
    try {
        await apiFetch(`/booking/cancel/${bookingId}`, { method: "PUT", auth: true });
        await refreshBookingWorkspace();
        if (state.searchCriteria) {
            await reloadSearchResults().catch(() => null);
        }
        showFeedback(refs.bookingMessage, "Бронювання успішно скасовано.", "success");
    } catch (error) {
        showFeedback(refs.bookingMessage, error.message, "error");
    }
}

async function payBooking(bookingId) {
    try {
        await apiFetch("/payment/", {
            method: "POST",
            auth: true,
            body: {
                bookingId,
                paymentMethod: "CARD",
                paymentStatus: "PAID"
            }
        });
        await refreshCurrentUserState();
        await refreshBookingWorkspace();
        showFeedback(refs.bookingMessage, "Оплату успішно зафіксовано.", "success");
    } catch (error) {
        showFeedback(refs.bookingMessage, error.message, "error");
    }
}

async function createReviewForBooking(bookingId) {
    const ratingRaw = window.prompt("Оціни перебування від 1 до 5:");
    if (ratingRaw === null) {
        return;
    }

    const rating = Number(ratingRaw);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        showFeedback(refs.bookingMessage, "Рейтинг має бути цілим числом від 1 до 5.", "error");
        return;
    }

    const comment = window.prompt("Коментар до відгуку (необов'язково):") || "";

    try {
        await apiFetch("/review/", {
            method: "POST",
            auth: true,
            body: {
                bookingId,
                rating,
                comment
            }
        });
        await refreshBookingWorkspace();
        showFeedback(refs.bookingMessage, "Відгук успішно збережено.", "success");
    } catch (error) {
        showFeedback(refs.bookingMessage, error.message, "error");
    }
}

async function refreshPrivateWorkspaces() {
    const role = getRole();
    const canUseClientDesk = ["CLIENT", "ADMIN"].includes(role);
    const canUseManagerDesk = role === "HOTEL_OWNER";
    const canUseAdminDesk = role === "ADMIN";
    const isAuthenticated = role !== "GUEST";

    refs.clientWorkspace.classList.toggle("hidden", !canUseClientDesk);
    refs.profileWorkspace.classList.toggle("hidden", !isAuthenticated);
    refs.managerWorkspace.classList.toggle("hidden", !canUseManagerDesk);
    refs.adminWorkspace.classList.toggle("hidden", !canUseAdminDesk);
    refs.reportWorkspace.classList.toggle("hidden", !(canUseManagerDesk || canUseAdminDesk));
    refs.reportOwnerField.classList.toggle("hidden", role !== "ADMIN");

    if (canUseClientDesk) {
        await refreshBookingWorkspace();
    } else {
        refs.bookingList.innerHTML = "";
        showFeedback(refs.bookingMessage, "");
    }

    if (isAuthenticated) {
        fillProfileForm();
    } else {
        refs.profileForm.reset();
        showFeedback(refs.profileMessage, "");
    }

    if (canUseManagerDesk) {
        await refreshManagerWorkspace();
        await refreshManagedBookingsWorkspace();
    } else {
        refs.managerHotelsList.innerHTML = "";
        refs.roomHotelSelect.innerHTML = "";
        refs.managedBookingList.innerHTML = "";
        showFeedback(refs.managerRoomMessage, "");
        showFeedback(refs.managerBookingMessage, "");
    }

    if (canUseAdminDesk) {
        await refreshAdminWorkspace();
    } else {
        refs.userManagementList.innerHTML = "";
        showFeedback(refs.adminHotelMessage, "");
        showFeedback(refs.userAdminMessage, "");
    }

    syncWorkspaceTabs();
}

function renderGuestWorkspaces() {
    refs.clientWorkspace.classList.add("hidden");
    refs.profileWorkspace.classList.add("hidden");
    refs.managerWorkspace.classList.add("hidden");
    refs.adminWorkspace.classList.add("hidden");
    refs.reportWorkspace.classList.add("hidden");
    refs.bookingList.innerHTML = "";
    refs.managerHotelsList.innerHTML = "";
    refs.managedBookingList.innerHTML = "";
    refs.userManagementList.innerHTML = "";
    refs.reportSummary.innerHTML = "";
    refs.reportHotels.innerHTML = "";
    syncWorkspaceTabs();
}

function fillProfileForm() {
    if (!state.auth.user) {
        return;
    }
    refs.profileFirstNameInput.value = state.auth.user.firstName || "";
    refs.profileLastNameInput.value = state.auth.user.lastName || "";
    refs.profileEmailInput.value = state.auth.user.email || "";
    refs.profilePhoneInput.value = state.auth.user.phone || "";
    refs.profileBalanceValue.textContent = formatMoney(state.auth.user.balance || 0);
}

async function refreshBookingWorkspace() {
    if (!state.auth.user) {
        return;
    }

    try {
        const [bookings, payments, reviews] = await Promise.all([
            apiFetch(`/booking/user/${state.auth.user.id}`, { auth: true }),
            apiFetch(`/payment/user/${state.auth.user.id}`, { auth: true }),
            apiFetch(`/review/user/${state.auth.user.id}`, { auth: true })
        ]);
        state.bookings = bookings.map(normalizeBooking);
        state.payments = payments.map(normalizePayment);
        state.reviews = reviews.map(normalizeReview);
        await loadBookingRelatedDetails();
        renderBookings();
    } catch (error) {
        showFeedback(refs.bookingMessage, error.message, "error");
    }
}

async function refreshManagerWorkspace() {
    try {
        state.managerHotels = (await apiFetch(`/hotel/owner/${state.auth.user.id}`, { auth: true })).map(normalizeHotel);
        populateRoomHotelOptions();
        renderManagerHotels();
    } catch (error) {
        showFeedback(refs.managerRoomMessage, error.message, "error");
    }
}

async function refreshManagedBookingsWorkspace() {
    try {
        const bookings = await apiFetch("/booking/managed", { auth: true });
        state.managedBookings = bookings.map(normalizeBooking);
        renderManagedBookings();
    } catch (error) {
        showFeedback(refs.managerBookingMessage, error.message, "error");
    }
}

async function loadBookingRelatedDetails() {
    if (!state.bookings.length) {
        state.bookingRooms = [];
        state.bookingHotels = [];
        return;
    }

    const uniqueRoomIds = [...new Set(state.bookings.map((booking) => booking.roomId).filter(Boolean))];
    const rooms = await Promise.all(
        uniqueRoomIds.map(async (roomId) => {
            try {
                return normalizeRoom(await apiFetch(`/room/${roomId}`, { auth: true }));
            } catch {
                return null;
            }
        })
    );

    state.bookingRooms = rooms.filter(Boolean);

    const uniqueHotelIds = [...new Set(state.bookingRooms.map((room) => room.hotelId).filter(Boolean))];
    const hotels = await Promise.all(
        uniqueHotelIds.map(async (hotelId) => {
            try {
                return normalizeHotel(await apiFetch(`/hotel/${hotelId}`, { auth: true }));
            } catch {
                return null;
            }
        })
    );

    state.bookingHotels = hotels.filter(Boolean);
}

async function refreshAdminWorkspace() {
    try {
        const users = await apiFetch("/user/", { auth: true });
        state.users = users.map(normalizeUser);
        renderUserManagement();
    } catch (error) {
        showFeedback(refs.userAdminMessage, error.message, "error");
    }
}

async function handleCreateHotel(event) {
    event.preventDefault();
    try {
        const payload = {
            hotel_name: refs.hotelNameInput.value.trim(),
            address: refs.hotelAddressInput.value.trim(),
            stars_rating: Number(refs.hotelStarsInput.value),
            cityId: Number(refs.hotelCitySelect.value)
        };

        if (getRole() === "ADMIN" && refs.hotelOwnerIdInput.value) {
            payload.ownerId = Number(refs.hotelOwnerIdInput.value);
        }

        await apiFetch("/hotel/", { method: "POST", auth: true, body: payload });
        refs.createHotelForm.reset();
        await loadHotels();
        await refreshAdminWorkspace();
        showFeedback(refs.adminHotelMessage, "Готель успішно додано та закріплено за менеджером.", "success");
    } catch (error) {
        showFeedback(refs.adminHotelMessage, error.message, "error");
    }
}

async function handleCreateRoom(event) {
    event.preventDefault();
    try {
        await apiFetch("/room/", {
            method: "POST",
            auth: true,
            body: {
                hotelId: Number(refs.roomHotelSelect.value),
                room_number: refs.roomNumberInput.value.trim(),
                room_type: refs.roomTypeInput.value.trim(),
                price_per_night: Number(refs.roomPriceInput.value),
                capacity: Number(refs.roomCapacityInput.value),
                is_available: refs.roomAvailabilityInput.checked
            }
        });
        refs.createRoomForm.reset();
        refs.roomAvailabilityInput.checked = true;
        await refreshManagerWorkspace();
        showFeedback(refs.managerRoomMessage, "Номер успішно додано до закріпленого готелю.", "success");
    } catch (error) {
        showFeedback(refs.managerRoomMessage, error.message, "error");
    }
}

async function handleReportBuild(event) {
    event.preventDefault();

    try {
        const fromDate = refs.reportFromInput.value;
        const toDate = refs.reportToInput.value;
        const ownerIdInput = refs.reportOwnerIdInput.value;
        const query = `fromDate=${fromDate}&toDate=${toDate}`;

        let summary;
        let hotels = [];

        if (getRole() === "ADMIN" && !ownerIdInput) {
            summary = await apiFetch(`/report/admin/summary?${query}`, { auth: true });
            refs.reportHotels.innerHTML = "";
            showFeedback(refs.reportMessage, "Загальний адміністративний звіт побудовано. Для деталізації по готелях вкажи owner ID.", "success");
        } else {
            const ownerId = getRole() === "ADMIN"
                ? Number(ownerIdInput)
                : state.auth.user.id;
            summary = await apiFetch(`/report/owner/${ownerId}/summary?${query}`, { auth: true });
            hotels = await apiFetch(`/report/owner/${ownerId}/hotels?${query}`, { auth: true });
            showFeedback(refs.reportMessage, "Звіт побудовано.", "success");
        }

        renderReportSummary(summary);
        renderReportHotels(hotels);
    } catch (error) {
        showFeedback(refs.reportMessage, error.message, "error");
    }
}

function renderSession() {
    if (!state.auth.user) {
        refs.sessionStatus.textContent = "Гість";
        refs.sessionHint.textContent = "Увійди через окрему сторінку, щоб створювати бронювання, переглядати власні записи та працювати з готелями.";
        refs.loginPageButton.classList.remove("hidden");
        refs.auditPageButton.classList.add("hidden");
        refs.logoutButton.classList.add("hidden");
        return;
    }

    refs.sessionStatus.textContent = `${state.auth.user.firstName} ${state.auth.user.lastName}`;
    refs.sessionHint.textContent = `Роль користувача: ${getRoleLabel(state.auth.user.role)}. Ідентифікатор: ${state.auth.user.id}. Email: ${state.auth.user.email}`;
    refs.loginPageButton.classList.add("hidden");
    refs.auditPageButton.classList.remove("hidden");
    refs.logoutButton.classList.remove("hidden");
}

function renderCountryOptions() {
    refs.countrySelect.innerHTML = '<option value="">Будь-яка країна</option>';
    state.countries.forEach((country) => {
        refs.countrySelect.insertAdjacentHTML("beforeend", `<option value="${country.id}">${escapeHtml(country.name)}</option>`);
    });
    populateCityOptions(null);
}

function populateCityOptions(countryId) {
    const country = state.countries.find((item) => item.id === countryId);
    const cities = country ? country.cities : [];
    refs.citySelect.innerHTML = '<option value="">Будь-яке місто</option>';
    cities.forEach((city) => {
        refs.citySelect.insertAdjacentHTML("beforeend", `<option value="${city.id}">${escapeHtml(city.name)}</option>`);
    });
}

function populateOwnerCityOptions() {
    refs.hotelCitySelect.innerHTML = "";
    getAllCities().forEach((city) => {
        refs.hotelCitySelect.insertAdjacentHTML("beforeend", `<option value="${city.id}">${escapeHtml(city.name)} · ${escapeHtml(getCountryName(city.countryId))}</option>`);
    });
}

function populateRoomHotelOptions() {
    refs.roomHotelSelect.innerHTML = "";
    const hotels = getRole() === "HOTEL_OWNER" ? state.managerHotels : state.hotels;
    hotels.forEach((hotel) => {
        refs.roomHotelSelect.insertAdjacentHTML("beforeend", `<option value="${hotel.id}">${escapeHtml(hotel.name)} · ${escapeHtml(getCityName(hotel.cityId))}</option>`);
    });
}

function renderHotelSearchResults(rooms) {
    const groups = groupRoomsByHotel(rooms);
    if (!groups.length) {
        refs.searchResults.innerHTML = `<article class="entity-card"><h3>Нічого не знайдено</h3><p>Спробуйте змінити місто, місткість або часовий інтервал пошуку.</p></article>`;
        refs.selectedHotelSection.classList.add("hidden");
        return;
    }

    refs.searchResults.innerHTML = groups.map((group) => {
        const minPrice = Math.min(...group.rooms.map((room) => room.pricePerNight));
        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="pill">${"★".repeat(Math.max(group.hotel.stars, 1))}</span>
                    <span class="pill">${escapeHtml(getCityName(group.hotel.cityId))}</span>
                    <span class="pill">Вільних номерів: ${group.rooms.length}</span>
                </div>
                <h3>${escapeHtml(group.hotel.name)}</h3>
                <p>${escapeHtml(group.hotel.address || "Адреса не вказана")}</p>
                <p>Мінімальна вартість проживання: <strong>${formatMoney(minPrice)}</strong> за ніч</p>
                <div class="card-actions">
                    <button class="accent-button" type="button" data-hotel-id="${group.hotel.id}">Переглянути номери</button>
                </div>
            </article>
        `;
    }).join("");
}

function renderSelectedHotelRooms(hotelId) {
    state.selectedHotelId = hotelId;
    const hotel = getHotelById(hotelId);
    const rooms = (state.searchCriteria?.rooms || []).filter((room) => room.hotelId === hotelId);
    if (!hotel || !rooms.length) {
        refs.selectedHotelSection.classList.add("hidden");
        return;
    }

    refs.selectedHotelSection.classList.remove("hidden");
    refs.selectedHotelTitle.textContent = `${hotel.name} · доступні номери`;
    refs.selectedHotelHint.textContent = `Період проживання: ${formatDate(state.searchCriteria.checkInDate)} - ${formatDate(state.searchCriteria.checkOutDate)}. Кількість доступних номерів: ${rooms.length}.`;
    refs.selectedHotelRooms.innerHTML = rooms.map((room) => `
        <article class="entity-card">
            <div class="entity-meta">
                <span class="pill">${escapeHtml(room.roomType || "Стандарт")}</span>
                <span class="pill">${room.capacity} гостей</span>
                <span class="pill">Кімната №${escapeHtml(room.roomNumber)}</span>
            </div>
            <h3>${escapeHtml(hotel.name)}</h3>
            <p>${escapeHtml(getCityName(hotel.cityId))} · ${escapeHtml(hotel.address || "Адреса не вказана")}</p>
            <p>Ціна за ніч: <strong>${formatMoney(room.pricePerNight)}</strong></p>
            <div class="card-actions">
                <button class="accent-button" type="button" data-room-id="${room.id}" ${["CLIENT", "ADMIN"].includes(getRole()) ? "" : "disabled"}>Забронювати цей номер</button>
            </div>
        </article>
    `).join("");
}

function renderBookings() {
    if (!state.bookings.length) {
        refs.bookingList.innerHTML = `<article class="entity-card"><h3>Бронювання відсутні</h3><p>Після створення першого бронювання воно з'явиться в цьому розділі.</p></article>`;
        return;
    }

    const paymentMap = new Map(state.payments.map((payment) => [payment.bookingId, payment]));
    const reviewMap = new Map(state.reviews.map((review) => [review.bookingId, review]));

    refs.bookingList.innerHTML = state.bookings.map((booking) => {
        const payment = paymentMap.get(booking.id);
        const review = reviewMap.get(booking.id);
        const canReview = !review && booking.status === "CONFIRMED" && new Date(booking.checkOutDate) <= new Date();
        const canCancel = booking.status !== "CANCELLED";
        const canPay = !payment && booking.status !== "CANCELLED";

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="status-pill ${booking.status.toLowerCase()}">${booking.status}</span>
                    <span class="pill">Бронювання №${booking.id}</span>
                    <span class="pill">Номер №${booking.roomId}</span>
                </div>
                <h3>Період проживання</h3>
                <p>${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)}</p>
                <p>Сума: <strong>${formatMoney(booking.totalPrice)}</strong></p>
                ${payment ? `<p>Оплата: ${escapeHtml(payment.paymentStatus)} · ${escapeHtml(payment.paymentMethod)} · ${formatMoney(payment.amount)}</p>` : `<p>Оплата ще не виконана.</p>`}
                ${review ? `<p>Відгук: ${review.rating}/5 · ${escapeHtml(review.comment || "Без коментаря")}</p>` : `<p>Відгук ще не залишений.</p>`}
                <div class="card-actions">
                    ${canPay ? `<button class="ghost-button" type="button" data-booking-action="pay" data-booking-id="${booking.id}">Підтвердити оплату</button>` : ""}
                    ${canCancel ? `<button class="ghost-button" type="button" data-booking-action="cancel" data-booking-id="${booking.id}">Скасувати бронювання</button>` : ""}
                    ${canReview ? `<button class="ghost-button" type="button" data-booking-action="review" data-booking-id="${booking.id}">Залишити відгук</button>` : ""}
                </div>
            </article>
        `;
    }).join("");
}

function renderManagerHotels() {
    if (!state.managerHotels.length) {
        refs.managerHotelsList.innerHTML = `<article class="entity-card"><h3>Готелі не призначені</h3><p>Коли адміністратор закріпить за менеджером готель, він з'явиться в цьому переліку.</p></article>`;
        return;
    }

    refs.managerHotelsList.innerHTML = state.managerHotels.map((hotel) => `
        <article class="entity-card">
            <div class="entity-meta">
                <span class="pill">ID ${hotel.id}</span>
                <span class="pill">${escapeHtml(getCityName(hotel.cityId))}</span>
            </div>
            <h3>${escapeHtml(hotel.name)}</h3>
            <p>${escapeHtml(hotel.address || "Адреса не вказана")}</p>
            <p>Рейтинг: ${hotel.stars} зірок</p>
        </article>
    `).join("");
}

function renderManagedBookings() {
    if (!state.managedBookings.length) {
        refs.managedBookingList.innerHTML = `<article class="entity-card"><h3>Активні бронювання відсутні</h3><p>Усі бронювання закріпленого готелю з'являться тут автоматично.</p></article>`;
        return;
    }

    refs.managedBookingList.innerHTML = state.managedBookings.map((booking) => `
        <article class="entity-card">
            <div class="entity-meta">
                <span class="status-pill ${booking.status.toLowerCase()}">${booking.status}</span>
                <span class="pill">Бронювання №${booking.id}</span>
                <span class="pill">Номер №${booking.roomId}</span>
            </div>
            <h3>Період проживання</h3>
            <p>${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)}</p>
            <p>Сума: <strong>${formatMoney(booking.totalPrice)}</strong></p>
            <div class="card-actions">
                ${booking.status === "PENDING" ? `<button class="ghost-button" type="button" data-managed-action="confirm" data-booking-id="${booking.id}">Підтвердити</button>` : ""}
                ${booking.status !== "CANCELLED" ? `<button class="ghost-button" type="button" data-managed-action="cancel" data-booking-id="${booking.id}">Скасувати</button>` : ""}
            </div>
        </article>
    `).join("");
}

function renderUserManagement() {
    if (!state.users.length) {
        refs.userManagementList.innerHTML = `<article class="entity-card"><h3>Користувачі відсутні</h3><p>Після появи користувачів у системі вони будуть відображені в цьому списку.</p></article>`;
        return;
    }

    refs.userManagementList.innerHTML = state.users.map((user) => `
        <article class="entity-card">
            <div class="entity-meta">
                <span class="pill">ID ${user.id}</span>
                <span class="pill">${escapeHtml(getRoleLabel(user.role))}</span>
                <span class="pill">${user.blocked ? "Заблокований" : "Активний"}</span>
            </div>
            <h3>${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)}</h3>
            <p>${escapeHtml(user.email)}</p>
            <p>${escapeHtml(user.phone || "Телефон не вказано")}</p>
            <div class="card-actions">
                ${user.role !== "CLIENT" ? `<button class="ghost-button" type="button" data-user-action="role" data-user-id="${user.id}" data-role="CLIENT">Зробити клієнтом</button>` : ""}
                ${user.role !== "HOTEL_OWNER" ? `<button class="ghost-button" type="button" data-user-action="role" data-user-id="${user.id}" data-role="HOTEL_OWNER">Зробити менеджером</button>` : ""}
                ${user.role !== "ADMIN" ? `<button class="ghost-button" type="button" data-user-action="role" data-user-id="${user.id}" data-role="ADMIN">Зробити адміністратором</button>` : ""}
                ${user.blocked ? `<button class="ghost-button" type="button" data-user-action="unblock" data-user-id="${user.id}">Розблокувати</button>` : `<button class="ghost-button" type="button" data-user-action="block" data-user-id="${user.id}">Заблокувати</button>`}
                <button class="ghost-button" type="button" data-user-action="delete" data-user-id="${user.id}">Видалити</button>
            </div>
        </article>
    `).join("");
}

function renderReportSummary(summary) {
    const items = [
        ["Загальна кількість бронювань", summary.totalBookings],
        ["Підтверджені", summary.confirmedBookings],
        ["Очікують підтвердження", summary.pendingBookings],
        ["Скасовані", summary.cancelledBookings],
        ["Сплачений дохід", formatMoney(summary.paidRevenue)],
        ["Повернені кошти", formatMoney(summary.refundedRevenue)],
        ["Унікальні клієнти", summary.uniqueClients],
        ["Середній рейтинг", Number(summary.averageRating || 0).toFixed(2)]
    ];
    refs.reportSummary.innerHTML = items.map(([label, value]) => `<article class="metric-card"><p>${escapeHtml(label)}</p><strong>${escapeHtml(String(value))}</strong></article>`).join("");
}

function renderReportHotels(hotels) {
    refs.reportHotels.innerHTML = hotels.map((hotel) => `
        <article class="entity-card">
            <div class="entity-meta">
                <span class="pill">Готель №${hotel.hotelId}</span>
                <span class="pill">${hotel.totalRooms} номерів</span>
            </div>
            <h3>${escapeHtml(hotel.hotelName)}</h3>
            <p>Бронювання: ${hotel.totalBookings} · Підтверджені: ${hotel.confirmedBookings}</p>
            <p>Дохід: <strong>${formatMoney(hotel.paidRevenue)}</strong></p>
            <p>Середній рейтинг: ${Number(hotel.averageRating || 0).toFixed(2)}</p>
        </article>
    `).join("");
}

function logout(silent = false) {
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
}

async function apiFetch(path, options = {}) {
    const headers = { Accept: "application/json" };
    if (options.auth && state.auth.token) {
        headers.Authorization = `Basic ${state.auth.token}`;
    }
    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(path, {
        method: options.method || "GET",
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined
    });
    const text = await response.text();
    const payload = tryParseJson(text);
    if (!response.ok) {
        throw new Error(payload?.message || payload?.error || text || `HTTP ${response.status}`);
    }
    return payload;
}

function groupRoomsByHotel(rooms) {
    const grouped = new Map();
    rooms.forEach((room) => {
        if (!grouped.has(room.hotelId)) {
            grouped.set(room.hotelId, { hotel: getHotelById(room.hotelId), rooms: [] });
        }
        grouped.get(room.hotelId).rooms.push(room);
    });
    return Array.from(grouped.values()).filter((group) => group.hotel);
}

function requireRole(roles, message) {
    if (!state.auth.user || !roles.includes(getRole())) {
        showFeedback(refs.searchMessage, message, "error");
        return false;
    }
    return true;
}

function getRole() {
    return state.auth.user?.role || "GUEST";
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
    return state.countries.flatMap((country) => country.cities);
}

function getCountryName(countryId) {
    return state.countries.find((country) => country.id === countryId)?.name || "Невідома країна";
}

function getCityName(cityId) {
    return getAllCities().find((city) => city.id === cityId)?.name || "Невідоме місто";
}

function getHotelById(hotelId) {
    return state.hotels.find((hotel) => hotel.id === hotelId)
        || state.managerHotels.find((hotel) => hotel.id === hotelId)
        || null;
}

function normalizeCountry(country) {
    return {
        id: Number(country.id),
        name: country.country_name || country.name,
        cities: Array.isArray(country.cities) ? country.cities.map(normalizeCity) : []
    };
}

function normalizeCity(city) {
    return {
        id: Number(city.id),
        name: city.city_name || city.name,
        countryId: city.countryId || city.country?.id || null
    };
}

function normalizeHotel(hotel) {
    return {
        id: Number(hotel.id),
        name: hotel.hotel_name || hotel.name,
        address: hotel.address || "",
        stars: Number(hotel.stars_rating || hotel.star_rating || 0),
        cityId: Number(hotel.cityId || hotel.city?.id || 0)
    };
}

function normalizeRoom(room) {
    const normalized = {
        id: Number(room.id),
        roomNumber: room.room_number || room.roomNumber || "",
        roomType: room.room_type || room.roomType || "",
        pricePerNight: Number(room.price_per_night || room.pricePerNight || 0),
        capacity: Number(room.capacity || 0),
        hotelId: Number(room.hotelId || room.hotel?.id || 0)
    };
    state.searchCriteria.rooms.push(normalized);
    return normalized;
}

function normalizeUser(user) {
    return {
        id: Number(user.id),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || "",
        role: user.role,
        blocked: Boolean(user.blocked)
    };
}

function normalizeBooking(booking) {
    return {
        id: Number(booking.id),
        roomId: Number(booking.roomId),
        checkInDate: booking.checkInDate,
        checkOutDate: booking.checkOutDate,
        totalPrice: Number(booking.totalPrice || 0),
        status: booking.status,
        paymentId: booking.paymentId || null,
        reviewId: booking.reviewId || null
    };
}

function normalizePayment(payment) {
    return {
        id: Number(payment.id),
        bookingId: Number(payment.bookingId),
        amount: Number(payment.amount || 0),
        paymentMethod: payment.paymentMethod,
        paymentStatus: payment.paymentStatus
    };
}

function normalizeReview(review) {
    return {
        id: Number(review.id),
        bookingId: Number(review.bookingId),
        rating: Number(review.rating || 0),
        comment: review.comment || ""
    };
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

function formatMoney(value) {
    return `${Number(value || 0).toLocaleString("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} грн`;
}

function formatDate(value) {
    return new Date(value).toLocaleDateString("uk-UA");
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function offsetDate(date, days) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
}

function toDateInputValue(date) {
    return date.toISOString().split("T")[0];
}

function populateCityOptions(countryId) {
    const country = state.countries.find((item) => item.id === countryId);
    const cities = country ? country.cities : getAllCities();
    refs.citySelect.innerHTML = '<option value="">Будь-яке місто</option>';
    cities.forEach((city) => {
        refs.citySelect.insertAdjacentHTML("beforeend", `<option value="${city.id}">${escapeHtml(city.name)}</option>`);
    });
}

async function handleSearch(event) {
    event.preventDefault();
    state.searchCriteria = {
        countryId: refs.countrySelect.value ? Number(refs.countrySelect.value) : null,
        cityId: refs.citySelect.value ? Number(refs.citySelect.value) : null,
        starRating: refs.starRatingInput.value ? Number(refs.starRatingInput.value) : null,
        hotelName: refs.hotelNameSearchInput.value.trim(),
        capacity: refs.capacityInput.value ? Number(refs.capacityInput.value) : null,
        checkInDate: refs.checkInInput.value,
        checkOutDate: refs.checkOutInput.value,
        hotels: []
    };
    state.selectedHotelId = null;
    refs.selectedHotelMeta.innerHTML = "";
    refs.selectedHotelRooms.innerHTML = "";
    refs.selectedHotelSection.classList.add("hidden");
    showFeedback(refs.searchMessage, "");
    showFeedback(refs.selectedHotelHint, "");

    try {
        await reloadSearchResults();
        showFeedback(refs.searchMessage, "Пошук завершено. Оберіть готель, щоб переглянути усі номери та їх доступність.", "success");
    } catch (error) {
        refs.searchResults.innerHTML = "";
        showFeedback(refs.searchMessage, error.message, "error");
    }
}

async function reloadSearchResults() {
    if (!state.searchCriteria) {
        return;
    }

    const query = new URLSearchParams({
        checkInDate: state.searchCriteria.checkInDate,
        checkOutDate: state.searchCriteria.checkOutDate
    });
    if (state.searchCriteria.countryId) {
        query.set("countryId", state.searchCriteria.countryId);
    }
    if (state.searchCriteria.cityId) {
        query.set("cityId", state.searchCriteria.cityId);
    }
    if (state.searchCriteria.starRating) {
        query.set("starRating", state.searchCriteria.starRating);
    }
    if (state.searchCriteria.hotelName) {
        query.set("hotelName", state.searchCriteria.hotelName);
    }
    if (state.searchCriteria.capacity) {
        query.set("capacity", state.searchCriteria.capacity);
    }

    state.searchCriteria.hotels = (await apiFetch(`/hotel/search?${query.toString()}`)).map(normalizeHotelSearchResult);
    renderHotelSearchResults(state.searchCriteria.hotels);

    if (state.selectedHotelId) {
        await renderSelectedHotelRooms(state.selectedHotelId);
    }
}

async function handleSearchResultActions(event) {
    const hotelButton = event.target.closest("button[data-hotel-id]");
    if (hotelButton) {
        try {
            await renderSelectedHotelRooms(Number(hotelButton.dataset.hotelId));
        } catch (error) {
            showFeedback(refs.searchMessage, `Не вдалося завантажити номери готелю: ${error.message}`, "error");
        }
        return;
    }

    const roomButton = event.target.closest("button[data-room-id]");
    if (roomButton) {
        createBooking(Number(roomButton.dataset.roomId));
    }
}

function renderHotelSearchResults(hotels) {
    if (!hotels.length) {
        refs.searchResults.innerHTML = `<article class="entity-card"><h3>Нічого не знайдено</h3><p>Спробуйте змінити країну, місто, рейтинг, назву готелю або параметри поїздки.</p></article>`;
        refs.selectedHotelSection.classList.add("hidden");
        refs.selectedHotelMeta.innerHTML = "";
        return;
    }

    refs.searchResults.innerHTML = hotels.map((hotel) => {
        const cityName = getCityName(hotel.cityId);
        const countryName = getCountryName(getCityCountryId(hotel.cityId));
        const minPriceText = hotel.minAvailablePrice != null
            ? `${formatMoney(hotel.minAvailablePrice)} за ніч`
            : "Немає вільних номерів";

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="pill">${"★".repeat(Math.max(hotel.stars, 1))}</span>
                    <span class="pill">${escapeHtml(cityName)}</span>
                    <span class="pill">${escapeHtml(countryName)}</span>
                </div>
                <h3>${escapeHtml(hotel.name)}</h3>
                <p>${escapeHtml(hotel.address || "Адреса не вказана")}</p>
                <p>Усього номерів: <strong>${hotel.totalRooms}</strong>. Вільних на обрані дати: <strong>${hotel.availableRooms}</strong>.</p>
                <p>Мінімальна ціна доступного номера: <strong>${escapeHtml(minPriceText)}</strong></p>
                <div class="card-actions">
                    <a class="accent-link" href="/hotel.html?hotelId=${hotel.id}">Переглянути інформацію про номери</a>
                </div>
            </article>
        `;
    }).join("");
}

async function renderSelectedHotelRooms(hotelId) {
    if (!state.searchCriteria) {
        return;
    }

    state.selectedHotelId = hotelId;
    const hotel = getHotelById(hotelId);
    if (!hotel) {
        refs.selectedHotelSection.classList.add("hidden");
        refs.selectedHotelMeta.innerHTML = "";
        return;
    }

    const query = new URLSearchParams({
        hotelId,
        checkInDate: state.searchCriteria.checkInDate,
        checkOutDate: state.searchCriteria.checkOutDate
    });
    if (state.searchCriteria.capacity) {
        query.set("capacity", state.searchCriteria.capacity);
    }

    const [rooms, availableRooms] = await Promise.all([
        apiFetch(`/room/hotel/${hotelId}`).then((items) => items.map(normalizeRoom)),
        apiFetch(`/room/search?${query.toString()}`).then((items) => items.map(normalizeRoom))
    ]);

    refs.selectedHotelSection.classList.remove("hidden");
    refs.selectedHotelTitle.textContent = `${hotel.name} · інформація про номери`;
    refs.selectedHotelHint.textContent = `Період проживання: ${formatDate(state.searchCriteria.checkInDate)} - ${formatDate(state.searchCriteria.checkOutDate)}. Нижче наведено всі номери готелю та їх доступність для ваших умов.`;

    if (!rooms.length) {
        refs.selectedHotelMeta.innerHTML = "";
        refs.selectedHotelRooms.innerHTML = `<article class="entity-card"><h3>Номери відсутні</h3><p>Для цього готелю ще не додано жодного номера.</p></article>`;
        return;
    }

    const availableRoomIds = new Set(availableRooms.map((room) => room.id));
    refs.selectedHotelMeta.innerHTML = [
        ["Місто", getCityName(hotel.cityId)],
        ["Рейтинг", `${hotel.stars} зірок`],
        ["Усього номерів", String(rooms.length)],
        ["Вільних номерів", String(availableRooms.length)]
    ].map(([label, value]) => `<article class="metric-card"><p>${escapeHtml(label)}</p><strong>${escapeHtml(value)}</strong></article>`).join("");

    refs.selectedHotelRooms.innerHTML = rooms.map((room) => `
        <article class="entity-card">
            <div class="entity-meta">
                <span class="pill">${escapeHtml(room.roomType || "Стандарт")}</span>
                <span class="pill">${room.capacity} гостей</span>
                <span class="pill">Кімната №${escapeHtml(room.roomNumber)}</span>
                <span class="status-pill ${resolveRoomAvailabilityClass(room, availableRoomIds)}">${escapeHtml(resolveRoomAvailabilityLabel(room, availableRoomIds))}</span>
            </div>
            <h3>${escapeHtml(hotel.name)}</h3>
            <p>${escapeHtml(getCityName(hotel.cityId))} · ${escapeHtml(hotel.address || "Адреса не вказана")}</p>
            <p>Ціна за ніч: <strong>${formatMoney(room.pricePerNight)}</strong></p>
            <div class="card-actions">
                <button class="accent-button" type="button" data-room-id="${room.id}" ${canBookRoom(room, availableRoomIds) ? "" : "disabled"}>${canBookRoom(room, availableRoomIds) ? "Забронювати цей номер" : "Недоступно для бронювання"}</button>
            </div>
        </article>
    `).join("");
}

function getCityCountryId(cityId) {
    return getAllCities().find((city) => city.id === cityId)?.countryId || null;
}

function getHotelById(hotelId) {
    return state.hotels.find((hotel) => hotel.id === hotelId)
        || (state.searchCriteria?.hotels || []).find((hotel) => hotel.id === hotelId)
        || state.managerHotels.find((hotel) => hotel.id === hotelId)
        || null;
}

function normalizeHotelSearchResult(hotel) {
    return {
        id: Number(hotel.id),
        name: hotel.hotel_name || hotel.name,
        address: hotel.address || "",
        stars: Number(hotel.stars_rating || hotel.star_rating || 0),
        cityId: Number(hotel.cityId || 0),
        ownerId: hotel.ownerId != null ? Number(hotel.ownerId) : null,
        totalRooms: Number(hotel.totalRooms || 0),
        availableRooms: Number(hotel.availableRooms || 0),
        minAvailablePrice: hotel.minAvailablePrice != null ? Number(hotel.minAvailablePrice) : null
    };
}

function normalizeRoom(room) {
    return {
        id: Number(room.id),
        roomNumber: room.room_number || room.roomNumber || "",
        roomType: room.room_type || room.roomType || "",
        pricePerNight: Number(room.price_per_night || room.pricePerNight || 0),
        capacity: Number(room.capacity || 0),
        isAvailable: Boolean(room.is_available ?? room.isAvailable),
        hotelId: Number(room.hotelId || room.hotel?.id || 0)
    };
}

function canBookRoom(room, availableRoomIds) {
    return ["CLIENT", "ADMIN"].includes(getRole()) && availableRoomIds.has(room.id);
}

function resolveRoomAvailabilityLabel(room, availableRoomIds) {
    if (!room.isAvailable) {
        return "Тимчасово недоступний";
    }
    if (availableRoomIds.has(room.id)) {
        return "Вільний для бронювання";
    }
    return "Недоступний на обрані дати";
}

function resolveRoomAvailabilityClass(room, availableRoomIds) {
    if (!room.isAvailable) {
        return "cancelled";
    }
    return availableRoomIds.has(room.id) ? "confirmed" : "pending";
}

function renderBookings() {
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
}

function renderBookings() {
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
}

function renderBookings() {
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
}

function renderBookings() {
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
}

function getBookingRoomMap() {
    return new Map((state.bookingRooms || []).map((room) => [room.id, room]));
}

function getBookingHotelMap() {
    return new Map((state.bookingHotels || []).map((hotel) => [hotel.id, hotel]));
}

function getBookingHotelLocation(hotel) {
    if (!hotel) {
        return "Локація готелю буде показана після завантаження деталей.";
    }
    const cityName = hotel.cityId ? getCityName(hotel.cityId) : "Невідоме місто";
    return `${cityName} · ${hotel.address || "Адреса не вказана"}`;
}

function renderBookings() {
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
                    ${hotelLink ? `<a class="ghost-link card-link-action" href="${hotelLink}">Повна інформація про готель і номер</a>` : ""}
                    ${!payment && booking.status !== "CANCELLED"
                        ? `<button class="ghost-button" type="button" data-booking-action="pay" data-booking-id="${booking.id}" ${canPay ? "" : "disabled"}>${hasEnoughBalance ? "Оплатити з балансу" : "Недостатньо коштів"}</button>`
                        : ""}
                    ${canCancel ? `<button class="ghost-button" type="button" data-booking-action="cancel" data-booking-id="${booking.id}">Скасувати бронювання</button>` : ""}
                    ${canReview ? `<button class="ghost-button" type="button" data-booking-action="review" data-booking-id="${booking.id}">Залишити відгук</button>` : ""}
                </div>
            </article>
        `;
    }).join("");
}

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

function normalizeUser(user) {
    return {
        id: Number(user.id),
        username: user.username || "",
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || "",
        role: user.role,
        blocked: Boolean(user.blocked),
        balance: Number(user.balance || 0),
        authProvider: user.authProvider || "LOCAL"
    };
}

function fillProfileForm() {
    if (!state.auth.user) {
        return;
    }
    if (refs.profileUsernameInput) {
        refs.profileUsernameInput.value = state.auth.user.username || "";
    }
    refs.profileFirstNameInput.value = state.auth.user.firstName || "";
    refs.profileLastNameInput.value = state.auth.user.lastName || "";
    refs.profileEmailInput.value = state.auth.user.email || "";
    refs.profilePhoneInput.value = state.auth.user.phone || "";
    if (refs.profileBalanceValue) {
        refs.profileBalanceValue.textContent = formatMoney(state.auth.user.balance || 0);
    }
    if (refs.profilePasswordHint) {
        refs.profilePasswordHint.textContent = state.auth.user.authProvider === "GOOGLE"
            ? "Зараз цей акаунт входить тільки через Google. Після встановлення локального пароля ти зможеш також входити через username і пароль."
            : "Після встановлення або зміни пароля в цей акаунт можна входити як через Google, так і через username та пароль.";
    }
}

function renderSession() {
    if (!state.auth.user) {
        refs.sessionStatus.textContent = "Гість";
        refs.sessionHint.textContent = "Увійди через окрему сторінку, щоб створювати бронювання, переглядати власні записи та працювати з готелями.";
        refs.loginPageButton.classList.remove("hidden");
        refs.auditPageButton.classList.add("hidden");
        refs.logoutButton.classList.add("hidden");
        return;
    }

    refs.sessionStatus.textContent = `${state.auth.user.firstName} ${state.auth.user.lastName}`;
    refs.sessionHint.textContent = `Роль користувача: ${getRoleLabel(state.auth.user.role)}. Username: ${state.auth.user.username}. Email: ${state.auth.user.email || "не вказано"}. Баланс: ${formatMoney(state.auth.user.balance || 0)}.`;
    refs.loginPageButton.classList.add("hidden");
    refs.auditPageButton.classList.remove("hidden");
    refs.logoutButton.classList.remove("hidden");
}

async function payBooking(bookingId) {
    try {
        await apiFetch("/payment/", {
            method: "POST",
            auth: true,
            body: {
                bookingId,
                paymentMethod: "CARD",
                paymentStatus: "PAID"
            }
        });
        await refreshCurrentUserState();
        await refreshBookingWorkspace();
        showFeedback(refs.bookingMessage, "Оплату успішно виконано з балансу користувача.", "success");
    } catch (error) {
        showFeedback(refs.bookingMessage, error.message, "error");
    }
}

function renderBookings() {
    if (!state.bookings.length) {
        refs.bookingList.innerHTML = `<article class="entity-card"><h3>Бронювання відсутні</h3><p>Після створення першого бронювання воно з'явиться в цьому розділі.</p></article>`;
        return;
    }

    const paymentMap = new Map(state.payments.map((payment) => [payment.bookingId, payment]));
    const reviewMap = new Map(state.reviews.map((review) => [review.bookingId, review]));

    refs.bookingList.innerHTML = state.bookings.map((booking) => {
        const payment = paymentMap.get(booking.id);
        const review = reviewMap.get(booking.id);
        const canReview = !review && booking.status === "CONFIRMED" && new Date(booking.checkOutDate) <= new Date();
        const canCancel = booking.status !== "CANCELLED";
        const currentBalance = Number(state.auth.user?.balance || 0);
        const hasEnoughBalance = currentBalance >= booking.totalPrice;
        const canPay = !payment && booking.status !== "CANCELLED" && hasEnoughBalance;
        const missingAmount = Math.max(booking.totalPrice - currentBalance, 0);

        return `
            <article class="entity-card">
                <div class="entity-meta">
                    <span class="status-pill ${booking.status.toLowerCase()}">${booking.status}</span>
                    <span class="pill">Бронювання №${booking.id}</span>
                    <span class="pill">Номер №${booking.roomId}</span>
                </div>
                <h3>Період проживання</h3>
                <p>${formatDate(booking.checkInDate)} - ${formatDate(booking.checkOutDate)}</p>
                <p>Сума: <strong>${formatMoney(booking.totalPrice)}</strong></p>
                <p>Поточний баланс: <strong>${formatMoney(currentBalance)}</strong></p>
                ${payment
                    ? `<p>Оплата: ${escapeHtml(payment.paymentStatus)} · ${escapeHtml(payment.paymentMethod)} · ${formatMoney(payment.amount)}</p>`
                    : `<p>Оплата ще не виконана.${hasEnoughBalance ? "" : ` Для оплати потрібно поповнити баланс щонайменше на ${formatMoney(missingAmount)}.`}</p>`}
                ${review
                    ? `<p>Відгук: ${review.rating}/5 · ${escapeHtml(review.comment || "Без коментаря")}</p>`
                    : `<p>Відгук ще не залишений.</p>`}
                <div class="card-actions">
                    ${!payment && booking.status !== "CANCELLED"
                        ? `<button class="ghost-button" type="button" data-booking-action="pay" data-booking-id="${booking.id}" ${canPay ? "" : "disabled"}>${hasEnoughBalance ? "Оплатити з балансу" : "Недостатньо коштів"}</button>`
                        : ""}
                    ${canCancel ? `<button class="ghost-button" type="button" data-booking-action="cancel" data-booking-id="${booking.id}">Скасувати бронювання</button>` : ""}
                    ${canReview ? `<button class="ghost-button" type="button" data-booking-action="review" data-booking-id="${booking.id}">Залишити відгук</button>` : ""}
                </div>
            </article>
        `;
    }).join("");
}

function handleWorkspaceTabClick(event) {
    const button = event.target.closest("[data-workspace-tab]");
    if (!button) {
        return;
    }
    state.activeWorkspace = button.dataset.workspaceTab;
    syncWorkspaceTabs();
}

function getAvailableWorkspaces() {
    const role = getRole();
    const workspaces = ["search"];

    if (role !== "GUEST") {
        workspaces.push("profile");
    }
    if (["CLIENT", "ADMIN"].includes(role)) {
        workspaces.push("bookings");
    }
    if (role === "HOTEL_OWNER") {
        workspaces.push("manager");
    }
    if (role === "ADMIN") {
        workspaces.push("admin");
    }
    if (["HOTEL_OWNER", "ADMIN"].includes(role)) {
        workspaces.push("reports");
    }

    return workspaces;
}

function syncWorkspaceTabs() {
    if (!refs.workspaceButtons || !refs.searchWorkspace) {
        return;
    }

    const availableWorkspaces = getAvailableWorkspaces();
    if (!availableWorkspaces.includes(state.activeWorkspace)) {
        state.activeWorkspace = "search";
    }

    refs.workspaceButtons.forEach((button) => {
        const tabId = button.dataset.workspaceTab;
        button.classList.toggle("hidden", !availableWorkspaces.includes(tabId));
        button.classList.toggle("active", state.activeWorkspace === tabId);
    });

    refs.searchWorkspace.classList.toggle("hidden", state.activeWorkspace !== "search");
    refs.clientWorkspace.classList.toggle("hidden", state.activeWorkspace !== "bookings" || !availableWorkspaces.includes("bookings"));
    refs.profileWorkspace.classList.toggle("hidden", state.activeWorkspace !== "profile" || !availableWorkspaces.includes("profile"));
    refs.managerWorkspace.classList.toggle("hidden", state.activeWorkspace !== "manager" || !availableWorkspaces.includes("manager"));
    refs.adminWorkspace.classList.toggle("hidden", state.activeWorkspace !== "admin" || !availableWorkspaces.includes("admin"));
    refs.reportWorkspace.classList.toggle("hidden", state.activeWorkspace !== "reports" || !availableWorkspaces.includes("reports"));
}

function getRoomFilterCriteria() {
    return {
        roomType: refs.roomTypeSearchInput.value.trim(),
        capacity: refs.capacityInput.value ? Number(refs.capacityInput.value) : null,
        minPrice: refs.minPriceInput.value ? Number(refs.minPriceInput.value) : null,
        maxPrice: refs.maxPriceInput.value ? Number(refs.maxPriceInput.value) : null,
        checkInDate: refs.checkInInput.value || null,
        checkOutDate: refs.checkOutInput.value || null
    };
}

function hasStayDatesSelected() {
    return Boolean(refs.checkInInput.value && refs.checkOutInput.value);
}

async function handleSelectedHotelRoomSearch(event) {
    event.preventDefault();
    if (!state.selectedHotelId) {
        showFeedback(refs.selectedHotelHint, "Спочатку оберіть готель зі списку вище.", "error");
        return;
    }
    await renderSelectedHotelRooms(state.selectedHotelId);
}

async function handleSearch(event) {
    event.preventDefault();
    state.searchCriteria = {
        countryId: refs.countrySelect.value ? Number(refs.countrySelect.value) : null,
        cityId: refs.citySelect.value ? Number(refs.citySelect.value) : null,
        starRating: refs.starRatingInput.value ? Number(refs.starRatingInput.value) : null,
        hotelName: refs.hotelNameSearchInput.value.trim(),
        hotels: []
    };
    state.selectedHotelId = null;
    refs.selectedHotelMeta.innerHTML = "";
    refs.selectedHotelRooms.innerHTML = "";
    refs.selectedHotelSection.classList.add("hidden");
    showFeedback(refs.searchMessage, "");
    showFeedback(refs.selectedHotelHint, "");

    try {
        await reloadSearchResults();
        showFeedback(refs.searchMessage, "Пошук завершено. Оберіть готель, а потім виконайте окремий пошук номерів усередині нього.", "success");
    } catch (error) {
        refs.searchResults.innerHTML = "";
        showFeedback(refs.searchMessage, error.message, "error");
    }
}

async function reloadSearchResults() {
    if (!state.searchCriteria) {
        return;
    }

    const query = new URLSearchParams();
    if (state.searchCriteria.countryId) {
        query.set("countryId", state.searchCriteria.countryId);
    }
    if (state.searchCriteria.cityId) {
        query.set("cityId", state.searchCriteria.cityId);
    }
    if (state.searchCriteria.starRating) {
        query.set("starRating", state.searchCriteria.starRating);
    }
    if (state.searchCriteria.hotelName) {
        query.set("hotelName", state.searchCriteria.hotelName);
    }

    state.searchCriteria.hotels = (await apiFetch(`/hotel/search${query.toString() ? `?${query.toString()}` : ""}`)).map(normalizeHotelSearchResult);
    renderHotelSearchResults(state.searchCriteria.hotels);

    if (state.selectedHotelId) {
        await renderSelectedHotelRooms(state.selectedHotelId);
    }
}

async function handleSearchResultActions(event) {
    const hotelButton = event.target.closest("button[data-hotel-id]");
    if (hotelButton) {
        await renderSelectedHotelRooms(Number(hotelButton.dataset.hotelId));
        return;
    }

    const roomButton = event.target.closest("button[data-room-id]");
    if (roomButton) {
        createBooking(Number(roomButton.dataset.roomId));
    }
}

async function createBooking(roomId) {
    if (!requireRole(["CLIENT", "ADMIN"], "Для бронювання увійди як клієнт або адміністратор.")) {
        return;
    }

    const roomCriteria = getRoomFilterCriteria();
    if (!roomCriteria.checkInDate || !roomCriteria.checkOutDate) {
        showFeedback(refs.selectedHotelHint, "Щоб забронювати номер, спочатку вкажіть дату заїзду та дату виїзду.", "error");
        return;
    }

    try {
        await apiFetch("/booking/", {
            method: "POST",
            auth: true,
            body: {
                userId: state.auth.user.id,
                roomId,
                checkInDate: roomCriteria.checkInDate,
                checkOutDate: roomCriteria.checkOutDate
            }
        });
        await renderSelectedHotelRooms(state.selectedHotelId);
        await refreshBookingWorkspace();
        showFeedback(refs.searchMessage, "Бронювання успішно створено. Дані про номери оновлено.", "success");
    } catch (error) {
        if (error.message.includes("Room is already booked for the selected dates")) {
            await renderSelectedHotelRooms(state.selectedHotelId).catch(() => null);
            showFeedback(refs.selectedHotelHint, "Номер уже зайнятий на обрані дати. Список номерів оновлено.", "error");
            return;
        }
        showFeedback(refs.searchMessage, error.message, "error");
    }
}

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
                <p>Усього номерів: <strong>${hotel.totalRooms}</strong>. Активних номерів: <strong>${hotel.availableRooms}</strong>.</p>
                <p>Мінімальна ціна номера: <strong>${escapeHtml(minPriceText)}</strong></p>
                <div class="card-actions">
                    <a class="accent-link" href="/hotel.html?hotelId=${hotel.id}">Переглянути номери цього готелю</a>
                </div>
            </article>
        `;
    }).join("");
}

async function renderSelectedHotelRooms(hotelId) {
    if (!state.searchCriteria) {
        return;
    }

    state.selectedHotelId = hotelId;
    const hotel = getHotelById(hotelId);
    if (!hotel) {
        refs.selectedHotelSection.classList.add("hidden");
        refs.selectedHotelMeta.innerHTML = "";
        return;
    }

    const roomCriteria = getRoomFilterCriteria();
    const allRooms = await apiFetch(`/room/hotel/${hotelId}`).then((items) => items.map(normalizeRoom));
    const filteredRooms = allRooms.filter((room) => matchesRoomCriteria(room, roomCriteria));

    const query = new URLSearchParams({ hotelId });
    if (roomCriteria.roomType) {
        query.set("roomType", roomCriteria.roomType);
    }
    if (roomCriteria.capacity) {
        query.set("capacity", roomCriteria.capacity);
    }
    if (roomCriteria.minPrice != null) {
        query.set("minPrice", roomCriteria.minPrice);
    }
    if (roomCriteria.maxPrice != null) {
        query.set("maxPrice", roomCriteria.maxPrice);
    }
    if (roomCriteria.checkInDate) {
        query.set("checkInDate", roomCriteria.checkInDate);
    }
    if (roomCriteria.checkOutDate) {
        query.set("checkOutDate", roomCriteria.checkOutDate);
    }

    const availableRooms = await apiFetch(`/room/search?${query.toString()}`).then((items) => items.map(normalizeRoom));
    const availableRoomIds = new Set(availableRooms.map((room) => room.id));

    refs.selectedHotelSection.classList.remove("hidden");
    refs.selectedHotelTitle.textContent = `${hotel.name} · пошук номерів`;
    refs.selectedHotelHint.textContent = hasStayDatesSelected()
        ? `Використовуй фільтр нижче, щоб підібрати номер на період ${formatDate(roomCriteria.checkInDate)} - ${formatDate(roomCriteria.checkOutDate)}.`
        : "Можна відфільтрувати номери за типом, ціною та місткістю. Якщо вкажеш дати, система також перевірить реальну доступність для бронювання.";
    refs.selectedHotelSection.scrollIntoView({ behavior: "smooth", block: "start" });

    refs.selectedHotelMeta.innerHTML = [
        ["Місто", getCityName(hotel.cityId)],
        ["Рейтинг", `${hotel.stars} зірок`],
        ["Усього номерів", String(allRooms.length)],
        [hasStayDatesSelected() ? "Вільних номерів" : "Активних номерів", String(availableRooms.length)]
    ].map(([label, value]) => `<article class="metric-card"><p>${escapeHtml(label)}</p><strong>${escapeHtml(value)}</strong></article>`).join("");

    if (!filteredRooms.length) {
        refs.selectedHotelRooms.innerHTML = `<article class="entity-card"><h3>Номери не знайдено</h3><p>Для обраних параметрів у цьому готелі немає відповідних номерів.</p></article>`;
        return;
    }

    refs.selectedHotelRooms.innerHTML = filteredRooms.map((room) => `
        <article class="entity-card">
            <div class="entity-meta">
                <span class="pill">${escapeHtml(room.roomType || "Стандарт")}</span>
                <span class="pill">${room.capacity} гостей</span>
                <span class="pill">Кімната №${escapeHtml(room.roomNumber)}</span>
                <span class="status-pill ${resolveRoomAvailabilityClass(room, availableRoomIds)}">${escapeHtml(resolveRoomAvailabilityLabel(room, availableRoomIds))}</span>
            </div>
            <h3>${escapeHtml(hotel.name)}</h3>
            <p>${escapeHtml(getCityName(hotel.cityId))} · ${escapeHtml(hotel.address || "Адреса не вказана")}</p>
            <p>Ціна за ніч: <strong>${formatMoney(room.pricePerNight)}</strong></p>
            <div class="card-actions">
                <button class="accent-button" type="button" data-room-id="${room.id}" ${canBookRoom(room, availableRoomIds) ? "" : "disabled"}>${getRoomBookingActionLabel(room, availableRoomIds)}</button>
            </div>
        </article>
    `).join("");
}

function matchesRoomCriteria(room, roomCriteria) {
    const normalizedRoomType = (room.roomType || "").toLowerCase();
    const requestedRoomType = (roomCriteria.roomType || "").toLowerCase();

    return (!requestedRoomType || normalizedRoomType.includes(requestedRoomType))
        && (roomCriteria.capacity == null || room.capacity >= roomCriteria.capacity)
        && (roomCriteria.minPrice == null || room.pricePerNight >= roomCriteria.minPrice)
        && (roomCriteria.maxPrice == null || room.pricePerNight <= roomCriteria.maxPrice);
}

function canBookRoom(room, availableRoomIds) {
    return ["CLIENT", "ADMIN"].includes(getRole()) && hasStayDatesSelected() && availableRoomIds.has(room.id);
}

function getRoomBookingActionLabel(room, availableRoomIds) {
    if (!["CLIENT", "ADMIN"].includes(getRole())) {
        return "Бронювання доступне після входу";
    }
    if (!room.isAvailable) {
        return "Номер тимчасово недоступний";
    }
    if (!hasStayDatesSelected()) {
        return "Оберіть дати для бронювання";
    }
    if (!availableRoomIds.has(room.id)) {
        return "Недоступний на обрані дати";
    }
    return "Забронювати цей номер";
}

function resolveRoomAvailabilityLabel(room, availableRoomIds) {
    if (!room.isAvailable) {
        return "Тимчасово недоступний";
    }
    if (!hasStayDatesSelected()) {
        return availableRoomIds.has(room.id) ? "Активний номер" : "Не відповідає фільтру";
    }
    if (availableRoomIds.has(room.id)) {
        return "Вільний на обрані дати";
    }
    return "Недоступний на обрані дати";
}

function resolveRoomAvailabilityClass(room, availableRoomIds) {
    if (!room.isAvailable) {
        return "cancelled";
    }
    return availableRoomIds.has(room.id) ? "confirmed" : "pending";
}
