# 🧼 Khushi Enterprise — Full Stack E-commerce Platform

A production-ready, startup-grade soap e-commerce platform with custom soap builder, skin recommendation quiz, full admin panel, and OTP-based authentication.

---

## 🗂 Project Structure

```
khushi-enterprise/
├── backend/                   # Node.js + Express API
│   ├── config/
│   ├── controllers/           # Business logic
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   ├── cartController.js
│   │   ├── customSoapController.js
│   │   ├── recommendationController.js
│   │   ├── paymentController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT + role guards
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Ingredient.js
│   │   ├── Order.js
│   │   └── Cart.js
│   ├── routes/                # All API routes
│   ├── utils/
│   │   ├── emailService.js    # Nodemailer
│   │   └── seeder.js          # Sample data
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
└── frontend/                  # React + Tailwind CSS
    ├── public/
    └── src/
        ├── components/
        │   ├── admin/          # AdminLayout sidebar
        │   └── common/         # Navbar, Footer, ProductCard, etc.
        ├── context/
        │   ├── AuthContext.js
        │   └── CartContext.js
        ├── pages/
        │   ├── admin/          # Dashboard, Products, Orders, Users, Ingredients
        │   ├── auth/           # Login, Register (OTP), ForgotPassword
        │   ├── builder/        # Custom Soap Builder
        │   └── shop/           # Shop, Product Detail, Cart, Checkout, etc.
        ├── services/
        │   └── api.js          # Axios API layer
        ├── App.js
        └── index.css
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- npm or yarn

---

### 1. Clone & Setup Backend

```bash
cd khushi-enterprise/backend
npm install

# Create .env from example
cp .env.example .env
# Edit .env and fill in your values (see below)
```

**Required `.env` values:**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/khushi_enterprise
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=30d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password    # Use App Password, not your real password
CLIENT_URL=http://localhost:3000
NODE_ENV=development
# Optional (for payments)
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=xxxx
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App Passwords → generate one for "Mail"

---

### 2. Seed Database

```bash
cd backend
npm run seed
```

This creates:
- **Admin**: `admin@khushienterprise.com` / `admin123`
- **User**: `priya@example.com` / `user123`
- 8 sample products + 15 ingredients with compatibility rules

---

### 3. Start Backend

```bash
cd backend
npm run dev     # Development with nodemon
# OR
npm start       # Production
```

API runs at: `http://localhost:5000`
Health check: `http://localhost:5000/api/health`

---

### 4. Setup Frontend

```bash
cd ../frontend
npm install
npm start
```

App runs at: `http://localhost:3000`

---

## 🌐 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register with name, email, password |
| POST | `/api/auth/verify-otp` | Verify email OTP |
| POST | `/api/auth/login` | Login → returns JWT |
| POST | `/api/auth/forgot-password` | Send reset OTP |
| POST | `/api/auth/reset-password` | Reset with OTP |
| GET | `/api/auth/me` | Get current user (protected) |
| PUT | `/api/auth/update-profile` | Update profile (protected) |
| POST | `/api/auth/wishlist/:productId` | Toggle wishlist (protected) |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Get all (filters: keyword, category, skinTag, minPrice, maxPrice, sort, page) |
| GET | `/api/products/:id` | Get single product + related |
| POST | `/api/products/:id/review` | Add review (protected) |
| POST | `/api/products` | Create (admin) |
| PUT | `/api/products/:id` | Update (admin) |
| DELETE | `/api/products/:id` | Delete (admin) |

### Cart
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart (protected) |
| POST | `/api/cart/add` | Add item or custom soap |
| PUT | `/api/cart/:itemId` | Update quantity |
| DELETE | `/api/cart/:itemId` | Remove item |
| DELETE | `/api/cart` | Clear cart |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place order |
| GET | `/api/orders/my` | My orders |
| GET | `/api/orders/:id` | Order detail |
| PUT | `/api/orders/:id/cancel` | Cancel order |
| GET | `/api/orders` | All orders (admin) |
| PUT | `/api/orders/:id/status` | Update status (admin) |

### Custom Soap Builder
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/custom-soap/config` | Get bases, colors, shapes |
| GET | `/api/custom-soap/compatible/:base` | Get compatible ingredients |
| POST | `/api/custom-soap/calculate-price` | Calculate price |

### Recommendations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recommendations/options` | Get quiz options |
| POST | `/api/recommendations` | Get recommendations by skin profile |

### Payment
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payment/create-order` | Create Razorpay order |
| POST | `/api/payment/verify` | Verify payment |
| POST | `/api/payment/cod` | Confirm COD order |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Stats + charts data |
| GET | `/api/admin/users` | All users |
| DELETE | `/api/admin/users/:id` | Delete user |

### Ingredients
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ingredients` | All ingredients |
| POST | `/api/ingredients` | Create (admin) |
| PUT | `/api/ingredients/:id` | Update (admin) |
| DELETE | `/api/ingredients/:id` | Delete (admin) |
| POST | `/api/ingredients/:id/incompatible` | Set incompatibility rules (admin) |

---

## 🗄 Database Schema

### User
- name, email (unique), phone, password (hashed), role (user/admin)
- address[], wishlist[], isVerified, otp {code, expiresAt}

### Product
- name, slug, description, price, discountPrice
- images[], category, ingredients[], essentialOils[]
- skinTags[], skinType[], ageGroup[], gender
- stock, isFeatured, isAvailable, reviews[], rating, numReviews

### Ingredient
- name, type, description, benefits[], skinSuitable[]
- compatibleBases[], incompatibleWith[] (self-ref)
- priceAdd, color, isActive

### Order
- user, orderNumber, items[], shippingAddress
- itemsPrice, shippingPrice, taxPrice, totalPrice
- paymentMethod, isPaid, status, statusHistory[]

### Cart
- user (unique), items[], coupon

---

## ✨ Features

### Customer
- 🔐 JWT + OTP email verification
- 🛍 Browse & search soaps with filters
- 🧼 6-step custom soap builder with live preview
- 🔬 Skin quiz for personalised recommendations
- 🛒 Cart with quantity controls
- 💳 Checkout with COD + Razorpay (dummy)
- 📦 Order tracking with status history
- ❤️ Wishlist
- ⭐ Product reviews

### Admin
- 📊 Dashboard with revenue chart + order stats
- 📦 Full product CRUD with all fields
- 🧪 Ingredient management + compatibility rules
- 🛒 Order management with inline status updates
- 👥 User management

---

## 🔧 Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Use MongoDB Atlas URI
3. Deploy to Railway / Render / EC2
4. Add real Razorpay keys

### Frontend
1. Set `REACT_APP_API_URL=https://your-api.com/api` in `.env`
2. Run `npm run build`
3. Deploy to Vercel / Netlify / S3

---

## 📋 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS 3, Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs + OTP via Nodemailer |
| State | React Context API (Auth + Cart) |
| Payment | Razorpay (dummy integration) |
| Icons | React Icons (Feather) |
| Routing | React Router v6 |

---

Made with 💕 for Khushi Enterprise — Pure Nature, Pure You 🧼
