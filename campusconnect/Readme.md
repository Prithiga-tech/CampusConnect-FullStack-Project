# CampusConnect

### Full-Stack Student Marketplace & Lost & Found Management System

CampusConnect is a web application designed to connect students through a single platform where they can buy and sell products, rent resources, and report lost or found belongings.

## Features

- Student registration and secure login.
- Student dashboard and profile management.
- Buy and sell items through the marketplace.
- Browse rental items and manage bookings.
- Report and search for lost and found items.
- Admin dashboard for managing users and content.
- Responsive design with dark mode.

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** PHP
- **Database:** MySQL
- **Security:** bcrypt password hashing, PDO prepared statements, and session-based authentication.

## Project Structure

- `index.html` – Home page
- `register.html` and `login.html` – Authentication
- `dashboard.html` – Student dashboard
- `marketplace.html` – Buy and sell items
- `rental.html` – Rental services
- `lostfound.html` – Lost and found reports
- `profile.html` – Student profile
- `contact.html` – Contact page
- `admin.html` – Admin dashboard
- `css/` – Stylesheets
- `js/` – JavaScript functionality
- `php/` – Backend APIs and configuration
- `database/` – MySQL database schema

## Installation

1. Clone the repository:

   ```bash
   git clone YOUR_REPOSITORY_URL
   cd CampusConnect
   ```

2. Import `database/schema.sql` into MySQL.

3. Configure your database credentials in `php/config.php`.

4. Start the PHP server:

   ```bash
   php -S localhost:8000
   ```

5. Open `http://localhost:8000/index.html` in your browser.

## Demo Login

- **Admin:** admin@campusconnect.edu
- **Student:** aarav.sharma@campus.edu
- **Password:** Password123

## Author

Developed as a full-stack web development project.

---

**CampusConnect – Connecting Students, Resources, and Opportunities.**
