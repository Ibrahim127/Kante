import {authintecate_user,event_interaction ,logout, login,convertIntoBase64, fetchFilteredItems } from "../../js/mainPageModules.js"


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
console.dir(imagefield)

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
                alert("Your session has expired. Please log in again.");
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                localStorage.removeItem("userType");
                localStorage.removeItem("sellerID");
                location.href = "../login/login.html";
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

window.addEventListener("DOMContentLoaded", loadProducts) 