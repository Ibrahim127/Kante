import { apiRequest, formatMoney, resolveImagePath } from "./shared.js";

const searchMenu = document.getElementById("searchbar")
const categorySelect = document.getElementById("categories");
const container = document.getElementById("product_container")
const sortMenu = document.getElementById("Sort")


const loadProducts = () =>
    fetchFilteredItems(searchMenu, sortMenu, categorySelect, container)




export let login = function () {
    location.href = "../login/login.html"
}

export const showProductDetails = function (element) {
    const productDetailsContainter = document.getElementById("quickview")
    document.getElementById("qvTitle").textContent = element.title
    document.getElementById("qvImg").src = resolveImagePath(element.image)
    document.getElementById("qvCategory").textContent = element.category
    document.getElementById("qvStock").textContent = element.stock > 0 ? `${element.stock} in stock` : "Out of stock"
    document.getElementById("qvPrice").textContent = `$${element.price}`
    document.getElementById("qvDesc").textContent = element.description
    document.getElementById("qvSeller").textContent = element.sellerName
    document.getElementById("qvAdd").disabled = element.stock === 0
    document.getElementById("qvAdd").dataset.id = element.id
    document.getElementById("qvClose").addEventListener("click", () => productDetailsContainter.close())

    productDetailsContainter.showModal()
}

export const buildGrid = function (element, container) {
    let card = document.createElement("article")
    card.className = "card"
    card.dataset.id = element.id

    let img = document.createElement("img")
    img.src = resolveImagePath(element.image)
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
    b.textContent = formatMoney(element.price)

    let span2 = document.createElement("span")
    span2.className = "stock"
    span2.textContent = `${element.stock} left in stock`

    let div3 = document.createElement("div")
    div3.className = "row"

    let btn1 = document.createElement("button")
    btn1.className = "details" 
    btn1.textContent = "Details"

    btn1.addEventListener("click", () => showProductDetails(element))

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



export async function fetchFilteredItems(searchMenu, sortMenu, categorySelect, container) {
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

    try {
        const products = await apiRequest(`/products?${params.toString()}`);

        container.innerHTML = "";
        if (products.length === 0) {
            container.textContent = "No products found.";
            return;
        }
        products.forEach(element => {
            buildGrid(element, container);
        });
    } catch (error) {
        console.error("Failed to fetch filtered products:", error);
        container.textContent = "Could not load products.";
    }
}




export function event_interaction(header,addListdialouge,footer){
    const cartdialog = document.getElementById("cartdialog")
    header.addEventListener("input", (event) => {
    if (event.target.id === "searchbar") {
        loadProducts();
    }
});

header.addEventListener("change", (event) => {
    if (event.target.id === "Sort" || event.target.id === "categories") {
        loadProducts();
    }
});

header.addEventListener("click", (event) => {
    if (event.target.closest("#list_product_btn")) {
        addListdialouge.showModal();
    }
    else if (event.target.closest("#mylistings_btn")) {
        location.href = "../mylistings/mylistings.html";
    }
    else if (event.target.closest("#cart_btn")) {
        cartdialog.showModal();
    }
});
addListdialouge.addEventListener("click", (event) => {

    if (event.target.id === "closebtn" || event.target.id === "addli_cancel")
        addListdialouge.close()
})

footer.addEventListener("click",(e)=>{

    if(e.target.id ==="listanchor")
                addListdialouge.showModal();
    

})  

}



