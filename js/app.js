// app.js - Main application logic (ES Module)
import { db } from './firebase-config.js';
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

// ================ GLOBAL CART STATE ================
// Always store on window so that all modules/scripts can share it
window.cart = JSON.parse(localStorage.getItem('cart')) || [];

// ================ PRODUCT DATA ================
const products = [
    // Shoes
    { id: 101, name: "Sports Shoes", price: 2500, category: "Shoes", image: "shoe1.jpg" },
    { id: 102, name: "Casual Sneakers", price: 1800, category: "Shoes", image: "shoe2.jpg" },
    { id: 103, name: "Running Shoes", price: 2000, category: "Shoes", image: "shoe3.jpg" },
    { id: 104, name: "Formal Shoes", price: 3000, category: "Shoes", image: "shoe4.jpg" },

    // Men's Wear
    { id: 201, name: "Casual Shirt", price: 799, category: "Men's Wear", image: "shirt1.jpg" },
    { id: 202, name: "Formal Shirt", price: 999, category: "Men's Wear", image: "shirt2.jpg" },
    { id: 203, name: "Denim Shirt", price: 1200, category: "Men's Wear", image: "shirt3.jpg" },
    { id: 204, name: "Printed Shirt", price: 899, category: "Men's Wear", image: "shirt4.jpg" },

    // Women's Wear
    { id: 301, name: "Silk Saree", price: 4500, category: "Women's Wear", image: "saree1.jpg" },
    { id: 302, name: "Cotton Saree", price: 1500, category: "Women's Wear", image: "saree2.jpg" },
    { id: 303, name: "Designer Saree", price: 5500, category: "Women's Wear", image: "saree3.jpg" },
    { id: 304, name: "Party Wear Saree", price: 3500, category: "Women's Wear", image: "saree4.jpg" },
    { id: 305, name: "Traditional Saree", price: 2800, category: "Women's Wear", image: "saree5.jpg" },
    { id: 306, name: "Banarasi Saree", price: 6500, category: "Women's Wear", image: "saree6.jpg" },
    { id: 307, name: "Georgette Saree", price: 2200, category: "Women's Wear", image: "saree7.jpg" },
    { id: 308, name: "Kanjeevaram Saree", price: 8500, category: "Women's Wear", image: "saree8.jpg" },

    // Stationery
    { id: 401, name: "Premium Pen", price: 150, category: "Stationery", image: "pen.png" },
    { id: 402, name: "Notebook", price: 100, category: "Stationery", image: "product1.jpg" },
    { id: 403, name: "Desk Organizer", price: 450, category: "Stationery", image: "product2.jpg" },
    { id: 404, name: "Highlighters Set", price: 200, category: "Stationery", image: "product3.jpg" },
    { id: 405, name: "Geometry Box", price: 300, category: "Stationery", image: "product4.jpg" },
    { id: 406, name: "Pencil Stand", price: 120, category: "Stationery", image: "product5.png" },
    { id: 407, name: "Fountain Pen", price: 250, category: "Stationery", image: "pen6.jpg" },
    { id: 408, name: "Ballpoint Pen", price: 50, category: "Stationery", image: "pen7.jpg" }
];

// ================ UTILITY: SAVE ORDER TO FIRESTORE ================
async function saveOrderToFirestore(items, total) {
    const storedUser = localStorage.getItem('currentUser');
    if (!storedUser) {
        window.showToast("Please login first to place an order!", 4000);
        setTimeout(() => { window.location.href = 'pages/login.html'; }, 2000);
        return false; // indicate failure
    }
    const userObj = JSON.parse(storedUser);
    try {
        await addDoc(collection(db, "orders"), {
            userEmail: userObj.email,
            userId: userObj.uid,
            items: items,
            totalAmount: total,
            orderDate: new Date().toISOString(),
            status: "Completed"
        });
        return true; // indicate success
    } catch (err) {
        console.error("Firestore Error:", err);
        window.showToast("Failed to save order: " + err.message, 5000);
        return false;
    }
}
window.saveOrderToFirestore = saveOrderToFirestore;

