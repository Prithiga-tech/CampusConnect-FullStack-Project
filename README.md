# CampusConnect — Student Marketplace & Lost & Found Management System

> A centralized digital platform designed to connect students through a secure marketplace, rental hub, and lost & found management system.

CampusConnect is a full-stack web application developed as a college project to provide students with a single platform for buying and selling items, renting resources, reporting lost and found items, managing profiles, and communicating with administrators.

The system combines a responsive frontend with a PHP backend and MySQL database, providing secure authentication, role-based access control, CRUD operations, and an administrator dashboard.

---

## Project Overview

Students often rely on informal groups and social media platforms to buy, sell, rent, or report lost items within their campus community. This can make information difficult to organize and manage.

CampusConnect addresses this problem by providing a centralized platform where students can:

* Buy and sell items
* List and request rental items
* Report and search for lost and found items
* Manage their profiles
* Contact administrators
* Securely register and log in
* Access services through a personalized dashboard
* Allow administrators to moderate platform activity

---

## Screenshots

<img width="1892" height="911" alt="image" src="https://github.com/user-attachments/assets/e2189ce3-5998-441c-9259-28b9aa188f64" />

<img width="1883" height="905" alt="image" src="https://github.com/user-attachments/assets/5d60a4c4-6972-4892-b75d-6c2e55ed0178" />

## Key Features

### Student Features

* Student registration and login
* Secure password hashing using bcrypt
* Session-based authentication
* Personalized dashboard
* Marketplace for buying and selling
* Rental Hub for rental listings and bookings
* Lost & Found reporting system
* User profile management
* Contact form and FAQs
* Wishlist and cart-style interactions
* Dark mode
* Responsive design
* Toast notifications
* Loading skeletons
* Scroll reveal animations
* Ripple button effects

### Marketplace

Students can:

* Create marketplace listings
* View available products
* Browse items
* Manage their listings
* Remove their own listings
* Interact with marketplace items

### Rental Hub

The Rental Hub allows students to:

* Create rental listings
* Browse available rental resources
* View rental information
* Manage rental listings
* Handle rental bookings

### Lost & Found

Students can:

* Report lost items
* Report found items
* Browse existing reports
* Search for relevant items
* Manage their submitted reports

---

## Admin Panel

CampusConnect includes a dedicated administrator dashboard for managing the entire platform.

### Dashboard Overview

The admin dashboard provides:

* Total registered users
* Total marketplace listings
* Total rental listings
* Open lost & found reports
* Contact messages
* Recent registrations
* Recent messages

### User Management

Administrators can:

* Search users
* View user information
* Suspend accounts
* Reactivate accounts
* Promote users to administrators
* Demote administrators
* Delete user accounts

### Content Moderation

Administrators can manage:

* Marketplace listings
* Rental listings
* Lost & Found reports

Administrators can remove inappropriate or unwanted content from the platform.

### Message Management

Administrators can:

* View contact form submissions
* Mark messages as read
* Delete messages

### Admin Security

Admin API endpoints are protected using server-side role verification.

Access to administrator functionality requires an authenticated admin session with:

```text
is_admin = 1
```

The `require_admin()` function is used to protect administrator API endpoints.

---

## Technology Stack

| Category           | Technologies                |
| ------------------ | --------------------------- |
| Frontend           | HTML5, CSS3, JavaScript     |
| Backend            | PHP                         |
| Database           | MySQL                       |
| Database Access    | PDO                         |
| Authentication     | PHP Sessions                |
| Password Security  | bcrypt                      |
| API                | PHP REST-style JSON APIs    |
| Development Server | XAMPP / PHP Built-in Server |
| Version Control    | Git & GitHub                |
| IDE                | Visual Studio Code          |

---

## System Architecture

```text
┌─────────────────────────────┐
│       Student / Admin       │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│        HTML / CSS / JS      │
│          Frontend UI        │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│         PHP API Layer       │
│   Authentication & CRUD APIs│
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│        MySQL Database       │
│ Users / Listings / Reports  │
│ Rentals / Messages / etc.   │
└─────────────────────────────┘
```

---

## Project Structure

```text
CampusConnect/
│
├── index.html
├── register.html
├── login.html
├── dashboard.html
├── marketplace.html
├── rental.html
├── lostfound.html
├── profile.html
├── contact.html
├── admin.html
│
├── css/
│   └── style.css
│
├── js/
│   ├── main.js
│   ├── marketplace.js
│   ├── rental.js
│   ├── lostfound.js
│   └── admin.js
│
├── php/
│   ├── config.php
│   │
│   └── api/
│       ├── register.php
│       ├── login.php
│       ├── logout.php
│       ├── marketplace.php
│       ├── rental.php
│       ├── lostfound.php
│       ├── profile.php
│       ├── contact.php
│       │
│       └── admin/
│           ├── stats.php
│           ├── users.php
│           └── messages.php
│
├── database/
│   └── schema.sql
│
└── README.md
```

