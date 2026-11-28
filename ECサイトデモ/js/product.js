
/* ===============================
   Product Page
=============================== */


/* ===============================
   共通データの安全な読み込み
=============================== */

function readLocalStorage(key, fallback = null) {
    try {
        const value = localStorage.getItem(key);

        if (value === null) {
            return fallback;
        }

        return JSON.parse(value);
    } catch (error) {
        console.error(`${key} の読み込みに失敗しました:`, error);
        return fallback;
    }
}


/* ===============================
   適応UI
=============================== */

function getAdaptiveProfile() {
    return readLocalStorage("adaptiveProfile", null);
}


function applyAdaptiveUI() {
    const body = document.body;

    const adaptiveClasses = [
        "adaptive-ui",
        "adaptive-normal",
        "adaptive-medium",
        "adaptive-large",
        "adaptive-medium-miss",
        "adaptive-high-miss",
        "adaptive-menu-left",
        "adaptive-menu-right",
        "adaptive-left",
        "adaptive-right",
    ];

    // 前回の適応UI設定をリセット
    body.classList.remove(...adaptiveClasses);

    // 適応UIがOFFなら通常表示
    if (localStorage.getItem("adaptiveUIMode") !== "on") {
        console.log("適応UIはOFFです");
        return;
    }

    // プロフィールを読み込む
    const profile = getAdaptiveProfile();

    if (
        !profile ||
        typeof profile !== "object" ||
        Array.isArray(profile)
    ) {
        console.warn("適応プロフィールが見つからないか、不正です");
        return;
    }

    // 数値を安全に取得
    function toValidNumber(value) {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return null;
        }

        const number = Number(value);
        return Number.isFinite(number) ? number : null;
    }

    const averageReaction = toValidNumber(profile.averageReaction);
    const missRate = toValidNumber(profile.missRate);

    // ホーム画面と同じ入力検証
    if (
        averageReaction === null ||
        averageReaction < 0 ||
        missRate === null ||
        missRate < 0 ||
        missRate > 1
    ) {
        console.warn("適応プロフィールの計測値が不正です", {
            averageReaction,
            missRate,
        });
        return;
    }

    // 適応UIを有効化
    body.classList.add("adaptive-ui");

    // サイズ判定：大を優先
    if (averageReaction >= 700 || missRate >= 0.2) {
        body.classList.add("adaptive-large");
    } else if (averageReaction >= 500 || missRate >= 0.1) {
        body.classList.add("adaptive-medium");
    } else {
        body.classList.add("adaptive-normal");
    }

    // ミス率による追加調整
    if (missRate >= 0.2) {
        body.classList.add("adaptive-high-miss");
    } else if (missRate >= 0.1) {
        body.classList.add("adaptive-medium-miss");
    }

    // 左右の反応時間から配置を判定
    const leftReaction = toValidNumber(
        profile.leftAverageReaction
    );
    const rightReaction = toValidNumber(
        profile.rightAverageReaction
    );

    const MIN_SIDE_DIFFERENCE = 100;
    let menuPosition = "bottom";

    if (
        leftReaction !== null &&
        rightReaction !== null &&
        leftReaction >= 0 &&
        rightReaction >= 0
    ) {
        const difference = Math.abs(
            leftReaction - rightReaction
        );

        if (difference >= MIN_SIDE_DIFFERENCE) {
            menuPosition =
                leftReaction < rightReaction ? "left" : "right";
        }
    }

    // ホーム画面のメニュー配置クラス
    if (menuPosition === "left") {
        body.classList.add("adaptive-menu-left");
    } else if (menuPosition === "right") {
        body.classList.add("adaptive-menu-right");
    }

    // 商品詳細ページの購入バー配置クラス
    if (menuPosition === "left") {
        body.classList.add("adaptive-left");
    } else if (menuPosition === "right") {
        body.classList.add("adaptive-right");
    }

    console.log("商品詳細ページの適応UIを適用しました", {
        averageReaction,
        missRate,
        leftReaction,
        rightReaction,
        menuPosition,
        classes: [...body.classList],
    });
}

applyAdaptiveUI();


