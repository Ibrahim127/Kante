let url =("http://localhost:3000/products?isApproved=true")
let container = document.getElementById("product_container")
container.innerHTML = ""
const loginbutton = document.getElementById("loginbutton")
const listAnchor = document.getElementById("listanchor");
const listProductBtn = document.getElementById("list_product_btn");
const welcometxt = document.getElementById("welcometxt")
const productDetailsContainter = document.getElementById("quickview")
const sortMenu = document.getElementById("Sort")
const header = document.getElementById("header")
const searchMenu =document.getElementById("searchbar")
const categorySelect = document.getElementById("categories");

async function fetchFilteredItems() {
    const params = new URLSearchParams({
        isApproved: "true"
    });

    const searchTerm = searchMenu.value.trim();
    if (searchTerm) {
        params.append("title_like", searchTerm);
    }

    if (categorySelect && categorySelect.value) {
        params.append("category", categorySelect.value);
    }

    const sortValue = sortMenu.value; // "asc" or "desc"
    if (sortValue) {
        params.append("_sort", "price");
        params.append("_order", sortValue);
    }

    url = `http://localhost:3000/products?${params.toString()}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const products = await response.json();

        container.innerHTML = ""; // Clear previous cards before rendering new ones
        products.forEach(element => {
            buildGrid(element);
        });
    } catch (error) {
        console.error("Failed to fetch filtered products:", error);
    }
}
//event delegation
header.addEventListener("input", (event) => {
    if (event.target.id === "searchbar") {
        fetchFilteredItems();
    }
});

//event delegation
header.addEventListener("change", (event) => {
    if (event.target.id === "Sort" || event.target.id === "categories") {
        fetchFilteredItems();
    }
});

const showProductDetails = function (element) {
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

document.getElementById("qvClose").addEventListener("click", () => productDetailsContainter.close())


const token = localStorage.getItem("token")
const userName = localStorage.getItem("user")
const userType = localStorage.getItem("userType")
const logout = function () {

    let confirmed = confirm("Are you sure you want to logout?")

    if (confirmed) {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        localStorage.removeItem("userType")
        location.reload()
    }

}

let login = function () {
    location.href = "../login/login.html"
}

if (!token) {


    listAnchor.style.display = "none";
    listProductBtn.style.display = "none";
    loginbutton.onclick = login

}
else if (token && userType == "user") {

    welcometxt.textContent = `Hello ${userName}!`


    listAnchor.style.display = "none";
    listProductBtn.style.display = "none";

    loginbutton.textContent = "Log out"
    loginbutton.onclick = logout
}
else if (token && userType == "seller") {

    loginbutton.textContent = "Log out"
    loginbutton.onclick = logout
}



const buildGrid =function (element){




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

            btn1.addEventListener("click", () => showProductDetails(element))




            let btn2 = document.createElement("button")
            btn2.className = "primary"
            btn2.textContent = "+ Add to Cart"
            btn2.disabled = element.stock === 0
            btn2.textContent = "+ Add to Cart"


            div2.append(b, span2)
            div3.append(btn1, btn2)
            div.append(span, h3, div2, div3)
            card.append(img, div)
            container.append(card)



}



async function pageload() {
    try {
        let response = await fetch(url)
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        let products = await response.json();

        products.forEach(element => {

            buildGrid(element)

        });
    }
    catch (error) {
        console.error("Failed to load products:", error);
    }



}



window.addEventListener("DOMContentLoaded", pageload);