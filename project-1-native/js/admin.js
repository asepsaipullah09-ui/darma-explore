// =====================================
// DARMAEXPLORE - ADMIN DATA MANAGEMENT
// =====================================

const ADMIN_DATASETS = {
    fasilitas: {
        file: "../data/fasilitas.json",
        storageKey: "darmaExploreFacilities",
        label: "Fasilitas",
        nameLabel: "Nama fasilitas",
        descriptionLabel: "Deskripsi fasilitas",
        namePlaceholder: "Contoh: Area parkir",
        descriptionPlaceholder: "Jelaskan informasi fasilitas...",
        listTitle: "Daftar fasilitas.",
        categories: [
            "Area istirahat",
            "Kuliner",
            "Tempat ibadah",
            "Fasilitas umum",
            "Area kendaraan",
            "Lainnya"
        ],
        hasPrice: false
    },

    wahana: {
        file: "../data/wahana.json",
        storageKey: "darmaExploreAttractions",
        label: "Wahana & Harga",
        nameLabel: "Nama wahana",
        descriptionLabel: "Deskripsi wahana",
        namePlaceholder: "Contoh: Banana Boat",
        descriptionPlaceholder: "Jelaskan informasi wahana...",
        listTitle: "Daftar wahana.",
        categories: [
            "air",
            "darat",
            "keluarga"
        ],
        hasPrice: true
    },

    berita: {
        file: "../data/berita.json",
        storageKey: "darmaExploreNews",
        label: "Berita & Pengumuman",
        nameLabel: "Judul berita / pengumuman",
        descriptionLabel: "Isi berita / pengumuman",
        namePlaceholder: "Masukkan judul konten...",
        descriptionPlaceholder: "Tuliskan isi pengumuman...",
        listTitle: "Daftar berita dan pengumuman.",
        categories: [
            "Informasi",
            "Pengumuman",
            "Kegiatan",
            "Lainnya"
        ],
        hasPrice: false
    }
};


const ADMIN_REQUEST_KEY = "darmaExploreRequests";

let activeDataset = "fasilitas";
let adminRecords = {
    fasilitas: [],
    wahana: [],
    berita: []
};

let editingRecordId = null;


// =====================================
// ELEMENTS
// =====================================

const adminTabs = document.querySelectorAll(".admin-tab");

const adminRecordForm = document.getElementById("adminRecordForm");
const adminName = document.getElementById("adminName");
const adminCategory = document.getElementById("adminCategory");
const adminDescription = document.getElementById("adminDescription");
const adminPrice = document.getElementById("adminPrice");
const adminPriceNote = document.getElementById("adminPriceNote");
const adminPriceFields = document.getElementById("adminPriceFields");

const adminFormEyebrow = document.getElementById("adminFormEyebrow");
const adminFormTitle = document.getElementById("adminFormTitle");
const adminFormDescription = document.getElementById("adminFormDescription");
const adminListTitle = document.getElementById("adminListTitle");
const adminListDescription = document.getElementById("adminListDescription");

const adminRecordList = document.getElementById("adminRecordList");
const adminFormMessage = document.getElementById("adminFormMessage");

const adminCancelEdit = document.getElementById("adminCancelEdit");
const adminRefresh = document.getElementById("adminRefresh");

const adminFacilityCount = document.getElementById("adminFacilityCount");
const adminAttractionCount = document.getElementById("adminAttractionCount");
const adminNewsCount = document.getElementById("adminNewsCount");
const adminRequestCount = document.getElementById("adminRequestCount");

const adminRequestList = document.getElementById("adminRequestList");


// =====================================
// ACCESS CHECK
// =====================================

const adminSession = getCurrentSession();

if (adminSession && adminSession.role === "admin") {
    initializeAdminDashboard();
}


// =====================================
// ESCAPE HTML
// =====================================

function escapeAdminHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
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
// READ DATA
// =====================================

