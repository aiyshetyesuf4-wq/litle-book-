import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { Layout, RoleRoute } from './components/Layout.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { initialBooks, initialCategories, readStored, saveStored } from './data/demoData.js';
import { searchOpenLibrary } from './services/bookApi.js';
import { authService } from './services/authService.js';

function useLocalState(key, fallback) {
  const [value, setValue] = useState(() => readStored(key, fallback));
  function update(next) {
    const resolved = typeof next === 'function' ? next(value) : next;
    saveStored(key, resolved);
    setValue(resolved);
  }
  return [value, update];
}

function Button({ children, className = '', ...props }) {
  return <button className={`button ${className}`} {...props}>{children}</button>;
}

function Empty({ title, children }) {
  return <div className="empty-state"><span className="empty-icon">✿</span><h3>{title}</h3><p>{children}</p></div>;
}

function BookCard({ book, favorite, onFavorite, isAdmin = false, showFavorite = true }) {
  return <article className="book-card">
    <Link className="cover-wrap" to={isAdmin ? '/admin/books' : `/books/${encodeURIComponent(book.id)}`}>
      {book.cover ? <img src={book.cover} alt={`Cover of ${book.title}`} loading="lazy" /> : <span className="cover-placeholder">A good<br />story awaits</span>}
      {book.stock === 0 && <span className="cover-badge">Sold out</span>}
    </Link>
    <div className="book-card-body">
      <div className="book-card-top"><span className="eyebrow">{book.category || 'Discovery'}</span>
        {!isAdmin && showFavorite && <button className={`favorite-button ${favorite ? 'is-favorite' : ''}`} onClick={() => onFavorite(book.id)} aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}>{favorite ? '♥' : '♡'}</button>}
      </div>
      <Link to={isAdmin ? '/admin/books' : `/books/${encodeURIComponent(book.id)}`} className="book-title">{book.title}</Link>
      <p className="book-author">{book.author}</p>
      <div className="book-price-row"><strong>{book.price != null ? `$${Number(book.price).toFixed(2)}` : 'Explore'}</strong>
        {book.stock != null && <span className={book.stock === 0 ? 'stock-out' : 'stock-in'}>{book.stock === 0 ? 'Out of stock' : `${book.stock} in stock`}</span>}
      </div>
    </div>
  </article>;
}

function Home({ books }) {
  const featured = books.filter((book) => !book.archived).slice(0, 3);
  return <div>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h1>A little shop<br />for big imaginations.</h1>
        <p>Find a story to carry with you. Browse well-loved classics and new worlds, all in one cozy corner.</p>
        <Link className="button" to="/books">Browse the shelves <span>→</span></Link>
        <div className="hero-note"><span>✦</span> Thoughtfully picked, always ready to be read</div>
      </div>
      <div className="hero-art" aria-label="Illustration of books and a plant">
        <div className="sun-disc" /><div className="plant">♧</div><div className="stack stack-one">A good story</div><div className="stack stack-two">little adventures</div><div className="stack stack-three">READ MORE</div><div className="mug">☕</div>
      </div>
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">THE BOOKSHELF</span><h2>Stories to fall into</h2></div><Link className="text-link" to="/books">See all books →</Link></div>
      {featured.length ? <div className="book-grid">{featured.map((book) => <BookCard key={book.id} book={book} showFavorite={false} />)}</div> : <Empty title="The shelves are taking shape">Check back soon for something to read.</Empty>}
    </section>
    <section className="demo-banner"><div><span className="eyebrow">A NOTE ABOUT THIS DEMO</span><h2>Explore the bookshop safely.</h2><p>All sign-ins and catalogue changes stay in this browser. No real accounts, orders, or backend are connected.</p></div><Link className="text-link" to="/login">Try the demo →</Link></section>
  </div>;
}

