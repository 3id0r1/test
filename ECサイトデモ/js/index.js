// =======================
// 商品データ
// =======================

// =======================
// 商品データ
// =======================

const newProducts = [
    {
        id: 1,
        brand: "tdu",
        name: "ジャケット",
        price: 4950,
        category: "アウター",

        image: "img/p1.png",

        images: [
            "img/p1.png",
            "img/p2.png",
            "img/p3.png",
            "img/p4.png"
        ],

        colors: [
            { name: "ブラック", image: "img/p1.png" },
            { name: "グレー", image: "img/p2.png" },
            { name: "ピンク", image: "img/p3.png" }
        ]
    },

    {
        id: 2,
        brand: "tdu",
        name: "オーバーサイズシャツ",
        price: 3980,
        category: "トップス",
        image: "img/i2.png",

        colors: [
             { name: "ホワイト", image: "img/i2.png" },
            { name: "ブルー", image: "img/i2-2.jpg" },
            { name: "ストライプ", image: "img/i2-3.jpg" },
             { name: "ドット", image: "img/i2-4.jpg" }
        ]
    },

    {
        id: 3,
        brand: "tdu",
        name: "デニムジャケット",
        price: 7260,
        category: "アウター",
        image: "img/i3.png",

        colors: [
            { name: "ブルー", image: "img/i3.png" },
            { name: "ウォッシャブル", image: "img/i3-2.jpg" }
        ]
    }
];

const rankingProducts = [
    {
        id: 4,
        brand: "tdu",
        name: "ワイドパンツ",
        price: 5280,
        category: "パンツ",
        image: "img/i4.png",

        colors: [
            { name: "ブラック", image: "img/i4.png" },
            { name: "ベージュ", image: "img/i4-2.jpg" },
             { name: "ネイビー", image: "img/i4-3.jpg" }
        ]
    },

    {
        id: 5,
        brand: "tdu",
        name: "カーゴパンツ",
        price: 4290,
        category: "パンツ",
        image: "img/i5.png",

        colors: [
            { name: "カーキ", image: "img/i5.png" },
           // { name: "ブラック", image: "img/i5-black.png" }
        ]
    },

    {
        id: 6,
        brand: "tdu",
        name: "フーディー",
        price: 5980,
        category: "トップス",
        image: "img/i6.png",

        colors: [
            { name: "ネイビー", image: "img/i6.png" },
            { name: "ホワイト", image: "img/i6-2.jpg" },
            { name: "グレー", image: "img/i6-3.jpg" },
            { name: "ワイン\nレッド", image: "img/i6-4.jpg" }
        ]
    }
];
// =======================
// 全商品
// =======================

const products = [
    ...newProducts,
    ...rankingProducts
];


// =======================
// 状態
// =======================

let currentCategory = "すべて";
let currentKeyword = "";


// =======================
// 商品カード
// =======================

function createProductCard(product) {

    const favorites =
        JSON.parse(
            localStorage.getItem("favorite")
        ) || [];

    const isFavorite =
        favorites.some(
            item => Number(item.id) === Number(product.id)
        );

    return `
        <div class="product" data-id="${product.id}">

            <div class="product-heart ${isFavorite ? "active" : ""}">
                <i class="${isFavorite ? "fa-solid" : "fa-regular"} fa-heart"></i>
            </div>

            <div class="product-image">
                <img
                    src="${product.image}"
                    alt="${product.name}"
                >
            </div>

            <div class="product-body">

                <div class="product-brand">
                    ${product.brand}
                </div>

                <div class="product-name">
                    ${product.name}
                </div>

                <div class="product-price">
                    ¥${product.price.toLocaleString()}
                </div>

            </div>

        </div>
    `;
}


// =======================
// 商品表示
// =======================

