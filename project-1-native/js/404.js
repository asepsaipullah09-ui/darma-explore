const previousPageButton = document.getElementById("previousPage");

if (previousPageButton) {
    previousPageButton.addEventListener("click", function () {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = "index.html";
        }
    });
}
