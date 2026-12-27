// =====================================
// DARMAEXPLORE - PUBLIC NEWS
// =====================================

const NEWS_STORAGE_KEY = "darmaExploreNews";

const newsPageGrid = document.getElementById("newsPageGrid");
const homeNewsGrid = document.getElementById("homeNewsGrid");
const newsRefresh = document.getElementById("newsRefresh");

const newsSource = document.body.dataset.newsSource;

let publicNews = [];


// ESCAPE HTML
function escapeNewsHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// FORMAT DATE
function formatNewsDate(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Tanggal tidak tersedia";
    }

    return new Intl.DateTimeFormat("id-ID", {
        dateStyle: "long"
    }).format(date);
}


// READ LOCAL STORAGE
function readSavedNews() {
    try {
        const saved = localStorage.getItem(NEWS_STORAGE_KEY);

        if (saved === null) {
            return null;
        }

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            throw new Error("Format berita tidak valid.");
        }

        return parsed.filter(item =>
            item &&
            typeof item === "object" &&
            typeof item.title === "string" &&
            typeof item.content === "string"
        );

    } catch (error) {
        console.error("Gagal membaca berita:", error);
        throw error;
    }
}


// LOAD NEWS
async function loadPublicNews() {
    try {
        let records = readSavedNews();

        if (records === null) {
            if (!newsSource) {
                throw new Error("Sumber data berita belum diatur.");
            }

            const response = await fetch(newsSource);

            if (!response.ok) {
                throw new Error("File berita JSON gagal dimuat.");
            }

            records = await response.json();
        }

        if (!Array.isArray(records)) {
            throw new Error("Data berita harus berbentuk array.");
        }

        publicNews = records
            .filter(item =>
                item &&
                typeof item.title === "string" &&
                typeof item.content === "string"
            )
            .sort((a, b) =>
                new Date(b.updatedAt || b.createdAt || 0) -
                new Date(a.updatedAt || a.createdAt || 0)
            );

        renderPublicNews();

    } catch (error) {
        console.error("Berita publik:", error);

        const errorHTML = `
            <div class="news-empty">
                <span>!</span>
                <strong>Informasi belum dapat dimuat.</strong>
                <p>Periksa koneksi server lokal dan data berita.</p>
            </div>
        `;

        if (newsPageGrid) newsPageGrid.innerHTML = errorHTML;
        if (homeNewsGrid) homeNewsGrid.innerHTML = errorHTML;
    }
}


// CREATE NEWS CARD
function createNewsCard(item) {
    const category = item.category || "Informasi";

    const dateValue = item.updatedAt || item.createdAt;

    return `
        <article class="news-card">

            <div class="news-card-visual" aria-hidden="true">
                <span class="news-card-symbol">D</span>
            </div>

            <div class="news-card-content">

                <div class="news-card-meta">
                    <span class="news-category">
                        ${escapeNewsHTML(category)}
                    </span>

                    <time class="news-date">
                        ${escapeNewsHTML(formatNewsDate(dateValue))}
                    </time>
                </div>

                <h3>${escapeNewsHTML(item.title)}</h3>

                <p class="news-card-description">
                    ${escapeNewsHTML(item.content)}
                </p>

            </div>

        </article>
    `;
}


// EMPTY STATE
function createNewsEmptyState() {
    return `
        <div class="news-empty">
            <span>▤</span>
            <strong>Belum ada berita atau pengumuman.</strong>
            <p>
                Informasi yang diterbitkan oleh Admin
                DarmaExplore akan ditampilkan di sini.
            </p>
        </div>
    `;
}


// RENDER
function renderPublicNews() {

    if (newsPageGrid) {
        newsPageGrid.innerHTML = publicNews.length
            ? publicNews.map(createNewsCard).join("")
            : createNewsEmptyState();
    }

    if (homeNewsGrid) {
        const latestNews = publicNews.slice(0, 3);

        homeNewsGrid.innerHTML = latestNews.length
            ? latestNews.map(createNewsCard).join("")
            : createNewsEmptyState();
    }

}


// REFRESH BUTTON
if (newsRefresh) {
    newsRefresh.addEventListener("click", loadPublicNews);
}


// STORAGE CHANGE FROM ADMIN TAB
window.addEventListener("storage", event => {
    if (event.key === NEWS_STORAGE_KEY) {
        loadPublicNews();
    }
});


// INITIALIZE
if (newsPageGrid || homeNewsGrid) {
    loadPublicNews();
}
