const API = "http://localhost:3000";

const state = {
    activeTab: "products",
    products: [],
    users: [],
    orders: []
};

const TAB_CONFIG = {
    products: {
        breadcrumb: "ADMIN WORKSPACE / PRODUCTS",
        title: "Product moderation",
        subtitle: "Review marketplace listings and control what appears in the storefront.",
        filterTitle: "All products",
        countUnit: "total listings",
        searchPlaceholder: "Search products...",
        statuses: [
            { value: "all", label: "All statuses" },
            { value: "pending", label: "Pending" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" }
        ]
    },
    users: {
        breadcrumb: "ADMIN WORKSPACE / USERS",
        title: "User moderation",
        subtitle: "Review marketplace accounts and manage access for buyers, sellers, and admins.",
        filterTitle: "All users",
        countUnit: "total users",
        searchPlaceholder: "Search users...",
        statuses: [
            { value: "all", label: "All statuses" },
            { value: "active", label: "Active" },
            { value: "suspended", label: "Suspended" }
        ]
    },
    orders: {
        breadcrumb: "ADMIN WORKSPACE / ORDERS",
        title: "Order moderation",
        subtitle: "Review marketplace orders and manage their status. All payments shown here are simulated.",
        filterTitle: "All orders",
        countUnit: "total orders",
        searchPlaceholder: "Search orders...",
        statuses: [
            { value: "all", label: "All statuses" },
            { value: "placed", label: "Placed" },
            { value: "completed", label: "Completed" },
            { value: "cancelled", label: "Cancelled" }
        ]
    }
};

// DOM references
const navButtons = document.querySelectorAll(".nav-btn");
const breadcrumbEl = document.getElementById("breadcrumb");
const pageTitleEl = document.getElementById("pageTitle");
const pageSubtitleEl = document.getElementById("pageSubtitle");
const kpiRowEl = document.getElementById("kpiRow");
const filterTitleEl = document.getElementById("filterTitle");
const filterCountEl = document.getElementById("filterCount");
const searchInputEl = document.getElementById("searchInput");
const statusFilterEl = document.getElementById("statusFilter");
const cardsGridEl = document.getElementById("cardsGrid");

const detailDialog = document.getElementById("detailDialog");
const dialogEyebrow = document.getElementById("dialogEyebrow");
const dialogTitle = document.getElementById("dialogTitle");
const dialogBody = document.getElementById("dialogBody");
const dialogActions = document.getElementById("dialogActions");
const dialogClose = document.getElementById("dialogClose");

// Helpers
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function formatMoney(value) {
    return `$${Number(value || 0).toFixed(2)}`;
}

function formatDate(iso) {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function formatCategory(cat) {
    if (!cat) return "General";
    return String(cat)
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
}

function getProductStatus(product) {
    if (product.isRejected === true || product.status === "rejected") return "rejected";
    if (product.isApproved === true) return "approved";
    return "pending";
}

function getUserStatus(user) {
    return user.isActive === false ? "suspended" : "active";
}

function getOrderStatus(order) {
    const raw = String(order.status || "placed").toLowerCase();
    if (raw === "pending") return "placed";
    return raw;
}

async function apiRequest(path, options = {}) {
    const token = localStorage.getItem("token");
    if (!token) {
        alert("Please log in as an admin first.");
        location.href = "../login/login.html";
        return null;
    }

    const res = await fetch(`${API}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...(options.headers || {})
        }
    });

    if (res.status === 401) {
        alert("Session expired. Please log in again.");
        location.href = "../login/login.html";
        return null;
    }

    if (!res.ok) {
        throw new Error(`Request failed (${res.status})`);
    }

    return res.json();
}

// Data loading
async function loadAllData() {
    try {
        const [products, users, orders] = await Promise.all([
            apiRequest("/products"),
            apiRequest("/users"),
            apiRequest("/orders")
        ]);

        if (!products || !users || !orders) return;

        state.products = products;
        state.users = users;
        state.orders = orders.sort((a, b) => Number(b.id) - Number(a.id));

        renderActiveTab();
    } catch (error) {
        console.error("Failed to load admin data:", error);
        cardsGridEl.innerHTML = "";
        cardsGridEl.appendChild(el("div", "empty-state", "Could not load dashboard data. Make sure the server is running."));
    }
}

// Tab switching
function switchTab(tab) {
    state.activeTab = tab;
    const cfg = TAB_CONFIG[tab];

    navButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === tab);
    });

    breadcrumbEl.textContent = cfg.breadcrumb;
    pageTitleEl.textContent = cfg.title;
    pageSubtitleEl.textContent = cfg.subtitle;
    filterTitleEl.textContent = cfg.filterTitle;
    searchInputEl.placeholder = cfg.searchPlaceholder;
    searchInputEl.value = "";

    statusFilterEl.innerHTML = "";
    for (const opt of cfg.statuses) {
        const option = el("option", "", opt.label);
        option.value = opt.value;
        statusFilterEl.appendChild(option);
    }

    renderActiveTab();
}

function renderActiveTab() {
    if (state.activeTab === "products") renderProducts();
    else if (state.activeTab === "users") renderUsers();
    else if (state.activeTab === "orders") renderOrders();
}

// KPI renderer
function renderKpis(items) {
    kpiRowEl.hidden = false;
    kpiRowEl.innerHTML = "";

    for (const item of items) {
        const card = el("div", "kpi-card");
        const top = el("div", "kpi-top");
        top.append(
            el("span", "kpi-label", item.label),
            el("span", `kpi-pill ${item.pillColor}`)
        );
        card.append(
            top,
            el("p", "kpi-value", String(item.count)),
            el("p", "kpi-hint", item.hint)
        );
        kpiRowEl.appendChild(card);
    }
}

function createMetaCol(label, valueNodeOrText) {
    const col = el("div");
    col.appendChild(el("p", "meta-label", label));
    if (typeof valueNodeOrText === "string") {
        col.appendChild(el("p", "meta-value", valueNodeOrText));
    } else {
        col.appendChild(valueNodeOrText);
    }
    return col;
}

// 1. Products Tab
function renderProducts() {
    const pendingCount = state.products.filter((p) => getProductStatus(p) === "pending").length;
    const approvedCount = state.products.filter((p) => getProductStatus(p) === "approved").length;
    const rejectedCount = state.products.filter((p) => getProductStatus(p) === "rejected").length;

    renderKpis([
        { label: "Pending review", count: pendingCount, hint: "Awaiting a decision", pillColor: "amber" },
        { label: "Approved", count: approvedCount, hint: "Eligible for the storefront", pillColor: "blue" },
        { label: "Rejected", count: rejectedCount, hint: "Hidden from the storefront", pillColor: "blue" }
    ]);

    const query = searchInputEl.value.trim().toLowerCase();
    const statusFilter = statusFilterEl.value;

    const filtered = state.products.filter((p) => {
        const status = getProductStatus(p);
        const matchesStatus = statusFilter === "all" || status === statusFilter;
        const matchesQuery =
            !query ||
            String(p.title || "").toLowerCase().includes(query) ||
            String(p.sellerName || "").toLowerCase().includes(query) ||
            String(p.category || "").toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
    });

    filterCountEl.textContent = `${state.products.length} total listings`;
    cardsGridEl.innerHTML = "";

    if (filtered.length === 0) {
        cardsGridEl.appendChild(el("div", "empty-state", "No products match your filter."));
        return;
    }

    for (const product of filtered) {
        const status = getProductStatus(product);
        const card = el("article", "item-card");

        const header = el("div");
        header.append(
            el("h3", "card-title", product.title),
            el("p", "card-sub", `${formatCategory(product.category)} · ${formatMoney(product.price)}`)
        );

        const stockNode = Number(product.stock) > 0
            ? `${product.stock} in stock`
            : el("span", "badge badge-out", "• Out of stock");

        let statusBadge;
        if (status === "approved") statusBadge = el("span", "badge badge-approved", "Approved");
        else if (status === "rejected") statusBadge = el("span", "badge badge-rejected", "• Rejected");
        else statusBadge = el("span", "badge badge-pending", "Pending");

        const meta = el("div", "card-meta");
        meta.append(
            createMetaCol("Seller", product.sellerName || `Seller #${product.sellerId}`),
            createMetaCol("Stock", stockNode),
            createMetaCol("Status", statusBadge)
        );

        const actions = el("div", "card-actions");
        if (status === "pending") {
            const approveBtn = el("button", "btn btn-approve", "✓ Approve");
            approveBtn.type = "button";
            approveBtn.addEventListener("click", () => approveProduct(product.id));

            const rejectBtn = el("button", "btn", "Reject");
            rejectBtn.type = "button";
            rejectBtn.addEventListener("click", () => openRejectProductDialog(product));

            actions.append(approveBtn, rejectBtn);
        } else if (status === "approved") {
            const viewBtn = el("button", "btn", "View listing");
            viewBtn.type = "button";
            viewBtn.addEventListener("click", () => openProductDialog(product));
            actions.appendChild(viewBtn);
        } else {
            const reasonBtn = el("button", "btn", "Review reason");
            reasonBtn.type = "button";
            reasonBtn.addEventListener("click", () => openProductDialog(product));
            actions.appendChild(reasonBtn);
        }

        card.append(header, meta, actions);
        cardsGridEl.appendChild(card);
    }
}

async function approveProduct(productId) {
    try {
        const updated = await apiRequest(`/products/${productId}`, {
            method: "PATCH",
            body: JSON.stringify({
                isApproved: true,
                isRejected: false,
                rejectionReason: ""
            })
        });
        if (!updated) return;

        const idx = state.products.findIndex((p) => p.id === productId);
        if (idx !== -1) state.products[idx] = updated;
        renderProducts();
    } catch (error) {
        console.error("Failed to approve product:", error);
        alert("Could not approve product.");
    }
}

async function rejectProduct(productId, reason) {
    try {
        const updated = await apiRequest(`/products/${productId}`, {
            method: "PATCH",
            body: JSON.stringify({
                isApproved: false,
                isRejected: true,
                rejectionReason: reason || "Listing did not meet marketplace guidelines."
            })
        });
        if (!updated) return;

        const idx = state.products.findIndex((p) => p.id === productId);
        if (idx !== -1) state.products[idx] = updated;
        detailDialog.close();
        renderProducts();
    } catch (error) {
        console.error("Failed to reject product:", error);
        alert("Could not reject product.");
    }
}

// 2. Users Tab
function renderUsers() {
    kpiRowEl.hidden = true;

    const query = searchInputEl.value.trim().toLowerCase();
    const statusFilter = statusFilterEl.value;

    const filtered = state.users.filter((u) => {
        const status = getUserStatus(u);
        const matchesStatus = statusFilter === "all" || status === statusFilter;
        const matchesQuery =
            !query ||
            String(u.name || "").toLowerCase().includes(query) ||
            String(u.email || "").toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
    });

    filterCountEl.textContent = `${state.users.length} total users`;
    cardsGridEl.innerHTML = "";

    if (filtered.length === 0) {
        cardsGridEl.appendChild(el("div", "empty-state", "No users match your filter."));
        return;
    }

    for (const user of filtered) {
        const status = getUserStatus(user);
        const isAdmin = user.role === "admin";
        const card = el("article", "item-card");

        const header = el("div");
        header.append(
            el("h3", "card-title", user.name || `User #${user.id}`),
            el("p", "card-sub", user.email || "")
        );

        let roleNode;
        if (isAdmin) {
            roleNode = el("span", "badge badge-admin", "Admin");
        } else {
            roleNode = user.userType === "seller" ? "Seller" : "Buyer";
        }

        const statusBadge = status === "active"
            ? el("span", "badge badge-active", "Active")
            : el("span", "badge badge-suspended", "Suspended");

        const meta = el("div", "card-meta");
        meta.append(
            createMetaCol("Role", roleNode),
            createMetaCol("Joined", formatDate(user.createdAt)),
            createMetaCol("Status", statusBadge)
        );

        const actions = el("div", "card-actions");
        const viewBtn = el("button", "btn", "View");
        viewBtn.type = "button";
        viewBtn.addEventListener("click", () => openUserDialog(user));
        actions.appendChild(viewBtn);

        if (!isAdmin) {
            if (status === "active") {
                const suspendBtn = el("button", "btn", "Suspend");
                suspendBtn.type = "button";
                suspendBtn.addEventListener("click", () => toggleUserStatus(user.id, false));
                actions.appendChild(suspendBtn);
            } else {
                const restoreBtn = el("button", "btn btn-restore", "Restore");
                restoreBtn.type = "button";
                restoreBtn.addEventListener("click", () => toggleUserStatus(user.id, true));
                actions.appendChild(restoreBtn);
            }
        }

        card.append(header, meta, actions);
        cardsGridEl.appendChild(card);
    }
}

async function toggleUserStatus(userId, isActive) {
    try {
        const updated = await apiRequest(`/users/${userId}`, {
            method: "PATCH",
            body: JSON.stringify({ isActive })
        });
        if (!updated) return;

        const idx = state.users.findIndex((u) => u.id === userId);
        if (idx !== -1) state.users[idx] = updated;
        renderUsers();
    } catch (error) {
        console.error("Failed to update user status:", error);
        alert("Could not update user status.");
    }
}

// 3. Orders Tab
function renderOrders() {
    const placedCount = state.orders.filter((o) => getOrderStatus(o) === "placed").length;
    const completedCount = state.orders.filter((o) => getOrderStatus(o) === "completed").length;
    const cancelledCount = state.orders.filter((o) => getOrderStatus(o) === "cancelled").length;

    renderKpis([
        { label: "Placed", count: placedCount, hint: "Awaiting fulfillment", pillColor: "blue" },
        { label: "Completed", count: completedCount, hint: "Fulfilled orders", pillColor: "blue" },
        { label: "Cancelled", count: cancelledCount, hint: "Closed without fulfillment", pillColor: "blue" }
    ]);

    const query = searchInputEl.value.trim().toLowerCase();
    const statusFilter = statusFilterEl.value;

    const filtered = state.orders.filter((o) => {
        const status = getOrderStatus(o);
        const orderCode = `#knt-${o.id}`;
        const matchesStatus = statusFilter === "all" || status === statusFilter;
        const matchesQuery =
            !query ||
            orderCode.includes(query) ||
            String(o.id).includes(query) ||
            String(o.customerName || "").toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
    });

    filterCountEl.textContent = `${state.orders.length} total orders`;
    cardsGridEl.innerHTML = "";

    if (filtered.length === 0) {
        cardsGridEl.appendChild(el("div", "empty-state", "No orders match your filter."));
        return;
    }

    for (const order of filtered) {
        const status = getOrderStatus(order);
        const itemCount = (order.items || []).reduce((sum, item) => sum + Number(item.qty || 1), 0);
        const card = el("article", "item-card");

        const header = el("div");
        header.append(
            el("h3", "card-title", `#KNT-${order.id}`),
            el("p", "card-sub", `${formatDate(order.createdAt)} · ${itemCount} ${itemCount === 1 ? "item" : "items"}`)
        );

        let statusBadge;
        if (status === "completed") statusBadge = el("span", "badge badge-completed", "Completed");
        else if (status === "cancelled") statusBadge = el("span", "badge badge-cancelled", "Cancelled");
        else statusBadge = el("span", "badge badge-placed", "Placed");

        const meta = el("div", "card-meta");
        meta.append(
            createMetaCol("Buyer", order.customerName || `User #${order.userId}`),
            createMetaCol("Total", formatMoney(order.total ?? order.subtotal)),
            createMetaCol("Status", statusBadge)
        );

        const actions = el("div", "card-actions");
        const viewBtn = el("button", "btn", "View order");
        viewBtn.type = "button";
        viewBtn.addEventListener("click", () => openOrderDialog(order));
        actions.appendChild(viewBtn);

        if (status === "placed") {
            const updateBtn = el("button", "btn", "Update status");
            updateBtn.type = "button";
            updateBtn.addEventListener("click", () => openOrderStatusDialog(order));
            actions.appendChild(updateBtn);
        }

        card.append(header, meta, actions);
        cardsGridEl.appendChild(card);
    }
}

// Accept order -> flagged as "completed"
// Reject order -> stays as "placed" (pending)
async function updateOrderStatus(orderId, decision) {
    const nextStatus = decision === "accept" ? "completed" : "placed";

    try {
        const updated = await apiRequest(`/orders/${orderId}`, {
            method: "PATCH",
            body: JSON.stringify({ status: nextStatus })
        });
        if (!updated) return;

        const idx = state.orders.findIndex((o) => o.id === orderId);
        if (idx !== -1) state.orders[idx] = updated;
        detailDialog.close();
        renderOrders();
    } catch (error) {
        console.error("Failed to update order status:", error);
        alert("Could not update order status.");
    }
}

// Dialog helpers
function openDialog(eyebrow, title, bodyNodes, actionNodes) {
    dialogEyebrow.textContent = eyebrow;
    dialogTitle.textContent = title;
    dialogBody.innerHTML = "";
    dialogActions.innerHTML = "";

    bodyNodes.forEach((n) => dialogBody.appendChild(n));
    actionNodes.forEach((n) => dialogActions.appendChild(n));
    detailDialog.showModal();
}

function makeDialogRow(label, value) {
    const row = el("div", "dialog-row");
    row.append(el("span", "", label), el("strong", "", value));
    return row;
}

function openProductDialog(product) {
    const status = getProductStatus(product);
    const body = [
        makeDialogRow("Category", formatCategory(product.category)),
        makeDialogRow("Price", formatMoney(product.price)),
        makeDialogRow("Stock", `${product.stock} in stock`),
        makeDialogRow("Seller", product.sellerName || `Seller #${product.sellerId}`),
        makeDialogRow("Status", status.charAt(0).toUpperCase() + status.slice(1)),
        el("div", "dialog-note", product.description || "No description provided.")
    ];

    if (status === "rejected" && product.rejectionReason) {
        body.push(el("div", "dialog-note", `Rejection reason: ${product.rejectionReason}`));
    }

    const closeBtn = el("button", "btn", "Close");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", () => detailDialog.close());

    openDialog("PRODUCT DETAILS", product.title, body, [closeBtn]);
}

function openRejectProductDialog(product) {
    const textarea = el("textarea", "dialog-input");
    textarea.rows = 3;
    textarea.placeholder = "Optional reason for rejecting this listing...";

    const cancelBtn = el("button", "btn", "Cancel");
    cancelBtn.type = "button";
    cancelBtn.addEventListener("click", () => detailDialog.close());

    const confirmBtn = el("button", "btn", "Confirm reject");
    confirmBtn.type = "button";
    confirmBtn.addEventListener("click", () => rejectProduct(product.id, textarea.value.trim()));

    openDialog(
        "REJECT PRODUCT",
        product.title,
        [el("p", "", "Provide a reason for hiding this listing from the storefront:"), textarea],
        [cancelBtn, confirmBtn]
    );
}

function openUserDialog(user) {
    const roleLabel = user.role === "admin" ? "Admin" : (user.userType === "seller" ? "Seller" : "Buyer");
    const statusLabel = getUserStatus(user) === "active" ? "Active" : "Suspended";

    const body = [
        makeDialogRow("Email", user.email || "—"),
        makeDialogRow("Role", roleLabel),
        makeDialogRow("Status", statusLabel),
        makeDialogRow("Joined", formatDate(user.createdAt))
    ];

    const closeBtn = el("button", "btn", "Close");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", () => detailDialog.close());

    openDialog("USER ACCOUNT", user.name || `User #${user.id}`, body, [closeBtn]);
}

function openOrderDialog(order) {
    const status = getOrderStatus(order);
    const itemsBox = el("div", "dialog-items");

    for (const item of order.items || []) {
        const row = el("div", "dialog-item-row");
        row.append(
            el("span", "", `${item.title} × ${item.qty}`),
            el("strong", "", formatMoney(Number(item.price) * Number(item.qty)))
        );
        itemsBox.appendChild(row);
    }

    const body = [
        makeDialogRow("Buyer", order.customerName || `User #${order.userId}`),
        makeDialogRow("Date", formatDate(order.createdAt)),
        makeDialogRow("Status", status.charAt(0).toUpperCase() + status.slice(1)),
        itemsBox,
        makeDialogRow("Total", formatMoney(order.total ?? order.subtotal))
    ];

    const closeBtn = el("button", "btn", "Close");
    closeBtn.type = "button";
    closeBtn.addEventListener("click", () => detailDialog.close());

    openDialog("ORDER DETAILS", `#KNT-${order.id}`, body, [closeBtn]);
}

function openOrderStatusDialog(order) {
    const note = el(
        "p",
        "dialog-note",
        "Accepting this order marks it as Completed. Rejecting this order keeps it as Placed (pending)."
    );

    const rejectBtn = el("button", "btn", "Reject (keep pending)");
    rejectBtn.type = "button";
    rejectBtn.addEventListener("click", () => updateOrderStatus(order.id, "reject"));

    const acceptBtn = el("button", "btn btn-approve", "✓ Accept order");
    acceptBtn.type = "button";
    acceptBtn.addEventListener("click", () => updateOrderStatus(order.id, "accept"));

    openDialog("UPDATE ORDER STATUS", `#KNT-${order.id}`, [note], [rejectBtn, acceptBtn]);
}

// Event listeners
navButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

searchInputEl.addEventListener("input", renderActiveTab);
statusFilterEl.addEventListener("change", renderActiveTab);
dialogClose.addEventListener("click", () => detailDialog.close());

window.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem("token")) {
        location.replace("../login/login.html");
        return;
    }
    if (localStorage.getItem("role") !== "admin") {
        location.replace("../mainpage/mainpage.html");
        return;
    }
    switchTab("products");
    loadAllData();
});
