
import { updateProductDetails, getConvertedImage } from "../../js/mylistingpageModules.js";
import { apiRequest, formatMoney, resolveImagePath } from "../../js/shared.js";
//SECTION  AUTHENTICATE USER
const sellerID = localStorage.getItem("sellerID");
if (!sellerID)
    location.href = "../mainpage/mainpage.html";

//SECTION  fetchProducts based on the sellerID
async function fetchProducts(sellerID) {
    try {
        return await apiRequest(`/products?sellerId=${sellerID}`);
    } catch (error) {
        console.error("Failed to fetch seller products:", error);
    }
}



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
        img.src = resolveImagePath(element.image);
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
        price.textContent = formatMoney(element.price);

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
        const updated = await apiRequest(`/products/${card.dataset.id}`, {
            method: "PATCH",
            requireAuth: true,
            body: JSON.stringify({ stock: newStock })
        });
        if (!updated) return;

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
            const updated = await apiRequest(`/products/${productId}`, {
                method: "PATCH",
                requireAuth: true,
                body: JSON.stringify(payload)
            });
            if (!updated) return;

            form.reset();
            dialog.close();
            const products = await fetchProducts(sellerID);
            buildGrid(products);
        } catch (error) {
            console.error("failed to update product", error);
        }

    }
}
)


