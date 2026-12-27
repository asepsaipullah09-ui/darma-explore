// =====================================
// DARMAEXPLORE - STAFF MANAGEMENT
// =====================================

const STAFF_DATA_URL = "../data/status-wahana.json";

const STAFF_STORAGE_KEY = "darmaExploreWahanaStatus";
const ADMIN_ATTRACTIONS_KEY = "darmaExploreAttractions";

const STAFF_VALID_STATUSES = [
    "Beroperasi",
    "Tidak beroperasi",
    "Perlu konfirmasi"
];

const activitySelect = document.getElementById("activitySelect");
const statusSelect = document.getElementById("statusSelect");
const noteInput = document.getElementById("noteInput");
const updateForm = document.getElementById("statusUpdateForm");
const activityList = document.getElementById("activityList");
const refreshButton = document.getElementById("refreshButton");
const formMessage = document.getElementById("formMessage");

const totalCount = document.getElementById("totalCount");
const operatingCount = document.getElementById("operatingCount");
const closedCount = document.getElementById("closedCount");
const unknownCount = document.getElementById("unknownCount");

let activities = [];
let savedStatuses = {};


// ESCAPE HTML
function staffEscapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// READ STATUS STORAGE
function readStaffStorage() {
    try {
        const saved = localStorage.getItem(STAFF_STORAGE_KEY);

        if (!saved) return {};

        const parsed = JSON.parse(saved);

        if (
            typeof parsed !== "object" ||
            parsed === null ||
            Array.isArray(parsed)
        ) {
            return {};
        }

        return parsed;

    } catch (error) {
        console.error("Gagal membaca status:", error);
        return {};
    }
}


// LOAD DATA
async function loadStaffData() {

    activityList.innerHTML =
        '<p class="staff-empty">Memuat daftar wahana...</p>';

    try {
        const response = await fetch(STAFF_DATA_URL);

        if (!response.ok) {
            throw new Error("Data wahana gagal dimuat.");
        }

        const baseData = await response.json();

        if (!Array.isArray(baseData)) {
            throw new Error("Format data dasar tidak valid.");
        }

        savedStatuses = readStaffStorage();

        // Katalog Admin menjadi sumber daftar wahana.
        const adminCatalogRaw = localStorage.getItem(ADMIN_ATTRACTIONS_KEY);

        let catalog = baseData;

        if (adminCatalogRaw !== null) {
            const adminCatalog = JSON.parse(adminCatalogRaw);

            if (!Array.isArray(adminCatalog)) {
                throw new Error("Katalog Admin tidak valid.");
            }

            catalog = adminCatalog;
        }

        // Pertahankan status Petugas berdasarkan ID wahana.
        activities = catalog.map(item => {

            const base = baseData.find(record => record.id === item.id);
            const saved = savedStatuses[item.id];

            return {
                ...item,

                status: saved && STAFF_VALID_STATUSES.includes(saved.status)
                    ? saved.status
                    : (base?.status || "Perlu konfirmasi"),

                note: saved && typeof saved.note === "string"
                    ? saved.note
                    : (base?.note || "Belum ada pembaruan dari petugas."),

                updatedAt: saved && typeof saved.updatedAt === "string"
                    ? saved.updatedAt
                    : (base?.updatedAt || "Katalog Admin")
            };
        });

        renderActivityOptions();
        renderStaffSummary();
        renderActivityList();
        syncSelectedActivity();

    } catch (error) {
        console.error("Gagal memuat data petugas:", error);

        activityList.innerHTML = `
            <p class="staff-empty">
                Data wahana gagal dimuat.
                Periksa server lokal dan file JSON.
            </p>
        `;
    }
}


// RENDER SELECT OPTIONS
function renderActivityOptions() {

    if (activities.length === 0) {
        activitySelect.innerHTML =
            '<option value="">Belum ada wahana</option>';

        activitySelect.disabled = true;
        statusSelect.disabled = true;
        noteInput.disabled = true;

        const submitButton = updateForm.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;

        return;
    }

    activitySelect.disabled = false;

    statusSelect.disabled = false;
    noteInput.disabled = false;

    const submitButton = updateForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = false;

    activitySelect.innerHTML = activities.map(item => `
        <option value="${staffEscapeHTML(item.id)}">
            ${staffEscapeHTML(item.name)}
        </option>
    `).join("");
}


// CATEGORY LABEL
function getStaffCategoryLabel(category) {
    const categories = {
        air: "Wahana air",
        darat: "Wahana darat",
        keluarga: "Aktivitas keluarga"
    };

    return categories[category] || "Wahana wisata";
}


// STATUS CLASS
function getStaffStatusClass(status) {
    if (status === "Beroperasi") return "staff-pill-open";
    if (status === "Tidak beroperasi") return "staff-pill-closed";

    return "staff-pill-unknown";
}


