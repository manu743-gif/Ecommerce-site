// cart.js - Cart page logic (ES Module)
import { db } from './firebase-config.js';
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

// ================ RENDER CART ================
window.renderCartItems = function () {
    const cartContainer = document.getElementById("cart-items-container");
    const summaryContainer = document.getElementById("cart-summary-container");
    const totalAmountSpan = document.getElementById("cart-total-amount");

    if (!cartContainer) return;

    cartContainer.innerHTML = '';

    if (!window.cart || window.cart.length === 0) {
        cartContainer.innerHTML = '<div class="empty-cart-message">Your cart is empty. <br><br> <a href="index.html" style="color: #3498db;">Continue Shopping</a></div>';
        if (summaryContainer) summaryContainer.style.display = "none";
        return;
    }

    let total = 0;
    window.cart.forEach((item, index) => {
        total += item.price * item.quantity;

        const cartItemEl = document.createElement("div");
        cartItemEl.classList.add("cart-item");
        cartItemEl.innerHTML = `
            <img src="images/${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <div class="cart-item-quantity">
                    <span>Qty: ${item.quantity}</span>
                </div>
            </div>
            <div class="cart-item-price">
                ₹${item.price * item.quantity}
            </div>
            <button class="remove-btn" onclick="window.removeFromCart(${index})">X</button>
        `;
        cartContainer.appendChild(cartItemEl);
    });

    if (totalAmountSpan) totalAmountSpan.textContent = total;
    if (summaryContainer) summaryContainer.style.display = "block";
};

// ================ REMOVE FROM CART ================
window.removeFromCart = function (index) {
    const deletedProduct = window.cart[index];
    window.cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(window.cart));
    window.renderCartItems();
    if (window.updateCartCount) window.updateCartCount();
    if (deletedProduct && window.showToast) {
        window.showToast(`Removed ${deletedProduct.name} from cart`);
    }
};

// ================ CHECKOUT ================
window.checkout = async function () {
    if (!window.cart || window.cart.length === 0) {
        window.showToast("Your cart is empty!", 3000);
        return;
    }

    const storedUser = localStorage.getItem('currentUser');
    if (!storedUser) {
        window.showToast("Please login first to place an order!", 4000);
        setTimeout(() => { window.location.href = 'pages/login.html'; }, 2000);
        return;
    }

    const userObj = JSON.parse(storedUser);
    const total = window.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    window.showModal(
        "Confirm Checkout",
        `Are you sure you want to place the order?<br><br><strong>Total Amount: ₹${total}</strong>`,
        async () => {
            try {
                // Save to Firestore
                await addDoc(collection(db, "orders"), {
                    userEmail: userObj.email,
                    userId: userObj.uid,
                    items: window.cart,
                    totalAmount: total,
                    orderDate: new Date().toISOString(),
                    status: "Completed"
                });

                // Clear cart
                window.cart = [];
                localStorage.setItem('cart', JSON.stringify([]));

                // Update UI
                window.renderCartItems();
                if (window.updateCartCount) window.updateCartCount();
                window.showToast("Order placed successfully! Database updated.", 4000);
            } catch (error) {
                console.error("Checkout Firestore Error:", error);
                window.showToast("Error saving order: " + error.message, 5000);
            } finally {
                window.closeModal();
            }
        }
    );
};

// ================ INIT CART PAGE ================
document.addEventListener("DOMContentLoaded", () => {
    // Initialize toast and modal if not already set up by app.js
    if (!document.getElementById("toast")) {
        const toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast-notification";
        document.body.appendChild(toast);
    }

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
        document.getElementById("modal-cancel").addEventListener("click", () => window.closeModal());
    }

    // Define showToast and showModal / closeModal locally if app.js not loaded
    if (!window.showToast) {
        window.showToast = function (message, duration = 3000) {
            const toast = document.getElementById("toast");
            if (!toast) return;
            toast.textContent = message;
            toast.classList.add("show");
            setTimeout(() => { toast.classList.remove("show"); }, duration);
        };
    }

    if (!window.showModal) {
        window.showModal = function (title, bodyHtml, onConfirm) {
            document.getElementById("modal-title").innerText = title;
            document.getElementById("modal-body").innerHTML = bodyHtml;
            const confirmBtn = document.getElementById("modal-confirm");
            const newConfirmBtn = confirmBtn.cloneNode(true);
            confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
            newConfirmBtn.addEventListener("click", onConfirm);
            document.getElementById("custom-modal").classList.add("active");
        };
    }

    if (!window.closeModal) {
        window.closeModal = function () {
            const modal = document.getElementById("custom-modal");
            if (modal) modal.classList.remove("active");
        };
    }

    // Render cart items
    window.renderCartItems();

    // Update cart count badge
    if (window.updateCartCount) window.updateCartCount();
});
