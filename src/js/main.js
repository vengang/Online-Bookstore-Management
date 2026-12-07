
// import book data
import { books } from "./books.js";

// get html elements
const bookList = document.getElementById("book-list");
const latestBooks = document.getElementById("latest-books");
const bookCount = document.getElementById("book-count");

// render all books
function homepagedisplay(bookData) {
    // diaplay 8 book 
    const shopDisplay = bookData.slice(0, 8);
    bookList.innerHTML = shopDisplay.map(book => {
        return `
            <article class="group flex flex-col bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-sm hover:shadow-md transition">

                <div class="aspect-[4/5] rounded-xl overflow-hidden bg-slate-100">
                    <img
                        src="${book.image}"
                        alt="${book.title}"
                        class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105">
                </div>
                <div class="mt-3.5 flex-1 flex flex-col">
                    <span class="w-fit px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium">
                        ${book.category}
                    </span>

                    <h3 class="mt-2 font-bold text-slate-900 leading-snug line-clamp-1">
                        ${book.title}
                    </h3>
                    <p class="text-sm text-slate-500 mt-0.5">
                        ${book.author}
                    </p>
                </div>
                <div class="mt-4 flex items-center justify-between gap-2">

                    <span class="text-lg font-bold text-slate-900">
                        $${book.price.toFixed(2)}
                    </span>
                    <span class="px-2.5 py-0.5 rounded-full ${book.stock <= 5
                ? "bg-amber-50 text-amber-700"
                : "bg-emerald-50 text-emerald-700"
            } text-xs font-medium">
                        ${book.stock <= 5 ? "Low Stock" : "In Stock"} (${book.stock})
                    </span>
                </div>
                <div class="mt-3.5 grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        class="h-9 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-50 transition">
                        View Details
                    </button>
                    <button
                        type="button"
                        class="h-9 px-3 rounded-lg bg-blue-600 text-white text-xs sm:text-sm font-medium hover:bg-blue-700 transition">
                        Add to Cart
                    </button>
                </div>
            </article>
        `;
    }).join("");

    bookCount.textContent = bookData.length;
}

// display latest arrivals
function displayLatestBooks() {

    const newBooks = books.filter(book => book.newArrival);
    // litmit display just 4 
    newBooks.slice(0, 4);
    latestBooks.innerHTML = newBooks.map(book => {

        return `
            <article class="group snap-start shrink-0 w-[260px] sm:w-[280px] lg:w-auto flex flex-col bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm hover:shadow-md transition">

                <div class="relative aspect-[4/5] rounded-xl overflow-hidden bg-slate-100">

                    <img
                        src="${book.image}"
                        alt="${book.title}"
                        class="w-full h-full object-cover">

                    <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-medium">
                        New
                    </span>

                </div>

                <div class="mt-3.5 flex-1">

                    <span class="text-xs font-medium text-blue-600">
                        ${book.category}
                    </span>

                    <h3 class="mt-2 font-bold text-slate-900">
                        ${book.title}
                    </h3>

                    <p class="text-sm text-slate-500 mt-0.5">
                        ${book.author}
                    </p>

                </div>

                <div class="mt-4 flex justify-between items-center">

                    <span class="text-lg font-bold">
                        $${book.price.toFixed(2)}
                    </span>

                    <span class="text-xs text-slate-500">
                        Stock: ${book.stock}
                    </span>

                </div>

            </article>
        `;

    }).join("");
}

// initialize bookstore
homepagedisplay(books);
displayLatestBooks();
