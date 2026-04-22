# ProServe Connect - Database Schema

This document provides a complete overview of all database tables and their attributes required for the ProServe Connect system.

---

## �️ Database Creation

### Step 1: Create the Database

```sql
-- For MySQL
CREATE DATABASE IF NOT EXISTS proserve_connect;
USE proserve_connect;

-- For SQLite (automatic - no command needed, just reference the database file)
-- SQLite creates the database file automatically: proserve.db
```

---

## �📊 Database Tables Overview

### 1. **Users Table** (`users`)
Core user account table for all system users (admins, clients, and personnel).

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | Integer | PRIMARY KEY, AUTO INCREMENT | Unique user identifier |
| `email` | String (255) | UNIQUE, NOT NULL | User email address for login |
| `password_hash` | String (255) | NOT NULL | Hashed password using Werkzeug security |
| `full_name` | String (255) | NOT NULL | User's full name |
| `phone` | String (50) | NULLABLE | Contact phone number |
| `role` | Enum | NOT NULL, DEFAULT: 'client' | User role: `admin`, `client`, or `personnel` |
| `is_active` | Boolean | DEFAULT: TRUE | Account status (active/inactive) |
| `created_at` | DateTime | DEFAULT: NOW() | Account creation timestamp |

#### SQL Create Command:

```sql
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role ENUM('admin', 'client', 'personnel') NOT NULL DEFAULT 'client',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
#### SQL Create Command:

```sql
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

