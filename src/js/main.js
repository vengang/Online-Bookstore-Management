
// import book data and component

import { getBooks } from "../books.js";
import { createBookCard } from "../components/cardbook.js";
import { addToCard, updateCardCount } from "../addtocard.js";
import { getCurrentUser, signOut, getLoginUrl } from "./auth.js";

// get html elements

const bookList = document.getElementById("book-list");
const bookCount = document.getElementById("book-count");
const latestBooks = document.getElementById("latest-books");
const authNav = document.getElementById("auth-nav");

function renderAuthNav() {
    if (!authNav) return;

    const user = getCurrentUser();
    if (!user) {
        const currentPath = `${window.location.pathname}${window.location.search}`;
        authNav.innerHTML = `
            <a href="${getLoginUrl(currentPath)}"
                class="inline-flex items-center h-10 px-4 rounded-lg border border-slate-200 bg-white text-[#101a2e] text-sm font-medium hover:bg-slate-50 transition">
                Sign In
            </a>
        `;
        return;
    }

    const adminLink = user.role === "admin"
        ? `<a href="./admin.html" class="inline-flex items-center h-10 px-3.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition">Admin</a>`
        : "";

    authNav.innerHTML = `
        ${adminLink}
        <span class="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
            <span class="w-2 h-2 rounded-full ${user.role === "admin" ? "bg-blue-600" : "bg-emerald-500"}"></span>
            ${user.username}
        </span>
        <button id="signOutBtn" type="button"
            class="h-10 px-3.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition cursor-pointer">
            Sign Out
        </button>
    `;

    const signOutBtn = document.getElementById("signOutBtn");
    signOutBtn?.addEventListener("click", () => {
        signOut();
        updateCardCount();
        window.location.reload();
    });
}

function displayHomeBooks() {

    if (!bookList) return;
    const allBooks = getBooks();
    const homeBooks = allBooks.slice(0, 8);
    bookList.innerHTML = homeBooks
        .map(book => createBookCard(book))
        .join("");
    if (bookCount) {
        bookCount.textContent = allBooks.length;
    }
}

// display latest arrivals

function displayLatestBooks() {

    if (!latestBooks) return;
    const newBooks = getBooks()
        .filter(book => book.newArrival)
        .slice(0, 4);
    latestBooks.innerHTML = newBooks
        .map(book => createBookCard(book, true))
        .join("");
}

// handle add to cart clicks on book cards
document.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-book-id]");
    if (!button) return;

    const bookId = button.dataset.bookId;
    const book = getBooks().find(item => item.id === bookId);
    if (book) {
        addToCard(book, 1);
    }
});

// initialize shared UI

renderAuthNav();
displayHomeBooks();
displayLatestBooks();
updateCardCount();