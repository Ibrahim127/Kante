import {authintecate_user,event_interaction, sessionExpired,logout, login,convertIntoBase64, fetchFilteredItems } from "../../js/mainPageModules.js"

const token = localStorage.getItem("token")
const userName = localStorage.getItem("user")
const sellerID = localStorage.getItem("sellerID")
const container = document.getElementById("product_container")
const sortMenu = document.getElementById("Sort")
const header = document.getElementById("header")
const searchMenu = document.getElementById("searchbar")
const categorySelect = document.getElementById("categories");
const addListdialouge = document.getElementById("listing_dialog")
const footer = document.getElementById("footer")
const loadProducts = () =>
    fetchFilteredItems(searchMenu, sortMenu, categorySelect, container)




//SECTION   Event Delegation header and footer btns
event_interaction(header,addListdialouge,footer)

//SECTION  AUTH logic (know whats the type of the user on the mainpage)
authintecate_user()


//SECTION  post addlist formdata to db
//replace listitem image logic

const itemImg = document.getElementById("addli_imageUpload")
const replaceItemBtn = document.getElementById("addli_replace")
const imagefield = document.getElementById("addli_preview")
const fileNameLabel = document.getElementById("addli_filename");
const form = document.getElementById("addListForm")
let storedImg = "";

addListdialouge.addEventListener("close", () => {
    form.reset();
    storedImg = "";
    imagefield.src = "";
    fileNameLabel.textContent = "No file chosen.";
});


replaceItemBtn.addEventListener("click", () => {
    itemImg.click()
})

