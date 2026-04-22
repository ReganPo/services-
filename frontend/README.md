# Frontend - ProServe Connect

A modern React + Material-UI application for the ProServe Connect service marketplace platform.

## Features

- **User Authentication** - Login/Register with role-based access
- **Client Dashboard** - Browse services, create orders, track requests
- **Personnel Dashboard** - Manage profile, accept/reject orders
- **Admin Panel** - Manage users, categories, approve personnel
- **Service Search** - Find professionals by category and skills
- **Reviews & Ratings** - Rate completed services
- **Responsive Design** - Mobile-friendly interface

## Setup Instructions

### Prerequisites
- Node.js 14+
- npm or yarn

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Backend URL
Create `.env` file in the frontend directory:
```
REACT_APP_API_URL=http://localhost:5000
```

### 3. Start Development Server
```bash
npm start
```

The application will open at `http://localhost:3000`

## Build for Production
```bash
npm run build
```

## Project Structure
```
src/
├── pages/           # Page components
├── components/      # Reusable components
├── context/         # React Context (Auth, etc)
├── services/        # API calls
├── App.js          # Main app routing
└── index.js        # App setup and theme
```

## Available Routes

### Public Routes
- `/login` - User login
- `/register` - User registration

### Authenticated Routes
- `/dashboard` - Home dashboard (role-based)
- `/personnel` - Browse professionals (clients only)
- `/orders` - My orders
- `/profile` - User profile management

## User Roles

### Client
- Browse professional personnel
- Create and manage service orders
- Leave reviews and ratings

### Personnel
- Manage professional profile
- Accept/reject incoming orders
- Track order progress
- View customer reviews

### Admin
- Manage all users and orders
- Create service categories
- Approve personnel profiles
- View platform statistics

## Technologies Used
- **React 18** - UI library
- **Material-UI 5** - Component library
- **React Router 6** - Navigation
- **Axios** - HTTP client
- **JWT** - Authentication

## Notes
- The API base URL is configurable via environment variables
- JWT tokens are stored in localStorage
- All API calls include authorization headers automatically
