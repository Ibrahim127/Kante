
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
        console.log("Seller products:", products);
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
    container.innerHTML = "";

    const countBadge = document.getElementById("listing_count")
    products.length ? countBadge.textContent = `${products.length} listings` : countBadge.textContent = `0 listing`

    if (!products || products.length === 0) {
        container.innerHTML = "<p>No products found for this seller.</p>";
        return;
    }

    let html = "";

    products.forEach((element) => {
        const imgSrc = (element.image).replace(
            /^(\.\/|\/)?Assets\//i,
            "../../Assets/"
        );
        const badgeClass = element.isApproved ? "approved" : "pending";
        const badgeText = element.isApproved ? "Approved" : "Pending";
            //so each card has the same id as the id of the product to be used in patching
        html += `
      <article class="lc-card" data-id="${element.id}">
        <img class="lc-img" src="${imgSrc}" alt="${element.title}">

        <div class="lc-info">
          <span class="lc-tag">${element.category}</span>
          <h3 class="lc-title">${element.title}</h3>

          <div class="lc-line">
            <b class="lc-price">$${Number(element.price).toFixed(2)}</b>
            <span class="lc-stock">${element.stock} in stock</span>
          </div>

          <div class="lc-line">
            <span class="lc-badge ${badgeClass}">${badgeText}</span>
            <button type="button" class="lc-edit">Edit product</button>
          </div>

          <div class="lc-stockedit">
            <input class="lc-stockinput" type="number" min="0" step="1" value="${element.stock}" aria-label="Stock">
            <button type="button" class="lc-stockbtn">Update stock</button>
          </div>
          <span class="lc-note"></span>
        </div>
      </article>
    `;
    });
    container.innerHTML = html;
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
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

        stockLabel.textContent = `${newStock} in stock`;
    } catch (error) {
        console.error(error);
    } finally {
    }


});



//SECTION   Edit product button