import { showProductDetails, fetchFilteredItems } from "../../js/mainPageModules.js"

let container = document.getElementById("product_container")
container.innerHTML = ""
const loginbutton = document.getElementById("loginbutton")
const listAnchor = document.getElementById("listanchor");
const listProductBtn = document.getElementById("list_product_btn");
const welcometxt = document.getElementById("welcometxt")
const productDetailsContainter = document.getElementById("quickview")
const sortMenu = document.getElementById("Sort")
const header = document.getElementById("header")
const searchMenu = document.getElementById("searchbar")
const categorySelect = document.getElementById("categories");


const openDetails = (element) => showProductDetails(element, productDetailsContainter)

const loadProducts = () =>
    fetchFilteredItems(searchMenu, sortMenu, categorySelect, container, openDetails)






//event delegation
header.addEventListener("input", (event) => {
    if (event.target.id === "searchbar") {
        loadProducts();
    }
});

//event delegation
header.addEventListener("change", (event) => {
    if (event.target.id === "Sort" || event.target.id === "categories") {
        loadProducts();
    }
});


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
    welcometxt.textContent = `Hello ${userName}!`

    loginbutton.textContent = "Log out"
    loginbutton.onclick = logout
}

window.addEventListener("DOMContentLoaded", loadProducts) 