function readAdminDataset(type) {
    const config = ADMIN_DATASETS[type];

    try {
        const saved = localStorage.getItem(config.storageKey);

        if (saved === null) {
            return null;
        }

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            throw new Error("Format data tidak valid.");
        }

        return parsed;

    } catch (error) {
        console.error(`Gagal membaca ${type}:`, error);
        throw error;
    }
}


// =====================================
// LOAD DATASET
// =====================================

async function loadAdminDataset(type) {
    const config = ADMIN_DATASETS[type];

    try {
        const savedRecords = readAdminDataset(type);

        if (savedRecords !== null) {
            adminRecords[type] = savedRecords;
            return;
        }

        const response = await fetch(config.file);

        if (!response.ok) {
            throw new Error(`Gagal memuat ${config.file}`);
        }

        const initialData = await response.json();

        if (!Array.isArray(initialData)) {
            throw new Error("Data awal harus berbentuk array.");
        }

        adminRecords[type] = initialData;

    } catch (error) {
        console.error(error);

        if (type === activeDataset) {
            adminRecordList.innerHTML = `
                <p class="admin-empty">
                    Data gagal dimuat. Periksa file JSON
                    dan jalankan website melalui server lokal.
                </p>
            `;
        }

        throw error;
    }
}


// =====================================
// SAVE DATASET
// =====================================

function saveAdminDataset(type) {
    const config = ADMIN_DATASETS[type];

    localStorage.setItem(
        config.storageKey,
        JSON.stringify(adminRecords[type])
    );
}


// =====================================
// INITIALIZE
// =====================================

async function initializeAdminDashboard() {

    adminTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            switchAdminDataset(tab.dataset.dataset);
        });
    });

    adminRecordForm.addEventListener("submit", saveAdminRecord);

    adminCancelEdit.addEventListener("click", resetAdminForm);

    adminRefresh.addEventListener("click", refreshAdminData);

    adminRecordList.addEventListener("click", handleRecordActions);

    window.addEventListener("storage", function (event) {

        const matchingDataset = Object.keys(ADMIN_DATASETS).find(
            type => ADMIN_DATASETS[type].storageKey === event.key
        );

        if (matchingDataset) {
            loadAdminDataset(matchingDataset).then(function () {
                renderAdminRecordList();
                renderAdminSummary();
            }).catch(console.error);
        }

        if (event.key === ADMIN_REQUEST_KEY) {
            renderAdminRequests();
        }

    });

    await Promise.all(
        Object.keys(ADMIN_DATASETS).map(type =>
            loadAdminDataset(type).catch(error => {
                console.error(`Dataset ${type} belum tersedia:`, error);
            })
        )
    );

    configureAdminForm();
    renderAdminRecordList();
    renderAdminSummary();
    renderAdminRequests();

}


// =====================================
// SWITCH DATASET
// =====================================

async function switchAdminDataset(type) {

    if (!ADMIN_DATASETS[type]) {
        return;
    }

    if (editingRecordId) {
        const shouldSwitch = window.confirm(
            "Perubahan yang belum disimpan akan dibatalkan. Lanjutkan?"
        );

        if (!shouldSwitch) {
            return;
        }
    }

    activeDataset = type;

    adminTabs.forEach(function (tab) {
        const isActive = tab.dataset.dataset === type;

        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-pressed", String(isActive));
    });

    resetAdminForm();
    configureAdminForm();

    await loadAdminDataset(type);

    renderAdminRecordList();
    renderAdminSummary();

}


// =====================================
// CONFIGURE FORM
// =====================================

function configureAdminForm() {

    const config = ADMIN_DATASETS[activeDataset];

    adminFormEyebrow.textContent = config.label.toUpperCase();
    adminFormTitle.textContent = `Tambah ${config.label.toLowerCase()}.`;
    adminFormDescription.textContent =
        `Masukkan informasi ${config.label.toLowerCase()} yang akan dikelola.`;

    adminListTitle.textContent = config.listTitle;
    adminListDescription.textContent =
        `Terdapat ${adminRecords[activeDataset].length} data pada daftar ini.`;

    adminName.placeholder = config.namePlaceholder;

    adminDescription.placeholder = config.descriptionPlaceholder;

    adminPriceFields.hidden = !config.hasPrice;

    adminCategory.innerHTML = config.categories.map(function (category) {

        const label = category.charAt(0).toUpperCase() + category.slice(1);

        return `
            <option value="${escapeAdminHTML(category)}">
                ${escapeAdminHTML(label)}
            </option>
        `;

    }).join("");

}


