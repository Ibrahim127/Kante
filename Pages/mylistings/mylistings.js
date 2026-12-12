
import { updateProductDetails ,getConvertedImage} from "../../js/mylistingpageModules.js"

//SECTION  AUTHENTICATE USER
const sellerID = localStorage.getItem("sellerID")
if (!sellerID)
    location.href = "../mainpage/mainpage.html"
const token = localStorage.getItem("token")

//SECTION  fetchProducts based on the sellerID


async function fetchProducts(sellerID) {
    try {
        const response = await fetch(`http://localhost:3000/products?sellerId=${sellerID}`)


        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const products = await response.json();
        return products;
    }
    catch (error) {
        console.error("Failed to fetch seller products:", error);
    }


}

fetchProducts(sellerID)



//SECTION  Build the grid with fetched products


function buildGrid(products) {
    const container = document.getElementById("product_container");
    const countBadge = document.getElementById("listing_count");

    container.replaceChildren();

    if (!products || products.length === 0) {
        countBadge.textContent = "0 listings";
        const p = document.createElement("p");
        p.textContent = "No products found for this seller.";
        container.append(p);
        return;
    }

    countBadge.textContent = `${products.length} ${products.length === 1 ? "listing" : "listings"}`;

    products.forEach((element) => {

        const card = document.createElement("article");
        card.className = "lc-card";
        card.dataset.id = element.id;

        const img = document.createElement("img");
        img.className = "lc-img";
        img.src = (element.image || "").replace(/^(\.\/|\/)?Assets\//i, "../../Assets/");
        img.alt = element.title;

        const info = document.createElement("div");
        info.className = "lc-info";

        const tag = document.createElement("span");
        tag.className = "lc-tag";
        tag.textContent = element.category;

        const title = document.createElement("h3");
        title.className = "lc-title";
        title.textContent = element.title;

        const priceLine = document.createElement("div");
        priceLine.className = "lc-line";

        const price = document.createElement("b");
        price.className = "lc-price";
        price.textContent = `$${Number(element.price).toFixed(2)}`;

        const stock = document.createElement("span");
        stock.className = "lc-stock";
        stock.textContent = `${element.stock} in stock`;

        priceLine.append(price, stock);

        const actionLine = document.createElement("div");
        actionLine.className = "lc-line";

        const badge = document.createElement("span");
        const badgeClass = element.isApproved ? "approved" : "pending";
        badge.className = `lc-badge ${badgeClass}`;
        badge.textContent = element.isApproved ? "Approved" : "Pending";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "lc-edit";
        editBtn.textContent = "Edit product";
        editBtn.addEventListener("click", () => updateProductDetails(element))

        actionLine.append(badge, editBtn);

        const stockEdit = document.createElement("div");
        stockEdit.className = "lc-stockedit";

        const stockInput = document.createElement("input");
        stockInput.className = "lc-stockinput";
        stockInput.type = "number";
        stockInput.min = "0";
        stockInput.step = "1";
        stockInput.value = element.stock;
        stockInput.setAttribute("aria-label", "Stock");

        const stockBtn = document.createElement("button");
        stockBtn.type = "button";
        stockBtn.className = "lc-stockbtn";
        stockBtn.textContent = "Update stock";

        stockEdit.append(stockInput, stockBtn);

        const note = document.createElement("span");
        note.className = "lc-note";

        info.append(tag, title, priceLine, actionLine, stockEdit, note);
        card.append(img, info);
        container.append(card);

    });
}




async function sellerPage() {
    const products = await fetchProducts(sellerID);
    buildGrid(products);
}

sellerPage();




//SECTION  Update stock btn (instant)

const productContainer = document.getElementById("product_container");
productContainer.addEventListener("click", async (e) => {
    const updateStockBtn = e.target.closest(".lc-stockbtn");

    if (!updateStockBtn) return;


    const card = updateStockBtn.closest(".lc-card");
    const input = card.querySelector(".lc-stockinput");
    const stockLabel = card.querySelector(".lc-stock");


    const newStock = Number(input.value);
    if (input.value === "" || !Number.isInteger(newStock) || newStock < 0) {
        alert("Enter a whole number, 0 or more.");
        e.preventDefault()
        return;
    }

    try {
        const res = await fetch(`http://localhost:3000/products/${card.dataset.id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ stock: newStock })
        });
        if (!res.ok) {
            if (res.status === 401) {
                alert("Sesion Expired! Please log in again.")
                localStorage.removeItem("token")
                localStorage.removeItem("user")
                localStorage.removeItem("userType")
                localStorage.removeItem("sellerID");

                location.href = "../login/login.html"
            }

            throw new Error(`HTTP error! Status: ${res.status}`);

        }


        stockLabel.textContent = `${newStock} in stock`;
    } catch (error) {

        console.error(error);
    }


});



//SECTION   Edit product button


const dialog = document.getElementById("editProductDialog");
const form = document.getElementById("epd_form")

form.addEventListener("submit", async (e) => {
    e.preventDefault()
    const check = confirm("Changing product details will put it into pending for approval phase are you sure?")
    if (!check)
        return
    else {
        const productId = dialog.dataset.productId;

        const titleInput = document.getElementById("epd_title");
        const categorySelect = document.getElementById("epd_category");
        const priceInput = document.getElementById("epd_price");
        const descriptionInput = document.getElementById("epd_description");

        const payload = {
            category: categorySelect.value,
            isApproved: false,
        };

        if (titleInput.value.trim() !== "") {
            payload.title = titleInput.value.trim();
        }
        if (priceInput.value.trim() !== "") {
            payload.price = Number(priceInput.value);
        }
        if (descriptionInput.value.trim() !== "") {
            payload.description = descriptionInput.value.trim();
        }
        const newImageBase64 = getConvertedImage();
  if (newImageBase64) {
    payload.image = newImageBase64;
  }
        try {


            const res = await fetch(`http://localhost:3000/products/${productId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),

            })
            if (!res.ok) {
                if (res.status === 401) {
                    alert("Session Expired! Please log in again.");
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    localStorage.removeItem("userType");
                    localStorage.removeItem("sellerID");
                    location.href = "../login/login.html";
                }
                throw new Error(`HTTP error! Status: ${res.status}`);
            }

            form.reset();
            dialog.close();
            const products = await fetchProducts(sellerID);
            buildGrid(products);


        } catch (error) {
            console.error("failed to update product", error)
        }

    }
}
)


