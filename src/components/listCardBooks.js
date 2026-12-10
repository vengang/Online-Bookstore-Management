// create book list card

export function createBookListItem(book) {
    const stockBadgeClass = book.stock <= 0
        ? "bg-red-50 text-red-700"
        : book.stock <= 5
            ? "bg-amber-50 text-amber-700"
            : "bg-emerald-50 text-emerald-700";

    const stockLabel = book.stock <= 0
        ? "Out of Stock"
        : book.stock <= 5
            ? "Low Stock"
            : "In Stock";

    return `
        <article class="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5 shadow-xs hover:shadow-md transition">

            <div class="w-full sm:w-28 aspect-[4/5] shrink-0 rounded-xl overflow-hidden bg-slate-100">
                <img src="${book.image}"
                    alt="${book.title}"
                    class="w-full h-full object-cover">
            </div>

            <div class="flex-1 min-w-0 flex flex-col justify-between gap-4">
                <div>
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="w-fit px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-medium">
                            ${book.category}
                        </span>
                        <span class="px-2.5 py-0.5 rounded-full ${stockBadgeClass} text-xs font-medium">
                            ${stockLabel} (${book.stock})
                        </span>
                    </div>

                    <h3 class="mt-2 font-bold text-lg text-slate-900">
                        ${book.title}
                    </h3>

                    <p class="text-sm text-slate-500">
                        by ${book.author} &middot; <span class="font-mono text-xs">ISBN ${book.isbn}</span>
                    </p>

                    <p class="text-sm text-slate-600 mt-2 line-clamp-2">
                        ${book.description}
                    </p>
                </div>

                <div class="flex flex-wrap justify-between items-center gap-3 pt-1">
                    <span class="text-lg font-bold text-slate-900">$${book.price.toFixed(2)}</span>

                    <div class="flex items-center gap-2.5">
                        <a href="./view_detail.html?id=${book.id}"
                            class="h-9 px-4 flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-50 transition">
                            View Details
                        </a>

                        <button
                            type="button"
                            data-book-id="${book.id}"
                            class="h-9 px-4 rounded-lg bg-blue-600 text-white text-xs sm:text-sm font-medium hover:bg-blue-700 transition cursor-pointer">
                            Add to Cart
                        </button>
                    </div>
                </div>

            </div>
        </article>
    `;
}