itemImg.addEventListener("change", async () => {
    const regex = /^image\/(png|jpe?g)$/i;

    const chosenImg = itemImg.files[0]
    if (!chosenImg) return;

    if (!regex.test(chosenImg.type)) {
        alert("try adding a photo again");
        itemImg.value = "";
        storedImg = "";
        return;
    }

    console.log(chosenImg)

    //only convert for the current session/tab
    //  so its acessable as a preview (only for this session)
    const previewOnlyImg = URL.createObjectURL(chosenImg)
    imagefield.src = previewOnlyImg
    fileNameLabel.textContent = chosenImg.name

    //convert into base64 
    // for posting into jsonServer
    storedImg = await convertIntoBase64(chosenImg)

    URL.revokeObjectURL(previewOnlyImg)
}
)

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!storedImg) {
        alert("must add an image");
        return;
    }

    const category = document.getElementById("addli_category");
    const title = document.getElementById("addli_title");
    const description = document.getElementById("addli_Description");
    const price = document.getElementById("addli_price");
    const stock = document.getElementById("addli_stock");

    const payload = {
        sellerId: Number(sellerID),
        category: category.value,
        title: title.value.trim(),
        description: description.value.trim(),
        price: Number(price.value),
        stock: Number(stock.value),
        isApproved: false,
        image: storedImg,
        sellerName: userName
    };

    try {
        const res = await fetch("http://localhost:3000/products", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`

            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok) {
            //for the jwt token expired error
            //json server auth saves the token for 1 hour by default
            if (res.status === 401) {
              sessionExpired()
              return;
            }
            alert(data);
            return;
            
        }

        alert("Product is up for review!");
        addListdialouge.close();
    } catch (error) {
        console.error("Error connecting to json-server:", error);
    }
});
//SECTION  Add to cart Btn




const API = "http://localhost:3000";

async function addToCart(productId) {
        const token = localStorage.getItem("token");

         const userId = localStorage.getItem("userType") === "seller"
        ? Number(localStorage.getItem("sellerID"))
        : Number(localStorage.getItem("userID"));

         if (!token || !userId) {
        alert("Please log in first.");
        location.href = "../login/login.html";
        return;
    }

      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };

    try{
        const productRes = await fetch(`${API}/products/${productId}`);
            if (!productRes.ok) {
            alert("Product not found.");
            return;
        }
        const product = await productRes.json();

        if (product.sellerId === userId) {
            alert("You can't add your own product to the cart.");
            return;
        }
         if (product.stock < 1) {
            alert("Out of stock.");
            return;
        }

          const existingRes = await fetch(
            `${API}/carts?userId=${userId}&productId=${productId}`,
            { headers }
        );
        if (existingRes.status === 401) {
            sessionExpired();
            return;
        }if (!existingRes.ok) {
    alert("Couldn't check your cart.");
    return;
}
            const existing = await existingRes.json();


        let response;
        if (existing.length > 0) {
            const item = existing[0];
            //i cant put in cart more items than stock
            
            if (item.qty >= product.stock) {
                alert("No more stock available.");
                return;
            }
            //add the item when i press add to cart multiple time 
             response = await fetch(`${API}/carts/${item.id}`, {
                method: "PATCH",
                headers,
                body: JSON.stringify({ qty: item.qty + 1 })
            });
        }else {
            //first item in cart no existing cart before
            response = await fetch(`${API}/carts`, {
                method: "POST",
                headers,
                body: JSON.stringify({ userId, productId, qty: 1 })
            });
        }

        if (response.status === 401) {
            sessionExpired();
            return;
        }
         if (!response.ok) {
            alert("Couldn't add to cart. Try again.");
            return;
        }

                alert("Added to cart!");

    }catch(error){
                console.error("Error adding to cart:", error);  

    }

}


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










function getUserId() {
    const token = localStorage.getItem("token");
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
            if (payload.sub != null) {
                return Number(payload.sub);
            }
        } catch {
            // fall back to localStorage IDs
        }
    }
    return localStorage.getItem("userType") === "seller"
        ? Number(localStorage.getItem("sellerID"))
        : Number(localStorage.getItem("userID"));
}

function money(number) {
    return "$" + Number(number).toFixed(2);
}


async function loadCart() {
    const cartItemsBox = document.getElementById("cartItems");
    const template = document.getElementById("cartItemTemplate");
    const cartCount = document.getElementById("cartCount");
    const subtotalEl = document.getElementById("subtotal");
    const totalAmountEl = document.getElementById("totalAmount");
    const checkoutBtn = document.getElementById("checkoutBtn");

    const token = localStorage.getItem("token");
    const userId = getUserId();

    // logged-out visitors just see an empty cart
    if (!token || !userId) {
        cartItemsBox.textContent = "Log in to see your cart.";
        cartCount.textContent = 0;
        subtotalEl.textContent = money(0);
        totalAmountEl.textContent = money(0);
        checkoutBtn.disabled = true;
        return;
    }
try {
        // _expand=product attaches the full product (matched by productId) to each cart row,
        // so one request gives us both the quantity and the title/price/image.



        /* _expand=product tells json-server to look up the matching product using productId and attach the full product object directly inside each cart item.
Instead of making a second fetch request to get the product's title, price, or image, json-server joins the two collections automatically.

How It Works

• Requirements: Each object in your carts array must have a productId field (e.g., "productId": 5) that matches an id in your products array.
• Naming Rule: _expand uses the singular name of the target resource (product, not products).
*/


        const res = await fetch(`${API}/carts?userId=${userId}&_expand=product`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        if (res.status === 401) {
            sessionExpired();
            return;
        }
        if (!res.ok) {
            console.error("Cart load failed:", res.status, await res.text());
            cartItemsBox.textContent = "Could not load your cart.";
            return;
        }

        const items = await res.json();

        cartItemsBox.innerHTML = "";
        let subtotal = 0;
        let rows = 0;

        for (const item of items) {
            const product = item.product;
            if (!product) continue;   // the product was deleted, skip the row

            const lineTotal = product.price * item.qty;
            subtotal += lineTotal;
            rows += 1;

            const row = template.content.cloneNode(true);
            const cartItemEl = row.querySelector(".cart-item");
            cartItemEl.dataset.id = item.id;   // the cart row's own id
            cartItemEl.dataset.qty = item.qty;
            cartItemEl.dataset.stock = product.stock;
            row.querySelector(".item-img").src =
                (product.image || "").replace(/^(\.\/|\/)?Assets\//i, "../../Assets/");
            row.querySelector(".item-img").alt = product.title;
            row.querySelector(".item-title").textContent = product.title;
            row.querySelector(".item-category").textContent = product.category;
            row.querySelector(".item-qty").textContent = item.qty;
            row.querySelector(".item-price").textContent = money(lineTotal);

            cartItemsBox.appendChild(row);
        }

        if (rows === 0) cartItemsBox.textContent = "Your cart is empty.";

        cartCount.textContent = rows;
        subtotalEl.textContent = money(subtotal);
        totalAmountEl.textContent = money(subtotal);
        checkoutBtn.disabled = rows === 0;
    } catch (error) {
        console.error("Error loading cart:", error);
        cartItemsBox.textContent = "Could not load your cart.";
    }
}

async function updateCartQty(cartId, newQty) {
    const token = localStorage.getItem("token");
    if (!token) {
        sessionExpired();
        return;
    }

    try {
        const res = await fetch(`${API}/carts/${cartId}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ qty: newQty })
        });

        if (res.status === 401) {
            sessionExpired();
            return;
        }
        if (!res.ok) {
            alert("Couldn't update quantity. Try again.");
            return;
        }

        await loadCart();
    } catch (error) {
        console.error("Error updating cart quantity:", error);
        alert("Couldn't update quantity. Try again.");
    }
}

