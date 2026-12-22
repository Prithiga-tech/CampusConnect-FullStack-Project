<div align="center">

<img src="assests/banner.svg" width="100%" alt="CampusConnect: the campus noticeboard, rebuilt for the web">

### A calculator to sell. A camera to borrow. An ID card gone missing.<br>One board for all of it.

![HTML5](https://img.shields.io/badge/HTML5-1f2a44?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1f2a44?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-1f2a44?style=flat-square&logo=javascript&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-1f2a44?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-1f2a44?style=flat-square&logo=mysql&logoColor=white)

**[The Board](#the-board)** ・ **[Walkthrough](#walk-past-the-board)** ・ **[Snapshots](#snapshots)** ・ **[Under the Cork](#under-the-cork)** ・ **[Pin It Locally](#pin-it-locally)**

</div>

---

## The notice that got buried

Campus deals and lost-item alerts often live in chat groups and social feeds, where they are hard to organize and manage. **CampusConnect** gives each one a proper place: a full-stack web app where students list, rent and report, and administrators keep the board clean.

## The Board

<table>
<tr>
<td width="33%" valign="top">

### 🟨 For Sale
**Marketplace**

Create a listing, browse what others posted, and remove your own when you are done.

</td>
<td width="33%" valign="top">

### 🟩 For Rent
**Rental Hub**

List a resource, browse rentals, view details and handle bookings.

</td>
<td width="33%" valign="top">

### 🟥 Lost or Found
**Reports**

Report an item, search existing reports and manage your own.

</td>
</tr>
</table>

**Also on the board:** personal dashboard, profile, wishlist and cart-style interactions, contact form and FAQs.

## Walk past the board

```mermaid
flowchart LR
    R([Register]) --> L([Log in]) --> D[Dashboard]
    D --> M[Sell or browse]
    D --> H[List or book a rental]
    D --> F[Report or search items]
    M & H & F -.-> A{{Admin moderation}}
```

### The board keeper

| Keeper's job | What the admin can do |
|---|---|
| 📊 Read the room | See totals for users, listings, open reports and messages, plus recent registrations and messages |
| 👥 Manage members | Search, suspend, reactivate, promote, demote, delete |
| 🧹 Take notices down | Remove marketplace, rental, and lost & found content |
| 📨 Empty the inbox | View, mark as read, delete contact messages |

## Snapshots

<div align="center">

<img src="https://github.com/user-attachments/assets/e2189ce3-5998-441c-9259-28b9aa188f64" width="92%" alt="CampusConnect interface, view one">

<sub>📌 Snapshot 01</sub>

<img src="https://github.com/user-attachments/assets/5d60a4c4-6972-4892-b75d-6c2e55ed0178" width="92%" alt="CampusConnect interface, view two">

<sub>📌 Snapshot 02</sub>

<img width="1896" height="862" alt="image" src="https://github.com/user-attachments/assets/f160e98b-3fec-4eac-86b7-11c5692d7495" />

<img width="1907" height="866" alt="image" src="https://github.com/user-attachments/assets/c58a3d30-4fff-41e1-8584-ee60f3fb47ec" />

<img width="1891" height="860" alt="image" src="https://github.com/user-attachments/assets/205ef7de-1abf-4a31-9ebd-291cb42bde54" />

<img width="947" height="712" alt="image" src="https://github.com/user-attachments/assets/dadea306-cf87-4030-9c0d-e9ff309432ec" />

</div>

**The look:** glassmorphism and gradients, dark mode, responsive and mobile-friendly layouts, scroll reveals, skeleton loaders, toasts and ripple buttons.

## Under the Cork

```mermaid
flowchart TB
    subgraph Browser
      UI[HTML · CSS · JavaScript]
    end
    subgraph Server
      API[PHP JSON APIs]
      G[Session check<br/>require_admin]
    end
    DB[(MySQL<br/>users · items · rentals<br/>bookings · reports · messages)]
    UI <--> API
    API --- G
    API <-->|PDO| DB
```

### Locks on the glass case

- **Passwords** are hashed with bcrypt.
- **Queries** use PDO prepared statements to reduce SQL injection risk.
- **Sessions** keep users authenticated.
- **Admin endpoints** call `require_admin()`, which requires `is_admin = 1`.

<details>
<summary><b>🗂 Open the filing cabinet (project structure)</b></summary>

```text
CampusConnect/
├── index · register · login · dashboard (.html)
├── marketplace · rental · lostfound (.html)
├── profile · contact · admin (.html)
├── css/style.css
├── js/        main · marketplace · rental · lostfound · admin
├── php/
│   ├── config.php
│   └── api/   register · login · logout · marketplace
│       │      rental · lostfound · profile · contact
│       └── admin/  stats · users · messages
└── database/schema.sql
```

</details>

## Pin It Locally

**Bring:** XAMPP (Apache, PHP, MySQL), Git and a browser.

```bash
cd C:\xampp\htdocs
git clone https://github.com/YOUR-USERNAME/CampusConnect.git
```

1. Start **Apache** and **MySQL** in XAMPP.
2. In `http://localhost/phpmyadmin`, create the `campusconnect` database and import `database/schema.sql`.
3. Set your database credentials in `php/config.php` (XAMPP default: user `root`, empty password).
4. Open `http://localhost/CampusConnect/`.

| Demo role | Email | Password |
|---|---|---|
| Admin | `admin@campusconnect.edu` | `Password123` |
| Student | `aarav.sharma@campus.edu` | `Password123` |

> [!WARNING]
> Demo accounts are for local academic use only. Change or remove them before any deployment.

<details>
<summary><b>🧪 Inspection checklist (areas to test)</b></summary>

- **Functional:** registration, login and logout, marketplace, rentals, lost & found, profile, contact, admin operations.
- **Security:** authentication, admin authorization, session validation, SQL injection, password hashing, unauthorized API access.

</details>

## Coming soon to the board

*Planned, not yet built.*

| Next conversations | Richer listings | Stronger foundations |
|---|---|---|
| Student messaging | Image upload and cloud storage | Two-factor authentication |
| Real-time notifications | Ratings and reviews | PWA support |
| Email notifications | Advanced search and filters | Cloud deployment |
| Campus location support | | Advanced analytics |

---

<div align="center">

### 📌 Every item has a story. Give it somewhere to be found.

Built by **Prithiga-tech** for Full Stack Development, 2025–2026<br>
<sub>For educational use. Study it, adapt it, learn from it. A ⭐ is always welcome.</sub>

</div>
