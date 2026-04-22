# Backend - ProServe Connect

## Setup Instructions

### Prerequisites
- Python 3.8+
- MySQL Server
- pip (Python package manager)

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Configure Database
Update the `.env` file with your MySQL credentials:
```
DATABASE_URL=mysql+pymysql://username:password@localhost/proserve_db
```

Create the database:
```bash
mysql -u root -p -e "CREATE DATABASE proserve_db;"
```

### 3. Initialize Database
```bash
python init_db.py
```

This will:
- Create all database tables
- Add default service categories
- Create an admin account (admin@proserve.com / admin123)

### 4. Run the Server
```bash
python manage.py
```

The server will start on `http://localhost:5000`

## API Documentation

### Authentication
- **POST** `/auth/register` - Register a new user
- **POST** `/auth/login` - Login and get JWT token
- **GET** `/auth/me` - Get current user info (requires auth)

### Orders
- **GET** `/orders` - Get user's orders
- **POST** `/orders` - Create new order
- **GET** `/orders/<id>` - Get order details
- **PUT** `/orders/<id>` - Update order status

### Personnel
- **GET** `/personnel/search` - Search for personnel
- **GET** `/personnel/profile` - Get current personnel profile
- **PUT** `/personnel/profile` - Update personnel profile
- **GET** `/personnel/orders` - Get orders for personnel

### Categories
- **GET** `/categories` - Get all categories

### Reviews
- **POST** `/reviews` - Create a review for completed order
- **GET** `/reviews/<order_id>` - Get order reviews

### Admin
- **GET** `/admin/stats` - Get dashboard stats
- **GET** `/admin/users` - Get all users
- **GET** `/admin/pending-personnel` - Get pending approvals
- **PUT** `/admin/personnel/<id>` - Approve personnel

## Default Admin Account
- Email: `admin@proserve.com`
- Password: `admin123`
- **⚠️ Change this password in production!**
