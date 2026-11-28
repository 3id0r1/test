// ===============================
// Checkout
// ===============================

const cart =
    JSON.parse(
        localStorage.getItem("cart")
    ) || [];

const checkoutItems =
    document.getElementById(
        "checkoutItems"
    );

const itemCount =
    document.getElementById(
        "itemCount"
    );

const subtotalEl =
    document.getElementById(
        "subtotal"
    );

const shippingEl =
    document.getElementById(
        "shipping"
    );

const totalEl =
    document.getElementById(
        "total"
    );

const bottomTotalEl =
    document.getElementById(
        "bottomTotal"
    );

const SHIPPING = 550;


// ===============================
// 商品表示
// ===============================

function renderCheckout() {

    if (cart.length === 0) {

        location.href = "cart.html";

        return;
    }


    checkoutItems.innerHTML = "";

    let subtotal = 0;

    let count = 0;


    cart.forEach(item => {

        const price =
            Number(item.price);

        const qty =
            Number(item.qty);


        subtotal +=
            price * qty;

        count += qty;


        checkoutItems.innerHTML += `

            <div class="checkout-item">

                <img
                    src="${item.image}"
                    alt="${item.name}"
                >

                <div class="checkout-item-info">

                    <div class="checkout-item-name">
                        ${item.name}
                    </div>

                    <div class="checkout-item-option">

                        ${item.color || "-"}
                        /
                        ${item.size || "-"}

                    </div>

                    <div class="checkout-item-bottom">

                        <span class="checkout-item-qty">

                            ${qty}点

                        </span>

                        <span class="checkout-item-price">

                            ¥${(
                                price * qty
                            ).toLocaleString()}

                        </span>

                    </div>

                </div>

            </div>

        `;
    });


    const shipping =
        subtotal > 0
            ? SHIPPING
            : 0;

    const total =
        subtotal + shipping;


    itemCount.textContent =
        `${count}点`;

    subtotalEl.textContent =
        "¥" +
        subtotal.toLocaleString();

    shippingEl.textContent =
        "¥" +
        shipping.toLocaleString();

    totalEl.textContent =
        "¥" +
        total.toLocaleString();

    bottomTotalEl.textContent =
        "¥" +
        total.toLocaleString();
}

// ===============================
// 注文確認ダイアログ
// ===============================

function showOrderConfirm() {

    const oldDialog =
        document.querySelector(".order-dialog");

    if (oldDialog) {
        oldDialog.remove();
    }

    const total =
        totalEl.textContent;

    const dialog =
        document.createElement("div");

    dialog.className = "order-dialog";

    dialog.innerHTML = `

        <div class="order-dialog-overlay"></div>

        <div class="order-dialog-box">

            <div class="order-dialog-icon">
                <i class="fa-solid fa-bag-shopping"></i>
            </div>

            <h3>
                この内容で購入しますか？
            </h3>

            <p>
                ご注文内容を確認してから
                購入を確定してください。
            </p>

            <div class="order-dialog-total">

                <span>
                    お支払い合計
                </span>

                <strong>
                    ${total}
                </strong>

            </div>

            <div class="order-dialog-buttons">

                <button
                    class="order-dialog-cancel">

                    キャンセル

                </button>

                <button
                    class="order-dialog-buy">

                    購入する

                </button>

            </div>

        </div>
    `;

    document.body.appendChild(dialog);


    // 少し待ってアニメーション
    requestAnimationFrame(() => {

        dialog.classList.add("show");

    });


    // キャンセル
    dialog
        .querySelector(".order-dialog-cancel")
        .onclick = function () {

            closeOrderDialog();

        };


    // 購入する
    dialog
        .querySelector(".order-dialog-buy")
        .onclick = function () {

            completeOrder();

        };
}


// ===============================
// 確認ダイアログを閉じる
// ===============================

function closeOrderDialog() {

    const dialog =
        document.querySelector(
            ".order-dialog"
        );

    if (!dialog) return;

    dialog.classList.remove("show");

    setTimeout(() => {

        dialog.remove();

    }, 200);
}


// ===============================
// 注文確定
// ===============================

function completeOrder() {

    // 確認ダイアログを閉じる
    closeOrderDialog();


    // カートを空にする
    localStorage.removeItem("cart");


    // 注文完了表示
    setTimeout(() => {

        showOrderComplete();

    }, 250);
}


// ===============================
// 注文完了
// ===============================

function showOrderComplete() {

    const dialog =
        document.createElement("div");

    dialog.className =
        "complete-dialog";

    dialog.innerHTML = `

        <div class="complete-box">

            <div class="complete-icon">

                <i class="fa-solid fa-check"></i>

            </div>

            <h2>
                ご注文ありがとうございます
            </h2>

            <p>
                ご注文を受け付けました。
            </p>

            <button
                class="complete-btn">

                買い物を続ける

            </button>

        </div>

    `;

    document.body.appendChild(dialog);


    requestAnimationFrame(() => {

        dialog.classList.add("show");

    });


    dialog
        .querySelector(".complete-btn")
        .onclick = function () {

            location.href =
                "index.html";

        };
}


// ===============================
// 注文ボタン
// ===============================

const orderBtn =
    document.querySelector(
        ".order-btn"
    );

if (orderBtn) {

    orderBtn.onclick = function () {

        if (cart.length === 0) {

            return;
        }

        // ★ confirm() は使わない
        showOrderConfirm();

    };
}


// ===============================
// 戻る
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
// 初期表示
// ===============================

renderCheckout();