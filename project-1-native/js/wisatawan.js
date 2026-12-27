// =====================================
// DARMAEXPLORE - VISITOR DASHBOARD
// =====================================

const REQUEST_STORAGE_KEY = "darmaExploreRequests";

const VALID_REQUEST_STATUSES = [
    "Menunggu",
    "Diproses",
    "Dijawab",
    "Selesai"
];

const requestForm = document.getElementById("requestForm");
const contactInput = document.getElementById("contactInput");
const categoryInput = document.getElementById("categoryInput");
const messageInput = document.getElementById("messageInput");

const requestMessage = document.getElementById("requestMessage");
const requestHistory = document.getElementById("requestHistory");

const historyFilter = document.getElementById("historyFilter");
const refreshRequests = document.getElementById("refreshRequests");
const characterCount = document.getElementById("characterCount");

const totalRequests = document.getElementById("totalRequests");
const waitingRequests = document.getElementById("waitingRequests");
const answeredRequests = document.getElementById("answeredRequests");


// =====================================
// CURRENT USER
// =====================================

const visitorSession = getCurrentSession();

if (
    !visitorSession ||
    visitorSession.role !== "wisatawan"
) {
    // auth.js sudah mengarahkan pengguna yang tidak berhak.
    // Hentikan inisialisasi halaman ini.
} else {

    const visitorIdentity = document.getElementById("visitorIdentity");

    if (visitorIdentity) {
        visitorIdentity.textContent = visitorSession.name;
    }

    initializeVisitorDashboard();
}


// =====================================
// INITIALIZE
// =====================================

function initializeVisitorDashboard() {

    messageInput.addEventListener("input", updateCharacterCount);

    requestForm.addEventListener("submit", handleRequestSubmit);

    historyFilter.addEventListener("change", renderRequestHistory);

    refreshRequests.addEventListener("click", renderVisitorDashboard);

    window.addEventListener("storage", function (event) {
        if (event.key === REQUEST_STORAGE_KEY) {
            renderVisitorDashboard();
        }
    });

    renderVisitorDashboard();
}


// =====================================
// HTML ESCAPE
// =====================================

