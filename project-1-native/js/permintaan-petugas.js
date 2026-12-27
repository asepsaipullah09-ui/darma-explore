// =====================================
// DARMAEXPLORE - STAFF REQUEST MANAGEMENT
// =====================================

const STAFF_REQUEST_KEY = "darmaExploreRequests";

const STAFF_REQUEST_STATUSES = [
    "Menunggu",
    "Diproses",
    "Dijawab",
    "Selesai"
];

const staffRequestSession = getCurrentSession();

const staffRequestList = document.getElementById("staffRequestList");
const staffRequestFilter = document.getElementById("staffRequestFilter");
const staffRequestRefresh = document.getElementById("staffRequestRefresh");

const staffRequestDetails = document.getElementById("staffRequestDetails");
const staffRequestForm = document.getElementById("staffRequestForm");
const staffRequestStatus = document.getElementById("staffRequestStatus");
const staffRequestResponse = document.getElementById("staffRequestResponse");
const staffRequestMessage = document.getElementById("staffRequestMessage");
const staffRequestSave = document.getElementById("staffRequestSave");

const requestTotalCount = document.getElementById("requestTotalCount");
const requestWaitingCount = document.getElementById("requestWaitingCount");
const requestProcessingCount = document.getElementById("requestProcessingCount");
const requestCompletedCount = document.getElementById("requestCompletedCount");

let staffRequests = [];
let selectedStaffRequestId = null;


// =====================================
// CHECK ACCESS
// =====================================

if (
    staffRequestSession &&
    staffRequestSession.role === "petugas"
) {
    initializeStaffRequests();
}


// =====================================
// ESCAPE HTML
// =====================================