/* ===============================
   選択された商品を取得
=============================== */

const savedProduct = localStorage.getItem("selectedProduct");

if (!savedProduct) {
    alert("商品が選択されていません。商品一覧に戻ります。");
    window.location.replace("index.html");
    throw new Error("選択された商品がありません");
}

let product;

try {
    product = JSON.parse(savedProduct);
} catch (error) {
    alert("商品情報を読み込めませんでした。商品一覧に戻ります。");
    window.location.replace("index.html");
    throw new Error("商品データの形式が正しくありません");
}

if (!product || typeof product !== "object") {
    alert("商品情報が正しくありません。商品一覧に戻ります。");
    window.location.replace("index.html");
    throw new Error("商品データが不正です");
}


/* ===============================
   DOM取得
=============================== */

const slider = document.querySelector(".slider");
const track = document.querySelector(".slider-track");

const images = document.querySelectorAll(".slider-track img");
const dots = document.querySelectorAll(".dots span");

const colorList = document.querySelector("#colorList");
let colorBtns = [];
const sizeSelect = document.querySelector("#sizeSelect");
const sizeButtons = document.querySelectorAll(".size-button");
const favoriteBtns = document.querySelectorAll(
    ".wish-button"
);
const favoritePageBtn = document.querySelector(".favorite-page-btn");

if (favoritePageBtn) {
    favoritePageBtn.addEventListener("click", () => {
        location.href = "favorite.html";
    });
}
const cartButton = document.querySelector(".cart-button");
const backButton = document.querySelector(".back-btn");
const cartIcon = document.querySelector(".cart-btn");

const cartDialog = document.querySelector("#cartDialog");
const cartDialogOk = document.querySelector("#cartDialogOk");

// ========================================
// サイズ選択：通常UIのボタンと適応UIのプルダウンを連携
// ========================================

function updateSizeButtons() {
    if (!sizeSelect) return;

    sizeButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.size === sizeSelect.value
        );
    });
}

// 通常UI：サイズボタンをクリック
sizeButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (!sizeSelect) return;

        sizeSelect.value = button.dataset.size;
        updateSizeButtons();
    });
});

// 適応UI：プルダウンを変更
if (sizeSelect) {
    sizeSelect.addEventListener("change", updateSizeButtons);
}

// 初期選択状態を反映
updateSizeButtons();


/* ===============================
   カート追加ダイアログ
=============================== */

function showCartDialog() {
    if (!cartDialog) {
        return;
    }

    cartDialog.classList.add("show");
}

function closeCartDialog() {
    if (!cartDialog) {
        return;
    }

    cartDialog.classList.remove("show");
}

if (cartDialogOk) {
    cartDialogOk.addEventListener("click", closeCartDialog);
}

if (cartDialog) {
    cartDialog.addEventListener("click", function (event) {
        if (event.target === cartDialog) {
            closeCartDialog();
        }
    });
}


/* ===============================
   商品情報
=============================== */

const productBrand = document.querySelector("#productBrand");
const productName = document.querySelector("#productName");
const productPrice = document.querySelector("#productPrice");

const productRating = document.querySelector("#productRating");
const productReviews = document.querySelector("#productReviews");

if (productBrand) {
    productBrand.textContent = product.brand || "";
}

if (productName) {
    productName.textContent = product.name || "";
}

if (productPrice) {
    const price = Number(product.price) || 0;

    productPrice.textContent = `¥${price.toLocaleString()}`;

    const taxLabel = document.createElement("small");
    taxLabel.textContent = "税込";
    productPrice.appendChild(document.createTextNode(" "));
    productPrice.appendChild(taxLabel);
}


/* ===============================
   評価
=============================== */

const ratings = {
    1: {
        rating: "4.8",
        reviews: "351"
    },
    2: {
        rating: "4.5",
        reviews: "128"
    },
    3: {
        rating: "4.7",
        reviews: "96"
    },
    4: {
        rating: "4.6",
        reviews: "214"
    },
    5: {
        rating: "4.4",
        reviews: "87"
    },
    6: {
        rating: "4.9",
        reviews: "302"
    }
};

