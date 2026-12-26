const button = document.getElementById("menu-btn");
const menu = document.getElementById("side-menu");

button.addEventListener("click", function () {
    menu.classList.toggle("open");
});
