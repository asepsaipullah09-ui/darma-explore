// =====================================
// DARMAEXPLORE - STAFF MANAGEMENT
// =====================================

const STAFF_DATA_URL = "../data/status-wahana.json";

const STAFF_STORAGE_KEY = "darmaExploreWahanaStatus";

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


// =====================================
// HTML ESCAPE
// =====================================

function staffEscapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// =====================================
// READ STORAGE
// =====================================

function readStaffStorage() {
    try {
        const saved = localStorage.getItem(STAFF_STORAGE_KEY);

        if (!saved) {
            return {};
        }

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
        console.error("Gagal membaca penyimpanan status:", error);
        return {};
    }
}


// =====================================
// MERGE JSON AND LOCAL STORAGE
// =====================================

function mergeActivityData(jsonData) {
    savedStatuses = readStaffStorage();

    activities = jsonData.map(function (item) {
        const saved = savedStatuses[item.id];

        if (!saved || typeof saved !== "object") {
            return { ...item };
        }

        return {
            ...item,

            status: STAFF_VALID_STATUSES.includes(saved.status)
                ? saved.status
                : item.status,

            note: typeof saved.note === "string"
                ? saved.note
                : item.note,

            updatedAt: typeof saved.updatedAt === "string"
                ? saved.updatedAt
                : item.updatedAt
        };
    });
}


// =====================================
// LOAD JSON DATA
// =====================================

async function loadStaffData() {
    activityList.innerHTML =
        '<p class="staff-empty">Memuat daftar wahana...</p>';

    try {
        const response = await fetch(STAFF_DATA_URL);

        if (!response.ok) {
            throw new Error("File JSON tidak dapat dibaca.");
        }

        const jsonData = await response.json();

        if (!Array.isArray(jsonData)) {
            throw new Error("Format data wahana tidak valid.");
        }

        mergeActivityData(jsonData);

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


// =====================================
// RENDER SELECT OPTIONS
// =====================================

function renderActivityOptions() {
    activitySelect.innerHTML = activities.map(function (item) {

        return `
            <option value="${staffEscapeHTML(item.id)}">
                ${staffEscapeHTML(item.name)}
            </option>
        `;

    }).join("");
}


// =====================================
// STATUS CLASS
// =====================================

function getStaffStatusClass(status) {
    if (status === "Beroperasi") {
        return "staff-pill-open";
    }

    if (status === "Tidak beroperasi") {
        return "staff-pill-closed";
    }

    return "staff-pill-unknown";
}


// =====================================
// CATEGORY LABEL
// =====================================

function getStaffCategoryLabel(category) {
    const categories = {
        air: "Wahana air",
        darat: "Wahana darat",
        keluarga: "Aktivitas keluarga"
    };

    return categories[category] || "Wahana wisata";
}


// =====================================
// UPDATE SUMMARY
// =====================================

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


// =====================================
// RENDER ACTIVITY LIST
// =====================================

function renderActivityList() {

    if (activities.length === 0) {
        activityList.innerHTML = `
            <p class="staff-empty">
                Belum ada data wahana.
            </p>
        `;

        return;
    }


    activityList.innerHTML = activities.map(function (item) {

        const editedTime = item.updatedAt || "Data awal prototipe";

        return `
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
                    Pembaruan: ${staffEscapeHTML(editedTime)}
                </span>

                <button
                    type="button"
                    class="staff-edit-button"
                    data-edit-id="${staffEscapeHTML(item.id)}">
                    Edit Status
                </button>

            </article>
        `;

    }).join("");

}


// =====================================
// SYNC SELECTED ACTIVITY TO FORM
// =====================================

function syncSelectedActivity() {
    const selectedId = activitySelect.value;

    const selectedActivity = activities.find(
        item => item.id === selectedId
    );

    if (!selectedActivity) {
        return;
    }

    statusSelect.value = selectedActivity.status;
    noteInput.value = selectedActivity.note || "";
}


// =====================================
// MESSAGE
// =====================================

function showStaffMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `staff-form-message ${type}`;
}


// =====================================
// EDIT BUTTON
// =====================================

activityList.addEventListener("click", function (event) {

    const editButton = event.target.closest("[data-edit-id]");

    if (!editButton) {
        return;
    }

    const activityId = editButton.dataset.editId;

    activitySelect.value = activityId;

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


// =====================================
// SELECT CHANGE
// =====================================

activitySelect.addEventListener("change", function () {
    syncSelectedActivity();
    formMessage.textContent = "";
    formMessage.className = "staff-form-message";
});


// =====================================
// FORM SUBMISSION
// =====================================

updateForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const activityId = activitySelect.value;
    const newStatus = statusSelect.value;
    const newNote = noteInput.value.trim();

    const selectedActivity = activities.find(
        item => item.id === activityId
    );


    if (!selectedActivity) {
        showStaffMessage(
            "Silakan pilih wahana yang valid.",
            "error"
        );

        return;
    }


    if (!STAFF_VALID_STATUSES.includes(newStatus)) {
        showStaffMessage(
            "Status yang dipilih tidak valid.",
            "error"
        );

        return;
    }


    if (newNote.length < 5) {
        showStaffMessage(
            "Catatan minimal harus terdiri dari 5 karakter.",
            "error"
        );

        return;
    }


    const updatedAt = new Date().toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short"
    });


    const updatedRecord = {
        status: newStatus,
        note: newNote,
        updatedAt: updatedAt
    };


    try {

        // Ambil ulang data untuk menghindari menimpa
        // pembaruan lain yang sudah tersimpan.
        savedStatuses = readStaffStorage();

        savedStatuses[activityId] = updatedRecord;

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


// =====================================
// REFRESH
// =====================================

refreshButton.addEventListener("click", function () {
    loadStaffData();

    showStaffMessage(
        "Data telah dimuat ulang dari penyimpanan.",
        "success"
    );
});


// =====================================
// OTHER TAB UPDATES
// =====================================

window.addEventListener("storage", function (event) {

    if (event.key === STAFF_STORAGE_KEY) {
        loadStaffData();
    }

});


// =====================================
// INITIALIZE
// =====================================

loadStaffData();
