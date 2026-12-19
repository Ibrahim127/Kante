import { apiRequest, formatMoney, getUserId, resolveImagePath } from "../shared.js";

export async function addToCart(productId) {
    const token = localStorage.getItem("token");
    const userId = getUserId();

    if (!token || !userId) {
        alert("Please log in first.");
        location.href = "../login/login.html";
        return;
    }

    try {
        const product = await apiRequest(`/products/${productId}`).catch(() => null);
        if (!product) {
            alert("Product not found.");
            return;
        }

        if (product.sellerId === userId) {
            alert("You can't add your own product to the cart.");
            return;
        }
        if (product.stock < 1) {
            alert("Out of stock.");
            return;
        }

        let existing;
        try {
            existing = await apiRequest(`/carts?userId=${userId}&productId=${productId}`, {
                requireAuth: true
            });
        } catch {
            alert("Couldn't check your cart.");
            return;
        }
        if (!existing) return;

        let saved;
        if (existing.length > 0) {
            const item = existing[0];
            if (item.qty >= product.stock) {
                alert("No more stock available.");
                return;
            }
            saved = await apiRequest(`/carts/${item.id}`, {
                method: "PATCH",
                requireAuth: true,
                body: JSON.stringify({ qty: item.qty + 1 })
            });
        } else {
            saved = await apiRequest("/carts", {
                method: "POST",
                requireAuth: true,
                body: JSON.stringify({ userId, productId, qty: 1 })
            });
        }

        if (!saved) return;
        alert("Added to cart!");
    } catch (error) {
        console.error("Error adding to cart:", error);
        alert("Couldn't add to cart. Try again.");
    }
}

export async function loadCart() {
    const cartItemsBox = document.getElementById("cartItems");
    const template = document.getElementById("cartItemTemplate");
    const cartCount = document.getElementById("cartCount");
    const subtotalEl = document.getElementById("subtotal");
    const totalAmountEl = document.getElementById("totalAmount");
    const checkoutBtn = document.getElementById("checkoutBtn");

    const token = localStorage.getItem("token");
    const userId = getUserId();

    if (!token || !userId) {
        cartItemsBox.textContent = "Log in to see your cart.";
        cartCount.textContent = 0;
        subtotalEl.textContent = formatMoney(0);
        totalAmountEl.textContent = formatMoney(0);
        checkoutBtn.disabled = true;
        return;
    }

    try {
        // _expand=product joins each cart row with its matching product in one request
        const items = await apiRequest(`/carts?userId=${userId}&_expand=product`, {
            requireAuth: true
        });
        if (!items) return;

        cartItemsBox.innerHTML = "";
        let subtotal = 0;
        let rows = 0;

        for (const item of items) {
            const product = item.product;
            if (!product) continue;

            const lineTotal = product.price * item.qty;
            subtotal += lineTotal;
            rows += 1;

            const row = template.content.cloneNode(true);
            const cartItemEl = row.querySelector(".cart-item");
            cartItemEl.dataset.id = item.id;
            cartItemEl.dataset.qty = item.qty;
            cartItemEl.dataset.stock = product.stock;
            row.querySelector(".item-img").src = resolveImagePath(product.image);
            row.querySelector(".item-img").alt = product.title;
            row.querySelector(".item-title").textContent = product.title;
            row.querySelector(".item-category").textContent = product.category;
            row.querySelector(".item-qty").textContent = item.qty;
            row.querySelector(".item-price").textContent = formatMoney(lineTotal);

            cartItemsBox.appendChild(row);
        }

        if (rows === 0) cartItemsBox.textContent = "Your cart is empty.";

        cartCount.textContent = rows;
        subtotalEl.textContent = formatMoney(subtotal);
        totalAmountEl.textContent = formatMoney(subtotal);
        checkoutBtn.disabled = rows === 0;
    } catch (error) {
        console.error("Error loading cart:", error);
        cartItemsBox.textContent = "Could not load your cart.";
    }
}

async function updateCartQty(cartId, newQty) {
    try {
        const updated = await apiRequest(`/carts/${cartId}`, {
            method: "PATCH",
            requireAuth: true,
            body: JSON.stringify({ qty: newQty })
        });
        if (!updated) return;
        await loadCart();
    } catch (error) {
        console.error("Error updating cart quantity:", error);
        alert("Couldn't update quantity. Try again.");
    }
}

async function removeCartItem(cartId) {
    try {
        const result = await apiRequest(`/carts/${cartId}`, {
            method: "DELETE",
            requireAuth: true
        });
        if (result === null) return;
        await loadCart();
    } catch (error) {
        console.error("Error removing cart item:", error);
        alert("Couldn't remove item. Try again.");
    }
}

