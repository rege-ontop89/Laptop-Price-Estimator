/* MOBILE NAVIGATION MENU */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function setMenuOpen(isOpen) {
    navLinks.classList.toggle("show", isOpen);

    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );
}

if (menuToggle && navLinks) {

    // Open or close the menu with the ☰ button
    menuToggle.addEventListener("click", function () {
        setMenuOpen(!navLinks.classList.contains("show"));
    });

    // Close the menu after a link is tapped
    navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            setMenuOpen(false);
        });
    });

}