function escapeVisitorHTML(value) {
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
// READ ALL REQUESTS
// =====================================

function readAllRequests() {

    try {
        const savedData = localStorage.getItem(REQUEST_STORAGE_KEY);

        if (!savedData) {
            return [];
        }

        const parsedData = JSON.parse(savedData);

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
        console.error("Gagal membaca data permintaan:", error);
        return null;
    }
}


// =====================================
// SAVE ALL REQUESTS
// =====================================

function saveAllRequests(requests) {
    localStorage.setItem(
        REQUEST_STORAGE_KEY,
        JSON.stringify(requests)
    );
}


// =====================================
// GENERATE REQUEST ID
// =====================================

function generateRequestId() {

    const now = new Date();

    const datePart = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("");

    const randomPart = Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase();

    return `REQ-${datePart}-${randomPart}`;
}


// =====================================
// FORMAT DATE
// =====================================

function formatRequestDate(value) {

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
// CHARACTER COUNTER
// =====================================

function updateCharacterCount() {
    characterCount.textContent = `${messageInput.value.length}/1000`;
}


// =====================================
// FORM MESSAGE
// =====================================

function showRequestMessage(message, type) {
    requestMessage.textContent = message;
    requestMessage.className = `visitor-form-message ${type}`;
}


// =====================================
// HANDLE SUBMISSION
// =====================================

function handleRequestSubmit(event) {

    event.preventDefault();

    const contact = contactInput.value.trim();
    const category = categoryInput.value;
    const message = messageInput.value.trim();

    if (!contact || !category || message.length < 10) {
        showRequestMessage(
            "Periksa kembali kontak, kategori, dan pesan. Pesan minimal 10 karakter.",
            "error"
        );

        return;
    }

    if (message.length > 1000 || contact.length > 100) {
        showRequestMessage(
            "Data yang dimasukkan melebihi batas karakter.",
            "error"
        );

        return;
    }


    const existingRequests = readAllRequests();

    if (existingRequests === null) {
        showRequestMessage(
            "Data permintaan tidak dapat dibaca. Periksa penyimpanan browser.",
            "error"
        );

        return;
    }


    const now = new Date().toISOString();

    const newRequest = {
        id: generateRequestId(),
        visitorUsername: visitorSession.username,
        visitorName: visitorSession.name,
        contact: contact,
        category: category,
        message: message,
        status: "Menunggu",
        response: "",
        createdAt: now,
        updatedAt: now
    };


    try {

        existingRequests.unshift(newRequest);

        saveAllRequests(existingRequests);

        requestForm.reset();
        updateCharacterCount();

        historyFilter.value = "semua";

        renderVisitorDashboard();

        showRequestMessage(
            `Permintaan berhasil dikirim. Nomor permintaan kamu: ${newRequest.id}`,
            "success"
        );

    } catch (error) {

        console.error("Gagal menyimpan permintaan:", error);

        showRequestMessage(
            "Permintaan gagal disimpan. Periksa kapasitas penyimpanan browser.",
            "error"
        );

    }

}


// =====================================
// GET CURRENT VISITOR REQUESTS
// =====================================

function getVisitorRequests() {

    const allRequests = readAllRequests();

    if (allRequests === null) {
        return null;
    }

    return allRequests
        .filter(function (item) {
            return item.visitorUsername === visitorSession.username;
        })
        .sort(function (a, b) {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });
}


// =====================================
// UPDATE SUMMARY
// =====================================

function renderRequestSummary(requests) {

    totalRequests.textContent = requests.length;

    waitingRequests.textContent = requests.filter(
        item => item.status === "Menunggu"
    ).length;

    answeredRequests.textContent = requests.filter(
        item =>
            item.status === "Dijawab" ||
            item.status === "Selesai"
    ).length;

}


// =====================================
// STATUS STYLE
// =====================================

function getRequestStatusClass(status) {

    const classes = {
        "Menunggu": "visitor-status-menunggu",
        "Diproses": "visitor-status-diproses",
        "Dijawab": "visitor-status-dijawab",
        "Selesai": "visitor-status-selesai"
    };

    return classes[status] || "visitor-status-menunggu";
}


// =====================================
// RENDER REQUEST HISTORY
// =====================================

function renderRequestHistory() {

    const requests = getVisitorRequests();

    if (requests === null) {
        requestHistory.innerHTML = `
            <div class="visitor-empty-state">
                <strong>Data tidak dapat dibaca.</strong>
                <p>Periksa penyimpanan browser atau data localStorage.</p>
            </div>
        `;

        return;
    }


    const selectedStatus = historyFilter.value;

    const filteredRequests = requests.filter(function (item) {

        const isValidStatus =
            VALID_REQUEST_STATUSES.includes(item.status);

        const matchesStatus =
            selectedStatus === "semua" ||
            item.status === selectedStatus;

        return isValidStatus && matchesStatus;

    });


    if (filteredRequests.length === 0) {

        requestHistory.innerHTML = `
            <div class="visitor-empty-state">
                <span>▤</span>
                <strong>
                    ${requests.length === 0
                        ? "Belum ada permintaan."
                        : "Tidak ada permintaan dengan status ini."}
                </strong>
                <p>
                    ${requests.length === 0
                        ? "Permintaan yang kamu kirim akan muncul di sini."
                        : "Coba pilih filter status lainnya."}
                </p>
            </div>
        `;

        return;
    }


    requestHistory.innerHTML = filteredRequests.map(function (item) {

        const responseHTML = item.response
            ? `
                <div class="visitor-response">
                    <strong>Jawaban petugas</strong>
                    <p>${escapeVisitorHTML(item.response)}</p>
                </div>
            `
            : "";


        return `
            <article class="visitor-request-card">

                <div class="visitor-request-top">

                    <div>
                        <span class="visitor-request-id">
                            ${escapeVisitorHTML(item.id)}
                        </span>

                        <h3>${escapeVisitorHTML(item.category)}</h3>
                    </div>

                    <span class="visitor-status-badge ${getRequestStatusClass(item.status)}">
                        ${escapeVisitorHTML(item.status)}
                    </span>

                </div>

                <p class="visitor-request-message">
                    ${escapeVisitorHTML(item.message)}
                </p>

                ${responseHTML}

                <div class="visitor-request-meta">
                    <span>Dikirim: ${escapeVisitorHTML(formatRequestDate(item.createdAt))}</span>
                    <span>Diperbarui: ${escapeVisitorHTML(formatRequestDate(item.updatedAt))}</span>
                </div>

            </article>
        `;

    }).join("");

}


// =====================================
// RENDER ALL DASHBOARD DATA
// =====================================

function renderVisitorDashboard() {

    const requests = getVisitorRequests();

    if (requests === null) {
        renderRequestSummary([]);
        renderRequestHistory();
        return;
    }

    renderRequestSummary(requests);
    renderRequestHistory();

}


// =====================================
// INITIAL CHARACTER COUNT
// =====================================

updateCharacterCount();
