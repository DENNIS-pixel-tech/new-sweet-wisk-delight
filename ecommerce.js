const CART_KEY = "sweet-whisk-bag";

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCart();
}

function formatPrice(price) {
    return `KSh ${Number(price).toLocaleString("en-KE")}`;
}

function updateCart() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll(".bag-count").forEach(node => node.textContent = count);

    const items = document.querySelector(".cart-items");
    const totalNode = document.querySelector(".cart-total");
    if (!items || !totalNode) return;

    if (!cart.length) {
        items.innerHTML = '<div class="cart-empty"><i class="fa-solid fa-cake-candles"></i><p>Your bag is empty</p><a href="cakes.html">Browse cakes</a></div>';
    } else {
        items.innerHTML = cart.map((item, index) => `
            <article class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div><h3>${item.name}</h3><strong>${formatPrice(item.price)}</strong>
                    <div class="quantity-control">
                        <button type="button" data-action="decrease" data-index="${index}" aria-label="Decrease quantity">−</button>
                        <span>${item.quantity}</span>
                        <button type="button" data-action="increase" data-index="${index}" aria-label="Increase quantity">+</button>
                    </div>
                </div>
                <button class="cart-remove" type="button" data-action="remove" data-index="${index}" aria-label="Remove ${item.name}"><i class="fa-solid fa-trash"></i></button>
            </article>
        `).join("");
    }

    totalNode.textContent = formatPrice(cart.reduce((total, item) => total + item.price * item.quantity, 0));
}

document.querySelectorAll(".add-to-bag").forEach(button => {
    button.addEventListener("click", () => {
        const cart = getCart();
        const existing = cart.find(item => item.name === button.dataset.name);
        if (existing) existing.quantity += 1;
        else cart.push({ name: button.dataset.name, price: Number(button.dataset.price), image: button.dataset.image, quantity: 1 });
        saveCart(cart);
        openCart();
        button.classList.add("added");
        const original = button.innerHTML;
        button.innerHTML = '<i class="fa-solid fa-check"></i> Added';
        setTimeout(() => { button.innerHTML = original; button.classList.remove("added"); }, 900);
    });
});

function openCart() {
    document.querySelectorAll(".cart-drawer").forEach(drawer => {
        drawer.classList.add("open");
        drawer.setAttribute("aria-hidden", "false");
    });
}

function closeCart() {
    document.querySelectorAll(".cart-drawer").forEach(drawer => {
        drawer.classList.remove("open");
        drawer.setAttribute("aria-hidden", "true");
    });
}

document.querySelectorAll(".bag-button, .cart-close, .cart-backdrop").forEach(button => {
    button.addEventListener("click", () => button.classList.contains("bag-button") ? openCart() : closeCart());
});

document.querySelectorAll(".cart-items").forEach(container => {
    container.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;
        const cart = getCart();
        const index = Number(button.dataset.index);
        if (button.dataset.action === "increase") cart[index].quantity += 1;
        if (button.dataset.action === "decrease") cart[index].quantity -= 1;
        if (button.dataset.action === "remove" || cart[index].quantity <= 0) cart.splice(index, 1);
        saveCart(cart);
    });
});

document.querySelectorAll(".checkout-button").forEach(button => {
    button.addEventListener("click", () => {
        const cart = getCart();
        if (!cart.length) return;
        const lines = cart.map(item => `- ${item.quantity} x ${item.name} (${formatPrice(item.price * item.quantity)})`);
        const message = `Hello Sweet Whisk Delight!%0A%0AI would like to order:%0A${lines.join("%0A")}%0A%0ATotal: ${encodeURIComponent(document.querySelector(".cart-total").textContent)}`;
        window.open(`https://wa.me/254759924567?text=${message}`, "_blank");
    });
});

const search = document.querySelector("#cakeSearch");
if (search) {
    search.addEventListener("input", () => {
        const query = search.value.toLowerCase().trim();
        let visible = 0;
        document.querySelectorAll(".cake-item").forEach(card => {
            const match = card.textContent.toLowerCase().includes(query);
            card.hidden = !match;
            if (match) visible++;
        });
        const count = document.querySelector(".shop-result-count");
        if (count) count.textContent = `${visible} ${visible === 1 ? "cake" : "cakes"}`;
    });
}

updateCart();