async function removeCartItem(cartId) {
    const token = localStorage.getItem("token");
    if (!token) {
        sessionExpired();
        return;
    }

    try {
        const res = await fetch(`${API}/carts/${cartId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (res.status === 401) {
            sessionExpired();
            return;
        }
        if (!res.ok) {
            alert("Couldn't remove item. Try again.");
            return;
        }

        await loadCart();
    } catch (error) {
        console.error("Error removing cart item:", error);
        alert("Couldn't remove item. Try again.");
    }
}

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
        const res = await fetch(`${API}/orders?userId=${userId}`, {
            headers: { "Authorization": `Bearer ${token}` }
        });

        if (res.status === 401) {
            sessionExpired();
            return;
        }
        // json-server-auth returns 403 on private (600) collections when the user has 0 matching records
        if (res.status === 403) {
            ordersList.innerHTML = '<p class="order-empty">You have no orders yet.</p>';
            return;
        }
        if (!res.ok) {
            console.error("Orders load failed:", res.status, await res.text());
            ordersList.innerHTML = '<p class="order-empty">Could not load your orders.</p>';
            return;
        }

        const orders = await res.json();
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
                price.textContent = money(Number(item.price) * Number(item.qty));

                row.append(name, price);
                itemsBox.appendChild(row);
            }

            const footer = document.createElement("div");
            footer.className = "order-footer";
            const totalLabel = document.createElement("span");
            totalLabel.textContent = "Total";
            const totalVal = document.createElement("strong");
            totalVal.textContent = money(order.total ?? order.subtotal ?? 0);
            footer.append(totalLabel, totalVal);

            card.append(head, itemsBox, footer);
            ordersList.appendChild(card);
        }
    } catch (error) {
        console.error("Error loading orders:", error);
        ordersList.innerHTML = '<p class="order-empty">Could not load your orders.</p>';
    }
}

function switchDialogTab(tabName) {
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

document.getElementById("cartTab").addEventListener("click", () => switchDialogTab("cart"));
document.getElementById("historyTab").addEventListener("click", () => switchDialogTab("orders"));
document.getElementById("closeCartbtn").addEventListener("click", () => {
    document.getElementById("cartdialog").close();
});

document.getElementById("cart_btn").addEventListener("click", () => switchDialogTab("cart"));

document.getElementById("checkoutBtn").addEventListener("click", () => {
    location.href = "../payment/payment.html";
});

window.addEventListener("DOMContentLoaded", async () => {
    await loadProducts();
    const params = new URLSearchParams(location.search);
    if (params.get("openCart") === "1") {
        const cartDialog = document.getElementById("cartdialog");
        if (cartDialog) {
            cartDialog.showModal();
            loadCart();
        }
    }
});


