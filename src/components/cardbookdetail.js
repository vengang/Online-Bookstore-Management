// create dynamic book detail card
export function createCardDetail(book) {
    const isInStock = book.stock > 0;

    return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">

        <!-- Left Column: Book Cover -->
        <div class="lg:col-span-5">
            <div class="rounded-2xl border border-slate-200/75 bg-slate-50/40 p-4 sm:p-5">
                <div class="aspect-[4/5] w-full overflow-hidden rounded-xl bg-slate-100 shadow-xs">
                    <img
                        src="${book.image}"
                        alt="${book.title}"
                        class="w-full h-full object-cover"
                    />
                </div>
            </div>
        </div>

        <!-- Right Column: Book Information -->
        <div class="lg:col-span-7 flex flex-col pt-1">

            <!-- Category, ISBN & Code -->
            <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="font-semibold text-blue-600">
                    ${book.category}
                </span>

                <span class="text-slate-300">&middot;</span>

                <span class="font-mono text-slate-400">
                    ISBN ${book.isbn}
                </span>

                <span class="text-slate-300">&middot;</span>

                <span class="font-mono text-slate-400">
                    ${book.id}
                </span>
            </div>

            <!-- Title & Author -->
            <h1 class="font-serif text-3xl sm:text-[34px] font-bold text-slate-900 tracking-tight leading-tight mt-2.5">
                ${book.title}
            </h1>

            <p class="text-sm text-slate-500 mt-1.5">
                By <span class="font-medium text-slate-700">${book.author}</span>
            </p>

            <hr class="border-slate-100 my-6" />

            <!-- Price & Availability -->
            <div class="flex flex-wrap items-center gap-3.5">

                <span class="text-3xl font-bold text-slate-900 tracking-tight">
                    $${book.price.toFixed(2)}
                </span>

                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium
                    ${isInStock
            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
            : "bg-red-50 text-red-700 border border-red-200"}">

                    ${isInStock ? "In Stock" : "Out of Stock"}
                </span>

                <span class="text-xs text-slate-400">
                    ${book.stock} copies in inventory
                </span>

            </div>

            <hr class="border-slate-100 my-6" />

            <!-- Synopsis -->
            <div>
                <h2 class="font-mono text-[11px] font-medium uppercase tracking-widest text-slate-400">
                    SYNOPSIS &amp; OVERVIEW
                </h2>

                <p class="text-[15px] text-slate-600 leading-relaxed mt-3">
                    ${book.description}
                </p>
            </div>

            <hr class="border-slate-100 my-7" />

            <!-- Quantity & Add to Cart -->
            <div class="flex flex-wrap items-center gap-4">

                <span class="text-sm font-medium text-slate-600">
                    Quantity
                </span>

                <!-- Quantity Stepper -->
                <div class="inline-flex items-center h-12 rounded-xl border border-slate-200 bg-white">

                    <button
                        id="decreaseBtn"
                        type="button"
                        aria-label="Decrease quantity"
                        disabled
                        class="w-11 h-full flex items-center justify-center text-slate-400 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer">

                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor"
                            stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M19.5 12h-15" />
                        </svg>

                    </button>

                    <span id="quantityDisplay"
                        class="w-8 text-center text-sm font-semibold text-slate-900 select-none">
                        1
                    </span>

                    <button
                        id="increaseBtn"
                        type="button"
                        aria-label="Increase quantity"
                        ${!isInStock ? "disabled" : ""}
                        class="w-11 h-full flex items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer">

                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor"
                            stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>

                    </button>

                </div>

                <!-- Add to Cart -->
                <button
                    id="addToCartBtn"
                    type="button"
                    ${!isInStock ? "disabled" : ""}
                    class="w-full sm:w-auto sm:flex-1 sm:min-w-[220px] h-12 px-6 rounded-xl
                    ${isInStock
            ? "bg-blue-600 hover:bg-blue-700 cursor-pointer"
            : "bg-slate-400 cursor-not-allowed"}
                    active:scale-[0.99] text-white text-sm font-semibold
                    shadow-xs flex items-center justify-center gap-2.5 transition-all">

                    <span id="addToCartLabel">
                        ${isInStock
            ? `Add to Cart · $${book.price.toFixed(2)}`
            : "Out of Stock"}
                    </span>

                </button>

            </div>

            <!-- Discount Notice -->
            <p class="text-xs text-slate-400 mt-3.5">
                Orders of $50.00 or more automatically receive a 10% bookstore discount at checkout.
            </p>

        </div>
    </div>
    `;
}
