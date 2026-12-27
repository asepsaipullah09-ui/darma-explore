// =====================================
// DARMAEXPLORE - PUBLIC ATTRACTIONS
// =====================================

const ATTRACTION_STORAGE_KEY = "darmaExploreAttractions";

const attractionGrid = document.querySelector(".attraction-grid");

function escapeAttractionHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getAttractionVisual(category) {
    const visuals = {
        air: {
            className: "visual-water",
            symbol: "≈",
            label: "AKTIVITAS AIR"
        },
        darat: {
            className: "visual-land",
            symbol: "⌁",
            label: "AKTIVITAS DARAT"
        },
        keluarga: {
            className: "visual-kids",
            symbol: "✦",
            label: "AKTIVITAS KELUARGA"
        }
    };

    return visuals[category] || {
        className: "visual-lake",
        symbol: "✦",
        label: "AKTIVITAS WISATA"
    };
}

function getAttractionCategory(category) {
    const categories = {
        air: "Wahana Air",
        darat: "Wahana Darat",
        keluarga: "Aktivitas Keluarga"
    };

    return categories[category] || "Wahana Wisata";
}

async function loadPublicAttractions() {
    if (!attractionGrid) return;

    try {
        let attractions;

        const saved = localStorage.getItem(ATTRACTION_STORAGE_KEY);

        if (saved !== null) {
            attractions = JSON.parse(saved);
        } else {
            const response = await fetch("../data/wahana.json");

            if (!response.ok) {
                throw new Error("Data wahana gagal dimuat.");
            }

            attractions = await response.json();
        }

        if (!Array.isArray(attractions)) {
            throw new Error("Format data wahana tidak valid.");
        }

        if (attractions.length === 0) {
            attractionGrid.innerHTML = `
                <p class="attraction-empty">
                    Belum ada wahana yang ditampilkan.
                </p>
            `;
            return;
        }

        attractionGrid.innerHTML = attractions.map((item, index) => {

            const visual = getAttractionVisual(item.category);

            const price = item.priceLabel || "Perlu konfirmasi";
            const priceNote = item.priceNote || "Silakan konfirmasi kepada pengelola.";

            return `
                <article class="attraction-card">

                    <div class="attraction-visual ${visual.className}">

                        <span class="attraction-category">
                            ${visual.label}
                        </span>

                        <span class="visual-symbol">
                            ${visual.symbol}
                        </span>

                        <span class="visual-number">
                            ${String(index + 1).padStart(2, "0")}
                        </span>

                    </div>

                    <div class="attraction-content">

                        <span class="attraction-type">
                            ${escapeAttractionHTML(getAttractionCategory(item.category))}
                        </span>

                        <h3>${escapeAttractionHTML(item.name)}</h3>

                        <p>
                            ${escapeAttractionHTML(item.description)}
                        </p>

                        <div class="attraction-price">

                            <div>
                                <small>Informasi tarif</small>
                                <strong>${escapeAttractionHTML(price)}</strong>
                            </div>

                            <span class="price-unit">
                                ${escapeAttractionHTML(priceNote)}
                            </span>

                        </div>

                    </div>

                </article>
            `;
        }).join("");

    } catch (error) {
        console.error("Wahana publik:", error);

        attractionGrid.innerHTML = `
            <p class="attraction-empty">
                Informasi wahana belum dapat dimuat.
            </p>
        `;
    }
}

loadPublicAttractions();

window.addEventListener("storage", event => {
    if (event.key === ATTRACTION_STORAGE_KEY) {
        loadPublicAttractions();
    }
});
