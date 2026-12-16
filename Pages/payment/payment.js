import { sessionExpired } from "../../js/mainPageModules.js";

const API = "http://localhost:3000";

const summaryItemsBox = document.getElementById("summaryItems");
const summaryTemplate = document.getElementById("summaryItemTemplate");
const summaryCountEl = document.getElementById("summaryCount");
const summarySubtotalEl = document.getElementById("summarySubtotal");
const summaryTotalEl = document.getElementById("summaryTotal");
const payBtn = document.getElementById("payBtn");
const payBtnText = document.getElementById("payBtnText");
const backToCartBtn = document.getElementById("backToCartBtn");
const paymentForm = document.getElementById("paymentForm");
const footerListLink = document.getElementById("footerListLink");

let cartItems = [];
let orderSubtotal = 0;

function getUserId() {
    return localStorage.getItem("userType") === "seller"
        ? Number(localStorage.getItem("sellerID"))
        : Number(localStorage.getItem("userID"));
}

function money(number) {
    return "$" + Number(number).toFixed(2);
}

function initFooterLink() {
    if (localStorage.getItem("userType") !== "seller" && footerListLink) {
        footerListLink.style.display = "none";
    }
}

async function loadOrderSummary() {
    const token = localStorage.getItem("token");
    const userId = getUserId();

    if (!token || !userId) {
        alert("Please log in first.");
        location.href = "../login/login.html";
        return;
    }

    try {
        const res = await fetch(`${API}/carts?userId=${userId}&_expand=product`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        if (res.status === 401) {
            sessionExpired();
            return;
        }
        if (!res.ok) {
            summaryItemsBox.innerHTML = '<p class="summary-empty">Could not load your order summary.</p>';
            return;
        }

        const items = await res.json();
        cartItems = items.filter((item) => item.product);

        summaryItemsBox.innerHTML = "";
        orderSubtotal = 0;

        for (const item of cartItems) {
            const product = item.product;
            const lineTotal = Number(product.price) * Number(item.qty);
            orderSubtotal += lineTotal;

            const row = summaryTemplate.content.cloneNode(true);
            const img = row.querySelector(".summary-img");
            img.src = (product.image || "").replace(/^(\.\/|\/)?Assets\//i, "../../Assets/");
            img.alt = product.title;

            row.querySelector(".summary-title").textContent = product.title;
            row.querySelector(".summary-category").textContent = product.category;
            row.querySelector(".summary-qty").textContent = `Quantity: ${item.qty}`;
            row.querySelector(".summary-price").textContent = money(lineTotal);

            summaryItemsBox.appendChild(row);
        }

        const count = cartItems.length;
        summaryCountEl.textContent = `${count} ${count === 1 ? "item" : "items"}`;

        if (count === 0) {
            summaryItemsBox.innerHTML = '<p class="summary-empty">Your cart is empty.</p>';
        }

        const formattedTotal = money(orderSubtotal);
        summarySubtotalEl.textContent = formattedTotal;
        summaryTotalEl.textContent = formattedTotal;
        payBtnText.textContent = `Pay ${formattedTotal}`;
        payBtn.disabled = count === 0;
    } catch (error) {
        console.error("Error loading order summary:", error);
        summaryItemsBox.innerHTML = '<p class="summary-empty">Could not load your order summary.</p>';
    }
}

async function placeOrder() {
    const token = localStorage.getItem("token");
    const userId = getUserId();

    if (!token || !userId) {
        sessionExpired();
        return;
    }

    if (!paymentForm.reportValidity()) {
        return;
    }

    if (cartItems.length === 0) {
        alert("Your cart is empty.");
        return;
    }

    for (const item of cartItems) {
        if (item.qty > item.product.stock) {
            alert(`Only ${item.product.stock} left in stock for ${item.product.title}.`);
            return;
        }
    }

    const cardName = document.getElementById("cardName").value.trim();
    const orderPayload = {
        userId,
        customerName: localStorage.getItem("user") || cardName,
        cardName,
        items: cartItems.map((item) => ({
            productId: item.productId,
            sellerId: item.product.sellerId,
            title: item.product.title,
            category: item.product.category,
            price: Number(item.product.price),
            qty: Number(item.qty),
            image: item.product.image
        })),
        subtotal: orderSubtotal,
        total: orderSubtotal,
        status: "placed",
        createdAt: new Date().toISOString()
    };

    const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };

    payBtn.disabled = true;
    backToCartBtn.disabled = true;
    payBtnText.textContent = "Processing...";

    try {
        const orderRes = await fetch(`${API}/orders`, {
            method: "POST",
            headers,
            body: JSON.stringify(orderPayload)
        });

        if (orderRes.status === 401) {
            sessionExpired();
            return;
        }
        if (!orderRes.ok) {
            alert("Could not place your order. Please try again.");
            return;
        }

        // Reduce stock for purchased products and clear purchased items from the user's cart
        const qtyByProduct = new Map();
        for (const item of cartItems) {
            const productId = item.productId;
            const current = qtyByProduct.get(productId) || { stock: Number(item.product.stock), qty: 0 };
            current.qty += Number(item.qty);
            qtyByProduct.set(productId, current);
        }

        await Promise.all([
            ...Array.from(qtyByProduct.entries()).map(([productId, { stock, qty }]) =>
                fetch(`${API}/products/${productId}`, {
                    method: "PATCH",
                    headers,
                    body: JSON.stringify({ stock: Math.max(0, stock - qty) })
                })
            ),
            ...cartItems.map((item) =>
                fetch(`${API}/carts/${item.id}`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${token}` }
                })
            )
        ]);

        location.replace("../successful/success.html?type=orderplaced");
    } catch (error) {
        console.error("Error placing order:", error);
        alert("Could not place your order. Please try again.");
    } finally {
        payBtn.disabled = cartItems.length === 0;
        backToCartBtn.disabled = false;
        payBtnText.textContent = `Pay ${money(orderSubtotal)}`;
    }
}

payBtn.addEventListener("click", placeOrder);

backToCartBtn.addEventListener("click", () => {
    location.href = "../mainpage/mainpage.html?openCart=1";
});

window.addEventListener("DOMContentLoaded", () => {
    initFooterLink();
    loadOrderSummary();
});