const ratingData = ratings[product.id] || {
    rating: "4.8",
    reviews: "351"
};

if (productRating) {
    productRating.textContent = ratingData.rating;
}

if (productReviews) {
    productReviews.textContent = ratingData.reviews;
}


/* ===============================
   商品画像・カラー
=============================== */

// 商品ごとのカラー情報を取得
let productColors = [];

if (Array.isArray(product.colors)) {
    productColors = product.colors.filter(color =>
        color &&
        typeof color.name === "string" &&
        typeof color.image === "string"
    );
}

// スライド画像
let productImages = [];

// カラー情報がある場合
if (productColors.length > 0) {

    // HTMLの画像枠数に合わせる
    productColors = productColors.slice(0, images.length);

    productImages = productColors.map(color => color.image);

    // カラー選択を生成
    if (colorList) {

        colorList.innerHTML = "";

        productColors.forEach((color, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "color-item";
            button.dataset.slide = index;

            if (index === 0) {
                button.classList.add("active");
            }

            const img = document.createElement("img");
            img.src = color.image;
            img.alt = color.name;

            const span = document.createElement("span");
            span.textContent = color.name;

            button.appendChild(img);
            button.appendChild(span);

            colorList.appendChild(button);
        });
    }

} else {

    // カラー情報がない商品は従来の商品画像を使用
    if (Array.isArray(product.images) && product.images.length > 0) {

        productImages = product.images.filter(
            image => typeof image === "string" && image.length > 0
        );

    } else if (typeof product.image === "string" && product.image.length > 0) {

        productImages = [product.image];
    }

    // カラー選択欄を非表示
    const colorSection = colorList?.closest(".option-section");

    if (colorSection) {
        colorSection.style.display = "none";
    }
}

// カラー選択ボタンを取得
colorBtns = document.querySelectorAll(".color-item");

// HTMLの画像枠数に合わせる
const visibleImageCount = Math.min(
    productImages.length,
    images.length
);

productImages = productImages.slice(0, visibleImageCount);
/* ===============================
   現在のスライド
=============================== */

let current = 0;


/* ===============================
   画像をセット
=============================== */

images.forEach((img, index) => {
    if (productImages[index]) {
        img.src = productImages[index];
        img.alt = `${product.name || "商品"}の画像${index + 1}`;
        img.style.display = "block";
    } else {
        img.removeAttribute("src");
        img.alt = "";
        img.style.display = "none";
    }
});


/* ===============================
   ドット表示
=============================== */

dots.forEach((dot, index) => {
    if (index < productImages.length) {
        dot.style.display = "block";
    } else {
        dot.style.display = "none";
    }
});


/* ===============================
   スライド表示
=============================== */

function showSlide(index) {
    if (!track || productImages.length === 0) {
        return;
    }

    // 最後から次へ
    if (index >= productImages.length) {
        index = 0;
    }

    // 最初から前へ
    if (index < 0) {
        index = productImages.length - 1;
    }

    current = index;

    // 画像を横に移動
    track.style.transform = `translateX(-${current * 100}%)`;

    // 選択中のドットを更新
    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === current);
    });

    // 選択中のカラーを更新
    colorBtns.forEach((btn) => {
        const slide = Number(btn.dataset.slide);

        btn.classList.toggle(
            "active",
            Number.isFinite(slide) && slide === current
        );
    });
}


/* ===============================
   ドットクリック
=============================== */

dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
        showSlide(index);
    });
});


/* ===============================
   カラークリック
=============================== */

colorBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        const slide = Number(btn.dataset.slide);

        if (
            Number.isInteger(slide) &&
            slide >= 0 &&
            slide < productImages.length
        ) {
            showSlide(slide);
        }
    });
});


/* ===============================
   スマホ横スワイプ
=============================== */

let startX = 0;
let startY = 0;
let isDragging = false;

