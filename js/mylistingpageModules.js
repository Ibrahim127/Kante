import { convertIntoBase64 } from "./mainPageModules.js";

let storedImg = "";

export function updateProductDetails(element) {
    const replaceBtn = document.getElementById("epd_replace");
    const fileInput = document.getElementById("epd_imageUpload");
    const previewImg = document.getElementById("epd_preview");
    const filenameLabel = document.getElementById("epd_filename");
    const editProductDialog = document.getElementById("editProductDialog");

    storedImg = "";
    fileInput.value = "";
    editProductDialog.dataset.productId = element.id;

    document.getElementById("epd_title").placeholder = element.title || "";
    document.getElementById("epd_price").placeholder = element.price ?? "";
    document.getElementById("epd_description").placeholder = element.description ?? "";
    document.getElementById("epd_category").value = element.category;

    previewImg.src = (element.image || "").replace(
        /^(\.\/|\/)?Assets\//i,
        "../../Assets/"
    );
    filenameLabel.textContent = element.image ? "" : "No file chosen";

    editProductDialog.showModal();

    document.getElementById("epd_cancel").onclick = () => editProductDialog.close();
    document.getElementById("epd_close").onclick = () => editProductDialog.close();

    replaceBtn.onclick = () => {
        fileInput.click();
    };

    fileInput.onchange = async () => {
        const file = fileInput.files?.[0];
        if (!file) return;

        if (!/^image\/(png|jpe?g)$/i.test(file.type)) {
            alert("Please select a PNG or JPG image.");
            fileInput.value = "";
            storedImg = "";
            return;
        }

        const previewUrl = URL.createObjectURL(file);
        previewImg.src = previewUrl;
        previewImg.onload = () => URL.revokeObjectURL(previewUrl);
        filenameLabel.textContent = file.name;

        storedImg = await convertIntoBase64(file);
    };
}

export function getConvertedImage() {
    return storedImg;
}







