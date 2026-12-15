
import { getBooks } from "../store/booksStore.js";
import { createBookCard } from "../components/bookGridCard.js";

// get ele
const bookList = document.getElementById("book-list");
const searchInput = document.getElementById("shop-search");
const sortFilter = document.getElementById("sort");
const categoryButtons = document.querySelectorAll("#sortFilter .category-btn");
const bookCount = document.getElementById("book-count");

// selected category
let selectedCategory = "All";

// display all books
function displayBooks() {
    // input values
    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedSort = sortFilter.value;

    // filter books
    let filteredBooks = getBooks().filter((book) => {
        const matchSearch =
            book.title.toLowerCase().includes(searchValue) ||
            book.author.toLowerCase().includes(searchValue);

        const matchCategory =
            selectedCategory === "All" ||
            book.category === selectedCategory;

        return matchSearch && matchCategory;
    });

    // sort books
    switch (selectedSort) {
        case "price-low":
            filteredBooks.sort((a, b) => a.price - b.price);
            break;

        case "price-high":
            filteredBooks.sort((a, b) => b.price - a.price);
            break;

        case "title":
            filteredBooks.sort((a, b) =>
                a.title.localeCompare(b.title)
            );
            break;
    }

    // update book count
    bookCount.textContent = filteredBooks.length;

    if (filteredBooks.length === 0) {
        bookList.innerHTML = `
            <div class="col-span-full text-center py-16">
                <h2 class="text-xl font-semibold text-slate-800">
                    No Books Found
                </h2>
                <p class="text-slate-500 mt-2">
                    Try another search or category.
                </p>
            </div>
        `;
        return;
    }

    // display books
    bookList.innerHTML = filteredBooks
        .map((book) => createBookCard(book))
        .join("");
}

// search event
searchInput.addEventListener("input", displayBooks);

// sort event
sortFilter.addEventListener("change", displayBooks);

// category event
categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
        // get selected category
        selectedCategory = button.dataset.category;

        // update active btn 
        categoryButtons.forEach((btn) => {
            btn.classList.remove(
                "bg-slate-900",
                "text-white",
                "border-slate-900"
            );

            btn.classList.add(
                "bg-white",
                "text-slate-700",
                "border-slate-200"
            );
        });

        button.classList.remove(
            "bg-white",
            "text-slate-700",
            "border-slate-200"
        );

        button.classList.add(
            "bg-slate-900",
            "text-white",
            "border-slate-900"
        );

        // display filtered books
        displayBooks();
    });
});

displayBooks();