function AuthFrame({ eyebrow, title, description, children }) {
  return <section className="auth-page"><div className="auth-aside"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p><div className="auth-doodle">“A book is a dream that you hold in your hands.”</div></div><div className="auth-card">{children}</div></section>;
}

function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { const user = await signIn(form.email, form.password); navigate(user.role === 'admin' ? '/admin' : '/books'); }
    catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  return <AuthFrame eyebrow="WELCOME BACK" title="Good to see you." description="Sign in to pick up where your next great read begins. Both demo roles use this shared login.">
    <h2>Log in</h2><p className="muted">Use a demo account or create a customer account.</p>
    <div className="demo-credentials"><strong>Admin demo</strong><span>admin@littlebookshop.demo</span><span>bookshop-demo</span></div>
    <div className="demo-credentials"><strong>Customer demo</strong><span>jane@littlebookshop.demo</span><span>Any non-empty password</span></div>
    <form onSubmit={submit} className="form-stack">
      <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button disabled={busy}>{busy ? 'Signing in…' : 'Log in'}</Button>
    </form>
    <div className="form-links"><Link to="/forgot-password">Forgot password?</Link><span>New here? <Link to="/signup">Create an account</Link></span></div>
  </AuthFrame>;
}

function SignUp() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await signUp(form.name, form.email, form.password); navigate('/books'); }
    catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }
  return <AuthFrame eyebrow="A NEW CHAPTER" title="Make room for stories." description="Create a customer account to save your favorite books and browse the shop.">
    <h2>Create your account</h2><p className="muted">Customer accounts only. Admin access is never available through public sign-up.</p>
    <form onSubmit={submit} className="form-stack">
      <label>Your name<input autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <label>Password<input type="password" autoComplete="new-password" minLength="6" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><small>At least 6 characters for this demo form.</small></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <Button disabled={busy}>{busy ? 'Creating account…' : 'Create customer account'}</Button>
    </form><p className="muted bottom-note">Already have an account? <Link to="/login">Log in</Link></p>
  </AuthFrame>;
}

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setMessage(''); setError('');
    try { setMessage(await authService.requestPasswordReset(email)); }
    catch (issue) { setError(issue.message); }
  }
  return <AuthFrame eyebrow="ACCOUNT HELP" title="Find your way back." description="Ask for a reset link. This demo shows the flow without sending email."><h2>Forgot password?</h2>
    <form className="form-stack" onSubmit={submit}><label>Email address<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}<Button>Continue</Button></form>
    <p className="muted bottom-note"><Link to="/login">← Back to login</Link></p></AuthFrame>;
}

function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setMessage(''); setError('');
    try { setMessage(await authService.resetPassword(password, confirmation)); }
    catch (issue) { setError(issue.message); }
  }
  return <AuthFrame eyebrow="ACCOUNT HELP" title="A fresh start." description="Choose a new password. No account password is changed in this frontend demo."><h2>Reset password</h2>
    <form className="form-stack" onSubmit={submit}><label>New password<input type="password" minLength="6" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <label>Confirm password<input type="password" required value={confirmation} onChange={(e) => setConfirmation(e.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}<Button>Reset password</Button></form>
    <p className="muted bottom-note"><Link to="/login">← Back to login</Link></p></AuthFrame>;
}