function escapeStaffRequestHTML(value) {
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
// READ STORAGE
// =====================================

function readStaffRequests() {
    try {
        const rawData = localStorage.getItem(STAFF_REQUEST_KEY);

        if (rawData === null) {
            return [];
        }

        const parsedData = JSON.parse(rawData);

        if (!Array.isArray(parsedData)) {
            throw new Error("Format data permintaan tidak valid.");
        }

        return parsedData.filter(function (item) {
            return (
                item &&
                typeof item === "object" &&
                typeof item.id === "string" &&
                typeof item.visitorUsername === "string"
            );
        });

    } catch (error) {
        console.error("Gagal membaca permintaan:", error);
        return null;
    }
}


// =====================================
// FORMAT DATE
// =====================================

function formatStaffRequestDate(value) {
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
// STATUS CLASS
// =====================================

function getStaffRequestStatusClass(status) {
    const classes = {
        "Menunggu": "request-status-waiting",
        "Diproses": "request-status-processing",
        "Dijawab": "request-status-answered",
        "Selesai": "request-status-done"
    };

    return classes[status] || "request-status-waiting";
}


// =====================================
// INITIALIZE
// =====================================

function initializeStaffRequests() {

    staffRequestFilter.addEventListener("change", renderStaffRequestList);

    staffRequestRefresh.addEventListener("click", loadStaffRequests);

    staffRequestList.addEventListener("click", function (event) {
        const button = event.target.closest("[data-request-id]");

        if (!button) {
            return;
        }

        selectStaffRequest(button.dataset.requestId);
    });

    staffRequestForm.addEventListener("submit", saveStaffRequestUpdate);

    window.addEventListener("storage", function (event) {
        if (event.key === STAFF_REQUEST_KEY) {
            loadStaffRequests();
        }
    });

    loadStaffRequests();
}


// =====================================
// LOAD DATA
// =====================================

function loadStaffRequests() {

    const loadedRequests = readStaffRequests();

    if (loadedRequests === null) {
        staffRequestList.innerHTML = `
            <p class="staff-empty">
                Data permintaan gagal dibaca.
                Periksa penyimpanan browser.
            </p>
        `;

        return;
    }

    staffRequests = loadedRequests;

    renderStaffRequestSummary();
    renderStaffRequestList();

    if (selectedStaffRequestId) {
        const selectedRequest = staffRequests.find(
            item => item.id === selectedStaffRequestId
        );

        if (selectedRequest) {
            showStaffRequestDetails(selectedRequest);
        } else {
            clearStaffRequestSelection();
        }
    }

}


// =====================================
// SUMMARY
// =====================================

function renderStaffRequestSummary() {

    requestTotalCount.textContent = staffRequests.length;

    requestWaitingCount.textContent = staffRequests.filter(
        item => item.status === "Menunggu"
    ).length;

    requestProcessingCount.textContent = staffRequests.filter(
        item => item.status === "Diproses"
    ).length;

    requestCompletedCount.textContent = staffRequests.filter(
        item =>
            item.status === "Dijawab" ||
            item.status === "Selesai"
    ).length;

}


// =====================================
// REQUEST LIST
// =====================================

function renderStaffRequestList() {

    const selectedFilter = staffRequestFilter.value;

    const filteredRequests = staffRequests
        .filter(function (item) {

            const validStatus =
                STAFF_REQUEST_STATUSES.includes(item.status);

            const matchesFilter =
                selectedFilter === "semua" ||
                item.status === selectedFilter;

            return validStatus && matchesFilter;

        })
        .sort(function (a, b) {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });


    if (filteredRequests.length === 0) {

        staffRequestList.innerHTML = `
            <div class="staff-request-placeholder">
                <span>▤</span>
                <strong>
                    ${staffRequests.length === 0
                        ? "Belum ada permintaan wisatawan."
                        : "Tidak ada permintaan pada status ini."}
                </strong>
                <p>
                    Permintaan baru akan tampil di sini
                    setelah wisatawan mengirim formulir.
                </p>
            </div>
        `;

        return;
    }


    staffRequestList.innerHTML = filteredRequests.map(function (item) {

        const selectedClass =
            item.id === selectedStaffRequestId ? "selected" : "";

        const visitorName =
            item.visitorName || item.visitorUsername;

        return `
            <article class="staff-request-item ${selectedClass}">

                <div class="staff-request-item-top">

                    <div>
                        <span class="staff-request-item-id">
                            ${escapeStaffRequestHTML(item.id)}
                        </span>

                        <h3>
                            ${escapeStaffRequestHTML(item.category)}
                        </h3>
                    </div>

                    <span class="request-status-badge ${getStaffRequestStatusClass(item.status)}">
                        ${escapeStaffRequestHTML(item.status)}
                    </span>

                </div>

                <p>
                    ${escapeStaffRequestHTML(visitorName)}
                    — ${escapeStaffRequestHTML(item.message)}
                </p>

                <span class="staff-request-item-date">
                    ${escapeStaffRequestHTML(formatStaffRequestDate(item.createdAt))}
                </span>

                <button
                    type="button"
                    class="staff-request-select"
                    data-request-id="${escapeStaffRequestHTML(item.id)}">
                    ${item.id === selectedStaffRequestId
                        ? "Permintaan dipilih"
                        : "Lihat dan tindak lanjuti →"}
                </button>

            </article>
        `;

    }).join("");

}


// =====================================
// SELECT REQUEST
// =====================================

function selectStaffRequest(requestId) {

    const selectedRequest = staffRequests.find(
        item => item.id === requestId
    );

    if (!selectedRequest) {
        return;
    }

    selectedStaffRequestId = requestId;

    showStaffRequestDetails(selectedRequest);
    renderStaffRequestList();

    staffRequestStatus.value = STAFF_REQUEST_STATUSES.includes(
        selectedRequest.status
    ) ? selectedRequest.status : "Menunggu";

    staffRequestResponse.value = selectedRequest.response || "";

    staffRequestStatus.disabled = false;
    staffRequestResponse.disabled = false;
    staffRequestSave.disabled = false;

    showStaffRequestMessage("", "");

}


// =====================================
// DISPLAY REQUEST DETAILS
// =====================================

function showStaffRequestDetails(item) {

    const visitorName = item.visitorName || item.visitorUsername;

    staffRequestDetails.innerHTML = `
        <div class="staff-request-detail-card">

            <div class="staff-detail-row">
                <small>NOMOR PERMINTAAN</small>
                <strong>${escapeStaffRequestHTML(item.id)}</strong>
            </div>

            <div class="staff-detail-row">
                <small>NAMA WISATAWAN</small>
                <strong>${escapeStaffRequestHTML(visitorName)}</strong>
            </div>

            <div class="staff-detail-row">
                <small>KONTAK</small>
                <strong>${escapeStaffRequestHTML(item.contact)}</strong>
            </div>

            <div class="staff-detail-row">
                <small>KATEGORI</small>
                <strong>${escapeStaffRequestHTML(item.category)}</strong>
            </div>

            <div class="staff-detail-row">
                <small>PERTANYAAN</small>
                <p>${escapeStaffRequestHTML(item.message)}</p>
            </div>

            <div class="staff-detail-row">
                <small>TANGGAL PENGIRIMAN</small>
                <strong>${escapeStaffRequestHTML(formatStaffRequestDate(item.createdAt))}</strong>
            </div>

            ${item.handledBy ? `
                <div class="staff-detail-row">
                    <small>DITANGANI OLEH</small>
                    <strong>${escapeStaffRequestHTML(item.handledBy)}</strong>
                </div>
            ` : ""}

        </div>
    `;

}


// =====================================
// CLEAR SELECTION
// =====================================

function clearStaffRequestSelection() {

    selectedStaffRequestId = null;

    staffRequestDetails.innerHTML = `
        <div class="staff-request-placeholder">
            <span>▤</span>
            <strong>Belum ada permintaan dipilih.</strong>
            <p>Pilih salah satu permintaan dari daftar.</p>
        </div>
    `;

    staffRequestStatus.disabled = true;
    staffRequestResponse.disabled = true;
    staffRequestSave.disabled = true;

    staffRequestStatus.value = "Menunggu";
    staffRequestResponse.value = "";

}


// =====================================
// FORM MESSAGE
// =====================================

function showStaffRequestMessage(message, type) {
    staffRequestMessage.textContent = message;
    staffRequestMessage.className = `staff-form-message ${type}`;
}


// =====================================
// SAVE UPDATE
// =====================================

function saveStaffRequestUpdate(event) {

    event.preventDefault();

    if (!selectedStaffRequestId) {
        showStaffRequestMessage(
            "Pilih permintaan terlebih dahulu.",
            "error"
        );

        return;
    }

    const newStatus = staffRequestStatus.value;
    const newResponse = staffRequestResponse.value.trim();

    if (!STAFF_REQUEST_STATUSES.includes(newStatus)) {
        showStaffRequestMessage(
            "Status permintaan tidak valid.",
            "error"
        );

        return;
    }

    if (
        (newStatus === "Dijawab" || newStatus === "Selesai") &&
        newResponse.length < 5
    ) {
        showStaffRequestMessage(
            "Isi jawaban minimal 5 karakter untuk status Dijawab atau Selesai.",
            "error"
        );

        return;
    }


    // Baca ulang data terbaru sebelum menyimpan.
    const latestRequests = readStaffRequests();

    if (latestRequests === null) {
        showStaffRequestMessage(
            "Data terbaru gagal dibaca. Silakan muat ulang.",
            "error"
        );

        return;
    }


    const requestIndex = latestRequests.findIndex(
        item => item.id === selectedStaffRequestId
    );

    if (requestIndex === -1) {
        showStaffRequestMessage(
            "Permintaan tidak ditemukan. Silakan muat ulang daftar.",
            "error"
        );

        return;
    }


    const currentRequest = latestRequests[requestIndex];

    const updatedRequest = {
        ...currentRequest,
        status: newStatus,
        response: newResponse || currentRequest.response || "",
        updatedAt: new Date().toISOString(),
        handledBy: staffRequestSession.name
    };

    latestRequests[requestIndex] = updatedRequest;


    try {

        localStorage.setItem(
            STAFF_REQUEST_KEY,
            JSON.stringify(latestRequests)
        );

        staffRequests = latestRequests;

        renderStaffRequestSummary();
        renderStaffRequestList();

        showStaffRequestDetails(updatedRequest);

        showStaffRequestMessage(
            `Permintaan ${updatedRequest.id} berhasil diperbarui.`,
            "success"
        );

    } catch (error) {

        console.error("Gagal menyimpan tindak lanjut:", error);

        showStaffRequestMessage(
            "Gagal menyimpan data. Periksa kapasitas penyimpanan browser.",
            "error"
        );

    }

}
