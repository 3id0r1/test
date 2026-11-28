// ===============================
// Cart Page
// ===============================

let cart = JSON.parse(localStorage.getItem("cart")) || [];

const cartList = document.querySelector(".cart-list");
const subtotalEl = document.getElementById("subtotal");
const totalEl = document.getElementById("total");
const bottomTotalEl = document.getElementById("bottomTotal");
const shippingEl = document.getElementById("shipping");

const SHIPPING = 550;


// ===============================
// ダイアログを作成
// ===============================

function createDialog() {

    if (document.querySelector(".custom-dialog")) {
        return;
    }

    const dialog = document.createElement("div");

    dialog.className = "custom-dialog";

    dialog.innerHTML = `
        <div class="dialog-overlay"></div>

        <div class="dialog-box">

            <div class="dialog-icon">
                <i class="fa-solid fa-trash"></i>
            </div>

            <h3 class="dialog-title">
                商品を削除しますか？
            </h3>

            <p class="dialog-message">
                この商品をカートから削除します。
            </p>

            <div class="dialog-buttons">

                <button class="dialog-cancel">
                    キャンセル
                </button>

                <button class="dialog-delete">
                    削除する
                </button>

            </div>

        </div>
    `;

    document.body.appendChild(dialog);
}


// ===============================
// 削除確認ダイアログ
// ===============================

function showDeleteDialog(index) {

    createDialog();

    const dialog = document.querySelector(".custom-dialog");

    dialog.classList.add("show");

    const cancelBtn =
        dialog.querySelector(".dialog-cancel");

    const deleteBtn =
        dialog.querySelector(".dialog-delete");

    // キャンセル
    cancelBtn.onclick = function () {

        closeDialog();

    };

    // 削除
    deleteBtn.onclick = function () {

        cart.splice(index, 1);

        renderCart();

        closeDialog();

        showCompleteDialog(
            "商品を削除しました"
        );
    };
}


// ===============================
// ダイアログを閉じる
// ===============================

function closeDialog() {

    const dialog =
        document.querySelector(".custom-dialog");

    if (!dialog) return;

    dialog.classList.remove("show");
}


// ===============================
// 完了ダイアログ
// ===============================

function showCompleteDialog(message) {

    const dialog =
        document.createElement("div");

    dialog.className = "complete-dialog";

    dialog.innerHTML = `
        <div class="complete-box">

            <div class="complete-icon">
                <i class="fa-solid fa-check"></i>
            </div>

            <p>
                ${message}
            </p>

        </div>
    `;

    document.body.appendChild(dialog);

    requestAnimationFrame(() => {
        dialog.classList.add("show");
    });

    setTimeout(() => {

        dialog.classList.remove("show");

        setTimeout(() => {
            dialog.remove();
        }, 250);

    }, 1500);
}


// ===============================
// Render
// ===============================

function renderCart() {

    if (cart.length === 0) {

        saveCart();

        cartList.innerHTML = `
            <div class="empty-cart">

                <i class="fa-solid fa-cart-shopping"></i>

                <h2>
                    カートは空です
                </h2>

                <p>
                    お気に入りの商品を追加しましょう。
                </p>

                <a href="index.html">
                    買い物を始める
                </a>

            </div>
        `;

        subtotalEl.textContent = "¥0";
        totalEl.textContent = "¥0";
        bottomTotalEl.textContent = "¥0";
        shippingEl.textContent = "¥0";

        return;
    }


    cartList.innerHTML = "";

    let subtotal = 0;


    cart.forEach((item, index) => {

        subtotal +=
            Number(item.price) *
            Number(item.qty);


        cartList.innerHTML += `

            <article class="cart-item">

                <div class="cart-image">

                    <img
                        src="${item.image}"
                        alt="${item.name}"
                    >

                </div>


                <div class="cart-info">

                    <div class="brand">
                        ${item.brand || ""}
                    </div>

                    <div class="name">
                        ${item.name}
                    </div>

                    <div class="option">

                        ${item.color || "-"}
                        /
                        ${item.size || "-"}

                    </div>

                    <div class="price">

                        ¥${(
                Number(item.price) *
                Number(item.qty)
            ).toLocaleString()}

                    </div>


                    <div class="cart-bottom">

                        <div class="quantity">

                            <button
                                onclick="minus(${index})">
                                −
                            </button>

                            <span>
                                ${item.qty}
                            </span>

                            <button
                                onclick="plus(${index})">
                                ＋
                            </button>

                        </div>


                        <button
                            class="remove-btn"
                            onclick="removeItem(${index})">

                            削除

                        </button>

                    </div>

                </div>

            </article>

        `;
    });


    const shipping =
        subtotal > 0 ? SHIPPING : 0;

    const total =
        subtotal + shipping;


    subtotalEl.textContent =
        "¥" + subtotal.toLocaleString();

    shippingEl.textContent =
        "¥" + shipping.toLocaleString();

    totalEl.textContent =
        "¥" + total.toLocaleString();

    bottomTotalEl.textContent =
        "¥" + total.toLocaleString();


    saveCart();
}


// ===============================
// Save
// ===============================

function saveCart() {

    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );
}


// ===============================
// Quantity +
// ===============================

function plus(index) {

    cart[index].qty++;

    renderCart();
}


// ===============================
// Quantity -
// ===============================

function minus(index) {

    if (cart[index].qty > 1) {

        cart[index].qty--;

        renderCart();

    } else {

        // 1個しかない場合は削除確認
        showDeleteDialog(index);

    }
}


// ===============================
// Remove
// ===============================

function removeItem(index) {

    showDeleteDialog(index);

}


// ===============================
// Coupon
// ===============================

const couponBtn =
    document.querySelector(
        ".coupon-card button"
    );

if (couponBtn) {

    couponBtn.onclick = function () {

        showCompleteDialog(
            "クーポン機能は準備中です"
        );

    };
}


// ===============================
// Checkout
// ===============================

const checkoutBtn =
    document.querySelector(
        ".checkout-btn"
    );

if (checkoutBtn) {

    checkoutBtn.onclick = function () {

        if (cart.length === 0) {

            showCompleteDialog(
                "カートに商品がありません"
            );

            return;
        }

        location.href = "checkout.html";
        
    };
}


// ===============================
// Back
// ===============================

const backBtn =
    document.querySelector(
        ".back-btn"
    );

if (backBtn) {

    backBtn.onclick = function () {

        history.back();

    };
}


// ===============================
// Recommend
// ===============================

document
    .querySelectorAll(".recommend-item")
    .forEach(item => {

        item.onclick = function (event) {

            event.preventDefault();

            location.href =
                "product.html";

        };

    });


// ===============================
// First Render
// ===============================

renderCart();