function CustomerBooks({ books, favorites, toggleFavorite }) {
  const [filter, setFilter] = useState('');
  const [category, setCategory] = useState('All books');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const categories = ['All books', ...new Set(books.filter((book) => !book.archived).map((book) => book.category))];
  const visible = books.filter((book) => !book.archived && (category === 'All books' || book.category === category) && `${book.title} ${book.author}`.toLowerCase().includes(filter.toLowerCase()));
  async function discover(event) {
    event.preventDefault(); setError('');
    if (!query.trim()) { setError('Enter a title or author to search Open Library.'); return; }
    setLoading(true);
    try { setResults(await searchOpenLibrary(query.trim())); } catch (issue) { setError(issue.message); } finally { setLoading(false); }
  }
  return <div className="content-page"><div className="page-heading"><div><span className="eyebrow">THE BOOKSHELF</span><h1>Find your next favorite.</h1><p>Browse books from our little shop or discover more titles.</p></div><span className="heading-stamp">READ<br />LOCAL</span></div>
    <div className="filter-bar"><input aria-label="Search shop books" placeholder="Search title or author…" value={filter} onChange={(e) => setFilter(e.target.value)} /><select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
    {visible.length ? <div className="book-grid">{visible.map((book) => <BookCard key={book.id} book={book} favorite={favorites.includes(book.id)} onFavorite={toggleFavorite} />)}</div> : <Empty title="No books found">Try another title or category.</Empty>}
    <section className="discovery-section"><div className="section-heading"><div><span className="eyebrow">A LITTLE MORE TO EXPLORE</span><h2>Discover with Open Library</h2></div></div>
      <form className="search-form" onSubmit={discover}><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search titles, authors, or subjects…" aria-label="Search Open Library" /><Button disabled={loading}>{loading ? 'Searching…' : 'Search books'}</Button></form>
      {error && <p className="form-error" role="alert">{error}</p>}
      {results.length > 0 && <div className="book-grid discovery-grid">{results.map((book) => <article key={book.id} className="book-card"><div className="cover-wrap">{book.cover ? <img src={book.cover} alt={`Cover of ${book.title}`} loading="lazy" /> : <span className="cover-placeholder">Open Library</span>}</div><div className="book-card-body"><span className="eyebrow">PUBLIC DISCOVERY</span><h3 className="book-title">{book.title}</h3><p className="book-author">{book.author}</p><span className="muted">{book.year || 'Publication year not listed'}</span></div></article>)}</div>}
      {!results.length && !loading && <p className="muted">Results are public discovery only and are not part of the shop catalogue.</p>}
    </section>
  </div>;
}

function BookDetails({ books, favorites, toggleFavorite }) {
  const [purchaseMessage, setPurchaseMessage] = useState('');
  const { id } = useParams();
  const book = books.find((item) => item.id === id && !item.archived);
  if (!book) return <section className="card center-state"><h2>We couldn't find that book.</h2><Link className="button" to="/books">Back to books</Link></section>;
  return <section className="detail-layout">
    <div className="detail-cover">{book.cover ? <img src={book.cover} alt={`Cover of ${book.title}`} /> : <span className="cover-placeholder">A good story awaits</span>}</div>
    <div className="detail-copy">
      <span className="eyebrow">{book.category}</span>
      <h1>{book.title}</h1>
      <p className="detail-author">by {book.author}</p>
      <p>{book.description || 'A lovely story waiting to be discovered.'}</p>
      <div className="detail-price">${Number(book.price).toFixed(2)}</div>
      <p className={book.stock ? 'stock-in' : 'stock-out'}>{book.stock ? `${book.stock} in stock` : 'Currently out of stock'}</p>
      <div className="detail-buy">
        <Button disabled={book.stock === 0} onClick={() => setPurchaseMessage('This is a demo. Checkout is not enabled, so no purchase was made.')}>
          Buy for ${Number(book.price).toFixed(2)}
        </Button>
        <span className="muted small-note">Demo only — no purchase will be made.</span>
      </div>
      {purchaseMessage && <p className="form-success" role="status">{purchaseMessage}</p>}
      <Button className="button-outline" onClick={() => toggleFavorite(book.id)}>{favorites.includes(book.id) ? '♥ Saved to favorites' : '♡ Add to favorites'}</Button>
    </div>
  </section>;
}

function Favorites({ books, favorites, toggleFavorite }) {
  const saved = books.filter((book) => favorites.includes(book.id) && !book.archived);
  return <div className="content-page"><div className="page-heading"><div><span className="eyebrow">YOUR PERSONAL SHELF</span><h1>Favorites</h1><p>Keep the stories you want to come back to close.</p></div></div>{saved.length ? <div className="book-grid">{saved.map((book) => <BookCard key={book.id} book={book} favorite onFavorite={toggleFavorite} />)}</div> : <Empty title="Your shelf is waiting">Tap the heart on a book to save it here. <Link to="/books">Browse books</Link></Empty>}</div>;
}

