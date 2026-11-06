# Deshi Daru — Modern Liquor Catalogue & Booking Management Web App

A modern, full-stack liquor catalogue and counter reservation platform built with **React**, **TypeScript**, **Node.js**, **Express**, **Tailwind CSS**, and **SQLite**.

Designed with a **pure monochrome black & white aesthetic** matching the hand-drawn prototype layout, featuring list & grid catalogue browsing, persistent cart, 21+ age verification gate, state excise compliance, and a separate protected admin dashboard.

---

## 📸 Prototype Layout Implementation

The application mirrors the hand-drawn wireframe provided:

```
+-------------------------------------------------------------------+
|  [Logo] Deshi Daru                       [Theme Toggle] [Cart (2)]|
+-------------------------------------------------------------------+
|                                                                   |
|                         Make it easy ~                            |
|                 Discover Your Favourite Collection                |
|                                                                   |
|   [All]  [Whisky]  [Rum]  [Beer]  [Vodka]  [Gin]  [Wine]  [Brandy]|
|                                                                   |
|   #   Name            Sizes                   Price       Action  |
|   1.  Old Monk        [180ml][375ml][750ml]   ₹250        [ 🛒 ]  |
|   2.  Bacardi         [375ml][750ml]          ₹380        [ 🛒 ]  |
|   3.  Amrut Fusion    [750ml]                 ₹4,200      [ 🛒 ]  |
|                                                                   |
+-------------------------------------------------------------------+
```

---

## ⚡ Tech Stack

### Frontend (`client/`)
- **React 18** with **TypeScript**
- **Vite** build tooling
- **Tailwind CSS** (configured with bespoke `monochrome` high-contrast palette)
- **Framer Motion** for micro-interactions
- **React Router DOM v6** (nested customer & admin route hierarchy)
- **Lucide React** (modern iconography)

### Backend (`server/`)
- **Node.js** with **Express 5** & **TypeScript**
- **better-sqlite3** with WAL mode, foreign keys, and relational schema
- **JWT (JSON Web Tokens)** for secure admin authentication
- **bcryptjs** for credential hashing
- **CORS** & input sanitization

---

## 🏛️ System Architecture & Database Structure

The database maintains 8 interconnected tables with foreign key cascades and audit tracking:

1. **`admins`**: Administrator accounts, bcrypt password hashes, roles (`superadmin`, `manager`, `staff`).
2. **`categories`**: Spirit categories (Rum, Whisky, Beer, Vodka, Gin, Wine, Brandy, Other), slugs, order, active flags.
3. **`products`**: Product title, brand, category reference, description, ABV (%), images, publish and availability status.
4. **`product_sizes`**: Multi-variant bottle sizes per product (e.g., 180ml, 375ml, 750ml, 1000ml) with specific MRP prices, stock quantities, and SKUs.
5. **`inventory_logs`**: Timestamped audit trail recording previous stock, quantity change (+/-), new balance, audit reason, and admin ID.
6. **`reservations`**: Counter collection reservations with unique tracking codes (`DD-YYYY-XXXXX`), customer information, Government ID type/last 4 digits, scheduled pickup slot, total due, and status (`Pending`, `Approved`, `Completed`, `Rejected`, `Cancelled`).
7. **`reservation_items`**: Line items linked to reservations with bottle sizes, quantities, and prices.
8. **`store_settings`**: Key-value configuration for store name, state excise license, jurisdiction, operating timings, maximum bottle limits, permitted service pincodes, and dry day announcements.

---

## ⚖️ Legal & Excise Compliance Features

This application operates strictly within state retail excise laws:

