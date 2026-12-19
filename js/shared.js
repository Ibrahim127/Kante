export const API_URL = "http://localhost:3000";

export const login = function () {
    location.href = "../login/login.html";
};

export function clearSession() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    localStorage.removeItem("userType");
    localStorage.removeItem("sellerID");
    localStorage.removeItem("userID");
}

export function sessionExpired() {
    alert("Your session has expired. Please log in again.");
    clearSession();
    location.href = "../login/login.html";
}

export const logout = function () {
    const confirmed = confirm("Are you sure you want to logout?");
    if (confirmed) {
        clearSession();
        location.reload();
    }
};

export function getUserId() {
    const token = localStorage.getItem("token");
    if (token) {
        try {
            const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
            if (payload.sub != null) {
                return Number(payload.sub);
            }
        } catch {
            // Fall back to localStorage IDs if token cannot be decoded
        }
    }
    return localStorage.getItem("userType") === "seller"
        ? Number(localStorage.getItem("sellerID"))
        : Number(localStorage.getItem("userID"));
}

export function formatMoney(value) {
    return `$${Number(value || 0).toFixed(2)}`;
}

export function resolveImagePath(path) {
    return (path || "").replace(/^(\.\/|\/)?Assets\//i, "../../Assets/");
}

export async function apiRequest(path, options = {}) {
    const { requireAuth = false, ...fetchOptions } = options;
    const token = localStorage.getItem("token");

    if (requireAuth && !token) {
        sessionExpired();
        return null;
    }

    const headers = {
        ...(fetchOptions.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { "Authorization": `Bearer ${token}` } : {}),
        ...(fetchOptions.headers || {})
    };

    const res = await fetch(`${API_URL}${path}`, {
        ...fetchOptions,
        headers
    });

    if (res.status === 401 && requireAuth) {
        sessionExpired();
        return null;
    }

    if (!res.ok) {
        const error = new Error(`Request failed (${res.status})`);
        error.status = res.status;
        try {
            error.data = await res.json();
        } catch {
            error.data = null;
        }
        throw error;
    }

    if (res.status === 204) return null;
    return res.json();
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

export async function processImageUpload(file, previewImg, filenameLabel, fileInput) {
    if (!file) return "";

    if (!/^image\/(png|jpe?g)$/i.test(file.type)) {
        alert("Please select a PNG or JPG image.");
        if (fileInput) fileInput.value = "";
        return "";
    }

    const previewUrl = URL.createObjectURL(file);
    previewImg.src = previewUrl;
    previewImg.onload = () => URL.revokeObjectURL(previewUrl);
    if (filenameLabel) filenameLabel.textContent = file.name;

    return convertIntoBase64(file);
}

export function authintecate_user() {
    const token = localStorage.getItem("token");
    const userName = localStorage.getItem("user");
    const userType = localStorage.getItem("userType");
    const loginbutton = document.getElementById("loginbutton");
    const listProductBtn = document.getElementById("list_product_btn");
    const welcometxt = document.getElementById("welcometxt");
    const listAnchor = document.getElementById("listanchor");
    const mylistings_btn = document.getElementById("mylistings_btn");
    const adminBtn = document.getElementById("admin_btn");
    const cartBtn = document.getElementById("cart_btn");
    const role = localStorage.getItem("role");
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
        loginbutton.onclick = login;
    } else if (token && userType == "user") {
        welcometxt.textContent = `Hello ${userName}!`;
        listAnchor.style.display = "none";
        listProductBtn.style.display = "none";
        mylistings_btn.style.display = "none";
        loginbutton.textContent = "Log out";
        loginbutton.onclick = logout;
    } else if (token && userType == "seller") {
        welcometxt.textContent = `Hello ${userName}!`;
        loginbutton.textContent = "Log out";
        loginbutton.onclick = logout;
    }
}