async function loadOrders() {
    const ordersList = document.getElementById("ordersList");
    const token = localStorage.getItem("token");
    const userId = getUserId();

    if (!token || !userId) {
        ordersList.innerHTML = '<p class="order-empty">Log in to see your orders.</p>';
        return;
    }

    ordersList.innerHTML = '<p class="order-empty">Loading orders...</p>';

    try {
        const orders = await apiRequest(`/orders?userId=${userId}`, {
            requireAuth: true
        });
        if (!orders) return;

        orders.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0) || b.id - a.id);

        if (orders.length === 0) {
            ordersList.innerHTML = '<p class="order-empty">You have no orders yet.</p>';
            return;
        }

        ordersList.innerHTML = "";
        for (const order of orders) {
            const card = document.createElement("div");
            card.className = "order-card";

            const head = document.createElement("div");
            head.className = "order-head";

            const meta = document.createElement("div");
            const idEl = document.createElement("span");
            idEl.className = "order-id";
            idEl.textContent = `Order #${order.id}`;

            const dateEl = document.createElement("span");
            dateEl.className = "order-date";
            dateEl.textContent = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric"
                  })
                : "";
            meta.append(idEl, dateEl);

            const statusKey = String(order.status || "placed").toLowerCase();
            const statusBadge = document.createElement("span");
            statusBadge.className = `order-status ${statusKey}`;
            statusBadge.textContent = statusKey;

            head.append(meta, statusBadge);

            const itemsBox = document.createElement("div");
            itemsBox.className = "order-items";
            for (const item of order.items || []) {
                const row = document.createElement("div");
                row.className = "order-item-row";

                const name = document.createElement("span");
                name.className = "order-item-name";
                name.textContent = `${item.title} × ${item.qty}`;

                const price = document.createElement("span");
                price.className = "order-item-price";
                price.textContent = formatMoney(Number(item.price) * Number(item.qty));

                row.append(name, price);
                itemsBox.appendChild(row);
            }

            const footer = document.createElement("div");
            footer.className = "order-footer";
            const totalLabel = document.createElement("span");
            totalLabel.textContent = "Total";
            const totalVal = document.createElement("strong");
            totalVal.textContent = formatMoney(order.total ?? order.subtotal ?? 0);
            footer.append(totalLabel, totalVal);

            card.append(head, itemsBox, footer);
            ordersList.appendChild(card);
        }
    } catch (error) {
        // json-server-auth returns 403 on private (600) collections when the user has 0 matching records
        if (error.status === 403) {
            ordersList.innerHTML = '<p class="order-empty">You have no orders yet.</p>';
            return;
        }
        console.error("Error loading orders:", error);
        ordersList.innerHTML = '<p class="order-empty">Could not load your orders.</p>';
    }
}

export function switchDialogTab(tabName) {
    const cartTab = document.getElementById("cartTab");
    const historyTab = document.getElementById("historyTab");
    const cartItems = document.getElementById("cartItems");
    const ordersList = document.getElementById("ordersList");
    const totalBox = document.getElementById("total");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const heading = document.querySelector("#title_txt h1");
    const subtitle = document.querySelector("#title_txt p:last-child");

    const isOrders = tabName === "orders";
    cartTab.classList.toggle("active", !isOrders);
    historyTab.classList.toggle("active", isOrders);

    cartItems.hidden = isOrders;
    totalBox.hidden = isOrders;
    checkoutBtn.hidden = isOrders;
    ordersList.hidden = !isOrders;

    if (isOrders) {
        heading.textContent = "Your Orders";
        subtitle.textContent = "Track your placed, completed, and rejected orders.";
        loadOrders();
    } else {
        heading.textContent = "Your Cart";
        subtitle.textContent = "Review your items before checkout.";
        loadCart();
    }
}

export function initCart() {
    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".card .primary");
        if (btn) {
            addToCart(Number(btn.closest(".card").dataset.id));
            return;
        }

        const qvBtn = e.target.closest("#qvAdd");
        if (qvBtn) {
            addToCart(Number(qvBtn.dataset.id));
        }
    });

    document.getElementById("cartItems").addEventListener("click", async (e) => {
        const row = e.target.closest(".cart-item");
        if (!row) return;

        const cartId = Number(row.dataset.id);
        const currentQty = Number(row.dataset.qty);
        const stock = Number(row.dataset.stock);
        const buttons = row.querySelectorAll("button");

        const setDisabled = (disabled) => {
            buttons.forEach((btn) => { btn.disabled = disabled; });
        };

        if (e.target.closest(".qty-plus")) {
            if (currentQty >= stock) {
                alert("No more stock available.");
                return;
            }
            setDisabled(true);
            try {
                await updateCartQty(cartId, currentQty + 1);
            } finally {
                setDisabled(false);
            }
            return;
        }

        if (e.target.closest(".qty-minus")) {
            setDisabled(true);
            try {
                if (currentQty <= 1) {
                    await removeCartItem(cartId);
                } else {
                    await updateCartQty(cartId, currentQty - 1);
                }
            } finally {
                setDisabled(false);
            }
            return;
        }

        if (e.target.closest(".item-remove")) {
            setDisabled(true);
            try {
                await removeCartItem(cartId);
            } finally {
                setDisabled(false);
            }
        }
    });

    document.getElementById("cartTab").addEventListener("click", () => switchDialogTab("cart"));
    document.getElementById("historyTab").addEventListener("click", () => switchDialogTab("orders"));
    document.getElementById("closeCartbtn").addEventListener("click", () => {
        document.getElementById("cartdialog").close();
    });
    document.getElementById("cart_btn").addEventListener("click", () => switchDialogTab("cart"));
    document.getElementById("checkoutBtn").addEventListener("click", () => {
        location.href = "../payment/payment.html";
    });
}
