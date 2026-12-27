// =====================================
// DARMAEXPLORE - PUBLIC ATTRACTION STATUS
// =====================================

const DATA_URL = "../data/status-wahana.json";

const STATUS_STORAGE_KEY = "darmaExploreWahanaStatus";
const ADMIN_ATTRACTIONS_KEY = "darmaExploreAttractions";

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


// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// READ STATUS STORAGE
function getSavedStatuses() {
    try {
        const saved = localStorage.getItem(STATUS_STORAGE_KEY);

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


// CATEGORY LABEL
function getCategoryLabel(category) {
    const labels = {
        air: "Wahana Air",
        darat: "Wahana Darat",
        keluarga: "Aktivitas Keluarga"
    };

    return labels[category] || "Wahana Wisata";
}


// STATUS CLASS
function getStatusClass(status) {
    if (status === "Beroperasi") {
        return "status-beroperasi";
    }

    if (status === "Tidak beroperasi") {
        return "status-tidak-beroperasi";
    }

    return "status-perlu-konfirmasi";
}


// LOAD DATA
async function loadWahanaData() {
    statusGrid.innerHTML =
        '<p class="loading-message">Memuat data wahana...</p>';

    try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
            throw new Error("Data status wahana gagal dimuat.");
        }

        const baseData = await response.json();

        if (!Array.isArray(baseData)) {
            throw new Error("Format data status tidak valid.");
        }

        const savedStatuses = getSavedStatuses();

        // Katalog dari Admin diprioritaskan jika sudah tersedia.
        const adminCatalogRaw = localStorage.getItem(ADMIN_ATTRACTIONS_KEY);

        let catalog = baseData;

        if (adminCatalogRaw !== null) {
            const adminCatalog = JSON.parse(adminCatalogRaw);

            if (!Array.isArray(adminCatalog)) {
                throw new Error("Katalog Admin tidak valid.");
            }

            catalog = adminCatalog;
        }

        // Gabungkan katalog, status awal, dan pembaruan Petugas.
        wahanaData = catalog.map(item => {

            const base = baseData.find(record => record.id === item.id);
            const saved = savedStatuses[item.id];

            return {
                ...item,

                status: saved && VALID_STATUSES.includes(saved.status)
                    ? saved.status
                    : (base?.status || "Perlu konfirmasi"),

                note: saved && typeof saved.note === "string"
                    ? saved.note
                    : (base?.note || "Belum ada pembaruan status dari petugas."),

                updatedAt: saved && typeof saved.updatedAt === "string"
                    ? saved.updatedAt
                    : (base?.updatedAt || "Katalog Admin")
            };
        });

        updateSummary();
        renderWahana();

    } catch (error) {
        console.error(error);

        statusGrid.innerHTML = `
            <p class="empty-message">
                Data wahana belum dapat dimuat.
                Periksa file JSON dan penyimpanan browser.
            </p>
        `;
    }
}


// UPDATE SUMMARY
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


// RENDER CARDS
function renderWahana() {

    const keyword = searchInput.value.trim().toLowerCase();

    const filteredData = wahanaData.filter(item => {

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
                ${wahanaData.length === 0
                    ? "Belum ada wahana yang dikelola."
                    : "Tidak ada wahana yang sesuai dengan pencarian."}
            </p>
        `;

        return;
    }


    statusGrid.innerHTML = filteredData.map(item => `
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
    `).join("");
}


// SEARCH
searchInput.addEventListener("input", renderWahana);


// CATEGORY FILTER
const filterButtons = document.querySelectorAll(".filter-button");

filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        activeFilter = button.dataset.filter;

        filterButtons.forEach(item => {
            const isActive = item === button;

            item.classList.toggle("active", isActive);
            item.setAttribute("aria-pressed", String(isActive));
        });

        renderWahana();

    });

});


// REFRESH
refreshButton.addEventListener("click", loadWahanaData);


// UPDATE FROM OTHER TABS
window.addEventListener("storage", event => {

    if (
        event.key === STATUS_STORAGE_KEY ||
        event.key === ADMIN_ATTRACTIONS_KEY
    ) {
        loadWahanaData();
    }

});


// INITIALIZE
loadWahanaData();