if (slider) {
    slider.addEventListener(
        "touchstart",
        function (event) {
            if (!event.touches || event.touches.length === 0) {
                return;
            }

            startX = event.touches[0].clientX;
            startY = event.touches[0].clientY;
            isDragging = true;
        },
        { passive: true }
    );

    slider.addEventListener(
        "touchend",
        function (event) {
            if (!isDragging || !event.changedTouches.length) {
                return;
            }

            isDragging = false;

            const endX = event.changedTouches[0].clientX;
            const endY = event.changedTouches[0].clientY;

            const diffX = endX - startX;
            const diffY = endY - startY;

            // 縦方向の動きが大きければ無視
            if (Math.abs(diffY) > Math.abs(diffX)) {
                return;
            }

            // 40px未満ならスライドしない
            if (Math.abs(diffX) < 40) {
                return;
            }

            // 左スワイプで次の画像
            if (diffX < 0) {
                showSlide(current + 1);
            } else {
                // 右スワイプで前の画像
                showSlide(current - 1);
            }
        },
        { passive: true }
    );

    slider.addEventListener("touchcancel", function () {
        isDragging = false;
    });
}


/* ===============================
   初期表示
=============================== */

showSlide(0);


/* ===============================
   お気に入り
=============================== */

let favorites = readLocalStorage("favorite", []);

if (!Array.isArray(favorites)) {
    favorites = [];
}


/* ===============================
   お気に入り状態を更新
=============================== */

function updateFavorite() {
    const active = favorites.some(
        (item) => Number(item.id) === Number(product.id)
    );

    favoriteBtns.forEach((btn) => {
        btn.classList.toggle("active", active);

        const icon = btn.querySelector("i");

        if (icon) {
            icon.classList.toggle("fa-solid", active);
            icon.classList.toggle("fa-regular", !active);
        }

        btn.setAttribute("aria-pressed", String(active));
    });
}

updateFavorite();


/* ===============================
   お気に入り登録・解除
=============================== */

favoriteBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        const index = favorites.findIndex(
            (item) => Number(item.id) === Number(product.id)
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

        updateFavorite();
    });
});




/* ===============================
   カート数
=============================== */

function updateCartCount() {
    const cartCount = document.querySelector(".cart-count");

    if (!cartCount) {
        return;
    }

    const cart = readLocalStorage("cart", []);
    const safeCart = Array.isArray(cart) ? cart : [];

    const totalQty = safeCart.reduce((total, item) => {
        return total + Math.max(0, Number(item.qty) || 0);
    }, 0);

    if (totalQty === 0) {
        cartCount.style.display = "none";
        cartCount.textContent = "";
    } else {
        cartCount.style.display = "flex";
        cartCount.textContent = String(totalQty);
    }
}

updateCartCount();


/* ===============================
   カートに追加
=============================== */

if (cartButton) {
    cartButton.addEventListener("click", () => {
        const savedCart = readLocalStorage("cart", []);
        const cart = Array.isArray(savedCart) ? savedCart : [];

        const activeColor = document.querySelector(
            ".color-item.active span"
        );

        const size = sizeSelect ? sizeSelect.value : "";

        if (!size) {
            alert("サイズを選択してください。");
            return;
        }

        const color = activeColor
            ? activeColor.textContent.trim()
            : "";

      
        const item = {
            id: product.id,
            name: product.name || "",
            brand: product.brand || "",
            price: Number(product.price) || 0,
            image: productImages[current] || product.image || "",
            color: color,
            size: size,
            qty: 1
        };

        // 同じ商品・カラー・サイズなら数量を増やす
        const existing = cart.find((cartItem) => {
            return (
                Number(cartItem.id) === Number(item.id) &&
                cartItem.color === item.color &&
                cartItem.size === item.size
            );
        });

        if (existing) {
            existing.qty = (Number(existing.qty) || 0) + 1;
        } else {
            cart.push(item);
        }

        localStorage.setItem("cart", JSON.stringify(cart));

        updateCartCount();
        showCartDialog();
    });
}


/* ===============================
   戻る
=============================== */

if (backButton) {
    backButton.addEventListener("click", () => {
        window.location.href = "index.html";
    });
}


/* ===============================
   カートページへ移動
=============================== */

if (cartIcon) {
    cartIcon.addEventListener("click", () => {
        window.location.href = "cart.html";
    });
}
