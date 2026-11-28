import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  return (
    <>
      <header className="topbar">
        <Link className="brand" to="/"> <span className="brand-mark">✳</span> Little Bookshop</Link>
        <nav aria-label="Main navigation">
          <NavLink to="/">Home</NavLink>
          {user?.role === 'customer' && <>
            <NavLink to="/books">Books</NavLink><NavLink to="/favorites">Favorites</NavLink><NavLink to="/account">Account</NavLink>
          </>}
          {user?.role === 'admin' && <>
            <NavLink to="/admin">Dashboard</NavLink><NavLink to="/admin/books">Books</NavLink>
            <NavLink to="/admin/categories">Categories</NavLink><NavLink to="/admin/inventory">Inventory</NavLink>
          </>}
        </nav>
        <div className="nav-actions">
          {user ? <><span className="user-chip">{user.role}</span><button className="button button-quiet" onClick={handleSignOut}>Sign out</button></>
            : <Link className="button button-small" to="/login">Log in</Link>}
        </div>
      </header>
      <main className="page-shell"><Outlet /></main>
      <footer className="footer"><span>Made for curious readers.</span><span>Frontend-only demonstration · No real accounts or orders</span></footer>
    </>
  );
}

export function RoleRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-state"><span className="spinner" /> Checking demo session…</div>;
  if (!user || (user.role !== 'customer' && user.role !== 'admin') || user.role !== role) {
    return <section className="card center-state"><h2>That page is not available</h2><p>You need the correct demo role to view this page.</p><Link className="button" to="/login">Go to shared login</Link></section>;
  }
  return children;
}
