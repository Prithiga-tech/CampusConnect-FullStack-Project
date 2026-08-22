# CampusConnect — Student Marketplace & Lost & Found Management System

A full-stack student platform built with HTML, CSS, JavaScript, PHP, and MySQL.

## Features
- Home, Registration, Login, Dashboard, Marketplace, Rental Hub, Lost & Found, Profile, Contact, and **Admin Panel** pages
- Secure PHP backend: password hashing (bcrypt), PDO prepared statements, session-based auth, CRUD APIs, role-based admin checks
- MySQL schema for users (with `is_admin`/`status`), marketplace items, rental items & bookings, lost & found reports, and contact messages
- Responsive, animated UI: glassmorphism, gradients, scroll reveals, dark mode, toasts, skeleton loaders, ripple buttons

### Admin Panel (`admin.html`)
- **Overview** — live counts (users, listings, rentals, open reports, messages) plus recent sign-ups and recent messages
- **Users** — search, suspend/reactivate accounts, promote/demote admins, delete users
- **Marketplace / Rental Hub / Lost & Found** — view and remove any listing or report site-wide (moderation)
- **Messages** — view contact form submissions, mark as read, delete
- Access is gated server-side by `require_admin()` in every `php/api/admin/*.php` endpoint — visiting `admin.html` without an admin session shows an access-denied screen, not the data
- Logging in with an admin account (`is_admin = 1`) redirects straight to `admin.html`; a shield icon also appears in the student dashboard nav/sidebar for admin accounts

## Project Structure
```
campusconnect/
├── index.html            Home page
├── register.html         Student registration
├── login.html             Login
├── dashboard.html         Student dashboard
├── marketplace.html       Buy/sell marketplace
├── rental.html            Rental hub
├── lostfound.html         Lost & found board
├── profile.html           User profile
├── contact.html           Contact + FAQs
├── admin.html             Admin dashboard (overview, users, moderation, messages)
├── css/style.css          Shared design system
├── js/main.js             Shared UI behavior (nav, dark mode, toasts, reveals...)
├── js/marketplace.js      Marketplace page logic
├── js/rental.js           Rental hub page logic
├── js/lostfound.js        Lost & found page logic
├── js/admin.js            Admin dashboard logic
├── php/config.php         DB connection + session/helpers (incl. require_admin)
├── php/api/*.php          register, login, logout, marketplace, rental, lostfound, profile, contact
├── php/api/admin/*.php    stats, users, messages (admin-only endpoints)
└── database/schema.sql    MySQL schema + seed data (incl. 1 admin account)
```

## Local Setup

1. **Database** — Import the schema:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
2. **Configure credentials** — Edit `php/config.php` with your MySQL host/user/password.
3. **Run a PHP server** from the project root:
   ```bash
   php -S localhost:8000
   ```
4. Open `http://localhost:8000/index.html` in your browser.

> The frontend pages call the PHP APIs at `/php/api/...`. Without a running PHP + MySQL backend, every page still works using built-in demo data so you can explore the UI immediately — actions like listing an item or logging in will show a friendly notice and fall back to local demo behavior.

## Notes for Demonstrations
- `schema.sql` now seeds 5 student rows per table plus 1 admin account. All seeded users share the password **Password123**.
- **Admin login:** `admin@campusconnect.edu` / `Password123` → redirects straight to `admin.html`.
- **Student login:** e.g. `aarav.sharma@campus.edu` / `Password123` → redirects to `dashboard.html`.
- All API endpoints return JSON and use prepared statements to prevent SQL injection.
- Dark mode, wishlist, and cart-style interactions are stored in memory/localStorage only, per the assignment's client-side scope.
#
