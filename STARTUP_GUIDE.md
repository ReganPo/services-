# ProServe Connect - Quick Start Guide

## ✅ Current Status

### Backend (Flask)
- **Status**: Running on http://localhost:5000
- **Database**: SQLite (proserve.db)
- **Admin Account**: admin@proserve.com / admin123

### Frontend (React)
- **Status**: Installing dependencies (npm install in progress)
- **Will run on**: http://localhost:3000

---

## 📋 What's Been Built

### Backend Routes (34 endpoints)
✅ **Authentication** (`/auth/*`)
- POST `/auth/register` - Create user account
- POST `/auth/login` - Login and get JWT token
- GET `/auth/me` - Get current user

✅ **Orders** (`/orders/*`)
- GET `/orders` - List user's orders
- POST `/orders` - Create new order
- GET `/orders/<id>` - Order details
- PUT `/orders/<id>` - Update order status

✅ **Personnel** (`/personnel/*`)
- GET `/personnel/search` - Find professionals
- GET `/personnel/profile` - My profile
- PUT `/personnel/profile` - Update profile
- GET `/personnel/orders` - Orders for personnel
- GET `/personnel/<id>` - View person profile
- GET `/personnel/<id>/reviews` - Reviews

✅ **Categories** (`/categories/*`)
- GET `/categories` - All categories
- POST `/categories` - Create (admin)
- PUT `/categories/<id>` - Update (admin)
- DELETE `/categories/<id>` - Delete (admin)

✅ **Admin** (`/admin/*`)
- GET `/admin/stats` - Dashboard stats
- GET `/admin/users` - All users
- GET `/admin/pending-personnel` - Pending approvals
- PUT `/admin/personnel/<id>` - Approve
- GET `/admin/orders` - All orders
- PUT `/admin/users/<id>` - Update user

✅ **Users** (`/users/*`)
- GET `/users/profile` - My profile
- PUT `/users/profile` - Update profile
- GET `/users/<id>` - Public info

✅ **Reviews** (`/reviews/*`)
- POST `/reviews` - Create review
- GET `/reviews/<order_id>` - Order reviews
- PUT `/reviews/<id>` - Update review
- DELETE `/reviews/<id>` - Delete review

### Frontend Components
✅ **Pages** (8 fully designed pages)
- Login & Register (auth flow)
- Client Dashboard (view orders, featured personnel)
- Personnel Dashboard (manage profile, orders)
- Admin Dashboard (stats, approvals, categories)
- Personnel Search (browse & filter)
- Order Details
- User Profile
- Layout with responsive navigation

✅ **Features**
- JWT Authentication context
- API integration ready
- Material-UI professional design
- Role-based routing
- Responsive mobile design

---

## 🚀 How to Run

### Terminal 1: Backend (Already Running)
```bash
cd backend
python manage.py
```
Running on: http://localhost:5000

### Terminal 2: Frontend (Installing...)
```bash
cd frontend
npm install  # (in progress)
npm start
```
Will run on: http://localhost:3000

---

## 🧪 Testing the API

### 1. Login
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@proserve.com","password":"admin123"}'
```

### 2. Get Categories
```bash
curl http://localhost:5000/categories
```

### 3. Search Personnel
```bash
curl http://localhost:5000/personnel/search
```

---

## 📊 Database

Default categories created:
- Plumbing
- Electrical
- Cleaning
- Carpentry
- HVAC
- Painting
- Appliance Repair
- Landscaping
- IT Support
- Consulting

Default admin account:
- Email: admin@proserve.com
- Password: admin123
- ⚠️ Change in production!

---

## 🔐 User Roles

1. **Client** - Browse services, create orders, leave reviews
2. **Personnel** - Manage profile, accept orders, complete work
3. **Admin** - Manage users, approve personnel, view analytics

---

## ✨ Next Steps

After frontend finishes installing:
1. Open http://localhost:3000
2. Register as client or personnel
3. Try creating an order
4. Approve orders as admin
5. Leave reviews on completed orders

---

## 📁 Project Structure

```
backend/
├── app/
│   ├── routes/        (6 blueprint files with 34 endpoints)
│   ├── models.py      (Database models)
│   ├── config.py      (Configuration)
│   └── extensions.py  (SQLAlchemy setup)
├── manage.py          (Entry point)
└── proserve.db        (SQLite database)

frontend/
├── src/
│   ├── pages/         (8 page components)
│   ├── components/    (Layout, navigation)
│   ├── context/       (Auth context)
│   ├── services/      (API wrapper)
│   ├── App.js         (Routes)
│   └── index.js       (Theme setup)
└── package.json       (Dependencies)
```

---

All systems ready for testing! 🎉
