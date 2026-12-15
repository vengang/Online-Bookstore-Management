
// sample bookstore catalogue
export const books = [
    {
        id: "BK-001",
        title: "Designing Data-Intensive Applications",
        author: "Martin Kleppmann",
        isbn: "9781449373320",
        category: "Technology",
        price: 38.00,
        stock: 18,
        image: new URL("../assets/images/book1.png", import.meta.url).href,
        description: "Learn how to design reliable, scalable, and maintainable data systems.",
        featured: true,
        newArrival: false
    },
    {
        id: "BK-002",
        title: "Good Strategy Bad Strategy",
        author: "Richard Rumelt",
        isbn: "9780307886231",
        category: "Business",
        price: 26.50,
        stock: 4,
        image: new URL("../assets/images/book2.png", import.meta.url).href,
        description: "Understand what makes an effective business strategy.",
        featured: true,
        newArrival: false
    },
    {
        id: "BK-003",
        title: "The Beginning of Infinity",
        author: "David Deutsch",
        isbn: "9780140278163",
        category: "Science",
        price: 22.00,
        stock: 24,
        image: new URL("../assets/images/book3.png", import.meta.url).href,
        description: "Explore scientific progress and the growth of human knowledge.",
        featured: true,
        newArrival: false
    },
    {
        id: "BK-004",
        title: "Invisible Cities",
        author: "Italo Calvino",
        isbn: "9780156453806",
        category: "Literature",
        price: 18.50,
        stock: 31,
        image: new URL("../assets/images/book4.png", import.meta.url).href,
        description: "A collection of imaginative descriptions of extraordinary cities.",
        featured: true,
        newArrival: false
    },
    {
        id: "BK-005",
        title: "The Pragmatic Programmer",
        author: "Andrew Hunt, David Thomas",
        isbn: "9780135957059",
        category: "Technology",
        price: 34.00,
        stock: 14,  
        image: new URL("../assets/images/book5.png", import.meta.url).href,
        description: "Practical advice for becoming a better software developer.",
        featured: true,
        newArrival: false
    },
    {
        id: "BK-006",
        title: "The Lean Startup",
        author: "Eric Ries",
        isbn: "9780307887894",
        category: "Business",
        price: 21.00,
        stock: 27,
        image: new URL("../assets/images/book6.png", import.meta.url).href,
        description: "Learn how to build and grow businesses through continuous innovation.",
        featured: true,
        newArrival: false
    },
    {
        id: "BK-007",
        title: "The Selfish Gene",
        author: "Richard Dawkins",
        isbn: "9780198788607",
        category: "Science",
        price: 19.50,
        stock: 3,
        image: new URL("../assets/images/book7.png", import.meta.url).href,
        description: "An introduction to evolutionary biology and gene-centered evolution.",
        featured: true,
        newArrival: false
    },
    {
        id: "BK-008",
        title: "One Hundred Years of Solitude",
        author: "Gabriel García Márquez",
        isbn: "9780060883287",
        category: "Literature",
        price: 17.00,
        stock: 19,
        image: new URL("../assets/images/book8.png", import.meta.url).href,
        description: "A celebrated multigenerational story set in the fictional town of Macondo.",
        featured: true,
        newArrival: false
    },
    {
        id: "BK-009",
        title: "Atomic Habits",
        author: "James Clear",
        isbn: "9780735211292",
        category: "Business",
        price: 16.50,
        stock: 22,
        image: new URL("../assets/images/book9.png", import.meta.url).href,
        description: "Learn how small daily habits can lead to remarkable improvements.",
        featured: false,
        newArrival: true
    },
    {
        id: "BK-010",
        title: "Sapiens",
        author: "Yuval Noah Harari",
        isbn: "9780062316097",
        category: "Science",
        price: 23.00,
        stock: 16,
        image: new URL("../assets/images/book10.png", import.meta.url).href,
        description: "Explore the history and development of humankind.",
        featured: false,
        newArrival: true
    },
    {
        id: "BK-011",
        title: "Project Hail Mary",
        author: "Andy Weir",
        isbn: "9780593135204",
        category: "Literature",
        price: 20.00,
        stock: 5,
        image: new URL("../assets/images/book11.png", import.meta.url).href,
        description: "A science-fiction adventure about an astronaut on a critical mission.",
        featured: false,
        newArrival: true
    },
    {
        id: "BK-012",
        title: "Clean Code",
        author: "Robert C. Martin",
        isbn: "9780132350884",
        category: "Technology",
        price: 32.00,
        stock: 12,
        image: new URL("../assets/images/book12.png", import.meta.url).href,
        description: "Learn principles and practices for writing readable, maintainable code.",
        featured: false,
        newArrival: true
    }
];

const BOOKS_STORAGE_KEY = "booknest_books";
const ORDERS_STORAGE_KEY = "booknest_orders";

function syncCoverUrl(book) {
    const template = books.find((b) => b.id === book.id);
    if (template && (!book.image || !String(book.image).startsWith("http") && !String(book.image).startsWith("data:") && !String(book.image).startsWith("file:") && !String(book.image).startsWith("/"))) {
        return { ...book, image: template.image };
    }
    return book;
}

export function getBooks() {
    try {
        const raw = localStorage.getItem(BOOKS_STORAGE_KEY);
        if (!raw) return books.map((b) => ({ ...b }));
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return books.map((b) => ({ ...b }));
        return parsed.map(syncCoverUrl);
    } catch {
        return books.map((b) => ({ ...b }));
    }
}

export function saveBooks(updatedBooks) {
    localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(updatedBooks));
}

export function resetBooks() {
    localStorage.removeItem(BOOKS_STORAGE_KEY);
    return books.map((b) => ({ ...b }));
}

export function decrementBookStock(cartItems) {
    const currentBooks = getBooks();
    const updated = currentBooks.map((book) => {
        const purchased = cartItems.find((item) => item.id === book.id);
        if (!purchased) return book;
        return {
            ...book,
            stock: Math.max(0, book.stock - purchased.quantity)
        };
    });
    saveBooks(updated);
    return updated;
}

export function getOrders() {
    try {
        const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function recordOrder(order) {
    const orders = getOrders();
    orders.unshift(order);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    return orders;
}

export function restoreBookStock(orderItems) {
    const currentBooks = getBooks();
    const updated = currentBooks.map((book) => {
        const returned = orderItems.find((item) => item.id === book.id);
        if (!returned) return book;
        return {
            ...book,
            stock: book.stock + returned.quantity
        };
    });
    saveBooks(updated);
    return updated;
}

export function updateOrderStatus(orderId, nextStatus) {
    const orders = getOrders();
    let updatedOrder = null;

    const nextOrders = orders.map((order) => {
        if (order.id !== orderId) return order;
        const prevStatus = order.status || "Processing";
        if (prevStatus !== "Cancelled" && nextStatus === "Cancelled" && Array.isArray(order.items)) {
            restoreBookStock(order.items);
        }
        updatedOrder = { ...order, status: nextStatus };
        return updatedOrder;
    });

    if (!updatedOrder) return null;
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
    return updatedOrder;
}

export function deleteOrder(orderId) {
    const orders = getOrders();
    const target = orders.find((order) => order.id === orderId);
    if (!target) return false;

    const remaining = orders.filter((order) => order.id !== orderId);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(remaining));
    return true;
}
