
// import book data and component

import { getBooks } from "../store/booksStore.js";
import { createBookCard } from "../components/bookGridCard.js";
import { addToCard, updateCardCount } from "../store/cartStore.js";
import { getCurrentUser, signOut, getLoginUrl } from "./auth.js";
import { initScrollAnimations } from "./scrollAnimations.js";

// get html elements

const bookList = document.getElementById("book-list");
const bookCount = document.getElementById("book-count");
const latestBooks = document.getElementById("latest-books");
const authNav = document.getElementById("auth-nav");

function renderAuthNav() {
    const user = getCurrentUser();
    const currentPath = `${window.location.pathname}${window.location.search}`;
    const loginHref = getLoginUrl(currentPath);

    // Sync mobile menu auth section on small screens so header stays uncluttered
    document.querySelectorAll("header details > div, header details > nav").forEach((menu) => {
        menu.querySelector("[data-mobile-auth]")?.remove();
        const section = document.createElement("div");
        section.setAttribute("data-mobile-auth", "true");
        section.className = "mt-1.5 pt-1.5 border-t border-slate-100 space-y-1";

        if (!user) {
            section.innerHTML = `
                <a href="${loginHref}" class="block px-3 py-2 rounded-lg text-blue-600 font-semibold hover:bg-blue-50">
                    Sign In
                </a>
            `;
        } else {
            section.innerHTML = `
                <a href="./account.html" class="block px-3 py-2 rounded-lg text-slate-700 font-medium hover:bg-slate-50">My Account</a>
                <a href="./orders.html" class="block px-3 py-2 rounded-lg text-slate-700 font-medium hover:bg-slate-50">My Orders</a>
                ${user.role === "admin" ? `<a href="./admin.html" class="block px-3 py-2 rounded-lg text-blue-600 font-semibold hover:bg-blue-50">Admin Dashboard</a>` : ""}
            `;
        }

        menu.appendChild(section);
    });

    if (authNav) {
        if (!user) {
            authNav.innerHTML = `
                <a href="${loginHref}"
                    class="hidden sm:inline-flex items-center h-10 px-4 rounded-lg border border-slate-200 bg-white text-[#101a2e] text-sm font-medium hover:bg-slate-50 transition whitespace-nowrap">
                    Sign In
                </a>
            `;
        } else {
            const roleActionLink = user.role === "admin"
                ? `<a href="./admin.html" class="hidden sm:inline-flex items-center h-10 px-3.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm font-semibold hover:bg-blue-100 transition whitespace-nowrap">Admin</a>`
                : "";

            authNav.innerHTML = `
                ${roleActionLink}
                <a href="./account.html"
                    class="hidden sm:inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-slate-200 bg-white text-[#101a2e] text-sm font-medium hover:bg-slate-50 transition whitespace-nowrap">
                    <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round"
                            d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                    </svg>
                    <span>Account</span>
                </a>
            `;
        }
    }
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
initScrollAnimations();