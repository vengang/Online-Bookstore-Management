import { books as defaultBooks, getBooks, saveBooks, getOrders, updateOrderStatus, deleteOrder } from "../store/booksStore.js";
import { getCurrentUser, isAdmin, signOut, updateAccountProfile } from "./auth.js";
import { showAlert } from "../components/customAlert.js";

const TAB_TITLES = {
    overview: "Overview",
    inventory: "Books Inventory",
    "book-form": "Add / Edit Book",
    orders: "Customer Orders",
    account: "Admin Account"
};

const deniedSection = document.getElementById("admin-denied");
const workspaceSection = document.getElementById("admin-workspace");

// Sidebar & Mobile drawer elements
const sidebar = document.getElementById("admin-sidebar");
const sidebarBackdrop = document.getElementById("admin-sidebar-backdrop");
const menuBtn = document.getElementById("admin-menu-btn");
const closeBtn = document.getElementById("admin-sidebar-close");
const pageTitle = document.getElementById("admin-page-title");
const navButtons = document.querySelectorAll(".admin-nav-btn");
const panels = document.querySelectorAll("[data-admin-panel]");
const sidebarBookBadge = document.getElementById("sidebar-book-badge");
const sidebarOrderBadge = document.getElementById("sidebar-order-badge");
const profileName = document.getElementById("admin-profile-name");
const profileUser = document.getElementById("admin-profile-user");
const accountAvatar = document.getElementById("admin-account-avatar");
const accountForm = document.getElementById("admin-account-form");
const accountNameInput = document.getElementById("admin-acc-name");
const accountCurrentPw = document.getElementById("admin-acc-current-pw");
const accountNewPw = document.getElementById("admin-acc-new-pw");
const signOutBtn = document.getElementById("admin-signout-btn");
const quickAddBtn = document.getElementById("quick-add-btn");

// Stats & Overview elements
const statTitles = document.getElementById("stat-titles");
const statStock = document.getElementById("stat-stock");
const statLowStock = document.getElementById("stat-low-stock");
const statRevenue = document.getElementById("stat-revenue");
const statOrdersSub = document.getElementById("stat-orders-sub");
const overviewLowStock = document.getElementById("overview-low-stock");
const overviewRecentOrders = document.getElementById("overview-recent-orders");

// Form elements
const form = document.getElementById("admin-book-form");
const formHeading = document.getElementById("form-heading");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const saveBookBtn = document.getElementById("save-book-btn");
const idInput = document.getElementById("book-id");
const titleInput = document.getElementById("book-title");
const authorInput = document.getElementById("book-author");
const isbnInput = document.getElementById("book-isbn");
const categoryInput = document.getElementById("book-category");
const priceInput = document.getElementById("book-price");
const stockInput = document.getElementById("book-stock");
const coverSelect = document.getElementById("book-cover");
const descInput = document.getElementById("book-description");
const featuredInput = document.getElementById("book-featured");
const newArrivalInput = document.getElementById("book-new");

