const menuBtn =
    document.getElementById("menuBtn");

const sideMenu =
    document.getElementById("sideMenu");

const overlay =
    document.getElementById("overlay");

menuBtn.addEventListener("click", () => {

    sideMenu.classList.toggle("open");
    overlay.classList.toggle("show");

});

overlay.addEventListener("click", () => {

    sideMenu.classList.remove("open");
    overlay.classList.remove("show");

});

const tabs =
    document.querySelectorAll(".tab");

const contents =
    document.querySelectorAll(".tab-content");

tabs.forEach(tab => {

    tab.addEventListener("click", () => {

        tabs.forEach(t =>
            t.classList.remove("active")
        );

        contents.forEach(c =>
            c.classList.remove("active")
        );

        tab.classList.add("active");

        const target =
            document.getElementById(
                tab.dataset.tab
            );

        target.classList.add("active");

    });

});

const searchInput =
    document.getElementById("searchInput");

searchInput.addEventListener("input", (e) => {

    console.log(
        "検索:",
        e.target.value
    );

});