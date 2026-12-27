// =====================================
// DARMAEXPLORE - PUBLIC FACILITIES
// =====================================

const FACILITY_STORAGE_KEY = "darmaExploreFacilities";

const facilityGrid = document.querySelector(".facility-grid");

function escapeFacilityHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getFacilityIcon(category) {
    const icons = {
        "Area istirahat": "⌂",
        "Kuliner": "☕",
        "Tempat ibadah": "⌖",
        "Fasilitas umum": "♧",
        "Area kendaraan": "▤"
    };

    return icons[category] || "✦";
}

async function loadPublicFacilities() {
    if (!facilityGrid) return;

    try {
        let facilities;

        const saved = localStorage.getItem(FACILITY_STORAGE_KEY);

        if (saved !== null) {
            facilities = JSON.parse(saved);
        } else {
            const response = await fetch("../data/fasilitas.json");

            if (!response.ok) {
                throw new Error("Data fasilitas gagal dimuat.");
            }

            facilities = await response.json();
        }

        if (!Array.isArray(facilities)) {
            throw new Error("Format data fasilitas tidak valid.");
        }

        if (facilities.length === 0) {
            facilityGrid.innerHTML = `
                <p class="facility-empty">
                    Belum ada fasilitas yang ditampilkan.
                </p>
            `;
            return;
        }

        facilityGrid.innerHTML = facilities.map((item, index) => `
            <article class="facility-card">

                <div class="facility-card-top">
                    <span class="facility-icon">
                        ${getFacilityIcon(item.category)}
                    </span>

                    <span class="facility-number">
                        ${String(index + 1).padStart(2, "0")}
                    </span>
                </div>

                <h3>${escapeFacilityHTML(item.name)}</h3>

                <p>
                    ${escapeFacilityHTML(item.description)}
                </p>

                <span class="facility-tag">
                    ${escapeFacilityHTML(item.category)}
                </span>

            </article>
        `).join("");

    } catch (error) {
        console.error("Fasilitas publik:", error);

        facilityGrid.innerHTML = `
            <p class="facility-empty">
                Informasi fasilitas belum dapat dimuat.
            </p>
        `;
    }
}

loadPublicFacilities();

window.addEventListener("storage", event => {
    if (event.key === FACILITY_STORAGE_KEY) {
        loadPublicFacilities();
    }
});
