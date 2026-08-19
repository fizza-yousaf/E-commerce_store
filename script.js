/* =========================================================
   E-COMMERCE WEBSITE
   MAIN JAVASCRIPT
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
       ===================================================== */

    const body = document.body;

    const loader =
        document.querySelector(".page-loader") ||
        document.querySelector("#pageLoader") ||
        document.querySelector(".loader-wrapper") ||
        document.querySelector("#loader");

    const cartDrawer =
        document.querySelector("#cartDrawer") ||
        document.querySelector(".cart-drawer");

    const wishlistDrawer =
        document.querySelector("#wishlistDrawer") ||
        document.querySelector(".wishlist-drawer");

    const overlay =
        document.querySelector("#drawerOverlay") ||
        document.querySelector(".drawer-overlay");

    const cartItems =
        document.querySelector("#cartItems") ||
        document.querySelector(".cart-items");

    const wishlistItems =
        document.querySelector("#wishlistItems") ||
        document.querySelector(".wishlist-items");

    const cartCount =
        document.querySelector("#cartCount") ||
        document.querySelector(".cart-count");

    const wishlistCount =
        document.querySelector("#wishlistCount") ||
        document.querySelector(".wishlist-count");

    const cartTotal =
        document.querySelector("#cartTotal") ||
        document.querySelector(".cart-total");

    const searchInput =
        document.querySelector("#searchInput") ||
        document.querySelector(".search-input");

    const categoryFilter =
        document.querySelector("#categoryFilter") ||
        document.querySelector(".category-filter");

    const priceFilter =
        document.querySelector("#priceFilter") ||
        document.querySelector(".price-filter");

    const mobileButton =
        document.querySelector("#mobileMenuButton") ||
        document.querySelector(".mobile-menu-button") ||
        document.querySelector(".menu-toggle");

    const mobileMenu =
        document.querySelector("#mobileMenu") ||
        document.querySelector(".mobile-menu");


    /* =====================================================
       STORAGE
       ===================================================== */

    let cart = getStorage("ecommerce_cart", []);

    let wishlist = getStorage(
        "ecommerce_wishlist",
        []
    );


    function getStorage(key, fallback) {

        try {

            const data =
                localStorage.getItem(key);

            if (!data) {
                return fallback;
            }

            const parsed =
                JSON.parse(data);

            return Array.isArray(parsed)
                ? parsed
                : fallback;

        } catch (error) {

            console.error(
                "Storage error:",
                error
            );

            return fallback;
        }
    }


    function saveStorage(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

        } catch (error) {

            console.error(
                "Unable to save data:",
                error
            );
        }
    }


    /* =====================================================
       PAGE LOADER
       ===================================================== */

    function hideLoader() {

        if (!loader) {
            return;
        }

        loader.classList.add("loaded");

        loader.style.opacity = "0";
        loader.style.visibility = "hidden";
        loader.style.pointerEvents = "none";

        setTimeout(() => {

            if (loader) {
                loader.remove();
            }

        }, 500);
    }


    /*
     * Important:
     * The loader will ALWAYS disappear.
     */

    window.addEventListener(
        "load",
        hideLoader
    );

    setTimeout(
        hideLoader,
        2500
    );


    /* =====================================================
       PRODUCT HELPERS
       ===================================================== */

    function getProductId(element) {

        return (
            element.dataset.productId ||
            element.dataset.id ||
            element.dataset.product ||
            element.getAttribute("data-product-id") ||
            element.getAttribute("data-id")
        );
    }


    function getProductCard(id) {

        const cards =
            document.querySelectorAll(
                ".product-card, .product-item, [data-product-id]"
            );

        for (const card of cards) {

            const cardId =
                getProductId(card);

            if (
                String(cardId) ===
                String(id)
            ) {
                return card;
            }
        }

        return null;
    }


    function getProductData(card) {

        if (!card) {
            return null;
        }

        const id =
            getProductId(card);

        if (!id) {
            return null;
        }

        const nameElement =
            card.querySelector(
                ".product-title, .product-name, [data-product-name], h3, h2"
            );

        const priceElement =
            card.querySelector(
                ".product-price, [data-product-price], .price"
            );

        const imageElement =
            card.querySelector("img");

        const name =
            card.dataset.productName ||
            nameElement?.textContent?.trim() ||
            "Product";

        const price =
            parsePrice(
                card.dataset.price ||
                card.dataset.productPrice ||
                priceElement?.textContent ||
                "0"
            );

        const image =
            card.dataset.image ||
            imageElement?.src ||
            "";

        const category =
            card.dataset.category ||
            card.dataset.productCategory ||
            "All";

        return {
            id: String(id),
            name: name,
            price: price,
            image: image,
            category: category
        };
    }


    function parsePrice(value) {

        if (
            typeof value === "number"
        ) {
            return value;
        }

        const number =
            parseFloat(
                String(value)
                    .replace(/[^0-9.-]/g, "")
            );

        return Number.isFinite(number)
            ? number
            : 0;
    }


    function money(value) {

        return new Intl.NumberFormat(
            "en-US",
            {
                style: "currency",
                currency: "USD"
            }
        ).format(value);
    }


    /* =====================================================
       CART
       ===================================================== */

    function addToCart(product) {

        if (!product) {
            return;
        }

        const existing =
            cart.find(
                item =>
                    String(item.id) ===
                    String(product.id)
            );

        if (existing) {

            existing.quantity += 1;

        } else {

            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }

        saveStorage(
            "ecommerce_cart",
            cart
        );

        updateCart();

        updateButtons();

        showToast(
            `${product.name} added to cart`
        );
    }


    function removeFromCart(id) {

        cart =
            cart.filter(
                item =>
                    String(item.id) !==
                    String(id)
            );

        saveStorage(
            "ecommerce_cart",
            cart
        );

        updateCart();

        updateButtons();
    }


    function increaseQuantity(id) {

        const item =
            cart.find(
                product =>
                    String(product.id) ===
                    String(id)
            );

        if (!item) {
            return;
        }

        item.quantity += 1;

        saveStorage(
            "ecommerce_cart",
            cart
        );

        updateCart();
    }


    function decreaseQuantity(id) {

        const item =
            cart.find(
                product =>
                    String(product.id) ===
                    String(id)
            );

        if (!item) {
            return;
        }

        if (item.quantity > 1) {

            item.quantity -= 1;

        } else {

            removeFromCart(id);

            return;
        }

        saveStorage(
            "ecommerce_cart",
            cart
        );

        updateCart();
    }


    function updateCart() {

        updateCartCount();

        renderCart();

        updateCartTotal();
    }


    function updateCartCount() {

        if (!cartCount) {
            return;
        }

        const total =
            cart.reduce(
                (sum, item) =>
                    sum +
                    Number(item.quantity || 0),
                0
            );

        cartCount.textContent =
            total;
    }


    function renderCart() {

        if (!cartItems) {
            return;
        }

        if (cart.length === 0) {

            cartItems.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">
                        🛒
                    </div>

                    <h3>
                        Your cart is empty
                    </h3>

                    <p>
                        Add products to your cart.
                    </p>
                </div>
            `;

            return;
        }


        cartItems.innerHTML =
            cart.map(item => {

                const subtotal =
                    item.price *
                    item.quantity;

                return `
                    <div
                        class="cart-item"
                        data-cart-item="${escapeHTML(item.id)}"
                    >

                        <div class="cart-item-image">

                            ${
                                item.image
                                    ? `
                                        <img
                                            src="${escapeHTML(item.image)}"
                                            alt="${escapeHTML(item.name)}"
                                        >
                                      `
                                    : `
                                        <div class="cart-image-placeholder">
                                            🛍️
                                        </div>
                                      `
                            }

                        </div>


                        <div class="cart-item-info">

                            <h4>
                                ${escapeHTML(item.name)}
                            </h4>

                            <p>
                                ${money(item.price)}
                            </p>


                            <div class="cart-item-actions">

                                <div class="quantity-control">

                                    <button
                                        type="button"
                                        data-cart-decrease="${escapeHTML(item.id)}"
                                    >
                                        −
                                    </button>

                                    <span>
                                        ${item.quantity}
                                    </span>

                                    <button
                                        type="button"
                                        data-cart-increase="${escapeHTML(item.id)}"
                                    >
                                        +
                                    </button>

                                </div>


                                <strong>
                                    ${money(subtotal)}
                                </strong>

                            </div>

                        </div>


                        <button
                            type="button"
                            class="remove-cart"
                            data-cart-remove="${escapeHTML(item.id)}"
                        >
                            ×
                        </button>

                    </div>
                `;

            }).join("");
    }


    function updateCartTotal() {

        if (!cartTotal) {
            return;
        }

        const total =
            cart.reduce(
                (sum, item) =>
                    sum +
                    (
                        Number(item.price) *
                        Number(item.quantity)
                    ),
                0
            );

        cartTotal.textContent =
            money(total);
    }


    /* =====================================================
       WISHLIST
       ===================================================== */

    function toggleWishlist(product) {

        if (!product) {
            return;
        }

        const index =
            wishlist.findIndex(
                item =>
                    String(item.id) ===
                    String(product.id)
            );

        if (index >= 0) {

            wishlist.splice(
                index,
                1
            );

            showToast(
                "Removed from wishlist"
            );

        } else {

            wishlist.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image
            });

            showToast(
                "Added to wishlist"
            );
        }

        saveStorage(
            "ecommerce_wishlist",
            wishlist
        );

        updateWishlist();
    }


    function removeFromWishlist(id) {

        wishlist =
            wishlist.filter(
                item =>
                    String(item.id) !==
                    String(id)
            );

        saveStorage(
            "ecommerce_wishlist",
            wishlist
        );

        updateWishlist();
    }


    function updateWishlist() {

        updateWishlistCount();

        renderWishlist();

        updateWishlistButtons();
    }


    function updateWishlistCount() {

        if (!wishlistCount) {
            return;
        }

        wishlistCount.textContent =
            wishlist.length;
    }


    function updateWishlistButtons() {

        const buttons =
            document.querySelectorAll(
                "[data-wishlist], .wishlist-btn, .wishlist-button"
            );

        buttons.forEach(button => {

            const id =
                button.dataset.wishlist ||
                button.dataset.productId ||
                button.dataset.id;

            if (!id) {
                return;
            }

            const active =
                wishlist.some(
                    item =>
                        String(item.id) ===
                        String(id)
                );

            button.classList.toggle(
                "active",
                active
            );

            button.classList.toggle(
                "is-active",
                active
            );

            button.setAttribute(
                "aria-pressed",
                active
            );


            const icon =
                button.querySelector(
                    ".wishlist-icon"
                );

            if (icon) {

                icon.textContent =
                    active ? "♥" : "♡";
            }
        });
    }


    function renderWishlist() {

        if (!wishlistItems) {
            return;
        }

        if (wishlist.length === 0) {

            wishlistItems.innerHTML = `
                <div class="empty-state">

                    <div class="empty-state-icon">
                        ♡
                    </div>

                    <h3>
                        Your wishlist is empty
                    </h3>

                    <p>
                        Save your favorite products here.
                    </p>

                </div>
            `;

            return;
        }


        wishlistItems.innerHTML =
            wishlist.map(item => {

                return `
                    <div
                        class="wishlist-item"
                        data-wishlist-item="${escapeHTML(item.id)}"
                    >

                        <div class="wishlist-item-image">

                            ${
                                item.image
                                    ? `
                                        <img
                                            src="${escapeHTML(item.image)}"
                                            alt="${escapeHTML(item.name)}"
                                        >
                                      `
                                    : `
                                        <div>
                                            ♡
                                        </div>
                                      `
                            }

                        </div>


                        <div class="wishlist-item-info">

                            <h4>
                                ${escapeHTML(item.name)}
                            </h4>

                            <p>
                                ${money(item.price)}
                            </p>

                            <button
                                type="button"
                                data-wishlist-cart="${escapeHTML(item.id)}"
                            >
                                Add to Cart
                            </button>

                        </div>


                        <button
                            type="button"
                            class="remove-wishlist"
                            data-wishlist-remove="${escapeHTML(item.id)}"
                        >
                            ×
                        </button>

                    </div>
                `;

            }).join("");
    }


    /* =====================================================
       GLOBAL CLICK HANDLER
       ===================================================== */

    document.addEventListener(
        "click",
        event => {

            /* ---------------------------------------------
               ADD TO CART
            --------------------------------------------- */

            const addCartButton =
                event.target.closest(
                    "[data-add-cart], .add-to-cart, .add-cart-btn"
                );

            if (addCartButton) {

                event.preventDefault();

                const id =
                    addCartButton.dataset.addCart ||
                    addCartButton.dataset.productId ||
                    addCartButton.dataset.id;

                let product =
                    getProductData(
                        getProductCard(id)
                    );

                /*
                 * If the button itself contains
                 * product information.
                 */

                if (!product) {

                    product =
                        getProductData(
                            addCartButton.closest(
                                ".product-card, .product-item"
                            )
                        );
                }

                if (product) {
                    addToCart(product);
                }

                return;
            }


            /* ---------------------------------------------
               WISHLIST
            --------------------------------------------- */

            const wishlistButton =
                event.target.closest(
                    "[data-wishlist], .wishlist-btn, .wishlist-button"
                );

            if (wishlistButton) {

                event.preventDefault();

                const id =
                    wishlistButton.dataset.wishlist ||
                    wishlistButton.dataset.productId ||
                    wishlistButton.dataset.id;

                const card =
                    getProductCard(id) ||
                    wishlistButton.closest(
                        ".product-card, .product-item"
                    );

                const product =
                    getProductData(card);

                if (product) {
                    toggleWishlist(product);
                }

                return;
            }


            /* ---------------------------------------------
               CART INCREASE
            --------------------------------------------- */

            const increase =
                event.target.closest(
                    "[data-cart-increase]"
                );

            if (increase) {

                increaseQuantity(
                    increase.dataset.cartIncrease
                );

                return;
            }


            /* ---------------------------------------------
               CART DECREASE
            --------------------------------------------- */

            const decrease =
                event.target.closest(
                    "[data-cart-decrease]"
                );

            if (decrease) {

                decreaseQuantity(
                    decrease.dataset.cartDecrease
                );

                return;
            }


            /* ---------------------------------------------
               REMOVE CART
            --------------------------------------------- */

            const removeCart =
                event.target.closest(
                    "[data-cart-remove]"
                );

            if (removeCart) {

                removeFromCart(
                    removeCart.dataset.cartRemove
                );

                return;
            }


            /* ---------------------------------------------
               REMOVE WISHLIST
            --------------------------------------------- */

            const removeWishlist =
                event.target.closest(
                    "[data-wishlist-remove]"
                );

            if (removeWishlist) {

                removeFromWishlist(
                    removeWishlist.dataset.wishlistRemove
                );

                return;
            }


            /* ---------------------------------------------
               WISHLIST → CART
            --------------------------------------------- */

            const wishlistCart =
                event.target.closest(
                    "[data-wishlist-cart]"
                );

            if (wishlistCart) {

                const id =
                    wishlistCart.dataset.wishlistCart;

                const item =
                    wishlist.find(
                        product =>
                            String(product.id) ===
                            String(id)
                    );

                if (item) {

                    addToCart({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        image: item.image
                    });
                }

                return;
            }


            /* ---------------------------------------------
               OPEN CART
            --------------------------------------------- */

            const openCart =
                event.target.closest(
                    "#cartOpen, .cart-button, .cart-icon"
                );

            if (openCart) {

                event.preventDefault();

                openDrawer(cartDrawer);

                return;
            }


            /* ---------------------------------------------
               OPEN WISHLIST
            --------------------------------------------- */

            const openWishlist =
                event.target.closest(
                    "#wishlistOpen, .wishlist-button-open"
                );

            if (openWishlist) {

                event.preventDefault();

                openDrawer(wishlistDrawer);

                return;
            }


            /* ---------------------------------------------
               CLOSE DRAWER
            --------------------------------------------- */

            const closeButton =
                event.target.closest(
                    "#cartClose, #wishlistClose, .drawer-close, [data-close-drawer]"
                );

            if (closeButton) {

                closeDrawers();

                return;
            }


            /* ---------------------------------------------
               OVERLAY
            --------------------------------------------- */

            if (
                overlay &&
                event.target === overlay
            ) {

                closeDrawers();
            }

        }
    );


    /* =====================================================
       DRAWERS
       ===================================================== */

    function openDrawer(drawer) {

        if (!drawer) {
            return;
        }

        closeDrawers();

        drawer.classList.add("open");
        drawer.classList.add("active");

        body.classList.add(
            "drawer-open"
        );

        if (overlay) {

            overlay.classList.add(
                "active"
            );

            overlay.classList.add(
                "open"
            );
        }
    }


    function closeDrawers() {

        document
            .querySelectorAll(
                ".cart-drawer, .wishlist-drawer, .drawer"
            )
            .forEach(drawer => {

                drawer.classList.remove(
                    "open",
                    "active"
                );
            });

        body.classList.remove(
            "drawer-open"
        );

        if (overlay) {

            overlay.classList.remove(
                "active",
                "open"
            );
        }
    }


    /* =====================================================
       SEARCH
       ===================================================== */

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            filterProducts
        );
    }


    if (categoryFilter) {

        categoryFilter.addEventListener(
            "change",
            filterProducts
        );
    }


    if (priceFilter) {

        priceFilter.addEventListener(
            "change",
            filterProducts
        );
    }


    function filterProducts() {

        const search =
            searchInput?.value
                ?.trim()
                .toLowerCase() || "";

        const category =
            categoryFilter?.value
                ?.toLowerCase() || "all";

        const price =
            priceFilter?.value || "all";


        const cards =
            document.querySelectorAll(
                ".product-card, .product-item"
            );


        let visible = 0;


        cards.forEach(card => {

            const product =
                getProductData(card);

            if (!product) {
                return;
            }

            const name =
                product.name.toLowerCase();

            const cardCategory =
                product.category.toLowerCase();


            let matchesSearch =
                !search ||
                name.includes(search);


            let matchesCategory =
                category === "all" ||
                category === "" ||
                cardCategory === category;


            let matchesPrice = true;


            if (price === "under-50") {

                matchesPrice =
                    product.price < 50;

            } else if (
                price === "50-100"
            ) {

                matchesPrice =
                    product.price >= 50 &&
                    product.price <= 100;

            } else if (
                price === "100-200"
            ) {

                matchesPrice =
                    product.price > 100 &&
                    product.price <= 200;

            } else if (
                price === "over-200"
            ) {

                matchesPrice =
                    product.price > 200;
            }


            const show =
                matchesSearch &&
                matchesCategory &&
                matchesPrice;


            card.style.display =
                show ? "" : "none";


            if (show) {
                visible++;
            }
        });


        updateNoResults(visible);
    }


    function updateNoResults(count) {

        const container =
            document.querySelector(
                "#productsGrid, .products-grid, .product-grid"
            );

        if (!container) {
            return;
        }

        let message =
            container.querySelector(
                ".no-products"
            );


        if (count === 0) {

            if (!message) {

                message =
                    document.createElement(
                        "div"
                    );

                message.className =
                    "no-products";

                message.innerHTML = `
                    <h3>
                        No products found
                    </h3>

                    <p>
                        Try another search or filter.
                    </p>
                `;

                container.appendChild(
                    message
                );
            }

        } else {

            message?.remove();
        }
    }


    /* =====================================================
       MOBILE MENU
       ===================================================== */

    if (
        mobileButton &&
        mobileMenu
    ) {

        mobileButton.addEventListener(
            "click",
            () => {

                const open =
                    mobileMenu.classList.toggle(
                        "open"
                    );

                mobileButton.classList.toggle(
                    "active",
                    open
                );

                mobileButton.setAttribute(
                    "aria-expanded",
                    String(open)
                );
            }
        );


        mobileMenu
            .querySelectorAll("a")
            .forEach(link => {

                link.addEventListener(
                    "click",
                    () => {

                        mobileMenu.classList.remove(
                            "open"
                        );

                        mobileButton.classList.remove(
                            "active"
                        );
                    }
                );
            });
    }


    /* =====================================================
       ESC KEY
       ===================================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape"
            ) {

                closeDrawers();

                if (
                    mobileMenu &&
                    mobileMenu.classList.contains(
                        "open"
                    )
                ) {

                    mobileMenu.classList.remove(
                        "open"
                    );

                    mobileButton?.classList.remove(
                        "active"
                    );
                }
            }
        }
    );


    /* =====================================================
       TOAST
       ===================================================== */

    function showToast(message) {

        let container =
            document.querySelector(
                ".toast-container"
            );

        if (!container) {

            container =
                document.createElement(
                    "div"
                );

            container.className =
                "toast-container";

            document.body.appendChild(
                container
            );
        }


        const toast =
            document.createElement(
                "div"
            );

        toast.className =
            "toast";

        toast.textContent =
            message;

        container.appendChild(
            toast
        );


        requestAnimationFrame(() => {

            toast.classList.add(
                "show"
            );
        });


        setTimeout(() => {

            toast.classList.remove(
                "show"
            );

            setTimeout(
                () => toast.remove(),
                300
            );

        }, 2500);
    }


    /* =====================================================
       HTML ESCAPE
       ===================================================== */

    function escapeHTML(value) {

        return String(value)
            .replace(
                /&/g,
                "&amp;"
            )
            .replace(
                /</g,
                "&lt;"
            )
            .replace(
                />/g,
                "&gt;"
            )
            .replace(
                /"/g,
                "&quot;"
            )
            .replace(
                /'/g,
                "&#039;"
            );
    }


    /* =====================================================
       INITIAL UPDATE
       ===================================================== */

    updateCart();

    updateWishlist();

    updateButtons();

    filterProducts();


    /* =====================================================
       BUTTON STATE
       ===================================================== */

    function updateButtons() {

        document
            .querySelectorAll(
                "[data-add-cart]"
            )
            .forEach(button => {

                const id =
                    button.dataset.addCart;

                const exists =
                    cart.some(
                        item =>
                            String(item.id) ===
                            String(id)
                    );

                button.classList.toggle(
                    "added",
                    exists
                );

                const text =
                    button.querySelector(
                        ".button-text"
                    );

                if (text) {

                    text.textContent =
                        exists
                            ? "Added"
                            : "Add to Cart";
                }
            });


        updateWishlistButtons();
    }


    /* =====================================================
       GLOBAL APP API
       ===================================================== */

    window.ShopApp = {

        cart: () => [...cart],

        wishlist: () => [...wishlist],

        addToCart,

        removeFromCart,

        increaseQuantity,

        decreaseQuantity,

        toggleWishlist,

        removeFromWishlist,

        openCart: () =>
            openDrawer(cartDrawer),

        openWishlist: () =>
            openDrawer(wishlistDrawer),

        closeDrawers,

        clearCart: () => {

            cart = [];

            saveStorage(
                "ecommerce_cart",
                cart
            );

            updateCart();

            updateButtons();
        }
    };

});