export const initialBooks = [
  { id: 'b1', title: 'The Secret Garden', author: 'Frances Hodgson Burnett', category: 'Classics', price: 12.5, stock: 8, description: 'A lonely girl discovers a hidden garden and brings it back to life.', cover: 'https://covers.openlibrary.org/b/isbn/9780141321062-M.jpg' },
  { id: 'b2', title: 'Anne of Green Gables', author: 'L. M. Montgomery', category: 'Classics', price: 14, stock: 5, description: 'The bright and imaginative Anne finds a home on Prince Edward Island.', cover: 'https://covers.openlibrary.org/b/isbn/9780141321592-M.jpg' },
  { id: 'b3', title: 'The Little Prince', author: 'Antoine de Saint-Exupéry', category: 'Fiction', price: 10, stock: 12, description: 'A poetic tale about friendship, wonder, and seeing with the heart.', cover: 'https://covers.openlibrary.org/b/isbn/9780156012195-M.jpg' },
  { id: 'b4', title: 'A Wizard of Earthsea', author: 'Ursula K. Le Guin', category: 'Fantasy', price: 16, stock: 4, description: 'A young wizard learns that every power has its shadow.', cover: 'https://covers.openlibrary.org/b/isbn/9780547773742-M.jpg' },
  { id: 'b5', title: 'The Blue Castle', author: 'L. M. Montgomery', category: 'Romance', price: 13, stock: 0, description: 'A quiet woman discovers the courage to choose her own life.', cover: 'https://covers.openlibrary.org/b/isbn/9780553213133-M.jpg' },
  { id: 'b6', title: 'A Little Princess', author: 'Frances Hodgson Burnett', category: 'Classics', price: 11, stock: 7, description: 'Sara keeps her imagination and kindness through difficult times.', cover: 'https://covers.openlibrary.org/b/isbn/9780141321093-M.jpg' },
];

export const initialCategories = ['Classics', 'Fiction', 'Fantasy', 'Romance'];

export function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('Your browser could not save this demo data. Check available storage.');
  }
}
