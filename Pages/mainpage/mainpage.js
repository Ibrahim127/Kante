const loginbutton = document.getElementById("loginbutton")
const listAnchor = document.getElementById("listanchor");
const listProductBtn = document.getElementById("list_product_btn");
const welcometxt = document.getElementById("welcometxt")

const productDetailsContainter = document.getElementById("quickview")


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





async function pageload() {
    try {
        let response = await fetch("http://localhost:3000/products?isApproved=true")
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        let products = await response.json();

        let container = document.getElementById("product_container")
        container.innerHTML = ""





        products.forEach(element => {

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



        });





    }
    catch (error) {
        console.error("Failed to load products:", error);
    }



}



window.addEventListener("DOMContentLoaded", pageload);
