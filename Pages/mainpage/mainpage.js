import { event_interaction, fetchFilteredItems } from "../../js/mainPageModules.js";
import { authintecate_user } from "../../js/shared.js";
import { initAddProductModal } from "../../js/features/addProductModal.js";
import { initCart, loadCart } from "../../js/features/cart.js";

const container = document.getElementById("product_container");
const sortMenu = document.getElementById("Sort");
const header = document.getElementById("header");
const searchMenu = document.getElementById("searchbar");
const categorySelect = document.getElementById("categories");
const addListDialog = document.getElementById("listing_dialog");
const footer = document.getElementById("footer");

const loadProducts = () =>
    fetchFilteredItems(searchMenu, sortMenu, categorySelect, container);

// 1. Header & footer event delegation
event_interaction(header, addListDialog, footer);

// 2. Auth UI (show/hide controls based on role & login state)
authintecate_user();

// 3. Seller "List a product" modal
initAddProductModal(addListDialog);

// 4. Add-to-cart, cart dialog, and order history tab
initCart();

// 5. Initial product load (and auto-open cart if returning from payment)
window.addEventListener("DOMContentLoaded", async () => {
    await loadProducts();
    const params = new URLSearchParams(location.search);
    if (params.get("openCart") === "1") {
        const cartDialog = document.getElementById("cartdialog");
        if (cartDialog) {
            cartDialog.showModal();
            loadCart();
        }
    }
});