// =====================================
// GENERATE ID
// =====================================

function generateAdminId(name) {

    const slug = name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const suffix = Math.random()
        .toString(36)
        .slice(2, 7);

    return `${slug || "data"}-${suffix}`;
}


// =====================================
// SHOW FORM MESSAGE
// =====================================

function showAdminMessage(message, type) {
    adminFormMessage.textContent = message;
    adminFormMessage.className = `admin-form-message ${type}`;
}


// =====================================
// RESET FORM
// =====================================

function resetAdminForm() {

    editingRecordId = null;

    adminRecordForm.reset();

    adminCancelEdit.hidden = true;

    adminFormTitle.textContent =
        `Tambah ${ADMIN_DATASETS[activeDataset].label.toLowerCase()}.`;

    const submitButton = adminRecordForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.innerHTML = "Simpan Data <span>→</span>";

    showAdminMessage("", "");

    configureAdminForm();

}


// =====================================
// SUBMIT FORM - CREATE / UPDATE
// =====================================

function saveAdminRecord(event) {

    event.preventDefault();

    const config = ADMIN_DATASETS[activeDataset];

    const name = adminName.value.trim();
    const category = adminCategory.value;
    const description = adminDescription.value.trim();

    const priceLabel = adminPrice.value.trim();
    const priceNote = adminPriceNote.value.trim();

    if (
        name.length < 2 ||
        description.length < 5 ||
        !category
    ) {
        showAdminMessage(
            "Periksa kembali nama, kategori, dan deskripsi.",
            "error"
        );

        return;
    }

    if (name.length > 100 || description.length > 1000) {
        showAdminMessage(
            "Data melebihi batas karakter.",
            "error"
        );

        return;
    }

    if (
        config.hasPrice &&
        (!priceLabel || !priceNote)
    ) {
        showAdminMessage(
            "Informasi harga dan ketentuannya harus diisi.",
            "error"
        );

        return;
    }


    const existingIndex = adminRecords[activeDataset].findIndex(
        item => item.id === editingRecordId
    );

    const existingRecord = existingIndex >= 0
        ? adminRecords[activeDataset][existingIndex]
        : null;

    const now = new Date().toISOString();

    let newRecord;

    if (activeDataset === "berita") {

        newRecord = {
            id: existingRecord
                ? existingRecord.id
                : generateAdminId(name),

            title: name,
            category: category,
            content: description,

            createdAt: existingRecord
                ? existingRecord.createdAt
                : now,

            updatedAt: now
        };

    } else {

        newRecord = {
            id: existingRecord
                ? existingRecord.id
                : generateAdminId(name),

            name: name,
            category: category,
            description: description,
            updatedAt: now
        };

        if (config.hasPrice) {
            newRecord.priceLabel = priceLabel;
            newRecord.priceNote = priceNote;
        }

    }


    try {

        if (existingIndex >= 0) {
            adminRecords[activeDataset][existingIndex] = newRecord;
        } else {
            adminRecords[activeDataset].unshift(newRecord);
        }

        saveAdminDataset(activeDataset);

        const wasEditing = Boolean(existingRecord);

        resetAdminForm();

        renderAdminRecordList();
        renderAdminSummary();

        showAdminMessage(
            wasEditing
                ? "Data berhasil diperbarui."
                : "Data baru berhasil ditambahkan.",
            "success"
        );

    } catch (error) {

        console.error("Gagal menyimpan data admin:", error);

        showAdminMessage(
            "Data gagal disimpan. Periksa penyimpanan browser.",
            "error"
        );

    }

}