function renderProducts() {

    const newContainer =
        document.getElementById("newProducts");

    const rankingContainer =
        document.getElementById("rankingProducts");

    if (!newContainer || !rankingContainer) return;

    newContainer.innerHTML = "";
    rankingContainer.innerHTML = "";


    // 新着

    newProducts.forEach(product => {

        const categoryOK =
            currentCategory === "すべて" ||
            product.category === currentCategory;

        const keywordOK =
            product.name.toLowerCase().includes(currentKeyword) ||
            product.brand.toLowerCase().includes(currentKeyword);

        if (categoryOK && keywordOK) {
            newContainer.innerHTML +=
                createProductCard(product);
        }
    });


    // ランキング

    rankingProducts.forEach(product => {

        const categoryOK =
            currentCategory === "すべて" ||
            product.category === currentCategory;

        const keywordOK =
            product.name.toLowerCase().includes(currentKeyword) ||
            product.brand.toLowerCase().includes(currentKeyword);

        if (categoryOK && keywordOK) {
            rankingContainer.innerHTML +=
                createProductCard(product);
        }
    });
}


// =======================
// 商品クリック
// =======================

document.addEventListener("click", function (event) {

    // -----------------------
    // ハート
    // -----------------------

    const heart =
        event.target.closest(".product-heart");

    if (heart) {

        event.stopPropagation();

        const card =
            heart.closest(".product");

        if (!card) return;

        const id =
            Number(card.dataset.id);

        const product =
            products.find(
                item => Number(item.id) === id
            );

        if (!product) return;

        let favorites =
            JSON.parse(
                localStorage.getItem("favorite")
            ) || [];

        const index =
            favorites.findIndex(
                item => Number(item.id) === id
            );

        if (index !== -1) {

            favorites.splice(index, 1);

        } else {

            favorites.push(product);
        }

        localStorage.setItem(
            "favorite",
            JSON.stringify(favorites)
        );

        renderProducts();

        return;
    }


    // -----------------------
    // 商品カード
    // -----------------------

    const card =
        event.target.closest(".product");

    if (!card) return;

    const id =
        Number(card.dataset.id);

    const product =
        products.find(
            item => Number(item.id) === id
        );

    if (!product) return;


    // ★ 押した商品を保存
    localStorage.setItem(
        "selectedProduct",
        JSON.stringify(product)
    );


    // ★ 商品詳細へ
    window.location.href = "product.html";
});


// =======================
// 検索
// =======================

const search =
    document.querySelector(".search input");

if (search) {

    search.addEventListener("input", function () {

        currentKeyword =
            search.value
                .toLowerCase()
                .trim();

        renderProducts();
    });
}


// =======================
// カテゴリー
// =======================

document
    .querySelectorAll(".category")
    .forEach(category => {

        category.addEventListener("click", function () {

            currentCategory =
                category.dataset.category;

            renderProducts();
        });
    });


// =======================
// カートバッジ
// =======================

function updateCartBadge() {

    const cart =
        JSON.parse(
            localStorage.getItem("cart")
        ) || [];

    const icon =
        document.querySelector(".cart-btn");

    if (!icon) return;

    let badge =
        icon.querySelector(".cart-badge");

    if (!badge) {

        badge =
            document.createElement("span");

        badge.className =
            "cart-badge";

        icon.appendChild(badge);
    }

    const count =
        cart.reduce(
            (sum, item) =>
                sum + Number(item.qty || 0),
            0
        );

    if (count <= 0) {

        badge.style.display = "none";

    } else {

        badge.style.display = "flex";
        badge.textContent = count;
    }
}


// =======================
// カート
// =======================

const cartBtn =
    document.querySelector(".cart-btn");

if (cartBtn) {

    cartBtn.addEventListener("click", function (event) {

        event.stopPropagation();

        window.location.href =
            "cart.html";
    });
}


// =======================
// 初期表示
// =======================

renderProducts();
updateCartBadge();

window.addEventListener("pageshow", function () {
    renderProducts();
    updateCartBadge();
});