```

**Relationships:**
- Has One: `personnel_profile` (if role = 'personnel')
- Has Many: `orders` (as client_id, if role = 'client')
- Has Many: `reviews` (as client_id)

---

### 2. **Categories Table** (`categories`)
Service categories/types available in the system.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | Integer | PRIMARY KEY, AUTO INCREMENT | Unique category identifier |
| `name` | String (120) | UNIQUE, NOT NULL | Category name (e.g., "Plumbing", "Electrician") |
| `description` | Text | NULLABLE | Detailed description of the category |

**Relationships:**
- Has Many: `personnel` (categories they specialize in)
- Has Many: `orders` (service categories ordered)

---

### 3. **Personnel Profile Table** (`personnel`)
Extended profile information for service providers (personnel).

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | Integer | PRIMARY KEY, AUTO INCREMENT | Unique personnel identifier |
| `user_id` | Integer | FOREIGN KEY (users.id), UNIQUE, NOT NULL | References the user account |
| `category_id` | Integer | FOREIGN KEY (categories.id), NULLABLE | Service category specialization |
| `phone` | String (50) | NULLABLE | Preferred contact phone |
| `national_id` | String (120) | NULLABLE | National ID/License number for verification |
| `profile_photo` | String (255) | NULLABLE | Path/URL to profile photo |
| `location` | String (255) | NULLABLE | Service area location |
| `experience_years` | Integer | NULLABLE | Years of professional experience |
| `certifications` | Text | NULLABLE | List of certifications and qualifications |
| `bio` | Text | NULLABLE | Professional bio/description |
| `subscription_status` | String (50) | DEFAULT: 'pending' | Subscription status: `pending`, `active`, `inactive`, `expired` |
| `subscription_active` | Boolean | DEFAULT: FALSE | Whether subscription is currently active |
| `approved` | Boolean | DEFAULT: FALSE | Admin approval status |
| `created_at` | DateTime | DEFAULT: NOW() | Profile creation timestamp |

#### SQL Create Command:

```sql
CREATE TABLE IF NOT EXISTS personnel (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    category_id INT,
    phone VARCHAR(50),
    national_id VARCHAR(120),
    profile_photo VARCHAR(255),
    location VARCHAR(255),
    experience_years INT,
    certifications TEXT,
    bio TEXT,
    subscription_status VARCHAR(50) DEFAULT 'pending',
    subscription_active BOOLEAN DEFAULT FALSE,
    approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_category_id (category_id),
    INDEX idx_approved (approved),
    INDEX idx_subscription_status (subscription_status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Relationships:**
- Belongs To: `users` (one-to-one)
- Belongs To: `categories` (many-to-one)
- Has Many: `orders` (as personnel_id)

---

### 4. **Orders Table** (`orders`)
Service requests created by clients and fulfilled by personnel.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | Integer | PRIMARY KEY, AUTO INCREMENT | Unique order identifier |
| `client_id` | Integer | FOREIGN KEY (users.id), NOT NULL | Client who created the order |
| `personnel_id` | Integer | FOREIGN KEY (personnel.id), NULLABLE | Assigned service provider |
| `category_id` | Integer | FOREIGN KEY (categories.id), NOT NULL | Service category |
| `description` | Text | NULLABLE | Detailed description of service needed |
| `status` | Enum | DEFAULT: 'pending' | Order status: `pending`, `accepted`, `in_progress`, `completed`, `cancelled` |
| `scheduled_date` | DateTime | NULLABLE | Scheduled date/time for service |
| `created_at` | DateTime | DEFAULT: NOW() | Order creation timestamp |
| `updated_at` | DateTime | ON UPDATE: NOW() | Last update timestamp |

#### SQL Create Command:

```sql
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    personnel_id INT,
    category_id INT NOT NULL,
    description TEXT,
    status ENUM('pending', 'accepted', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    scheduled_date DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (personnel_id) REFERENCES personnel(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_client_id (client_id),
    INDEX idx_personnel_id (personnel_id),
    INDEX idx_category_id (category_id),
    INDEX idx_status (status),
    INDEX idx_scheduled_date (scheduled_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Relationships:**
- Belongs To: `users` (as client, many-to-one)
- Belongs To: `personnel` (as assigned personnel, many-to-one)
- Belongs To: `categories` (many-to-one)
- Has Many: `reviews` (after completion)

---

### 5. **Reviews Table** (`reviews`)
Ratings and feedback left by clients for completed orders and personnel.

| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| `id` | Integer | PRIMARY KEY, AUTO INCREMENT | Unique review identifier |
| `order_id` | Integer | FOREIGN KEY (orders.id), NULLABLE | Associated completed order |
| `client_id` | Integer | FOREIGN KEY (users.id), NULLABLE | Client who left the review |
| `rating` | Integer | NULLABLE | Rating score (1-5 scale) |
| `comment` | Text | NULLABLE | Text review/feedback |
| `created_at` | DateTime | DEFAULT: NOW() | Review creation timestamp |

#### SQL Create Command:

```sql
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    client_id INT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_order_id (order_id),
    INDEX idx_client_id (client_id),
    INDEX idx_rating (rating),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Relationships:**
- Belongs To: `orders` (many-to-one)
- Belongs To: `users` (as client, many-to-one)

---

## 🔗 Entity Relationship Diagram

```
Users (users)
├── 1:1 → PersonnelProfile (personnel)
├── 1:N → Orders (as client_id)
└── 1:N → Reviews (as client_id)

Categories (categories)
├── 1:N → PersonnelProfile (as category_id)
└── 1:N → Orders (as category_id)

PersonnelProfile (personnel)
├── N:1 ← Users (user_id)
├── N:1 ← Categories (category_id)
└── 1:N → Orders (as personnel_id)

Orders (orders)
├── N:1 ← Users (as client_id)
├── N:1 ← PersonnelProfile (as personnel_id)
├── N:1 ← Categories (as category_id)
└── 1:N → Reviews

Reviews (reviews)
├── N:1 ← Orders
└── N:1 ← Users (as client_id)
```

---

## 🔑 Key Constraints & Rules

### Primary Keys
- All tables use auto-incrementing integer primary keys (`id`)

### Foreign Keys
- `personnel.user_id` → `users.id` (UNIQUE, ONE-TO-ONE)
- `personnel.category_id` → `categories.id`
- `orders.client_id` → `users.id`
- `orders.personnel_id` → `personnel.id`
- `orders.category_id` → `categories.id`
- `reviews.order_id` → `orders.id`
- `reviews.client_id` → `users.id`

### Unique Constraints
- `users.email` (email must be unique per user)
- `categories.name` (category names must be unique)
- `personnel.user_id` (each user can have max one personnel profile)

### Enums (Custom Types)
- **User Roles**: `admin`, `client`, `personnel`
- **Order Status**: `pending`, `accepted`, `in_progress`, `completed`, `cancelled`
- **Subscription Status**: `pending`, `active`, `inactive`, `expired`

---

## 📝 Default Values

| Table | Field | Default |
|-------|-------|---------|
| users | role | `'client'` |
| users | is_active | `TRUE` |
| users | created_at | Current timestamp |
| personnel | subscription_status | `'pending'` |
| personnel | subscription_active | `FALSE` |
| personnel | approved | `FALSE` |
| personnel | created_at | Current timestamp |
| orders | status | `'pending'` |
| orders | created_at | Current timestamp |
| orders | updated_at | Current timestamp |
| reviews | created_at | Current timestamp |

---

## 🛠️ Technology Stack

- **Database Framework**: SQLAlchemy ORM
- **Web Framework**: Flask
- **Database**: SQLite (development), MySQL (production-ready)
- **Migrations**: Flask-Migrate (Alembic)

---

## 📋 Sample Data Requirements

### Minimum Required Records
1. At least 1 admin user
2. At least 3-5 service categories
3. Sample users with client and personnel roles
4. Sample orders in various statuses
5. Sample reviews for completed orders

---

## 🔄 Data Flow

1. **User Registration**: Creates entry in `users` table
2. **Personnel Signup**: Creates `personnel` entry linked to user
3. **Admin Approval**: Updates `personnel.approved` flag
4. **Order Creation**: Creates `orders` entry by client
5. **Order Assignment**: Updates `orders.personnel_id` when accepted
6. **Order Completion**: Updates `orders.status` to 'completed'
7. **Review Creation**: Adds entry to `reviews` after completion

---

## 🔒 Security Considerations

- Passwords stored as hashes (Werkzeug security)
- JWT tokens for API authentication
- Role-based access control (RBAC)
- Email uniqueness prevents duplicate accounts
- Foreign key constraints maintain referential integrity

---

## 📈 Future Enhancements

Potential additional tables to consider:
- `Payment Transactions` - Track payments and invoices
- `Ratings History` - Track personnel rating changes over time
- `Messages/Chat` - Direct communication between clients and personnel
- `Availability Schedule` - Personnel availability calendar
- `Subscription Plans` - Different subscription tier options
- `Audit Logs` - System activity tracking for admins

---

## 💻 Complete SQL Script (Execute All at Once)

Save this as `proserve_connect.sql` and execute it to create the entire database schema:

```sql
-- ============================================================
-- ProServe Connect - Complete Database Schema
-- MySQL Database Setup Script
-- ============================================================

-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS proserve_connect;
USE proserve_connect;

-- Step 2: Create all tables

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    role ENUM('admin', 'client', 'personnel') NOT NULL DEFAULT 'client',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Personnel Profile Table
CREATE TABLE IF NOT EXISTS personnel (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    category_id INT,
    phone VARCHAR(50),
    national_id VARCHAR(120),
    profile_photo VARCHAR(255),
    location VARCHAR(255),
    experience_years INT,
    certifications TEXT,
    bio TEXT,
    subscription_status VARCHAR(50) DEFAULT 'pending',
    subscription_active BOOLEAN DEFAULT FALSE,
    approved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    INDEX idx_category_id (category_id),
    INDEX idx_approved (approved),
    INDEX idx_subscription_status (subscription_status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    personnel_id INT,
    category_id INT NOT NULL,
    description TEXT,
    status ENUM('pending', 'accepted', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    scheduled_date DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (personnel_id) REFERENCES personnel(id) ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_client_id (client_id),
    INDEX idx_personnel_id (personnel_id),
    INDEX idx_category_id (category_id),
    INDEX idx_status (status),
    INDEX idx_scheduled_date (scheduled_date),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    client_id INT,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_order_id (order_id),
    INDEX idx_client_id (client_id),
    INDEX idx_rating (rating),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Schema creation complete!
-- ============================================================
```

### How to Execute the Script

#### **Option 1: MySQL Command Line**
```bash
mysql -u root -p < proserve_connect.sql
```

#### **Option 2: MySQL Workbench**
1. Open MySQL Workbench
2. Click **File → Open SQL Script**
3. Select `proserve_connect.sql`
4. Click the **⚡ Execute** button
5. Confirm the database was created

#### **Option 3: Using Python with Flask**
```bash
cd backend
python manage.py db upgrade
```
(Uses Flask-Migrate and Alembic to run migrations automatically)

---

## 🔧 Verify Database Creation

After running the SQL script, verify the tables were created:

```sql
-- Show all tables in the database
SHOW TABLES;

-- Describe each table structure
DESCRIBE users;
DESCRIBE categories;
DESCRIBE personnel;
DESCRIBE orders;
DESCRIBE reviews;

-- Show table relationships/foreign keys
SELECT CONSTRAINT_NAME, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'proserve_connect' AND REFERENCED_TABLE_NAME IS NOT NULL;
```

---

**Last Updated**: April 17, 2026  
**System**: ProServe Connect v1.0
