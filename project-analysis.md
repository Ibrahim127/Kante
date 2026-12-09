# Project Analysis & Refactoring Guide — Kante Marketplace

> Read-only analysis of `D:\Courses\Programming\ITI_47\HTML_CSS_JS\FinalProject`.

---

## 1. Bugs & Broken Behavior

- [ ] **Fix `ReferenceError` on 401 token expiration**
  - **Where:** [`Pages/mainpage/mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L183-L206)
  - **Issue:** `fetch(...)` result is stored in `const res`, but line 198 checks `if (response.status === 401)`. When the JWT expires, `response` throws a `ReferenceError` into `catch` instead of clearing `localStorage` and redirecting to login.
  - **Fix:** Change `response.status` to `res.status`.

- [ ] **Fix category value mismatch (`pc-gaming` vs `pc_gaming`)**
  - **Where:** [`Pages/mainpage/mainpage.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.html#L22) vs [`Pages/mainpage/mainpage.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.html#L158) and [`db.json`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/db.json#L91)
  - **Issue:** The header filter and seed data use `"pc-gaming"`, whereas `#addli_category` uses `"pc_gaming"`. Products created from the form won't match the PC Gaming filter.
  - **Fix:** Change the option value in `#addli_category` to `"pc-gaming"`.

- [ ] **Remove duplicate `loadProducts()` call on page load**
  - **Where:** [`Pages/mainpage/mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L24) and [`Pages/mainpage/mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L219)
  - **Issue:** `loadProducts()` is called both at the top level and inside `window.addEventListener("DOMContentLoaded", loadProducts)`. Because `type="module"` scripts are already deferred, both execute and send two identical requests on startup.
  - **Fix:** Keep only one invocation.

- [ ] **Fix wrong CSS selector on Register page**
  - **Where:** [`Pages/register/register.css`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.css#L90-L93)
  - **Issue:** The stylesheet targets `#loginForm` (copy-pasted from `login.css`), while [`Pages/register/register.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.html#L24) uses `#RegisterForm`.
  - **Fix:** Update the selector (or better, share a unified class like `.auth-form`).

- [ ] **Fix image preview memory leak & stale UI state**
  - **Where:** [`Pages/mainpage/mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L117-L153)
  - **Issues:**
    1. `URL.createObjectURL(chosenImg)` (line 146) is never revoked with `URL.revokeObjectURL(...)`.
    2. Invalid file types (line 135–140) only run `console.log` without alerting the user or clearing `imagefield.src` / `fileNameLabel.textContent`.
    3. On dialog `close` (line 121), `fileNameLabel.textContent` is set to `""` instead of `"No file chosen"`.

- [ ] **Fix unsafe `.json()` error handling**
  - **Where:** [`Pages/register/register.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.js#L38-L43) and [`Pages/mainpage/mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L193-L208)
  - **Issue:** `await res.json()` runs *before* `if (!res.ok)`. If the server returns plain text or an empty error response, `.json()` throws before the error branch executes. Additionally, `alert(data)` will print `[object Object]` when `data` is an object.
  - **Fix:** Check `res.ok` first (or safely parse text/JSON) and display a readable string message.

- [ ] **Stop reloading the page on failed login**
  - **Where:** [`Pages/login/login.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/login/login.js#L24-L28)
  - **Issue:** `location.reload()` wipes the email the user just typed.
  - **Fix:** Show an inline error message and keep the email field intact (optionally clear only the password field).

- [ ] **Wire up or remove placeholder UI controls**
  - **Where:** [`Pages/mainpage/mainpage.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.html#L39-L130), [`js/mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L38-L41)
  - **Unwired elements:** `#myorder_sbtn`, `#cart_btn`, `.hero-btn` ("Explore Gear"), footer `#listanchor`, footer `"My orders"` link, card `+ Add to Cart` (`btn2`), and quick-view `#qvAdd`.

---

## 2. What Could Be Done Differently (Architecture & Design)

### 1. Avoid storing raw Base64 images in `db.json`
- **Problem:** Converting full uploaded images with `FileReader.readAsDataURL` ([`js/mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L112-L121)) caused [`db.json`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/db.json#L148-L169) to bloat to **3.8 MB** from just two test products (`id: 11` and `id: 12`). Every `GET /products` downloads megabytes of text and slows down `json-server`.
- **Better approach:**
  - Resize and compress images client-side on an offscreen `<canvas>` (e.g., max `600px` width, `canvas.toDataURL("image/jpeg", 0.7)`) before storing, **or**
  - Add an image upload endpoint / external image URL field so `db.json` only stores short paths/URLs.

### 2. Centralize API calls and Auth/Session management
- **Problem:** `"http://localhost:3000"` is hardcoded in 4 separate files ([`login.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/login/login.js#L16), [`register.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.js#L30), [`mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L88), [`mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L183)), and `localStorage` keys (`token`, `user`, `userType`, `sellerID`) are read and deleted manually in multiple places.
- **Better approach:**
  - `js/api.js`: Single `API_BASE_URL` constant and a `request(path, options)` wrapper that attaches `Authorization: Bearer ...`, handles `401` session expiration in one place, and surfaces network/server errors uniformly.
  - `js/auth.js`: `getSession()`, `setSession()`, `clearSession()`, `redirectIfLoggedIn()`, and `logout()`.

### 3. Separate data fetching from DOM rendering
- **Problem:** `fetchFilteredItems` in [`js/mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L68-L109) reads DOM elements directly (`searchMenu.value`, `sortMenu.value`, `categorySelect.value`), performs `fetch`, and mutates `container.innerHTML`.
- **Better approach:**
  - `fetchProducts({ search, category, sort }, signal)` → returns `products[]`.
  - `renderProducts(products, container, onDetails)` → updates the DOM.
  - **Debounce** `#searchbar` input (250–300ms) and pass an `AbortController` signal so fast typing doesn't fire excessive requests or allow older responses to overwrite newer ones.

### 4. Share CSS & design tokens across pages; remove unused Bootstrap
- **Problem:** [`Pages/login/login.css`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/login/login.css) and [`Pages/register/register.css`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.css) duplicate ~80% of their styles, while [`Pages/mainpage/mainpage.css`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.css) uses a different color palette and border radii. Meanwhile, [`package.json`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/package.json#L15) installs `bootstrap` (`^5.3.9`), which is never imported anywhere.
- **Better approach:**
  - Extract `styles/tokens.css` (colors, typography, spacing, radii) and `styles/auth.css` (shared by login and register).
  - Uninstall `bootstrap` if you are writing custom CSS.

### 5. Enforce stronger authorization & clean `db.json`
- **Problem:**
  - [`db.json`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/db.json#L15-L26) contains leftover `"Ceramics"` and `"Leather Goods"` categories and test listings (`"qd"`, `"asd"`).
  - [`routes.json`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/routes.json#L4) sets `"products": 664`, allowing any logged-in user (even non-sellers) to create/modify products and supply arbitrary `sellerId` / `isApproved` fields from the client.
  - [`Pages/successful/success.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/successful/success.html#L21-L26) redirects to the main page even if visited without a token.
- **Better approach:** Clean seed data, guard `success.html` by checking for a token, and derive `sellerId`/role checks cleanly if moving to a custom backend/middleware.

---

## 3. Code Cleanup Checklist

### JavaScript
- [ ] Standardize semicolons, quotes, `const` vs `let`, `===` instead of `==` ([`mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L87-L98), [`login.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/login/login.js#L41)), and `addEventListener` instead of `onclick` ([`mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L84)).
- [ ] Fix typos in variable/ID names (`productDetailsContainter`, `addListdialouge`, `myorder_sbtn`).
- [ ] Extract a `resolveAssetPath(imagePath)` helper instead of duplicating `.replace(/^(\.\/|\/)?Assets\//i, "../../Assets/")` in [`js/mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L6) and [`js/mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L54).
- [ ] Format price consistently with `Number(element.price).toFixed(2)` in `showProductDetails` ([`js/mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L57)) to match `buildGrid` ([`js/mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L23)).
- [ ] Refactor `buildGrid` ([`js/mainPageModules.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/js/mainPageModules.js#L1-L48)) to use an HTML `<template>` or semantic variable names instead of `div`, `div2`, `div3`, `span`, `span2`, `btn1`, `btn2`.
- [ ] Remove redundant `container.innerHTML = ""` ([`mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L16)) and debug logs (`console.dir`, `console.log` in [`mainpage.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.js#L115-L142) and [`register.js`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.js#L45)).
- [ ] Replace `alert()` / `confirm()` and silent `catch` blocks with visible inline UI error banners.

### HTML & Accessibility
- [ ] Remove redundant `async defer` from `<script type="module" async defer>` in [`login.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/login/login.html#L39) and [`register.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.html#L66).
- [ ] Add `alt` text to header/footer logos ([`mainpage.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.html#L15), [`mainpage.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.html#L96)) and `placeholder` + `aria-label` to `#searchbar` ([`mainpage.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.html#L16)).
- [ ] Escape `<` as `&lt;` in [`login.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/login/login.html#L18).
- [ ] Use a single `<h1>` per page; use `<h2>` inside `#quickview` and `#listing_dialog` (avoid jumping `<h1>` → `<h3>` in `.dlg-head`).
- [ ] Use `<button>` instead of `<a>` without `href` for interactive footer controls (`#listanchor`, `"My orders"`).
- [ ] Match `accept=".jpg,.jpeg,.png"` on `#addli_imageUpload` ([`mainpage.html`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.html#L185)) with the JS MIME regex.

### CSS & Structure
- [ ] Scope bare element rules (`form`, `label`, `input:not([type="file"])`, `select`, `textarea`) in [`mainpage.css`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.css#L455-L491) to `#listing_dialog` so they don't leak globally.
- [ ] Remove dead CSS: `.login` in [`mainpage.css`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/mainpage/mainpage.css#L104-L111), `.signup` in [`register.css`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.css#L196-L207), and `#loginForm` in [`register.css`](file:///D:/Courses/Programming/ITI_47/HTML_CSS_JS/FinalProject/Pages/register/register.css#L90).
- [ ] Standardize file/folder naming (`Assets/`, `Pages/`, `js/`, `mainPageModules.js` vs `mainpage.html`, and spaces/typos in asset filenames like `Icofn tile.png`).