function Account() {
  const { user } = useAuth();
  const [saved, setSaved] = useLocalState(`little-bookshop-profile-${user.email}`, { name: user.name, email: user.email });
  const [message, setMessage] = useState('');
  function submit(event) { event.preventDefault(); setMessage('Your demo profile was saved in this browser.'); }
  return <div className="content-page narrow-page"><div className="page-heading"><div><span className="eyebrow">YOUR LITTLE CORNER</span><h1>Account</h1><p>Update your customer profile.</p></div></div><form className="card form-stack" onSubmit={submit}><label>Your name<input required value={saved.name} onChange={(e) => setSaved({ ...saved, name: e.target.value })} /></label><label>Email address<input type="email" disabled value={saved.email} /></label><p className="muted">Role: customer</p>{message && <p className="form-success" role="status">{message}</p>}<Button>Save profile</Button></form></div>;
}

function AdminDashboard({ books, categories }) {
  const active = books.filter((book) => !book.archived);
  const low = active.filter((book) => book.stock < 5);
  return <div className="content-page"><div className="page-heading"><div><span className="eyebrow">SHOPKEEPER'S DESK</span><h1>Good morning, bookkeeper.</h1><p>A quick look at your little shop.</p></div><Link className="button" to="/admin/books">Manage books <span>→</span></Link></div>
    <div className="stat-grid"><div className="stat-card"><span>Active books</span><strong>{active.length}</strong><small>on the shop shelves</small></div><div className="stat-card"><span>Categories</span><strong>{categories.length}</strong><small>ways to explore</small></div><div className="stat-card"><span>Low stock</span><strong>{low.length}</strong><small>fewer than 5 copies</small></div><div className="stat-card"><span>Archived</span><strong>{books.filter((book) => book.archived).length}</strong><small>not visible to customers</small></div></div>
    <section className="card table-card"><div className="section-heading"><div><span className="eyebrow">NEEDS A LOOK</span><h2>Low-stock books</h2></div><Link className="text-link" to="/admin/inventory">Go to inventory →</Link></div>
      {low.length ? <table><thead><tr><th>Title</th><th>Category</th><th>On hand</th></tr></thead><tbody>{low.map((book) => <tr key={book.id}><td>{book.title}</td><td>{book.category}</td><td><span className={book.stock === 0 ? 'stock-out' : 'stock-in'}>{book.stock}</span></td></tr>)}</tbody></table> : <p className="muted">Everything has at least five copies on hand.</p>}</section>
  </div>;
}

