document.addEventListener("DOMContentLoaded", () => {
    const preloader = document.getElementById("preloader");
    const dropItems = document.querySelectorAll(".drop-item");

    setTimeout(() => {
        preloader.classList.add("hidden");
        dropItems.forEach((item, index) => {
            setTimeout(() => {
                item.classList.add("dropped");
            }, index * 90);
        });
    }, 850);

    const themeToggle = document.getElementById("themeToggle");
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");
        const icon = themeToggle.querySelector("i");
        if (document.body.classList.contains("light-mode")) {
            icon.className = "fa-solid fa-moon";
        } else {
            icon.className = "fa-solid fa-sun";
        }
    });

    const revealElements = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach((el) => observer.observe(el));

    const overlay = document.getElementById("overlay");
    const wishlistDrawer = document.getElementById("wishlistDrawer");
    const cartDrawer = document.getElementById("cartDrawer");
    const openWishlist = document.getElementById("openWishlist");
    const closeWishlist = document.getElementById("closeWishlist");
    const openCart = document.getElementById("openCart");
    const closeCart = document.getElementById("closeCart");

    function closeAllDrawers() {
        wishlistDrawer.classList.remove("open");
        cartDrawer.classList.remove("open");
        overlay.classList.remove("active");
    }

    openWishlist.addEventListener("click", () => {
        wishlistDrawer.classList.add("open");
        overlay.classList.add("active");
    });

    openCart.addEventListener("click", () => {
        cartDrawer.classList.add("open");
        overlay.classList.add("active");
    });

    closeWishlist.addEventListener("click", closeAllDrawers);
    closeCart.addEventListener("click", closeAllDrawers);
    overlay.addEventListener("click", closeAllDrawers);

    let wishlist = [];
    let cart = [];

    const wishlistItemsContainer = document.getElementById("wishlistItems");
    const wishlistCount = document.getElementById("wishlistCount");
    const cartItemsContainer = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    function renderWishlist() {
        wishlistCount.textContent = wishlist.length;
        if (wishlist.length === 0) {
            wishlistItemsContainer.innerHTML = "<p>No saved events yet.</p>";
            return;
        }
        wishlistItemsContainer.innerHTML = wishlist.map((item) => `
            <div class="drawer-item">
                <img src="${item.img}" alt="">
                <div class="drawer-item-info">
                    <h4>${item.title}</h4>
                    <span>$${item.price}</span>
                </div>
                <button class="drawer-remove" data-remove-wish="${item.id}"><i class="fa-solid fa-trash"></i></button>
            </div>
        `).join("");

        document.querySelectorAll("[data-remove-wish]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-remove-wish");
                wishlist = wishlist.filter((w) => w.id !== id);
                const cardBtn = document.querySelector(`[data-id="${id}"] .wish-btn`);
                if (cardBtn) {
                    cardBtn.classList.remove("saved");
                    cardBtn.querySelector("i").className = "fa-regular fa-heart";
                }
                renderWishlist();
            });
        });
    }

    function renderCart() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        cartCount.textContent = totalQty;
        cartTotal.textContent = "$" + totalPrice.toLocaleString();

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = "<p>Your ticket bag is empty.</p>";
            return;
        }

        cartItemsContainer.innerHTML = cart.map((item) => `
            <div class="drawer-item">
                <img src="${item.img}" alt="">
                <div class="drawer-item-info">
                    <h4>${item.title} (x${item.qty})</h4>
                    <span>$${(item.price * item.qty).toLocaleString()}</span>
                </div>
                <button class="drawer-remove" data-remove-cart="${item.id}"><i class="fa-solid fa-trash"></i></button>
            </div>
        `).join("");

        document.querySelectorAll("[data-remove-cart]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-remove-cart");
                cart = cart.filter((c) => c.id !== id);
                renderCart();
            });
        });
    }

    renderWishlist();
    renderCart();

    document.querySelectorAll(".wish-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest("[data-id]");
            const id = card.getAttribute("data-id");
            const title = card.getAttribute("data-title");
            const price = Number(card.getAttribute("data-price"));
            const img = card.getAttribute("data-img");

            const exists = wishlist.find((item) => item.id === id);
            if (exists) {
                wishlist = wishlist.filter((item) => item.id !== id);
                btn.classList.remove("saved");
                btn.querySelector("i").className = "fa-regular fa-heart";
            } else {
                wishlist.push({ id, title, price, img });
                btn.classList.add("saved");
                btn.querySelector("i").className = "fa-solid fa-heart";
            }
            renderWishlist();
        });
    });

    function runButtonLoading(button, callback) {
        if (button.disabled) return;
        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = "Loading...";
        setTimeout(() => {
            button.textContent = originalText;
            button.disabled = false;
            if (callback) callback();
        }, 2200);
    }

    document.querySelectorAll(".add-cart-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest("[data-id]");
            const id = card.getAttribute("data-id");
            const title = card.getAttribute("data-title");
            const price = Number(card.getAttribute("data-price"));
            const img = card.getAttribute("data-img");

            runButtonLoading(btn, () => {
                const existing = cart.find((item) => item.id === id);
                if (existing) {
                    existing.qty += 1;
                } else {
                    cart.push({ id, title, price, img, qty: 1 });
                }
                renderCart();
                cartDrawer.classList.add("open");
                overlay.classList.add("active");
            });
        });
    });

    const checkoutBtn = document.getElementById("checkoutBtn");
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) return;
        runButtonLoading(checkoutBtn, () => {
            cart = [];
            renderCart();
            closeAllDrawers();
        });
    });

    const briefForm = document.getElementById("briefForm");
    const briefSubmitBtn = document.getElementById("briefSubmitBtn");
    briefForm.addEventListener("submit", (e) => {
        e.preventDefault();
        runButtonLoading(briefSubmitBtn, () => {
            briefForm.reset();
        });
    });

    const filterButtons = document.querySelectorAll(".box58 button");
    const eventCards = document.querySelectorAll("#eventsGrid article");

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            const filter = btn.getAttribute("data-filter");

            eventCards.forEach((card) => {
                if (filter === "all" || card.getAttribute("data-category") === filter) {
                    card.style.display = "flex";
                } else {
                    card.style.display = "none";
                }
            });
        });
    });
});