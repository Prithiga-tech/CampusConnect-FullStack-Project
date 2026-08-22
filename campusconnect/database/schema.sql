-- ============================================================
-- CampusConnect Database Schema
-- ============================================================
CREATE DATABASE IF NOT EXISTS campusconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campusconnect;

-- ------------------------------------------------------------
-- Users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    full_name       VARCHAR(120)  NOT NULL,
    email           VARCHAR(150)  NOT NULL UNIQUE,
    password_hash   VARCHAR(255)  NOT NULL,
    student_id      VARCHAR(50)   DEFAULT NULL,
    department      VARCHAR(100)  DEFAULT NULL,
    phone           VARCHAR(20)   DEFAULT NULL,
    profile_image   VARCHAR(255)  DEFAULT NULL,
    bio             TEXT          DEFAULT NULL,
    is_admin        TINYINT(1)    NOT NULL DEFAULT 0,
    status          ENUM('Active','Suspended') NOT NULL DEFAULT 'Active',
    created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Marketplace items
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS marketplace_items (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    title           VARCHAR(150) NOT NULL,
    description     TEXT,
    category        VARCHAR(60)  NOT NULL,
    price           DECIMAL(10,2) NOT NULL DEFAULT 0,
    condition_type  ENUM('New','Like New','Good','Fair','Used') DEFAULT 'Good',
    image_url       VARCHAR(255) DEFAULT NULL,
    status          ENUM('Available','Sold','Reserved') DEFAULT 'Available',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Rental items
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rental_items (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    title           VARCHAR(150) NOT NULL,
    description     TEXT,
    category        VARCHAR(60) NOT NULL,
    rate_per_day    DECIMAL(10,2) NOT NULL DEFAULT 0,
    image_url       VARCHAR(255) DEFAULT NULL,
    availability    ENUM('Available','Rented','Unavailable') DEFAULT 'Available',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Rental bookings
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rental_bookings (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    rental_item_id  INT NOT NULL,
    renter_id       INT NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    total_cost      DECIMAL(10,2) NOT NULL DEFAULT 0,
    status          ENUM('Active','Returned','Cancelled') DEFAULT 'Active',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rental_item_id) REFERENCES rental_items(id) ON DELETE CASCADE,
    FOREIGN KEY (renter_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Lost & Found items
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lost_found_items (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    type            ENUM('Lost','Found') NOT NULL,
    title           VARCHAR(150) NOT NULL,
    description     TEXT,
    category        VARCHAR(60) NOT NULL,
    location         VARCHAR(150) DEFAULT NULL,
    date_occurred   DATE DEFAULT NULL,
    image_url       VARCHAR(255) DEFAULT NULL,
    status          ENUM('Open','Resolved') DEFAULT 'Open',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Contact messages
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(120) NOT NULL,
    email           VARCHAR(150) NOT NULL,
    subject         VARCHAR(200) DEFAULT NULL,
    message         TEXT NOT NULL,
    status          ENUM('New','Read') NOT NULL DEFAULT 'New',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Sample seed data (5 rows per table, for demo purposes)
-- All seeded users share the password: Password123
-- (hash below is a real bcrypt hash, so login actually works)
-- ------------------------------------------------------------

INSERT INTO users (id, full_name, email, password_hash, student_id, department, phone, bio, is_admin, status) VALUES
(1, 'Aarav Sharma',  'aarav.sharma@campus.edu',  '$2b$10$2bPo7dPh59ZKH27GTsEHMOiyrIX3gegcZ1S5z8L/bO5By0zVKpLWm', 'CS2023001', 'Computer Science',        '+1 555 010 1111', 'Third-year CS student, always up for trading textbooks.', 0, 'Active'),
(2, 'Diya Patel',    'diya.patel@campus.edu',    '$2b$10$2bPo7dPh59ZKH27GTsEHMOiyrIX3gegcZ1S5z8L/bO5By0zVKpLWm', 'EE2023045', 'Electrical Engineering', '+1 555 010 2222', 'Loves photography and lending out camera gear.', 0, 'Active'),
(3, 'Rohan Kumar',   'rohan.kumar@campus.edu',   '$2b$10$2bPo7dPh59ZKH27GTsEHMOiyrIX3gegcZ1S5z8L/bO5By0zVKpLWm', 'ME2023078', 'Mechanical Engineering', '+1 555 010 3333', 'Selling old textbooks before graduation.', 0, 'Active'),
(4, 'Sara Iyer',     'sara.iyer@campus.edu',     '$2b$10$2bPo7dPh59ZKH27GTsEHMOiyrIX3gegcZ1S5z8L/bO5By0zVKpLWm', 'BT2023019', 'Biotechnology',          '+1 555 010 4444', 'Outdoorsy, rents out camping gear on weekends.', 0, 'Active'),
(5, 'Meera Nair',    'meera.nair@campus.edu',    '$2b$10$2bPo7dPh59ZKH27GTsEHMOiyrIX3gegcZ1S5z8L/bO5By0zVKpLWm', 'BA2023102', 'Business Administration', '+1 555 010 5555', 'Organized, always has spare stationery to share.', 0, 'Active'),
(6, 'Admin User',    'admin@campusconnect.edu',  '$2b$10$2bPo7dPh59ZKH27GTsEHMOiyrIX3gegcZ1S5z8L/bO5By0zVKpLWm', NULL,        'Platform Administration', '+1 555 010 9999', 'CampusConnect platform administrator.', 1, 'Active');

INSERT INTO marketplace_items (id, user_id, title, description, category, price, condition_type, image_url, status) VALUES
(1, 1, 'Scientific Calculator (Casio fx-991)', 'Barely used, all functions working perfectly. Great for engineering courses.', 'Electronics', 18.00, 'Like New', 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?q=80&w=600&auto=format&fit=crop', 'Available'),
(2, 2, 'Organic Chemistry Textbook Set', '3rd edition, includes solutions manual. Some highlighting inside.', 'Textbooks', 45.00, 'Good', 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=600&auto=format&fit=crop', 'Available'),
(3, 3, 'Compact Study Desk', 'Foldable desk, perfect for dorm rooms. Pickup only.', 'Furniture', 35.00, 'Fair', 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?q=80&w=600&auto=format&fit=crop', 'Available'),
(4, 4, 'Mechanical Keyboard', 'RGB backlit, blue switches, includes original box.', 'Electronics', 60.00, 'Like New', 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop', 'Available'),
(5, 5, 'Complete Stationery Bundle', 'Pens, highlighters, sticky notes, and a planner — all unused.', 'Stationery', 12.00, 'New', 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=600&auto=format&fit=crop', 'Reserved');

INSERT INTO rental_items (id, user_id, title, description, category, rate_per_day, image_url, availability) VALUES
(1, 2, 'Canon DSLR Camera', 'Great for photography projects and events. Comes with extra battery and 32GB card.', 'Electronics', 12.00, 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?q=80&w=600&auto=format&fit=crop', 'Rented'),
(2, 3, 'Electric Drill Set', 'Cordless drill with full bit set. Perfect for dorm projects.', 'Tools', 6.00, 'https://images.unsplash.com/photo-1504148455328-c376907d081c?q=80&w=600&auto=format&fit=crop', 'Available'),
(3, 4, 'Camping Tent (4-person)', 'Waterproof, easy setup — great for weekend trips.', 'Sports', 15.00, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?q=80&w=600&auto=format&fit=crop', 'Available'),
(4, 5, 'Halloween Costume Set', 'Full costume with accessories, dry cleaned after every use.', 'Costumes', 8.00, 'https://images.unsplash.com/photo-1509557965875-b88c97052f0e?q=80&w=600&auto=format&fit=crop', 'Available'),
(5, 1, 'Portable Projector', 'HD projector, ideal for movie nights and presentations.', 'Electronics', 10.00, 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=600&auto=format&fit=crop', 'Available');

INSERT INTO rental_bookings (id, rental_item_id, renter_id, start_date, end_date, total_cost, status) VALUES
(1, 1, 1, '2026-06-28', '2026-07-01', 36.00, 'Active'),
(2, 3, 5, '2026-05-12', '2026-05-15', 45.00, 'Returned'),
(3, 2, 4, '2026-06-20', '2026-06-22', 12.00, 'Returned'),
(4, 4, 2, '2026-10-25', '2026-10-27', 16.00, 'Active'),
(5, 5, 3, '2026-07-05', '2026-07-06', 10.00, 'Active');

INSERT INTO lost_found_items (id, user_id, type, title, description, category, location, date_occurred, image_url, status) VALUES
(1, 1, 'Lost',  'Blue Hydro Flask Water Bottle', 'Navy blue with a campus sticker on the side. Last seen near the library.', 'Accessories', 'Central Library', '2026-06-28', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600&auto=format&fit=crop', 'Open'),
(2, 2, 'Found', 'Student ID Card', 'Found near the cafeteria entrance. Name starts with "R".', 'Documents', 'Main Cafeteria', '2026-06-30', 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?q=80&w=600&auto=format&fit=crop', 'Open'),
(3, 3, 'Lost',  'Wireless Earbuds Case', 'White charging case, left in the lecture hall row 5.', 'Electronics', 'Lecture Hall B', '2026-06-27', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop', 'Open'),
(4, 4, 'Found', 'Black Umbrella', 'Left in the engineering building lobby after the rain.', 'Other', 'Engineering Block', '2026-07-01', 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=600&auto=format&fit=crop', 'Resolved'),
(5, 5, 'Lost',  'Silver Wristwatch', 'Family heirloom, engraved initials "M.N." on the back.', 'Accessories', 'Sports Complex', '2026-06-29', 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop', 'Open');

INSERT INTO contact_messages (id, name, email, subject, message) VALUES
(1, 'Kabir Singh',  'kabir.singh@campus.edu',  'Question about rentals',        'Hi, can I rent an item for just a few hours instead of a full day?'),
(2, 'Priya Menon',  'priya.menon@campus.edu',  'Account verification issue',    'My campus email isn''t being accepted during registration. Can you help?'),
(3, 'Arjun Rao',    'arjun.rao@campus.edu',    'Feature suggestion',            'It would be great to get notifications when a matching lost item is found.'),
(4, 'Neha Gupta',   'neha.gupta@campus.edu',   'Reporting a suspicious listing','I saw a marketplace listing that looks like spam. How do I report it?'),
(5, 'Vikram Joshi', 'vikram.joshi@campus.edu', 'Partnership inquiry',           'I run the campus bookstore and would love to discuss a partnership.');
