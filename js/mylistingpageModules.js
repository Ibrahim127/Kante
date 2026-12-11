export function updateProductDetails(element) {

    const editProductDialog = document.getElementById("editProductDialog")
    editProductDialog.dataset.productId = element.id;

  document.getElementById("epd_title").placeholder = element.title || "";
    document.getElementById("epd_price").placeholder = element.price ?? "";
  document.getElementById("epd_description").placeholder = element.description ?? ""
  document.getElementById("epd_category").value = element.category
 
    document.getElementById("epd_preview").src = (element.image || "").replace(
    /^(\.\/|\/)?Assets\//i,
    "../../Assets/"
  );
   if(element.image)
    document.getElementById("epd_filename").textContent = ""
    editProductDialog.showModal();


   document.getElementById("epd_cancel").onclick = ()=> editProductDialog.close()
   document.getElementById("epd_close").onclick = ()=> editProductDialog.close()

}