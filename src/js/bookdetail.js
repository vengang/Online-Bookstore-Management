import { getBooks } from '../store/booksStore.js';
import { createCardDetail } from '../components/bookDetailCard.js';
import { addToCart, updateCartCount } from '../store/cartStore.js';
const bookdetail = document.getElementById('book-detail');
// get book id from url
const params = new URLSearchParams(window.location.search);
const bookId = params.get('id');
// find selected book
const selectedBook = getBooks().find(book => book.id == bookId);

// display book detail
if (bookdetail) {
if (selectedBook) {
    bookdetail.innerHTML = createCardDetail(selectedBook);

    const decreaseBtn = document.getElementById('decreaseBtn');
    const increaseBtn = document.getElementById('increaseBtn');
    const quantityDisplay = document.getElementById('quantityDisplay');
    const addToCartBtn = document.getElementById('addToCartBtn');
    const addToCartLabel = document.getElementById('addToCartLabel');

    let quantity = 1;

    function updateQty() {
        if (selectedBook.stock <= 0) return;

        quantityDisplay.textContent = quantity;
        decreaseBtn.disabled = quantity <= 1;
        increaseBtn.disabled = quantity >= selectedBook.stock;

        const totalPrice = selectedBook.price * quantity;
        addToCartLabel.textContent = `Add to Cart · $${totalPrice.toFixed(2)}`;
    }

    increaseBtn?.addEventListener('click', () => {
        if (quantity < selectedBook.stock) {
            quantity++;
            updateQty();
        }
    });

    decreaseBtn?.addEventListener('click', () => {
        if (quantity > 1) {
            quantity--;
            updateQty();
        }
    });

    addToCartBtn?.addEventListener('click', () => {
        addToCart(selectedBook, quantity);
    });

    updateQty();
} else {
    bookdetail.innerHTML = `
        <div class="text-center py-20">
            <h2 class="text-2xl font-bold text-slate-800">
               Book Not Found
            </h2>
            <p class="text-slate-500 mt-2">
                The book you are looking for does not exist.
            </p>
            <a href="./browse-books.html"
                class="inline-block mt-5 text-blue-600 hover:underline">
                Back to Books
            </a>
        </div>
    `;
}
}

updateCartCount();