// ================ PAGE INIT ================
document.addEventListener("DOMContentLoaded", () => {
    // 1. Render Products (if on index.html)
    const categoriesContainer = document.getElementById("categories-container");
    if (categoriesContainer) {
        const grouped = products.reduce((acc, p) => {
            if (!acc[p.category]) acc[p.category] = [];
            acc[p.category].push(p);
            return acc;
        }, {});

        for (const [categoryName, categoryProducts] of Object.entries(grouped)) {
            const section = document.createElement("section");
            section.classList.add("category-section");
            const title = document.createElement("h2");
            title.classList.add("category-title");
            title.textContent = categoryName;
            section.appendChild(title);

            const productList = document.createElement("div");
            productList.classList.add("product-list");

            categoryProducts.forEach(product => {
                const productEl = document.createElement("div");
                productEl.classList.add("product");
                productEl.innerHTML = `
                    <img src="images/${product.image}" alt="${product.name}" class="product-image">
                    <h3>${product.name}</h3>
                    <p><strong>Price:</strong> ₹${product.price}</p>
                    <div class="product-actions">
                        <button class="add-to-cart-button" onclick="window.addToCart(${product.id})">Add to Cart</button>
                        <button class="buy-now-button" onclick="window.buyNow(${product.id})">Buy Now</button>
                    </div>
                `;
                productList.appendChild(productEl);
            });

            section.appendChild(productList);
            categoriesContainer.appendChild(section);
        }
    }

    // 2. Set Current Year in Footer
    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // 3. Initialize Cart Count
    window.updateCartCount();

    // 4. Create Toast Notification Container (only if not already there)
    if (!document.getElementById("toast")) {
        const toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast-notification";
        document.body.appendChild(toast);
    }

    // 5. Create Modal Container (only if not already there)
    if (!document.getElementById("custom-modal")) {
        const modalHtml = `
            <div id="custom-modal" class="modal-overlay">
                <div class="modal-content">
                    <h3 id="modal-title" class="modal-title">Title</h3>
                    <div id="modal-body" class="modal-body">Content</div>
                    <div class="modal-actions">
                        <button id="modal-confirm" class="modal-btn confirm">Confirm</button>
                        <button id="modal-cancel" class="modal-btn cancel">Cancel</button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        document.getElementById("modal-cancel").addEventListener("click", window.closeModal);
    }
});

// ================ CART FUNCTIONS ================
window.addToCart = function (productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = window.cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        window.cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(window.cart));
    window.updateCartCount();
    window.showToast(`Added ${product.name} to cart!`);
};

window.updateCartCount = function () {
    const cartCountEl = document.getElementById('cart-count');
    if (cartCountEl) {
        const totalItems = window.cart.reduce((total, item) => total + item.quantity, 0);
        const cartLink = cartCountEl.closest('a');
        if (cartLink && !cartLink.href.includes('cart.html')) {
            const isInPagesDir = window.location.pathname.includes('/pages/');
            cartLink.href = isInPagesDir ? '../cart.html' : 'cart.html';
        }
        cartCountEl.textContent = `Cart (${totalItems})`;
    }
};

// ================ BUY NOW (WITH FIRESTORE SAVE) ================
window.buyNow = function (productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const storedUser = localStorage.getItem('currentUser');
    if (!storedUser) {
        window.showToast("Please login first before purchasing!", 4000);
        setTimeout(() => { window.location.href = 'pages/login.html'; }, 2000);
        return;
    }

    window.showModal(
        "Confirm Order?",
        `Product: <strong>${product.name}</strong><br>Price: ₹${product.price}`,
        async () => {
            const success = await saveOrderToFirestore([{ ...product, quantity: 1 }], product.price);
            if (success) {
                window.showToast("Order placed successfully!", 3000);
            }
            window.closeModal();
        }
    );
};

// ================ TOAST & MODAL ================
window.showToast = function (message, duration = 3000) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => { toast.classList.remove("show"); }, duration);
};

window.showModal = function (title, bodyHtml, onConfirm) {
    const titleEl = document.getElementById("modal-title");
    const bodyEl = document.getElementById("modal-body");
    const confirmBtn = document.getElementById("modal-confirm");
    if (!titleEl || !bodyEl || !confirmBtn) return;

    titleEl.innerText = title;
    bodyEl.innerHTML = bodyHtml;

    // Clone to remove old listeners
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    newConfirmBtn.addEventListener("click", onConfirm);

    document.getElementById("custom-modal").classList.add("active");
};

window.closeModal = function () {
    const modal = document.getElementById("custom-modal");
    if (modal) modal.classList.remove("active");
};
