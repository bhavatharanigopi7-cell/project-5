
const products = [
    { id: 1, name: "Smart Watch", price: 1299, category: "Electronics", image: "⌚" },
    { id: 2, name: "Headphones", price: 799, category: "Electronics", image: "🎧" },
    { id: 3, name: "Backpack", price: 599, category: "Accessories", image: "🎒" },
    { id: 4, name: "Running Shoes", price: 1499, category: "Fashion", image: "👟" },
    { id: 5, name: "Sunglasses", price: 399, category: "Fashion", image: "🕶️" },
    { id: 6, name: "Water Bottle", price: 249, category: "Lifestyle", image: "🍶" },
    { id: 7, name: "Notebook", price: 120, category: "Stationery", image: "📓" },
    { id: 8, name: "Desk Lamp", price: 650, category: "Home", image: "💡" }
];

// Format price in Indian Rupees
function formatMoney(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
}

// Load cart from localStorage
let cart;

try {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "{}");
    cart = savedCart && typeof savedCart === "object" && !Array.isArray(savedCart)
        ? savedCart
        : {};
} catch (error) {
    cart = {};
}

// Display products
function renderProducts() {
    const productList = document.getElementById("product-list");

    productList.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.image}</div>
            <h3>${product.name}</h3>
            <p>${formatMoney(product.price)}</p>
            <small>${product.category}</small>
            <br><br>
            <button onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        </div>
    `).join("");
}

// Add product to cart
function addToCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    save();
}

// Change quantity
function changeQuantity(id, delta) {
    cart[id] = (cart[id] || 0) + delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    save();
}

// Remove product
function removeItem(id) {
    delete cart[id];
    save();
}

// Calculate totals using reduce
function totals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
        const product = products.find(p => p.id === Number(id));

        if (!product) return sum;

        return sum + product.price * cart[id];
    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal: subtotal,
        delivery: delivery,
        total: subtotal + delivery
    };
}

// Save cart
function save() {
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

// Display shopping cart
function renderCart() {
    const cartItems = document.getElementById("cart-items");

    const cartProducts = Object.keys(cart).filter(id => {
        return products.some(p => p.id === Number(id)) &&
               Number.isInteger(cart[id]) && cart[id] > 0;
    });

    if (cartProducts.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <h3>Your cart is empty 🛒</h3>
                <p>Add some products to start shopping!</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cartProducts.map(id => {
            const product = products.find(p => p.id === Number(id));
            const quantity = cart[id];

            return `
                <div class="cart-item">
                    <div>
                        <h4>${product.image} ${product.name}</h4>
                        <p>${formatMoney(product.price)}</p>
                        <p>Line Total: ${formatMoney(product.price * quantity)}</p>
                    </div>

                    <div class="quantity-controls">
                        <button onclick="changeQuantity(${id}, -1)">−</button>
                        <span>${quantity}</span>
                        <button onclick="changeQuantity(${id}, 1)">+</button>
                    </div>

                    <button class="remove-btn"
                        onclick="removeItem(${id})">
                        Remove
                    </button>
                </div>
            `;
        }).join("");
    }

    const t = totals();

    document.getElementById("subtotal").textContent =
        formatMoney(t.subtotal);

    document.getElementById("delivery").textContent =
        formatMoney(t.delivery);

    document.getElementById("total").textContent =
        formatMoney(t.total);

    document.getElementById("checkout-btn").disabled =
        cartProducts.length === 0;
}

// Checkout preview
function checkout() {
    const t = totals();

    if (t.subtotal === 0) {
        alert("Your cart is empty!");
        return;
    }

    const details = document.getElementById("checkout-details");

    details.innerHTML = `
        <p><strong>Customer:</strong> Bhavatharani</p>
        <p><strong>Subtotal:</strong> ${formatMoney(t.subtotal)}</p>
        <p><strong>Delivery:</strong> ${formatMoney(t.delivery)}</p>
        <hr>
        <h3>Grand Total: ${formatMoney(t.total)}</h3>
    `;

    document.getElementById("checkout-modal").showModal();
}

// Close checkout
function closeCheckout() {
    document.getElementById("checkout-modal").close();
}

// Initial display
renderProducts();
renderCart();