// SUMMARY
function renderStaffSummary() {

    totalCount.textContent = activities.length;

    operatingCount.textContent = activities.filter(
        item => item.status === "Beroperasi"
    ).length;

    closedCount.textContent = activities.filter(
        item => item.status === "Tidak beroperasi"
    ).length;

    unknownCount.textContent = activities.filter(
        item => item.status === "Perlu konfirmasi"
    ).length;

}


// RENDER ACTIVITY LIST
function renderActivityList() {

    if (activities.length === 0) {
        activityList.innerHTML = `
            <p class="staff-empty">
                Belum ada data wahana. Admin perlu menambahkan wahana terlebih dahulu.
            </p>
        `;

        return;
    }

    activityList.innerHTML = activities.map(item => `
        <article class="staff-activity-card">

            <div class="staff-activity-top">

                <div>
                    <h3>${staffEscapeHTML(item.name)}</h3>

                    <span class="staff-activity-category">
                        ${staffEscapeHTML(getStaffCategoryLabel(item.category))}
                    </span>
                </div>

                <span class="staff-status-pill ${getStaffStatusClass(item.status)}">
                    ${staffEscapeHTML(item.status)}
                </span>

            </div>

            <p class="staff-activity-note">
                ${staffEscapeHTML(item.note)}
            </p>

            <span class="staff-activity-meta">
                Pembaruan: ${staffEscapeHTML(item.updatedAt)}
            </span>

            <button
                type="button"
                class="staff-edit-button"
                data-edit-id="${staffEscapeHTML(item.id)}">
                Edit Status
            </button>

        </article>
    `).join("");
}


// SYNC SELECTED ACTIVITY
function syncSelectedActivity() {

    const selectedActivity = activities.find(
        item => item.id === activitySelect.value
    );

    if (!selectedActivity) return;

    statusSelect.value = selectedActivity.status;
    noteInput.value = selectedActivity.note || "";
}


// EDIT BUTTON
activityList.addEventListener("click", event => {

    const editButton = event.target.closest("[data-edit-id]");

    if (!editButton) return;

    const activity = activities.find(
        item => item.id === editButton.dataset.editId
    );

    if (!activity) return;

    activitySelect.value = activity.id;

    syncSelectedActivity();

    showStaffMessage(
        "Wahana dipilih. Silakan periksa dan ubah datanya.",
        "success"
    );

    updateForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});


// SELECT CHANGE
activitySelect.addEventListener("change", () => {
    syncSelectedActivity();
    showStaffMessage("", "");
});


// FORM MESSAGE
function showStaffMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `staff-form-message ${type}`;
}


// SAVE UPDATE
updateForm.addEventListener("submit", event => {

    event.preventDefault();

    const activityId = activitySelect.value;
    const newStatus = statusSelect.value;
    const newNote = noteInput.value.trim();

    const selectedActivity = activities.find(
        item => item.id === activityId
    );

    if (!selectedActivity) {
        showStaffMessage("Pilih wahana yang valid.", "error");
        return;
    }

    if (!STAFF_VALID_STATUSES.includes(newStatus)) {
        showStaffMessage("Status tidak valid.", "error");
        return;
    }

    if (newNote.length < 5) {
        showStaffMessage(
            "Catatan minimal harus terdiri dari 5 karakter.",
            "error"
        );

        return;
    }

    // Baca ulang penyimpanan sebelum menambahkan pembaruan.
    savedStatuses = readStaffStorage();

    const updatedAt = new Date().toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short"
    });

    savedStatuses[activityId] = {
        status: newStatus,
        note: newNote,
        updatedAt: updatedAt
    };

    try {

        localStorage.setItem(
            STAFF_STORAGE_KEY,
            JSON.stringify(savedStatuses)
        );

        selectedActivity.status = newStatus;
        selectedActivity.note = newNote;
        selectedActivity.updatedAt = updatedAt;

        renderStaffSummary();
        renderActivityList();

        showStaffMessage(
            `Status ${selectedActivity.name} berhasil diperbarui.`,
            "success"
        );

    } catch (error) {

        console.error("Gagal menyimpan pembaruan:", error);

        showStaffMessage(
            "Gagal menyimpan data. Periksa penyimpanan browser.",
            "error"
        );

    }

});


// REFRESH
refreshButton.addEventListener("click", loadStaffData);


// OTHER TABS
window.addEventListener("storage", event => {

    if (
        event.key === STAFF_STORAGE_KEY ||
        event.key === ADMIN_ATTRACTIONS_KEY
    ) {
        loadStaffData();
    }

});


// INITIALIZE
loadStaffData();