// =====================================
// RENDER RECORD LIST
// =====================================

function renderAdminRecordList() {

    const records = adminRecords[activeDataset];

    if (!records || records.length === 0) {
        adminRecordList.innerHTML = `
            <p class="admin-empty">
                Belum ada data pada kategori ini.
                Gunakan formulir untuk menambahkan data.
            </p>
        `;

        return;
    }


    adminRecordList.innerHTML = records.map(function (record) {

        const title = activeDataset === "berita"
            ? record.title
            : record.name;

        const description = activeDataset === "berita"
            ? record.content
            : record.description;

        const categoryLabel = record.category || "Tanpa kategori";

        const priceHTML = activeDataset === "wahana"
            ? `
                <div class="admin-record-price">
                    <strong>${escapeAdminHTML(record.priceLabel)}</strong>
                    <small>${escapeAdminHTML(record.priceNote)}</small>
                </div>
            `
            : "";

        const dateValue = record.updatedAt
            ? formatAdminDate(record.updatedAt)
            : "Data awal JSON";

        return `
            <article class="admin-record-card">

                <h4>${escapeAdminHTML(title)}</h4>

                <span class="admin-record-category">
                    ${escapeAdminHTML(categoryLabel)}
                </span>

                <p>${escapeAdminHTML(description)}</p>

                ${priceHTML}

                <span class="admin-record-meta">
                    Pembaruan: ${escapeAdminHTML(dateValue)}
                </span>

                <div class="admin-record-actions">

                    <button
                        type="button"
                        class="admin-edit-button"
                        data-admin-action="edit"
                        data-record-id="${escapeAdminHTML(record.id)}">
                        Edit
                    </button>

                    <button
                        type="button"
                        class="admin-delete-button"
                        data-admin-action="delete"
                        data-record-id="${escapeAdminHTML(record.id)}">
                        Hapus
                    </button>

                </div>

            </article>
        `;

    }).join("");

}


// =====================================
// RECORD ACTIONS
// =====================================

function handleRecordActions(event) {

    const button = event.target.closest("[data-admin-action]");

    if (!button) {
        return;
    }

    const action = button.dataset.adminAction;
    const id = button.dataset.recordId;

    const record = adminRecords[activeDataset].find(
        item => item.id === id
    );

    if (!record) {
        return;
    }

    if (action === "edit") {
        editAdminRecord(record);
    }

    if (action === "delete") {
        deleteAdminRecord(record);
    }

}


// =====================================
// EDIT RECORD
// =====================================

function editAdminRecord(record) {

    editingRecordId = record.id;

    adminName.value = activeDataset === "berita"
        ? record.title
        : record.name;

    adminCategory.value = record.category;

    adminDescription.value = activeDataset === "berita"
        ? record.content
        : record.description;

    if (activeDataset === "wahana") {
        adminPrice.value = record.priceLabel || "";
        adminPriceNote.value = record.priceNote || "";
    }

    adminFormTitle.textContent = "Edit data.";
    adminCancelEdit.hidden = false;

    const submitButton = adminRecordForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.innerHTML = "Simpan Perubahan <span>→</span>";

    showAdminMessage(
        "Data dipilih untuk diedit. Periksa perubahan sebelum menyimpan.",
        "success"
    );

    adminRecordForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// =====================================
// DELETE RECORD
// =====================================

function deleteAdminRecord(record) {

    const title = activeDataset === "berita"
        ? record.title
        : record.name;

    const confirmed = window.confirm(
        `Hapus "${title}" dari data prototipe?`
    );

    if (!confirmed) {
        return;
    }

    try {

        adminRecords[activeDataset] = adminRecords[
            activeDataset
        ].filter(item => item.id !== record.id);

        saveAdminDataset(activeDataset);

        if (editingRecordId === record.id) {
            resetAdminForm();
        }

        renderAdminRecordList();
        renderAdminSummary();

        showAdminMessage(
            "Data berhasil dihapus dari penyimpanan lokal.",
            "success"
        );

    } catch (error) {

        console.error("Gagal menghapus data:", error);

        showAdminMessage(
            "Data gagal dihapus. Periksa penyimpanan browser.",
            "error"
        );

    }

}


// =====================================
// DATE FORMAT
// =====================================

function formatAdminDate(value) {

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Tanggal tidak tersedia";
    }

    return new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(date);

}


