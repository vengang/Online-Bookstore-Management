import { getBooks } from "../store/booksStore.js";
import { createBookCard } from "../components/bookGridCard.js";

const similarBooks = document.getElementById('similar-books');

// get book id
const params = new URLSearchParams(window.location.search);
const bookId = params.get('id');
const allBooks = getBooks();
// find current book
const selectedBook = allBooks.find(book => book.id == bookId);
// display similar books
if (selectedBook && similarBooks) {

    const similar = allBooks.filter(book =>
        book.category === selectedBook.category &&
        book.id !== selectedBook.id
    );

    similarBooks.innerHTML = similar.map(book =>
        createBookCard(book)
    ).join('');

}