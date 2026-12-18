const searchMenu = document.getElementById("searchbar")
const categorySelect = document.getElementById("categories");
const container = document.getElementById("product_container")
const sortMenu = document.getElementById("Sort")


const loadProducts = () =>
    fetchFilteredItems(searchMenu, sortMenu, categorySelect, container)


export const logout = function () {

    let confirmed = confirm("Are you sure you want to logout?")

    if (confirmed) {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        localStorage.removeItem("role")
        localStorage.removeItem("userType")
        localStorage.removeItem("sellerID");
        localStorage.removeItem("userID")

        location.reload()
    }

}

export let login = function () {
    location.href = "../login/login.html"
}

export const showProductDetails = function (element) {
    const productDetailsContainter = document.getElementById("quickview")
    document.getElementById("qvTitle").textContent = element.title
    document.getElementById("qvImg").src = (element.image || "").replace(/^(\.\/|\/)?Assets\//i, "../../Assets/")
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
            buildGrid(element, container);
        });
    } catch (error) {
        console.error("Failed to fetch filtered products:", error);
        container.textContent = "Could not load products.";
    }
}


export function convertIntoBase64(file, maxSize = 600, quality = 0.75) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);

        img.onload = () => {
            URL.revokeObjectURL(objectUrl);

            const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);

            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            resolve(canvas.toDataURL("image/jpeg", quality));
        };

        img.onerror = (error) => {
            URL.revokeObjectURL(objectUrl);
            reject(error);
        };

        img.src = objectUrl;
    });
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



export function authintecate_user(){

const token = localStorage.getItem("token")
const userName = localStorage.getItem("user")
const userType = localStorage.getItem("userType")
const loginbutton = document.getElementById("loginbutton")
const listProductBtn = document.getElementById("list_product_btn");
const welcometxt = document.getElementById("welcometxt")
const listAnchor = document.getElementById("listanchor")
const mylistings_btn = document.getElementById("mylistings_btn")
const adminBtn = document.getElementById("admin_btn")
const cartBtn = document.getElementById("cart_btn")
const role = localStorage.getItem("role")
const isAdmin = Boolean(token && role === "admin");

if (adminBtn) {
    adminBtn.hidden = !isAdmin;
    adminBtn.onclick = isAdmin ? () => { location.href = "../admin/admin.html"; } : null;
}

if (cartBtn) {
    cartBtn.style.display = isAdmin ? "none" : "";
}

if (!token) {


    listAnchor.style.display = "none";
    listProductBtn.style.display = "none";
        mylistings_btn.style.display = "none";

    loginbutton.onclick = login

}
else if (token && userType == "user") {

    welcometxt.textContent = `Hello ${userName}!`


    listAnchor.style.display = "none";
    listProductBtn.style.display = "none";
    mylistings_btn.style.display = "none";
    loginbutton.textContent = "Log out"
    loginbutton.onclick = logout
}
else if (token && userType == "seller") {
    welcometxt.textContent = `Hello ${userName}!`

    loginbutton.textContent = "Log out"
    loginbutton.onclick = logout
}

    
}

export function sessionExpired() {
    alert("Your session has expired. Please log in again.");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("userType");
    localStorage.removeItem("sellerID");
    location.href = "../login/login.html";
}