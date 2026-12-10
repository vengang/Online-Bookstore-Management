import { books as defaultBooks, getBooks, saveBooks, resetBooks, getOrders } from "../books.js";
import { isAdmin } from "./auth.js";
import { showAlert } from "../components/customAlert.js";

const deniedSection = document.getElementById("admin-denied");
const workspaceSection = document.getElementById("admin-workspace");

const statTitles = document.getElementById("stat-titles");
const statStock = document.getElementById("stat-stock");
const statLowStock = document.getElementById("stat-low-stock");
const statRevenue = document.getElementById("stat-revenue");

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

const tbody = document.getElementById("admin-books-tbody");
const inventoryCount = document.getElementById("inventory-count");
const ordersList = document.getElementById("admin-orders-list");
const ordersCount = document.getElementById("orders-count");
const resetBtn = document.getElementById("reset-books-btn");

function populateCoverOptions() {
    if (!coverSelect) return;
    coverSelect.innerHTML = defaultBooks
        .map((book, idx) => `<option value="${book.image}">Cover ${idx + 1} — ${book.title}</option>`)
        .join("");
}

function resetFormState() {
    form?.reset();
    if (idInput) idInput.value = "";
    if (formHeading) formHeading.textContent = "Add New Book";
    if (saveBookBtn) saveBookBtn.textContent = "Add Book";
    cancelEditBtn?.classList.add("hidden");
}

function generateNextBookId(currentBooks) {
    const maxNum = currentBooks.reduce((max, book) => {
        const match = /^BK-(\d+)$/.exec(book.id);
        return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    return `BK-${String(maxNum + 1).padStart(3, "0")}`;
}

function renderStats(currentBooks, orders) {
    const totalStock = currentBooks.reduce((sum, book) => sum + book.stock, 0);
    const lowStock = currentBooks.filter((book) => book.stock <= 5).length;
    const revenue = orders.reduce((sum, order) => sum + order.total, 0);

    if (statTitles) statTitles.textContent = String(currentBooks.length);
    if (statStock) statStock.textContent = String(totalStock);
    if (statLowStock) statLowStock.textContent = String(lowStock);
    if (statRevenue) statRevenue.textContent = `$${revenue.toFixed(2)}`;
}

function renderInventory() {
    if (!tbody) return;
    const currentBooks = getBooks();
    const orders = getOrders();
    renderStats(currentBooks, orders);

    if (inventoryCount) {
        inventoryCount.textContent = `${currentBooks.length} books`;
    }

    tbody.innerHTML = currentBooks.map((book) => {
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

function renderOrders() {
    if (!ordersList) return;
    const orders = getOrders();
    if (ordersCount) {
        ordersCount.textContent = `${orders.length} ${orders.length === 1 ? "order" : "orders"}`;
    }

    if (orders.length === 0) {
        ordersList.innerHTML = `<p class="text-sm text-slate-500">No orders placed yet.</p>`;
        return;
    }

    ordersList.innerHTML = `
        <div class="divide-y divide-slate-100">
            ${orders.map((order) => `
                <div class="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p class="font-semibold text-slate-900">${order.id} &middot; <span class="text-blue-600">${order.username}</span></p>
                        <p class="text-xs text-slate-500">${order.itemCount} items &middot; ${new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                    <p class="font-bold text-slate-900">$${order.total.toFixed(2)}</p>
                </div>
            `).join("")}
        </div>
    `;
}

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
    showAlert(
        editingId ? `"${bookPayload.title}" updated.` : `"${bookPayload.title}" added to catalogue.`,
        "success",
        { title: editingId ? "Book Updated" : "Book Added" }
    );
});

cancelEditBtn?.addEventListener("click", resetFormState);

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
        form?.scrollIntoView({ behavior: "smooth" });
    } else if (action === "delete") {
        const deleted = currentBooks.find((item) => item.id === bookId);
        const remaining = currentBooks.filter((item) => item.id !== bookId);
        saveBooks(remaining);
        if (idInput?.value === bookId) resetFormState();
        renderInventory();
        showAlert(deleted ? `Removed "${deleted.title}".` : "Book removed.", "info");
    }
});

resetBtn?.addEventListener("click", () => {
    resetBooks();
    resetFormState();
    renderInventory();
    showAlert("Demo book catalogue restored.", "success", { title: "Catalogue Reset" });
});

if (!isAdmin()) {
    deniedSection?.classList.remove("hidden");
    workspaceSection?.classList.add("hidden");
} else {
    deniedSection?.classList.add("hidden");
    workspaceSection?.classList.remove("hidden");
    populateCoverOptions();
    renderInventory();
    renderOrders();
}
