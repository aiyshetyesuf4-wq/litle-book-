const USERS_KEY = 'little-bookshop-demo-customers';
const SESSION_KEY = 'little-bookshop-demo-session';
const ADMIN_EMAIL = 'admin@littlebookshop.demo';
const ADMIN_PASSWORD = 'bookshop-demo';
const DEMO_CUSTOMER_EMAIL = 'jane@littlebookshop.demo';

function getCustomers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || JSON.stringify([DEMO_CUSTOMER_EMAIL]));
  } catch {
    return [];
  }
}

export const authService = {
  getSession() {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      if (session?.role === 'customer' || session?.role === 'admin') return session;
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
    return null;
  },

  async signIn(email, password) {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const session = { email: ADMIN_EMAIL, role: 'admin', name: 'Bookshop Admin' };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    }
    if (getCustomers().includes(normalizedEmail) && password.trim()) {
      const session = { email: normalizedEmail, role: 'customer', name: normalizedEmail.split('@')[0] };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    }
    throw new Error('We could not find that demo account. Check the email and try again.');
  },

  async signUp(name, email, password) {
    const normalizedEmail = email.trim().toLowerCase();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || password.length < 6) {
      throw new Error('Enter your name, a valid email, and a password of at least 6 characters.');
    }
    if (normalizedEmail === ADMIN_EMAIL || getCustomers().includes(normalizedEmail)) {
      throw new Error('An account with that email already exists.');
    }
    const customers = [...getCustomers(), normalizedEmail];
    localStorage.setItem(USERS_KEY, JSON.stringify(customers));
    const session = { email: normalizedEmail, role: 'customer', name: name.trim() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  },

  async signOut() {
    localStorage.removeItem(SESSION_KEY);
  },

  async requestPasswordReset(email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new Error('Enter a valid email address.');
    }
    return 'This frontend demo does not send reset emails. No account password is stored.';
  },

  async resetPassword(password, confirmation) {
    if (password.length < 6 || password !== confirmation) {
      throw new Error('Use at least 6 characters and make sure both passwords match.');
    }
    return 'Password reset is a visual demo only; no password was changed.';
  },
};
