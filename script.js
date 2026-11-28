// =========================
// 1. Website Settings
// =========================

const whatsappNumber = "201034361718";

// =========================
// 2. Mobile Navigation
// =========================

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {

    navLinks.classList.toggle("show");

    const isOpen = navLinks.classList.contains("show");

    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.textContent = isOpen ? "✕" : "☰";

});


// Close menu after clicking a link

document.querySelectorAll(".nav-links a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("show");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");

    });

});

// =========================
// 4. WhatsApp Ordering
// =========================

function orderOnWhatsApp(productName) {

    if (!whatsappNumber || whatsappNumber.trim() === "") {
        alert("WhatsApp ordering will be available soon!");
        return;
    }

    const message = `Hello Habiglow! I would like to order: ${productName}`;

    const whatsappURL =
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank");

}


// Product "Add to Cart" Buttons

document.querySelectorAll(".order-btn").forEach(button => {

    button.addEventListener("click", () => {

        addToCart(button);

    });

});


// Contact WhatsApp Button

document.querySelectorAll(".whatsapp-link").forEach(button => {

    button.addEventListener("click", event => {

        event.preventDefault();

        orderOnWhatsApp("General Inquiry");

    });

});


// =========================
// 5. Shopping Cart
// =========================

const CART_KEY = "habiglowCart";

const cartBtn = document.getElementById("cartBtn");
const cartCount = document.getElementById("cartCount");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const cartClose = document.getElementById("cartClose");
const cartItemsEl = document.getElementById("cartItems");
const cartFooter = document.getElementById("cartFooter");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const clearCartBtn = document.getElementById("clearCart");
const toast = document.getElementById("toast");

let cart = loadCart();
let toastTimer;

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_KEY));
        if (!Array.isArray(saved)) return [];
        return saved.filter(item =>
            item && typeof item.name === "string" &&
            Number(item.price) >= 0 && Number(item.qty) > 0
        );
    } catch (error) {
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
        // Storage not available, cart still works for this visit
    }
}

function formatPrice(amount) {
    return "EGP " + amount.toLocaleString("en-US");
}

function escapeHTML(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function openCart() {
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("cart-open");
}

function closeCart() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cart-open");
}

function addToCart(button) {

    const card = button.closest(".product-card");
    const name = button.dataset.product;
    const price = parseInt(card.querySelector(".price").textContent.replace(/[^\d]/g, ""), 10) || 0;
    const image = card.querySelector(".product-image img").getAttribute("src");

    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, image, qty: 1 });
    }

    saveCart();
    renderCart();
    showToast("Added to cart");

}

function renderCart() {

    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCount.textContent = totalQty;
    cartCount.classList.toggle("show", totalQty > 0);

    if (cart.length === 0) {
        cartItemsEl.innerHTML = `
            <div class="cart-empty">
                <p>Your cart is empty.</p>
                <a href="#products" class="cart-empty-link">Browse the collection</a>
            </div>`;
        cartFooter.style.display = "none";
        return;
    }

    cartFooter.style.display = "";

    cartItemsEl.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <img src="${escapeHTML(item.image || "")}" alt="${escapeHTML(item.name)}">
            <div class="cart-item-info">
                <h4>${escapeHTML(item.name)}</h4>
                <span class="cart-item-price">${formatPrice(item.price)}</span>
                <div class="qty-controls">
                    <button data-action="dec" data-index="${index}" aria-label="Decrease quantity">−</button>
                    <span>${item.qty}</span>
                    <button data-action="inc" data-index="${index}" aria-label="Increase quantity">+</button>
                </div>
            </div>
            <button class="remove-item" data-action="remove" data-index="${index}" aria-label="Remove ${escapeHTML(item.name)}">✕</button>
        </div>
    `).join("");

    cartTotalEl.textContent = formatPrice(totalPrice);

}

// Quantity and remove buttons inside the cart

cartItemsEl.addEventListener("click", event => {

    const target = event.target.closest("button[data-action]");
    if (!target) return;

    const index = Number(target.dataset.index);
    const item = cart[index];
    if (!item) return;

    if (target.dataset.action === "inc") {
        item.qty += 1;
    } else if (target.dataset.action === "dec") {
        item.qty -= 1;
        if (item.qty <= 0) cart.splice(index, 1);
    } else if (target.dataset.action === "remove") {
        cart.splice(index, 1);
    }

    saveCart();
    renderCart();

});

// Open / close

cartBtn.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeCart();
});

cartItemsEl.addEventListener("click", event => {
    if (event.target.closest(".cart-empty-link")) closeCart();
});

// Clear cart

clearCartBtn.addEventListener("click", () => {
    cart = [];
    saveCart();
    renderCart();
});

// Checkout on WhatsApp

checkoutBtn.addEventListener("click", () => {

    if (cart.length === 0) return;

    if (!whatsappNumber || whatsappNumber.trim() === "") {
        alert("WhatsApp ordering will be available soon!");
        return;
    }

    const lines = cart.map((item, i) =>
        `${i + 1}. ${item.name} x${item.qty} - ${formatPrice(item.price * item.qty)}`
    );

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    const message =
        "Hello Habiglow! I would like to order:\n\n" +
        lines.join("\n") +
        `\n\nTotal: ${formatPrice(total)}`;

    window.open(
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
        "_blank"
    );

});

renderCart();


// =========================
// 6. Console Message
// =========================

console.log("Habiglow Website Loaded Successfully!");