- **Mandatory 21+ Age Gate Modal**: Native accessible `<dialog>` prompting users to verify their legal drinking age and jurisdiction. Underage users are restricted from viewing booking options.
- **State Retail Licensing Notice**: Displays official license number (`WB-EXCISE/RET-COL/2026/0491`) and operating hours.
- **Maximum 4-Bottle Limit**: Automatically restricts cart reservations from exceeding 4 bottles per customer in compliance with excise possession limits.
- **Permitted Service Zone Verification**: Validates customer pincodes against authorized excise service territories.
- **Physical ID Verification at Counter**: Final payment and handover occurs strictly in person upon physical verification of original Government Photo ID (Aadhaar, Driving License, Voter ID, Passport).
- **Dry Day Pause Toggle**: One-click admin toggle to pause reservation intake on national holidays and gazetted dry days.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js v18+** (Tested on v24)
- **npm** or **pnpm**

### Quick Installation

Clone or open the repository directory:
```bash
cd Deshi_Daru
```

Install dependencies for both client and server:
```bash
npm run setup
```

### Development Mode

Run the backend server (Port 5000) and frontend Vite server (Port 5173):
```bash
# Terminal 1 - Backend Server
npm run dev:server

# Terminal 2 - Frontend Client
npm run dev:client
```

### Production Build & Single-Port Server

Build client and server:
```bash
npm run build
```

Start the production server:
```bash
npm start
```
The entire application will be accessible at **http://localhost:5000**.

---

## 🔐 Admin Dashboard Credentials

- **URL**: `http://localhost:5000/admin/login`
- **Email**: `admin@deshidaru.com`
- **Password**: `admin123`
- *(A convenient 1-click **Demo Fill** button is also available on the login page)*

---

## 📡 API Reference

### Public Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | Retrieve published catalogue with category, search, and stock filters |
| `GET` | `/api/products/:id` | Retrieve single product details with all bottle sizes |
| `GET` | `/api/categories` | Retrieve active product categories with live product counts |
| `GET` | `/api/settings` | Retrieve store timings, license number, and legal notices |
| `POST` | `/api/reservations` | Submit counter pickup reservation (enforces age, pincode & stock checks) |
| `GET` | `/api/reservations/track/:code` | Track reservation status and item breakdown by code or phone |

### Admin Endpoints (Protected by Bearer JWT)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/admin/auth/login` | Admin authentication returning signed JWT |
| `GET` | `/api/admin/auth/me` | Verify active admin session |
| `GET` | `/api/settings/admin/stats` | Dashboard statistics (products, stock alerts, orders, value) |
| `GET` | `/api/products/admin/all` | List all products including drafts |
| `POST` | `/api/products/admin` | Create new product with bottle size variants |
| `PUT` | `/api/products/admin/:id` | Update product, pricing, and bottle sizes |
| `DELETE` | `/api/products/admin/:id` | Delete product and associated variants |
| `GET` | `/api/categories/admin/all` | Manage categories |
| `POST` | `/api/categories/admin` | Create category |
| `PUT` | `/api/categories/admin/:id` | Update category |
| `DELETE` | `/api/categories/admin/:id` | Delete category |
| `GET` | `/api/admin/inventory` | Inventory status across all bottle size variants |
| `PUT` | `/api/admin/inventory/:sizeId` | Update stock quantity with audit reason log |
| `GET` | `/api/admin/inventory/logs` | Historical stock movement audit trail |
| `GET` | `/api/reservations/admin/all` | Filter and search reservations |
| `PUT` | `/api/reservations/admin/:id/status` | Update reservation status (Pending, Approved, Completed, Rejected) |
| `GET` | `/api/settings/admin/all` | Read store settings |
| `PUT` | `/api/settings/admin` | Update store settings |

---

## 🎨 Design System

- **Color Palette**: Pure monochrome `#000000`, `#09090b` (zinc-950), `#18181b` (zinc-900), `#27272a` (zinc-800), `#fafafa`, `#ffffff`.
- **Typography**: `Inter` for clean tabular data and readability, `Cabinet Grotesk` for bold brand headlines, and `Playfair Display` for the prototype's handwritten style accents.
- **Glassmorphism**: Subtle translucent blur panels with high-contrast borders.
- **Theme Switching**: FOUC-prevented Dark / Light mode toggle respecting system preferences and manual overrides.

