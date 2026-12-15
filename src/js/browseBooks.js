import { getBooks } from "../store/booksStore.js";
import { createBookCard } from "../components/bookGridCard.js";
import { createBookListItem } from "../components/bookListCard.js";

const searchInput = document.getElementById("browse-search");
const categorySelect = document.getElementById("browse-category");
const stockSelect = document.getElementById("browse-stock");
const sortSelect = document.getElementById("browse-sort");
const countLabel = document.getElementById("browse-count");

const gridSection = document.getElementById("grid-view");
const listSection = document.getElementById("list-view");
const gridContainer = document.getElementById("book-list-all");
const listContainer = document.getElementById("book-list-view");

const gridViewBtn = document.getElementById("grid-view-btn");
const listViewBtn = document.getElementById("list-view-btn");

const activeToggleClasses = ["bg-white", "text-slate-800", "shadow-xs", "border", "border-slate-200/70"];
const inactiveToggleClasses = ["text-slate-400", "hover:text-slate-600"];

function updateToggleButton(button, isActive) {
    if (!button) return;
    button.setAttribute("aria-pressed", String(isActive));
    activeToggleClasses.forEach((cls) => button.classList.toggle(cls, isActive));
    inactiveToggleClasses.forEach((cls) => button.classList.toggle(cls, !isActive));
}

function setViewMode(mode) {
    const isGrid = mode === "grid";

    gridSection?.classList.toggle("hidden", !isGrid);
    listSection?.classList.toggle("hidden", isGrid);

    updateToggleButton(gridViewBtn, isGrid);
    updateToggleButton(listViewBtn, !isGrid);
}

function matchesStock(book, stockFilter) {
    switch (stockFilter) {
        case "in-stock":
            return book.stock > 5;
        case "low-stock":
            return book.stock > 0 && book.stock <= 5;
        case "out-of-stock":
            return book.stock <= 0;
        default:
            return true;
    }
}

function renderBooks() {
    if (!gridContainer || !listContainer) return;

    const query = (searchInput?.value || "").toLowerCase().trim();
    const category = categorySelect?.value || "all";
    const stockFilter = stockSelect?.value || "all";
    const sortBy = sortSelect?.value || "featured";

    const allBooks = getBooks();
    const filtered = allBooks.filter((book) => {
        const matchQuery =
            !query ||
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query) ||
            book.isbn.toLowerCase().includes(query);

        const matchCategory = category === "all" || book.category === category;
        const matchStock = matchesStock(book, stockFilter);

        return matchQuery && matchCategory && matchStock;
    });

    switch (sortBy) {
        case "price-asc":
            filtered.sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            filtered.sort((a, b) => b.price - a.price);
            break;
        case "title-asc":
            filtered.sort((a, b) => a.title.localeCompare(b.title));
            break;
        default:
            break;
    }

    if (countLabel) {
        countLabel.textContent = `Showing ${filtered.length} of ${allBooks.length} books`;
    }

    if (filtered.length === 0) {
        const emptyHtml = `
            <div class="col-span-full text-center py-16 bg-white border border-slate-200/80 rounded-2xl">
                <h2 class="text-xl font-semibold text-slate-800">No Books Found</h2>
                <p class="text-slate-500 mt-2 text-sm">Try adjusting your search, category, or stock filter.</p>
            </div>
        `;
        gridContainer.innerHTML = emptyHtml;
        listContainer.innerHTML = emptyHtml;
        return;
    }

    gridContainer.innerHTML = filtered.map((book) => createBookCard(book)).join("");
    listContainer.innerHTML = filtered.map((book) => createBookListItem(book)).join("");
}

searchInput?.addEventListener("input", renderBooks);
categorySelect?.addEventListener("change", renderBooks);
stockSelect?.addEventListener("change", renderBooks);
sortSelect?.addEventListener("change", renderBooks);

gridViewBtn?.addEventListener("click", () => setViewMode("grid"));
listViewBtn?.addEventListener("click", () => setViewMode("list"));

setViewMode("grid");
renderBooks();
