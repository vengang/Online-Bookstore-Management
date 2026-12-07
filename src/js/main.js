
// import book data and component

import { books } from "../books.js";
import { createBookCard } from "../components/cardbook.js";

// get html elements

const bookList = document.getElementById("book-list");
const bookCount = document.getElementById("book-count");
const latestBooks = document.getElementById("latest-books");

// display homepage books

function displayHomeBooks() {

    if (!bookList) return;
    const homeBooks = books.slice(0, 8);
    bookList.innerHTML = homeBooks
        .map(book => createBookCard(book))
        .join("");
    if (bookCount) {
        bookCount.textContent = books.length;
    }
}

// display latest arrivals

function displayLatestBooks() {

    if (!latestBooks) return;
    const newBooks = books
        .filter(book => book.newArrival)
        .slice(0, 4);
    latestBooks.innerHTML = newBooks
        .map(book => createBookCard(book, true))
        .join("");
}

// initialize homepage

displayHomeBooks();
displayLatestBooks();
