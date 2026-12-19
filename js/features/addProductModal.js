import { apiRequest, processImageUpload } from "../shared.js";

export function initAddProductModal(addListDialog) {
    const userName = localStorage.getItem("user");
    const sellerID = localStorage.getItem("sellerID");

    const itemImg = document.getElementById("addli_imageUpload");
    const replaceItemBtn = document.getElementById("addli_replace");
    const imagefield = document.getElementById("addli_preview");
    const fileNameLabel = document.getElementById("addli_filename");
    const form = document.getElementById("addListForm");

    let storedImg = "";

    addListDialog.addEventListener("close", () => {
        form.reset();
        storedImg = "";
        imagefield.src = "";
        fileNameLabel.textContent = "No file chosen.";
    });

    replaceItemBtn.addEventListener("click", () => {
        itemImg.click();
    });

    itemImg.addEventListener("change", async () => {
        const chosenImg = itemImg.files[0];
        if (!chosenImg) return;
        storedImg = await processImageUpload(chosenImg, imagefield, fileNameLabel, itemImg);
    });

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
            const data = await apiRequest("/products", {
                method: "POST",
                requireAuth: true,
                body: JSON.stringify(payload)
            });
            if (!data) return;

            alert("Product is up for review!");
            addListDialog.close();
        } catch (error) {
            if (error.data) {
                alert(error.data);
                return;
            }
            console.error("Error connecting to json-server:", error);
        }
    });
}
