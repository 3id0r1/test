// =======================
// Favorite Page
// =======================

const favoriteList = document.querySelector(".favorite-list");

let favorites =
    JSON.parse(localStorage.getItem("favorite")) || [];

function renderFavorites() {

    if (favorites.length === 0) {

        favoriteList.innerHTML = `
        <div class="empty-cart">
            <i class="fa-regular fa-heart"></i>
            <h2>お気に入りはありません</h2>
            <p>気になる商品を追加しましょう。</p>
        </div>
        `;

        return;
    }

    favoriteList.innerHTML = "";

    favorites.forEach((product, index) => {

        favoriteList.innerHTML += `

        <div class="favorite-item">

            <img
            class="favorite-image"
            src="${product.image}">

            <div
            class="favorite-info"
            onclick="openProduct(${product.id})">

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
<button
    class="delete-btn"
    data-product-id="${product.id}"
    onclick="removeFavorite(this)"
    aria-label="お気に入りの切り替え">

    <i class="fa-solid fa-heart"></i>

</button>
</div>

        `;

    });

}

function openProduct(id) {

    const product =
        favorites.find(item => item.id === id);

    localStorage.setItem(
        "selectedProduct",
        JSON.stringify(product)
    );

    location.href = "product.html";

}

function removeFavorite(button) {

    const productId = button.dataset.productId;

    const heart = button.querySelector("i");

    const isRemoved = button.classList.contains("removed");

    if (isRemoved) {

        // お気に入りに戻す
        const product = button._removedProduct;

        if (!product) return;

        favorites.push(product);

        heart.classList.remove("fa-regular");
        heart.classList.add("fa-solid");

        button.classList.remove("removed");

        button._removedProduct = null;

    } else {

        // お気に入りを解除する
        const product = favorites.find(
            item => String(item.id) === String(productId)
        );

        if (!product) return;

        // 後から戻せるように商品情報を保存
        button._removedProduct = product;

        favorites = favorites.filter(
            item => String(item.id) !== String(productId)
        );

        heart.classList.remove("fa-solid");
        heart.classList.add("fa-regular");

        button.classList.add("removed");
    }

    localStorage.setItem(
        "favorite",
        JSON.stringify(favorites)
    );
}

renderFavorites();

// 戻る
document.querySelector(".back-btn").onclick = () => {

    history.back();

};