export const buildGrid = function (element, container, onDetails) {
    let card = document.createElement("article")
    card.className = "card"

    let img = document.createElement("img")
    img.src = (element.image || "").replace(/^(\.\/|\/)?Assets\//i, "../../Assets/")
    img.alt = element.title

    let div = document.createElement("div")
    div.className = "info"

    let span = document.createElement("span")
    span.className = "tag"
    span.textContent = element.category

    let h3 = document.createElement("h3")
    h3.textContent = element.title

    let div2 = document.createElement("div")
    div2.className = "row"

    let b = document.createElement("b")
    b.textContent = `$${Number(element.price).toFixed(2)}`

    let span2 = document.createElement("span")
    span2.className = "stock"
    span2.textContent = `${element.stock} left in stock`

    let div3 = document.createElement("div")
    div3.className = "row"

    let btn1 = document.createElement("button")
    btn1.className = "details"
    btn1.textContent = "Details"

    btn1.addEventListener("click", () => onDetails(element))

    let btn2 = document.createElement("button")
    btn2.className = "primary"
    btn2.textContent = "+ Add to Cart"
    btn2.disabled = element.stock === 0

    div2.append(b, span2)
    div3.append(btn1, btn2)
    div.append(span, h3, div2, div3)
    card.append(img, div)
    container.append(card)
}



export const showProductDetails = function (element, productDetailsContainter) {
    document.getElementById("qvTitle").textContent = element.title
    document.getElementById("qvImg").src = (element.image || "").replace(/^(\.\/|\/)?Assets\//i, "../../Assets/")
    document.getElementById("qvCategory").textContent = element.category
    document.getElementById("qvStock").textContent = element.stock > 0 ? `${element.stock} in stock` : "Out of stock"
    document.getElementById("qvPrice").textContent = `$${element.price}`
    document.getElementById("qvDesc").textContent = element.description
    document.getElementById("qvSeller").textContent = element.sellerName
    document.getElementById("qvAdd").disabled = element.stock === 0
    productDetailsContainter.showModal()
}





export async function fetchFilteredItems(searchMenu, sortMenu, categorySelect, container, openDetails) {
    const params = new URLSearchParams({
        isApproved: "true"
    });

    const searchTerm = searchMenu.value.trim();
    if (searchTerm) {
        params.append("title_like", searchTerm);
    }

    if (categorySelect.value) {
        params.append("category", categorySelect.value);
    }

    const sortValue = sortMenu.value;
    if (sortValue) {
        params.append("_sort", "price");
        params.append("_order", sortValue);
    }

    const url = `http://localhost:3000/products?${params.toString()}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const products = await response.json();

        container.innerHTML = "";
        if (products.length === 0) {
            container.textContent = "No products found.";
            return;
        }
        products.forEach(element => {
            buildGrid(element, container, openDetails);
        });
    } catch (error) {
        console.error("Failed to fetch filtered products:", error);
        container.textContent = "Could not load products.";
    }
}


export  function convertIntoBase64(file){
     return new Promise((resolve,reject)=>{
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
             reader.onerror = (error) => reject(error);
             reader.readAsDataURL(file);


     })
}