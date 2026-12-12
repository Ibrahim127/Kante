import {authintecate_user,event_interaction, sessionExpired,logout, login,convertIntoBase64, fetchFilteredItems } from "../../js/mainPageModules.js"

const token = localStorage.getItem("token")
const userName = localStorage.getItem("user")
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
              sessionExpired()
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
//SECTION  Add to cart Btn




const API = "http://localhost:3000";

async function addToCart(productId) {
        const token = localStorage.getItem("token");

         const userId = localStorage.getItem("userType") === "seller"
        ? Number(localStorage.getItem("sellerID"))
        : Number(localStorage.getItem("userID"));

         if (!token || !userId) {
        alert("Please log in first.");
        location.href = "../login/login.html";
        return;
    }

      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };

    try{
        const productRes = await fetch(`${API}/products/${productId}`);
            if (!productRes.ok) {
            alert("Product not found.");
            return;
        }
        const product = await productRes.json();

        if (product.sellerId === userId) {
            alert("You can't add your own product to the cart.");
            return;
        }
         if (product.stock < 1) {
            alert("Out of stock.");
            return;
        }

          const existingRes = await fetch(
            `${API}/carts?userId=${userId}&productId=${productId}`,
            { headers }
        );
        if (existingRes.status === 401) {
            sessionExpired();
            return;
        }if (!existingRes.ok) {
    alert("Couldn't check your cart.");
    return;
}
            const existing = await existingRes.json();


        let response;
        if (existing.length > 0) {
            const item = existing[0];
            //i cant put in cart more items than stock
            
            if (item.qty >= product.stock) {
                alert("No more stock available.");
                return;
            }
            //add the item when i press add to cart multiple time 
             response = await fetch(`${API}/carts/${item.id}`, {
                method: "PATCH",
                headers,
                body: JSON.stringify({ qty: item.qty + 1 })
            });
        }else {
            //first item in cart no existing cart before
            response = await fetch(`${API}/carts`, {
                method: "POST",
                headers,
                body: JSON.stringify({ userId, productId, qty: 1 })
            });
        }

        if (response.status === 401) {
            sessionExpired();
            return;
        }
         if (!response.ok) {
            alert("Couldn't add to cart. Try again.");
            return;
        }

                alert("Added to cart!");

    }catch(error){
                console.error("Error adding to cart:", error);  

    }

}


document.addEventListener("click", (e) => {
    const btn = e.target.closest(".card .primary");
    if (btn) {
        addToCart(Number(btn.closest(".card").dataset.id));
        return;
    }

    const qvBtn = e.target.closest("#qvAdd");
    if (qvBtn) {
        addToCart(Number(qvBtn.dataset.id));
    }
});

window.addEventListener("DOMContentLoaded", loadProducts)