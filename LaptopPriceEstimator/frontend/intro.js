/* SELECT HTML ELEMENTS */
const laptopImage = document.getElementById("laptopImage");

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        navLinks.classList.toggle("show");

        const isOpen = navLinks.classList.contains("show");

        menuToggle.textContent = isOpen ? "✕" : "☰";

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });

    const navigationItems = navLinks.querySelectorAll("a");

    navigationItems.forEach(function (link) {

        link.addEventListener("click", function () {

            navLinks.classList.remove("show");

            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");

        });

    });

}


/* CLOSE MENU AFTER CLICKING A LINK */

const navigationItems = document.querySelectorAll(".nav-link");

navigationItems.forEach(function (link) {

    link.addEventListener("click", function () {

        navLinks.classList.remove("show");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    });

});


/* HANDLE MISSING LAPTOP IMAGE */

if (laptopImage) {

    laptopImage.addEventListener("error", function () {

        laptopImage.style.display = "none";

        const fallback = document.createElement("div");

        fallback.className = "laptop-fallback";
        fallback.textContent = "💻";

        laptopImage.parentElement.appendChild(fallback);

    });

}


/* NAVIGATION FEEDBACK */

const homeLink = document.querySelector(
    '.nav-link[href="#home"]'
);

if (homeLink) {

    homeLink.addEventListener("click", function () {

        navigationItems.forEach(function (link) {
            link.classList.remove("active");
        });

        homeLink.classList.add("active");

    });

}


/*  CONSOLE MESSAGE*/

console.log("Laptop Price Estimator Home Page loaded successfully!");