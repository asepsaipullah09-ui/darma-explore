// =====================================
// DARMAEXPLORE - STATUS WAHANA
// =====================================

const DATA_URL = "../data/status-wahana.json";

const STORAGE_KEY = "darmaExploreWahanaStatus";

const VALID_STATUSES = [
    "Beroperasi",
    "Tidak beroperasi",
    "Perlu konfirmasi"
];

const statusGrid = document.getElementById("statusGrid");
const searchInput = document.getElementById("searchInput");
const refreshButton = document.getElementById("refreshButton");

const totalCount = document.getElementById("totalCount");
const operatingCount = document.getElementById("operatingCount");
const closedCount = document.getElementById("closedCount");
const unknownCount = document.getElementById("unknownCount");

let wahanaData = [];
let activeFilter = "semua";


// =====================================
// ESCAPE HTML
// =====================================

function escapeHTML(value) {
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
// READ LOCAL STORAGE
// =====================================

function getSavedStatuses() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return {};
        }

        const parsedData = JSON.parse(savedData);

        if (
            typeof parsedData !== "object" ||
            parsedData === null ||
            Array.isArray(parsedData)
        ) {
            return {};
        }

        return parsedData;

    } catch (error) {
        console.error("Gagal membaca status dari localStorage:", error);
        return {};
    }
}


// =====================================
// LOAD DATA
// =====================================

async function loadWahanaData() {
    statusGrid.innerHTML =
        '<p class="loading-message">Memuat data wahana...</p>';

    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error("Gagal mengambil data JSON.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Format data wahana tidak valid.");
        }

        const savedStatuses = getSavedStatuses();

        wahanaData = data.map(function (item) {
            const saved = savedStatuses[item.id];

            if (!saved || typeof saved !== "object") {
                return item;
            }

            return {
                ...item,

                status: VALID_STATUSES.includes(saved.status)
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

        updateSummary();
        renderWahana();

    } catch (error) {
        console.error(error);

        statusGrid.innerHTML = `
            <p class="empty-message">
                Data wahana belum dapat dimuat.
                Pastikan website dijalankan melalui
                Live Server atau server lokal.
            </p>
        `;
    }
}


// =====================================
// STATUS CLASS
// =====================================

function getStatusClass(status) {
    if (status === "Beroperasi") {
        return "status-beroperasi";
    }

    if (status === "Tidak beroperasi") {
        return "status-tidak-beroperasi";
    }

    return "status-perlu-konfirmasi";
}


// =====================================
// CATEGORY LABEL
// =====================================

function getCategoryLabel(category) {
    const labels = {
        air: "Wahana Air",
        darat: "Wahana Darat",
        keluarga: "Aktivitas Keluarga"
    };

    return labels[category] || "Wahana Wisata";
}


// =====================================
// UPDATE SUMMARY
// =====================================

function updateSummary() {
    totalCount.textContent = wahanaData.length;

    operatingCount.textContent = wahanaData.filter(
        item => item.status === "Beroperasi"
    ).length;

    closedCount.textContent = wahanaData.filter(
        item => item.status === "Tidak beroperasi"
    ).length;

    unknownCount.textContent = wahanaData.filter(
        item => item.status === "Perlu konfirmasi"
    ).length;
}


// =====================================
// RENDER CARDS
// =====================================

function renderWahana() {
    const keyword = searchInput.value.trim().toLowerCase();

    const filteredData = wahanaData.filter(function (item) {

        const matchesCategory =
            activeFilter === "semua" ||
            item.category === activeFilter;

        const matchesKeyword =
            item.name.toLowerCase().includes(keyword);

        return matchesCategory && matchesKeyword;
    });


    if (filteredData.length === 0) {
        statusGrid.innerHTML = `
            <p class="empty-message">
                Tidak ada wahana yang sesuai dengan pencarian.
            </p>
        `;

        return;
    }


    statusGrid.innerHTML = filteredData.map(function (item) {

        return `
            <article class="status-card">

                <div class="status-card-top">
                    <span class="status-category">
                        ${escapeHTML(getCategoryLabel(item.category))}
                    </span>

                    <span class="status-badge ${getStatusClass(item.status)}">
                        ${escapeHTML(item.status)}
                    </span>
                </div>

                <h3>${escapeHTML(item.name)}</h3>

                <p class="status-description">
                    ${escapeHTML(item.description)}
                </p>

                <div class="status-card-note">
                    <small>CATATAN OPERASIONAL</small>
                    <p>${escapeHTML(item.note)}</p>
                </div>

                <span class="status-updated">
                    Informasi: ${escapeHTML(item.updatedAt)}
                </span>

            </article>
        `;

    }).join("");
}


// =====================================
// SEARCH
// =====================================

searchInput.addEventListener("input", renderWahana);


// =====================================
// CATEGORY FILTER
// =====================================

const filterButtons = document.querySelectorAll(".filter-button");

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        activeFilter = button.dataset.filter;

        filterButtons.forEach(function (item) {
            const isActive = item === button;

            item.classList.toggle("active", isActive);
            item.setAttribute("aria-pressed", String(isActive));
        });

        renderWahana();

    });

});


// =====================================
// REFRESH BUTTON
// =====================================

refreshButton.addEventListener("click", function () {
    loadWahanaData();
});


// =====================================
// CROSS-TAB STORAGE UPDATE
// =====================================

window.addEventListener("storage", function (event) {
    if (event.key === STORAGE_KEY) {
        loadWahanaData();
    }
});


// =====================================
// INITIALIZE
// =====================================

loadWahanaData();