const blankBook = { title: '', author: '', category: '', price: '', stock: '', description: '', cover: '' };
function ManageBooks({ books, setBooks, categories }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankBook);
  const [error, setError] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const visible = books.filter((book) => showArchived || !book.archived);
  function start(book) { setEditing(book?.id || 'new'); setForm(book ? { ...book, price: String(book.price), stock: String(book.stock) } : { ...blankBook, category: categories[0] || '' }); setError(''); }
  function submit(event) {
    event.preventDefault(); setError('');
    const price = Number(form.price); const stock = Number(form.stock);
    if (!form.title.trim() || !form.author.trim() || !form.category || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) { setError('Add a title, author, category, valid non-negative price, and whole-number stock.'); return; }
    const book = { ...form, title: form.title.trim(), author: form.author.trim(), price, stock, id: editing === 'new' ? `book-${Date.now()}` : editing, archived: false };
    try { setBooks((current) => editing === 'new' ? [...current, book] : current.map((item) => item.id === editing ? book : item)); setEditing(null); }
    catch (issue) { setError(issue.message); }
  }
  function archive(book) { if (window.confirm(`${book.archived ? 'Restore' : 'Archive'} “${book.title}”?`)) setBooks((current) => current.map((item) => item.id === book.id ? { ...item, archived: !item.archived } : item)); }
  return <div className="content-page"><div className="page-heading"><div><span className="eyebrow">CATALOGUE</span><h1>Manage books</h1><p>Add, update, and archive shop catalogue records.</p></div><Button onClick={() => start()}>＋ Add a book</Button></div>
    <label className="toggle-label"><input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Show archived books</label>
    {editing && <form className="card edit-form" onSubmit={submit}><div className="section-heading"><h2>{editing === 'new' ? 'Add a book' : 'Update book'}</h2><button type="button" className="icon-button" onClick={() => setEditing(null)} aria-label="Close">×</button></div>
      <div className="form-grid"><label>Title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label><label>Author<input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></label>
        <label>Category<select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="">Choose category</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Price ($)<input type="number" min="0" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
        <label>Stock<input type="number" min="0" step="1" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></label><label>Cover image URL<input type="url" value={form.cover} onChange={(e) => setForm({ ...form, cover: e.target.value })} /></label>
        <label className="full-field">Description<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label></div>
      {error && <p className="form-error" role="alert">{error}</p>}<Button>Save book</Button></form>}
    {visible.length ? <div className="card table-card"><table><thead><tr><th>Book</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>{visible.map((book) => <tr key={book.id} className={book.archived ? 'archived-row' : ''}><td><strong>{book.title}</strong><small>{book.author}</small></td><td>{book.category}</td><td>${Number(book.price).toFixed(2)}</td><td>{book.stock}</td><td>{book.archived ? 'Archived' : 'Active'}</td><td className="actions-cell"><button className="table-action" onClick={() => start(book)}>Edit</button><button className="table-action" onClick={() => archive(book)}>{book.archived ? 'Restore' : 'Archive'}</button></td></tr>)}</tbody></table></div> : <Empty title="No books in this view">Add a book to start filling the shelves.</Empty>}
  </div>;
}

function ManageCategories({ categories, setCategories, books }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  function add(event) {
    event.preventDefault(); const trimmed = name.trim();
    if (!trimmed) { setError('Enter a category name.'); return; }
    if (categories.some((item) => item.toLowerCase() === trimmed.toLowerCase())) { setError('That category already exists.'); return; }
    try { setCategories((current) => [...current, trimmed]); setName(''); setError(''); } catch (issue) { setError(issue.message); }
  }
  function remove(category) {
    if (books.some((book) => !book.archived && book.category === category)) { setError('Move active books to another category before removing this one.'); return; }
    if (window.confirm(`Remove “${category}”?`)) setCategories((current) => current.filter((item) => item !== category));
  }
  return <div className="content-page narrow-page"><div className="page-heading"><div><span className="eyebrow">ORGANIZE THE SHELVES</span><h1>Manage categories</h1><p>Keep browsing tidy by grouping books.</p></div></div><form className="search-form category-form" onSubmit={add}><input aria-label="New category name" placeholder="e.g. Poetry" value={name} onChange={(e) => setName(e.target.value)} /><Button>Add category</Button></form>{error && <p className="form-error" role="alert">{error}</p>}
    <div className="card category-list">{categories.map((category) => <div className="category-row" key={category}><div><span className="category-dot" /><strong>{category}</strong><span className="muted">{books.filter((book) => !book.archived && book.category === category).length} books</span></div><button className="table-action" onClick={() => remove(category)}>Remove</button></div>)}</div></div>;
}