---

## Database

The application uses MySQL as its relational database.

The database contains tables for:

* Users
* Marketplace items
* Rental items
* Rental bookings
* Lost & Found reports
* Contact messages

The database schema and sample data are provided in:

```text
database/schema.sql
```

The schema also includes an administrator account and sample student accounts for local demonstration.

---

## Security Features

CampusConnect implements several backend security practices.

### Password Security

Passwords are securely hashed using bcrypt instead of being stored as plain text.

### Prepared Statements

PDO prepared statements are used to reduce the risk of SQL injection.

### Session Authentication

User authentication is maintained using PHP sessions.

### Role-Based Access Control

Administrator functionality is restricted using server-side role checks.

### Admin API Protection

Administrator endpoints use:

```php
require_admin()
```

to ensure that only authorized administrators can access sensitive operations.

---

## Local Installation

### Prerequisites

Install the following software:

* XAMPP
* PHP
* MySQL
* Git
* Visual Studio Code
* Web browser

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/CampusConnect.git
```

Move into the project directory:

```bash
cd CampusConnect
```

### 2. Place the Project in XAMPP

Copy the project into:

```text
C:\xampp\htdocs\CampusConnect
```

Start Apache and MySQL from the XAMPP Control Panel.

### 3. Create the Database

Open:

```text
http://localhost/phpmyadmin
```

Create a database named:

```text
campusconnect
```

Import the following file:

```text
database/schema.sql
```

### 4. Configure the Database

Open:

```text
php/config.php
```

Configure the database connection according to your local XAMPP setup.

Example:

```php
$host = "localhost";
$dbname = "campusconnect";
$username = "root";
$password = "";
```

> Never upload real production database passwords, API keys, or other sensitive credentials to GitHub.

### 5. Run the Application

Open your browser and visit:

```text
http://localhost/CampusConnect/
```

The CampusConnect homepage should now load.

---

## Demo Accounts

The database contains sample accounts for local demonstration.

### Administrator Account

```text
Email: admin@campusconnect.edu
Password: Password123
```

### Student Account

```text
Email: aarav.sharma@campus.edu
Password: Password123
```

> These credentials are intended only for local academic demonstration. Change or remove seeded credentials before using the application in a production environment.

---

## Application Modules

| Module       | Description                            |
| ------------ | -------------------------------------- |
| Home         | Introduction and navigation            |
| Registration | Create a student account               |
| Login        | Secure user authentication             |
| Dashboard    | Personalized student dashboard         |
| Marketplace  | Buy and sell items                     |
| Rental Hub   | Rent and manage resources              |
| Lost & Found | Report and search lost/found items     |
| Profile      | Manage user information                |
| Contact      | Contact administrators                 |
| Admin Panel  | Platform administration and moderation |

---

## UI and UX

CampusConnect focuses on providing a modern, responsive, and user-friendly interface.

### UI Features

* Glassmorphism design
* Gradient-based visual elements
* Responsive layouts
* Dark mode
* Smooth scrolling
* Scroll reveal animations
* Toast notifications
* Skeleton loading states
* Ripple button interactions
* Mobile-friendly navigation

---

## Testing

The application can be tested locally using the following areas.

### Functional Testing

* Registration
* Login and logout
* Marketplace CRUD operations
* Rental operations
* Lost & Found operations
* Profile management
* Contact form
* Admin operations

### Security Testing

* Authentication checks
* Admin authorization
* Session validation
* SQL injection prevention
* Password hashing validation
* Unauthorized API access prevention

---

## Future Enhancements

Possible future improvements include:

* Progressive Web App (PWA) support
* Real-time notifications
* Student-to-student messaging
* Email notifications
* Image upload and cloud storage
* Ratings and reviews
* Advanced search and filtering
* Campus-based location support
* Advanced analytics dashboard
* Cloud deployment
* Two-factor authentication

---

## Academic Project

This project was developed as part of a Full Stack Web Development to demonstrate practical knowledge of:

* Frontend development
* Backend development
* Database management
* Authentication and authorization
* REST-style APIs
* CRUD operations
* Web security
* Responsive UI/UX design
* Git and GitHub

---

## Project Information

**Project Name:** CampusConnect — Student Marketplace & Lost & Found Management System

**Project Type:** Full Stack Web Application

**Domain:** Web Application Development

**Frontend:** HTML, CSS, JavaScript

**Backend:** PHP

**Database:** MySQL

**Development Environment:** XAMPP

**Version Control:** Git and GitHub

**Developed By:** Prithiga-tech

**Course:** Full stack development

**Academic Year:** 2025–2026

---

## License

This project is developed for educational and academic purposes.

You are welcome to study and modify the project for learning purposes.

---

## Acknowledgement

This project provided practical experience in designing, developing, testing, and documenting a full-stack web application using frontend technologies, PHP, MySQL, authentication mechanisms, database management, and Git-based version control.