// =====================================
// REQUEST STORAGE
// =====================================

function readAdminRequests() {

    try {
        const rawData = localStorage.getItem(ADMIN_REQUEST_KEY);

        if (!rawData) {
            return [];
        }

        const parsed = JSON.parse(rawData);

        if (!Array.isArray(parsed)) {
            throw new Error("Format data permintaan tidak valid.");
        }

        return parsed.filter(function (item) {
            return (
                item &&
                typeof item === "object" &&
                typeof item.id === "string"
            );
        });

    } catch (error) {
        console.error("Gagal membaca permintaan admin:", error);
        return null;
    }

}


// =====================================
// RENDER REQUEST OVERVIEW
// =====================================

function renderAdminRequests() {

    const requests = readAdminRequests();

    if (requests === null) {
        adminRequestList.innerHTML = `
            <p class="admin-empty">
                Data permintaan gagal dibaca.
            </p>
        `;

        return;
    }

    adminRequestCount.textContent = requests.length;

    if (requests.length === 0) {
        adminRequestList.innerHTML = `
            <p class="admin-empty">
                Belum ada permintaan wisatawan.
            </p>
        `;

        return;
    }


    const sortedRequests = [...requests].sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
    });


    adminRequestList.innerHTML = sortedRequests.map(function (item) {

        const visitorName = item.visitorName || item.visitorUsername;

        const statusClass = String(item.status || "Menunggu")
            .toLowerCase()
            .replace(/\s+/g, "-");

        const responseHTML = item.response
            ? `
                <div class="admin-request-response">
                    <strong>Jawaban petugas</strong>
                    <p>${escapeAdminHTML(item.response)}</p>
                </div>
            `
            : "";

        return `
            <article class="admin-request-card">

                <div class="admin-request-top">

                    <div>
                        <span class="admin-request-id">
                            ${escapeAdminHTML(item.id)}
                        </span>

                        <h4>
                            ${escapeAdminHTML(item.category)}
                        </h4>
                    </div>

                    <span class="admin-request-status ${escapeAdminHTML(statusClass)}">
                        ${escapeAdminHTML(item.status)}
                    </span>

                </div>

                <p>
                    ${escapeAdminHTML(visitorName)}
                    — ${escapeAdminHTML(item.message)}
                </p>

                ${responseHTML}

                <div class="admin-request-meta">
                    <span>Kontak: ${escapeAdminHTML(item.contact)}</span>
                    <span>${escapeAdminHTML(formatAdminDate(item.createdAt))}</span>
                </div>

            </article>
        `;

    }).join("");

}


// =====================================
// SUMMARY
// =====================================

function renderAdminSummary() {

    adminFacilityCount.textContent =
        adminRecords.fasilitas.length;

    adminAttractionCount.textContent =
        adminRecords.wahana.length;

    adminNewsCount.textContent =
        adminRecords.berita.length;

    renderAdminRequests();

}


// =====================================
// REFRESH ALL DATA
// =====================================

async function refreshAdminData() {

    try {

        await Promise.all(
            Object.keys(ADMIN_DATASETS).map(type =>
                loadAdminDataset(type)
            )
        );

        renderAdminRecordList();
        renderAdminSummary();
        renderAdminRequests();

        showAdminMessage(
            "Data berhasil dimuat ulang.",
            "success"
        );

    } catch (error) {

        console.error("Gagal memperbarui dashboard:", error);

        showAdminMessage(
            "Sebagian data gagal dimuat ulang.",
            "error"
        );

    }

}
