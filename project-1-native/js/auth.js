// =====================================
// DARMAEXPLORE - AUTHENTICATION SIMULATION
// =====================================

const SESSION_KEY = "darmaExploreSession";


// =====================================
// DEMO ACCOUNTS
// =====================================

const DEMO_USERS = {
    wisatawan: {
        username: "wisatawan",
        password: "wisatawan123",
        name: "Pengunjung Demo",
        role: "wisatawan"
    },

    petugas: {
        username: "petugas",
        password: "petugas123",
        name: "Petugas Demo",
        role: "petugas"
    },

    admin: {
        username: "admin",
        password: "admin123",
        name: "Administrator",
        role: "admin"
    }
};


// =====================================
// DASHBOARD ROUTES
// =====================================

const DASHBOARD_PATHS = {
    wisatawan: "dashboard-wisatawan.html",
    petugas: "dashboard-petugas.html",
    admin: "dashboard-admin.html"
};


// =====================================
// SESSION FUNCTIONS
// =====================================

function getCurrentSession() {
    try {
        const savedSession = localStorage.getItem(SESSION_KEY);

        if (!savedSession) {
            return null;
        }

        const session = JSON.parse(savedSession);

        if (
            !session ||
            typeof session !== "object" ||
            !["wisatawan", "petugas", "admin"].includes(session.role)
        ) {
            localStorage.removeItem(SESSION_KEY);
            return null;
        }

        return session;

    } catch (error) {
        console.error("Gagal membaca sesi:", error);
        localStorage.removeItem(SESSION_KEY);
        return null;
    }
}


function saveSession(user) {
    const session = {
        username: user.username,
        name: user.name,
        role: user.role,
        loggedInAt: new Date().toISOString()
    };

    localStorage.setItem(
        SESSION_KEY,
        JSON.stringify(session)
    );
}


// =====================================
// LOGIN MESSAGE
// =====================================

function showLoginMessage(message, type) {
    const messageElement = document.getElementById("formMessage");

    if (!messageElement) {
        return;
    }

    messageElement.textContent = message;
    messageElement.className = `form-message ${type}`;
}


// =====================================
// LOGIN FORM
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const usernameInput = document
            .getElementById("username")
            .value.trim()
            .toLowerCase();

        const passwordInput = document
            .getElementById("password")
            .value;

        const matchedUser = Object.values(DEMO_USERS).find(function (user) {
            return (
                user.username === usernameInput &&
                user.password === passwordInput
            );
        });


        if (!matchedUser) {
            showLoginMessage(
                "Username atau password tidak sesuai.",
                "error"
            );

            return;
        }


        try {
            saveSession(matchedUser);

            showLoginMessage(
                "Login berhasil. Mengalihkan ke dashboard...",
                "success"
            );

            window.setTimeout(function () {
                window.location.href =
                    DASHBOARD_PATHS[matchedUser.role];
            }, 500);

        } catch (error) {
            console.error("Gagal menyimpan sesi:", error);

            showLoginMessage(
                "Browser tidak dapat menyimpan sesi login.",
                "error"
            );
        }

    });

}


// =====================================
// DEMO ACCOUNT BUTTONS
// =====================================

const demoButtons = document.querySelectorAll("[data-demo]");

demoButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const role = button.dataset.demo;
        const user = DEMO_USERS[role];

        if (!user) {
            return;
        }

        document.getElementById("username").value = user.username;
        document.getElementById("password").value = user.password;

        showLoginMessage(
            `Akun ${role} sudah dipilih. Silakan tekan tombol masuk.`,
            "success"
        );

    });

});


// =====================================
// PAGE ACCESS PROTECTION
// =====================================

function protectPage(requiredRole) {

    const currentUser = getCurrentSession();

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }


    if (currentUser.role !== requiredRole) {

        const correctDashboard =
            DASHBOARD_PATHS[currentUser.role];

        window.alert(
            "Akses ditolak. Dashboard ini bukan untuk peran akun kamu."
        );

        window.location.href = correctDashboard;

        return;
    }


    const nameElement = document.getElementById("welcomeName");
    const roleElement = document.getElementById("welcomeRole");

    if (nameElement) {
        nameElement.textContent = currentUser.name;
    }

    if (roleElement) {
        roleElement.textContent = currentUser.role;
    }

}


// =====================================
// LOGOUT
// =====================================

function logoutUser() {

    localStorage.removeItem(SESSION_KEY);

    window.location.href = "login.html";

}


const logoutButtons = document.querySelectorAll("[data-logout]");

logoutButtons.forEach(function (button) {

    button.addEventListener("click", logoutUser);

});


// =====================================
// PROTECT DASHBOARD AUTOMATICALLY
// =====================================

const requiredRole = document.body.dataset.requiredRole;

if (requiredRole) {
    protectPage(requiredRole);
}