// Inventory & Orders elements
const invSearchInput = document.getElementById("admin-inv-search");
const invCategorySelect = document.getElementById("admin-inv-category");
const tbody = document.getElementById("admin-books-tbody");
const inventoryCount = document.getElementById("inventory-count");
const ordersList = document.getElementById("admin-orders-list");
const ordersCount = document.getElementById("orders-count");
const orderFilterSelect = document.getElementById("admin-order-filter");
// responsive mobile app
function setSidebarOpen(isOpen) {
    if (!sidebar || !sidebarBackdrop) return;
    sidebar.classList.toggle("-translate-x-full", !isOpen);
    sidebar.classList.toggle("translate-x-0", isOpen);
    sidebarBackdrop.classList.toggle("hidden", !isOpen);
}
// swtich dashborad page
function showTab(tabName) {
    const resolved = TAB_TITLES[tabName] ? tabName : "overview";

    panels.forEach((panel) => {
        panel.classList.toggle("hidden", panel.dataset.adminPanel !== resolved);
    });

    navButtons.forEach((btn) => {
        const isActive = btn.dataset.adminTab === resolved;
        btn.classList.toggle("bg-[#2a44d4]", isActive);
        btn.classList.toggle("text-white", isActive);
        btn.classList.toggle("text-slate-300", !isActive);
        btn.classList.toggle("hover:bg-white/10", !isActive);
    });

    if (pageTitle) {
        pageTitle.textContent = TAB_TITLES[resolved];
    }

    setSidebarOpen(false);
}
// automatic generation book-cover option inside html select ele
function populateCoverOptions() {
    if (!coverSelect) return;
    coverSelect.innerHTML = defaultBooks
        .map((book, idx) => `<option value="${book.image}">Cover ${idx + 1} — ${book.title}</option>`)
        .join("");
}
// clear form 
function resetFormState() {
    form?.reset();
    if (idInput) idInput.value = "";
    if (formHeading) formHeading.textContent = "Add New Book";
    if (saveBookBtn) saveBookBtn.textContent = "Add Book";
    cancelEditBtn?.classList.add("hidden");
}
// automatic generate id bk...
function generateNextBookId(currentBooks) {
    const maxNum = currentBooks.reduce((max, book) => {
        const match = /^BK-(\d+)$/.exec(book.id);
        return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    return `BK-${String(maxNum + 1).padStart(3, "0")}`;
}
// display dashborad low stock + recent books
function renderStatsAndOverview(currentBooks, orders) {
    const totalStock = currentBooks.reduce((sum, book) => sum + book.stock, 0);
    const lowStockBooks = currentBooks.filter((book) => book.stock <= 5);
    const activeRevenue = orders
        .filter((order) => order.status !== "Cancelled")
        .reduce((sum, order) => sum + Number(order.total || 0), 0);

    if (statTitles) statTitles.textContent = String(currentBooks.length);
    if (statStock) statStock.textContent = String(totalStock);
    if (statLowStock) statLowStock.textContent = String(lowStockBooks.length);
    if (statRevenue) statRevenue.textContent = `$${activeRevenue.toFixed(2)}`;
    if (statOrdersSub) statOrdersSub.textContent = `${orders.length} orders placed`;

    if (sidebarBookBadge) sidebarBookBadge.textContent = String(currentBooks.length);
    if (sidebarOrderBadge) sidebarOrderBadge.textContent = String(orders.length);

    if (overviewLowStock) {
        if (lowStockBooks.length === 0) {
            overviewLowStock.innerHTML = `<p class="text-sm text-emerald-700">All books have healthy stock levels.</p>`;
        } else {
            overviewLowStock.innerHTML = lowStockBooks.slice(0, 5).map((book) => `
                <div class="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-0">
                    <div class="min-w-0">
                        <p class="font-medium text-slate-900 truncate">${book.title}</p>
                        <p class="text-xs text-slate-400">${book.id} &middot; ${book.category}</p>
                    </div>
                    <span class="shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold ${book.stock <= 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}">
                        ${book.stock} left
                    </span>
                </div>
            `).join("");
        }
    }

    if (overviewRecentOrders) {
        if (orders.length === 0) {
            overviewRecentOrders.innerHTML = `<p class="text-sm text-slate-500">No orders placed yet.</p>`;
        } else {
            overviewRecentOrders.innerHTML = `
                <div class="divide-y divide-slate-100">
                    ${orders.slice(0, 5).map((order) => `
                        <div class="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                            <div>
                                <p class="font-semibold text-slate-900">${order.id} &middot; <span class="text-blue-600">${order.username}</span></p>
                                <p class="text-xs text-slate-400">${order.itemCount} items &middot; ${order.status || "Processing"}</p>
                            </div>
                            <span class="font-bold text-slate-900">$${Number(order.total || 0).toFixed(2)}</span>
                        </div>
                    `).join("")}
                </div>
            `;
        }
    }
}
// Ui book inventroy and search category fiillter
function renderInventory() {
    const currentBooks = getBooks();
    const orders = getOrders();
    renderStatsAndOverview(currentBooks, orders);

    if (!tbody) return;

    const query = (invSearchInput?.value || "").toLowerCase().trim();
    const category = invCategorySelect?.value || "all";

    const filtered = currentBooks.filter((book) => {
        const matchQuery =
            !query ||
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query) ||
            book.id.toLowerCase().includes(query);
        const matchCategory = category === "all" || book.category === category;
        return matchQuery && matchCategory;
    });

    if (inventoryCount) {
        inventoryCount.textContent = `${filtered.length} of ${currentBooks.length} books`;
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="px-5 py-10 text-center text-sm text-slate-500">
                    No matching books found.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map((book) => {
        const stockClass = book.stock <= 0
            ? "bg-red-50 text-red-700"
            : book.stock <= 5
                ? "bg-amber-50 text-amber-700"
                : "bg-emerald-50 text-emerald-700";

        return `
            <tr class="hover:bg-slate-50/70">
                <td class="px-5 py-3.5">
                    <div class="flex items-center gap-3">
                        <img src="${book.image}" alt="${book.title}" class="w-10 h-12 rounded-md object-cover bg-slate-100 shrink-0" />
                        <div class="min-w-0">
                            <p class="font-semibold text-slate-900 truncate">${book.title}</p>
                            <p class="text-xs text-slate-500">${book.author} &middot; ${book.id}</p>
                        </div>
                    </div>
                </td>
                <td class="px-4 py-3.5">
                    <span class="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium">${book.category}</span>
                </td>
                <td class="px-4 py-3.5 font-semibold text-slate-900">$${book.price.toFixed(2)}</td>
                <td class="px-4 py-3.5">
                    <span class="px-2.5 py-0.5 rounded-full ${stockClass} text-xs font-medium">${book.stock}</span>
                </td>
                <td class="px-5 py-3.5 text-right whitespace-nowrap space-x-2">
                    <button type="button" data-admin-action="edit" data-id="${book.id}"
                        class="text-xs font-medium text-blue-600 hover:underline cursor-pointer">
                        Edit
                    </button>
                    <button type="button" data-admin-action="delete" data-id="${book.id}"
                        class="text-xs font-medium text-red-600 hover:underline cursor-pointer">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}
// dispaly customer orders and filter by status
function renderOrders() {
    if (!ordersList) return;
    const allOrders = getOrders();
    const filterValue = orderFilterSelect?.value || "All";
    const visibleOrders = filterValue === "All"
        ? allOrders
        : allOrders.filter((order) => (order.status || "Processing") === filterValue);

    if (ordersCount) {
        ordersCount.textContent = `${visibleOrders.length} ${visibleOrders.length === 1 ? "order" : "orders"}`;
    }

    if (visibleOrders.length === 0) {
        ordersList.innerHTML = `<p class="text-sm text-slate-500 py-4 text-center">No matching orders found.</p>`;
        return;
    }

    ordersList.innerHTML = `
        <div class="divide-y divide-slate-100">
            ${visibleOrders.map((order) => {
                const status = order.status || "Processing";
                return `
                <div class="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p class="font-semibold text-slate-900">${order.id} &middot; <span class="text-blue-600">${order.username}</span></p>
                        <p class="text-xs text-slate-500">
                            ${order.itemCount} items &middot; ${new Date(order.createdAt).toLocaleString()}
                            ${order.address ? ` &middot; ${order.address}` : ""}
                        </p>
                    </div>
                    <div class="flex items-center gap-3">
                        <select data-admin-order-status="${order.id}" aria-label="Order status for ${order.id}"
                            class="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-600">
                            <option value="Processing" ${status === "Processing" ? "selected" : ""}>Processing</option>
                            <option value="Shipped" ${status === "Shipped" ? "selected" : ""}>Shipped</option>
                            <option value="Delivered" ${status === "Delivered" ? "selected" : ""}>Delivered</option>
                            <option value="Cancelled" ${status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                        </select>
                        <p class="font-bold text-slate-900 min-w-[68px] text-right">$${Number(order.total || 0).toFixed(2)}</p>
                        <button type="button" data-admin-order-delete="${order.id}"
                            class="h-8 px-2.5 rounded-lg border border-red-200 bg-white text-xs font-medium text-red-600 hover:bg-red-50 transition cursor-pointer">
                            Delete
                        </button>
                    </div>
                </div>
            `;
            }).join("")}
        </div>
    `;
}

// Events
// responsesive
menuBtn?.addEventListener("click", () => setSidebarOpen(true));
closeBtn?.addEventListener("click", () => setSidebarOpen(false));
sidebarBackdrop?.addEventListener("click", () => setSidebarOpen(false));

// sidebar navigation
navButtons.forEach((button) => {
    button.addEventListener("click", () => showTab(button.dataset.adminTab));
});

document.querySelectorAll("[data-jump-tab]").forEach((button) => {
    button.addEventListener("click", () => showTab(button.dataset.jumpTab));
});

// add books
quickAddBtn?.addEventListener("click", () => {
    resetFormState();
    showTab("book-form");
});

signOutBtn?.addEventListener("click", () => {
    signOut();
    window.location.href = "./login.html";
});

invSearchInput?.addEventListener("input", renderInventory);
invCategorySelect?.addEventListener("change", renderInventory);
orderFilterSelect?.addEventListener("change", renderOrders);
// book form submite
form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const currentBooks = getBooks();
    const editingId = idInput?.value.trim();

    const bookPayload = {
        id: editingId || generateNextBookId(currentBooks),
        title: titleInput?.value.trim() || "",
        author: authorInput?.value.trim() || "",
        isbn: isbnInput?.value.trim() || "",
        category: categoryInput?.value || "Technology",
        price: Number(priceInput?.value || 0),
        stock: Number.parseInt(stockInput?.value || "0", 10),
        image: coverSelect?.value || defaultBooks[0].image,
        description: descInput?.value.trim() || "",
        featured: Boolean(featuredInput?.checked),
        newArrival: Boolean(newArrivalInput?.checked)
    };

    const nextBooks = editingId
        ? currentBooks.map((item) => (item.id === editingId ? bookPayload : item))
        : [...currentBooks, bookPayload];

    saveBooks(nextBooks);
    resetFormState();
    renderInventory();
    showTab("inventory");
    showAlert(
        editingId ? `"${bookPayload.title}" updated.` : `"${bookPayload.title}" added to catalogue.`,
        "success",
        { title: editingId ? "Book Updated" : "Book Added" }
    );
});

cancelEditBtn?.addEventListener("click", () => {
    resetFormState();
    showTab("inventory");
});

// edit and deletae books
tbody?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-admin-action]");
    if (!button) return;

    const action = button.dataset.adminAction;
    const bookId = button.dataset.id;
    const currentBooks = getBooks();

    if (action === "edit") {
        const book = currentBooks.find((item) => item.id === bookId);
        if (!book) return;

        if (idInput) idInput.value = book.id;
        if (titleInput) titleInput.value = book.title;
        if (authorInput) authorInput.value = book.author;
        if (isbnInput) isbnInput.value = book.isbn;
        if (categoryInput) categoryInput.value = book.category;
        if (priceInput) priceInput.value = String(book.price);
        if (stockInput) stockInput.value = String(book.stock);
        if (coverSelect) coverSelect.value = book.image;
        if (descInput) descInput.value = book.description;
        if (featuredInput) featuredInput.checked = Boolean(book.featured);
        if (newArrivalInput) newArrivalInput.checked = Boolean(book.newArrival);

        if (formHeading) formHeading.textContent = `Edit Book (${book.id})`;
        if (saveBookBtn) saveBookBtn.textContent = "Update Book";
        cancelEditBtn?.classList.remove("hidden");
        showTab("book-form");
    } else if (action === "delete") {
        const deleted = currentBooks.find((item) => item.id === bookId);
        const remaining = currentBooks.filter((item) => item.id !== bookId);
        saveBooks(remaining);
        if (idInput?.value === bookId) resetFormState();
        renderInventory();
        showAlert(deleted ? `Removed "${deleted.title}".` : "Book removed.", "info");
    }
});

ordersList?.addEventListener("change", (event) => {
    const select = event.target.closest("select[data-admin-order-status]");
    if (!select) return;

    const orderId = select.dataset.adminOrderStatus;
    const updated = updateOrderStatus(orderId, select.value);
    if (updated) {
        showAlert(`Order ${orderId} marked as ${updated.status}.`, "success", { title: "Order Updated" });
        renderInventory();
        renderOrders();
    }
});

// admin update + order's staus
ordersList?.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest("button[data-admin-order-delete]");
    if (!deleteBtn) return;

    const orderId = deleteBtn.dataset.adminOrderDelete;
    if (deleteOrder(orderId)) {
        renderInventory();
        renderOrders();
        showAlert(`Order ${orderId} deleted.`, "info", { title: "Order Deleted" });
    }
});

// Initialize Dashboard
function syncAdminProfileUI(user) {
    if (!user) return;
    const displayName = user.name || user.username;
    if (profileName) profileName.textContent = displayName;
    if (profileUser) profileUser.textContent = `@${user.username}`;
    if (accountNameInput) accountNameInput.value = displayName;
    if (accountAvatar) {
        accountAvatar.textContent = displayName.slice(0, 2).toUpperCase();
    }
}

accountForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const res = updateAccountProfile({
        name: accountNameInput?.value,
        currentPassword: accountCurrentPw?.value,
        newPassword: accountNewPw?.value
    });

    if (!res.ok) {
        showAlert(res.error, "error", { title: "Update Failed" });
        return;
    }

    if (accountCurrentPw) accountCurrentPw.value = "";
    if (accountNewPw) accountNewPw.value = "";
    syncAdminProfileUI(res.user);
    showAlert("Admin account settings saved.", "success", { title: "Account Updated" });
});

const currentUser = getCurrentUser();
if (!isAdmin()) {
    deniedSection?.classList.remove("hidden");
    deniedSection?.classList.add("flex");
    workspaceSection?.classList.add("hidden");
} else {
    deniedSection?.classList.add("hidden");
    workspaceSection?.classList.remove("hidden");
    syncAdminProfileUI(currentUser);
    populateCoverOptions();
    renderInventory();
    renderOrders();
    showTab("overview");
}
