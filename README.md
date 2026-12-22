<div align="center">

# 🎓 CampusConnect

### Buy. Rent. Recover. All in one campus platform.

A full-stack web application that brings a student marketplace, rental hub, and lost & found system under one secure login.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)

[Screenshots](#-screenshots) • [Features](#-features) • [Architecture](#-architecture) • [Security](#-security) • [Quick Start](#-quick-start)

</div>

---

## 💡 The Problem

Students buy, sell, rent, and report lost items through scattered chat groups and social media. Posts get buried and there is little moderation.

**CampusConnect** replaces that with one organized, searchable, and admin-moderated platform.

## ⚡ Highlights

| | |
|---|---|
| 🧩 **Full stack** | Responsive frontend, PHP JSON APIs, relational MySQL database |
| 🔐 **Secure by design** | bcrypt hashing, PDO prepared statements, session authentication |
| 👥 **Role-based access** | Separate student and admin experiences, enforced on the server |
| 🛠️ **Real admin panel** | Platform statistics, user management, and content moderation |
| 🎨 **Polished UI** | Glassmorphism, dark mode, skeleton loaders, toast notifications |

## 📸 Screenshots

<img width="100%" alt="CampusConnect screenshot 1" src="https://github.com/user-attachments/assets/e2189ce3-5998-441c-9259-28b9aa188f64" />

<img width="100%" alt="CampusConnect screenshot 2" src="https://github.com/user-attachments/assets/5d60a4c4-6972-4892-b75d-6c2e55ed0178" />

## ✨ Features

### For Students

- 🛒 **Marketplace:** create, browse, and remove your own listings.
- 🔄 **Rental Hub:** list resources, browse rentals, and handle bookings.
- 🔍 **Lost & Found:** report lost or found items and search existing reports.
- 👤 **Personal space:** dashboard, profile management, wishlist and cart-style interactions.
- 💬 **Support:** contact form and FAQs.

### For Administrators

- 📊 **Dashboard:** totals for users, listings, open reports, and messages, plus recent activity.
- 👥 **User control:** search, suspend, reactivate, promote, demote, and delete accounts.
- 🧹 **Moderation:** remove inappropriate marketplace, rental, and lost & found posts.
- 📨 **Inbox:** read and delete contact form submissions.

## 🏗 Architecture

```mermaid
flowchart LR
    U([Student / Admin]) --> F[Frontend<br/>HTML · CSS · JS]
    F -->|JSON requests| A[PHP API Layer<br/>Auth · CRUD]
    A -->|PDO| D[(MySQL)]
```

## 🔐 Security

| Risk | Protection |
|---|---|
| Stolen passwords | Stored as bcrypt hashes, never as plain text |
| SQL injection | PDO prepared statements |
| Unauthenticated access | PHP session checks |
| Privilege escalation | `require_admin()` verifies `is_admin = 1` on admin endpoints |

## 🚀 Quick Start

**You need:** XAMPP (Apache, PHP, MySQL), Git, and a browser.

1. Clone into your XAMPP web root:

   ```bash
   cd C:\xampp\htdocs
   git clone https://github.com/YOUR-USERNAME/CampusConnect.git
   ```

2. Start **Apache** and **MySQL** from the XAMPP Control Panel.
3. Open `http://localhost/phpmyadmin`, create a database named `campusconnect`, and import `database/schema.sql`.
4. Check the connection settings in `php/config.php`:

   ```php
   $host = "localhost";
   $dbname = "campusconnect";
   $username = "root";
   $password = "";
   ```

5. Visit `http://localhost/CampusConnect/`.

### 🔑 Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@campusconnect.edu` | `Password123` |
| Student | `aarav.sharma@campus.edu` | `Password123` |

> ⚠️ For local demonstration only. Change or remove these before any deployment, and never commit real credentials.

<details>
<summary><b>📁 Project Structure</b></summary>

```text
CampusConnect/
├── *.html              # Home, auth, dashboard, modules, admin
├── css/style.css
├── js/                 # main, marketplace, rental, lostfound, admin
├── php/
│   ├── config.php
│   └── api/            # register, login, logout, module APIs
│       └── admin/      # stats, users, messages
├── database/schema.sql
└── README.md
```

</details>

<details>
<summary><b>🧪 Test Checklist</b></summary>

- **Functional:** registration, login/logout, marketplace, rentals, lost & found, profile, contact form, admin actions.
- **Security:** authentication, admin authorization, session validation, SQL injection, password hashing, unauthorized API access.

</details>

## 🗺 Roadmap

- [ ] Student-to-student messaging and real-time notifications
- [ ] Image uploads with cloud storage
- [ ] Ratings, reviews, and advanced search
- [ ] Two-factor authentication
- [ ] PWA support and cloud deployment

## 👩‍💻 Author

**Prithiga-tech**
Full Stack Web Development academic project, 2025–2026

---

<div align="center">

📚 Developed for educational purposes. Feel free to study and modify it for learning.

⭐ **If you found this project useful, consider giving it a star!**

</div>