function Inventory({ books, setBooks }) {
  const [filter, setFilter] = useState('');
  const visible = books.filter((book) => !book.archived && book.title.toLowerCase().includes(filter.toLowerCase()));
  function changeStock(id, value) {
    if (value === '' || !Number.isInteger(Number(value)) || Number(value) < 0) return;
    setBooks((current) => current.map((book) => book.id === id ? { ...book, stock: Number(value) } : book));
  }
  return <div className="content-page"><div className="page-heading"><div><span className="eyebrow">THE BACK ROOM</span><h1>Inventory</h1><p>Keep an eye on how many copies are on hand.</p></div></div><div className="filter-bar"><input aria-label="Filter inventory" placeholder="Filter by book title…" value={filter} onChange={(e) => setFilter(e.target.value)} /></div>
    {visible.length ? <div className="card table-card"><table><thead><tr><th>Book</th><th>Category</th><th>Copies on hand</th><th>Status</th></tr></thead><tbody>{visible.map((book) => <tr key={book.id}><td><strong>{book.title}</strong><small>{book.author}</small></td><td>{book.category}</td><td><input className="stock-input" type="number" min="0" step="1" aria-label={`Stock for ${book.title}`} value={book.stock} onChange={(e) => changeStock(book.id, e.target.value)} /></td><td><span className={book.stock === 0 ? 'stock-out' : book.stock < 5 ? 'stock-low' : 'stock-in'}>{book.stock === 0 ? 'Out of stock' : book.stock < 5 ? 'Running low' : 'In stock'}</span></td></tr>)}</tbody></table></div> : <Empty title="Nothing to count">No active books match this search.</Empty>}
  </div>;
}

function Protected({ role, children }) { return <RoleRoute role={role}>{children}</RoleRoute>; }

export default function App() {
  const [books, setBooks] = useLocalState('little-bookshop-books', initialBooks);
  const [categories, setCategories] = useLocalState('little-bookshop-categories', initialCategories);
  const { user } = useAuth();
  const favoriteKey = user?.role === 'customer' ? `little-bookshop-favorites-${user.email}` : null;
  const [favorites, setFavorites] = useState([]);
  useEffect(() => { setFavorites(favoriteKey ? readStored(favoriteKey, []) : []); }, [favoriteKey]);
  function toggleFavorite(id) {
    if (!favoriteKey) return;
    const updated = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
    saveStored(favoriteKey, updated); setFavorites(updated);
  }
  const activeBooks = useMemo(() => books.filter((book) => !book.archived), [books]);
  return <Routes><Route element={<Layout />}>
    <Route path="/" element={<Home books={activeBooks} />} />
    <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/books'} replace /> : <Login />} />
    <Route path="/signup" element={user ? <Navigate to="/books" replace /> : <SignUp />} />
    <Route path="/forgot-password" element={<ForgotPassword />} /><Route path="/reset-password" element={<ResetPassword />} />
    <Route path="/books" element={<Protected role="customer"><CustomerBooks books={activeBooks} favorites={favorites} toggleFavorite={toggleFavorite} /></Protected>} />
    <Route path="/books/:id" element={<Protected role="customer"><BookDetails books={activeBooks} favorites={favorites} toggleFavorite={toggleFavorite} /></Protected>} />
    <Route path="/favorites" element={<Protected role="customer"><Favorites books={activeBooks} favorites={favorites} toggleFavorite={toggleFavorite} /></Protected>} />
    <Route path="/account" element={<Protected role="customer"><Account /></Protected>} />
    <Route path="/admin" element={<Protected role="admin"><AdminDashboard books={books} categories={categories} /></Protected>} />
    <Route path="/admin/books" element={<Protected role="admin"><ManageBooks books={books} setBooks={setBooks} categories={categories} /></Protected>} />
    <Route path="/admin/categories" element={<Protected role="admin"><ManageCategories categories={categories} setCategories={setCategories} books={books} /></Protected>} />
    <Route path="/admin/inventory" element={<Protected role="admin"><Inventory books={books} setBooks={setBooks} /></Protected>} />
    <Route path="*" element={<section className="card center-state"><h2>Page not found</h2><Link className="button" to="/">Return home</Link></section>} />
  </Route></Routes>;
}
