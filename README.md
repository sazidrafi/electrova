<!-- This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details. -->


# Electro E-Commerce Backend: Practice Specification

This document is a specification, not a tutorial. It tells you what to build, how every endpoint must behave, and which rules your code must follow. You write the code yourself.

Treat it like an automated test script will check your work. Path, method, access rule, header, body keys, response structure and status codes must match exactly. One small mismatch means a failed test, so copy names from this document instead of typing them from memory.

---

## What is in this document

1. Overview and practice goals
2. Requirements specification
3. User roles and permissions
4. Database schema design
5. Authentication rules
6. API endpoints specification (20 endpoints)
7. Common mistakes to avoid
8. Production-ready folder structure
9. Suggested practice plan
10. Deployment and final checklist
11. Concept check questions
12. Rules for practice

---

## 1. Overview and Practice Goals

Electro is an electronics store. Visitors browse products. Users add products to a cart, apply a coupon and place orders (cash on delivery). An admin manages products and approves orders.

You will build the backend with Node.js, Express and the native MongoDB driver. The goal is not only to finish the endpoints. The goal is to practice the skills a backend developer needs every day.

| Topic | Where you practice it |
| --- | --- |
| Modular pattern | Every module has its own route, controller, service, repository and validation file |
| Token based authentication | Auth module and the auth middleware (JWT) |
| Roles and permissions (RBAC) | Role check in the auth middleware, admin routes, ownership checks |
| Your own validation middleware | `validate.middleware.js` and one validation file per module |
| Global error handling | `AppError` class and `error.middleware.js` |
| MongoDB data design | Collections, references, indexes and validators |
| Security basics | NoSQL injection, regex escaping, never trusting prices or user ids from the client, `helmet`, `cors` |

---

## 2. Requirements Specification

### 2.1 Functional requirements

**Visitor (not logged in)**
- Sign up and log in
- See categories and brands
- See all products (with search and filters) and one product

**User (role `user`)**
- Add products to a cart, see the cart, change a quantity, remove an item
- Check a coupon code
- Place an order from the cart (payment method: cash on delivery)
- See own orders and one own order
- Cancel own order while it is still `pending`

**Admin (role `admin`)**
- Create, update and delete products
- See all orders, filter them by status, and see any single order
- Approve a `pending` order

### 2.2 Technical requirements

- Node.js LTS (22.x or 24.x), JavaScript with ES modules (`"type": "module"` in `package.json`)
- Express 5.x
- MongoDB with the **native `mongodb` driver**. No Mongoose or any other ODM
- One shared `MongoClient`, created once when the server starts and reused everywhere
- `bcrypt` for password hashing, salt rounds between 8 and 12
- `jsonwebtoken` for JWT
- Validation written by you, as middleware. No validation library
- `helmet` and `cors` for basic security
- A custom `AppError` class and one centralized error handling middleware
- Feature based, layered architecture: `route → controller → service → repository`
- The repository layer is required. **Only the repository layer talks to MongoDB.** Controllers and services never import the database
- Environment variables, exactly these four: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`
- Root of the project has `README.md`, `.env.example` and `.gitignore` (with `.env` in it)

### 2.3 Middleware pipeline

Register middleware in this order in `app.js`:

1. `helmet()`
2. `cors()`
3. `express.json({ limit: "10kb" })`
4. Routes (`/api/v1/...`)
5. A "route not found" handler (404, JSON)
6. The global error handler (last)

Inside a route, the order is always: **auth and role check → validation → controller**.

### 2.4 Response format

Every response has the same shape.

Success:

```json
{
  "success": true,
  "message": "Some message",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Some message"
}
```

Validation error (status `400`):

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    { "field": "email", "message": "Valid email is required" }
  ]
}
```

Rules for all responses:

- All keys use camelCase, the same as the documents in your database
- MongoDB ids are returned as strings under the key `_id`
- Dates are ISO strings (for example `2026-11-24T12:32:05.639Z`)
- Money values are numbers rounded to 2 decimal places (for example `446.75`)
- Never return a password, a stack trace or a raw database error

Status codes used in this project:

| Code | Meaning |
| --- | --- |
| `200` | Request succeeded |
| `201` | Something new was created |
| `400` | Validation failure, invalid id, or a business rule broken (for example not enough stock) |
| `401` | Token missing, wrong, malformed or expired |
| `403` | Token is fine but the role or ownership does not allow it |
| `404` | The resource does not exist |
| `409` | Duplicate value or conflicting state (for example approving an order that is already approved) |
| `500` | Unexpected server error. The message must be generic |

---

## 3. User Roles and Permissions

There are two roles: `user` and `admin`. A visitor who is not logged in is not a role. A visitor can only use the public endpoints.

| Action | Visitor | `user` | `admin` |
| --- | :---: | :---: | :---: |
| Sign up, log in | Yes | Yes | Yes |
| See categories, brands, products, one product | Yes | Yes | Yes |
| Create, update, delete a product | No | No | Yes |
| Cart (add, see, update, remove) | No | Yes | No |
| Check a coupon | No | Yes | No |
| Place an order | No | Yes | No |
| See own orders | No | Yes | No |
| See one order | No | Own order only | Any order |
| Cancel an order | No | Own `pending` order only | No |
| See all orders (admin list) | No | No | Yes |
| Approve an order | No | No | Yes |

Important rules:

- Signup always creates a `user`. The request body can never choose a role. If a `role` key is sent, ignore it.
- An admin is created outside the API, with a small seed script that you run once (see the folder structure).
- The admin does not shop. Cart, coupon check and place order endpoints return `403` for an admin.

---

## 4. Database Schema Design

Database name: `electro_db`. MongoDB has no foreign keys and no built-in "required" rules, so your code and your database setup must enforce the rules in this section.

### 4.1 Collections

#### `users`

| Field | Type | Constraint / Rules |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `name` | String | Required |
| `email` | String | Required, unique. Stored trimmed and in lowercase |
| `password` | String | Required, bcrypt hash. **Never returned in responses** |
| `role` | String | Required, default `user`, must be `user` or `admin` |
| `createdAt` | Date | Set on creation |
| `updatedAt` | Date | Set on creation and on every update |

#### `categories` (already exists)

| Field | Type | Constraint / Rules |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `name` | String | Required |
| `slug` | String | Required, unique |
| `description` | String | Optional |
| `parentCategory` | ObjectId or null | Reference to `categories._id`, default `null` |
| `isActive` | Boolean | Default `true` |
| `createdAt`, `updatedAt` | Date | Auto |

#### `brands` (already exists)

| Field | Type | Constraint / Rules |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `name` | String | Required |
| `slug` | String | Required, unique |
| `logoUrl` | String | Optional |
| `description` | String | Optional |
| `isActive` | Boolean | Default `true` |
| `createdAt`, `updatedAt` | Date | Auto |

#### `products` (already exists, cleaned up)

| Field | Type | Constraint / Rules |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `title` | String | Required |
| `slug` | String | Required, unique. Created by the server from the title |
| `description` | String | Required |
| `ratings` | Number | Default `0`. Never accepted from the request body |
| `currentPrice` | Number | Required, greater than 0 |
| `discountedPrice` | Number | Optional, 0 or more, not greater than `currentPrice` |
| `brandId` | ObjectId | Required, reference to `brands._id` |
| `categoryId` | ObjectId | Required, reference to `categories._id` |
| `color` | String | Optional |
| `isFeatured` | Boolean | Default `false` |
| `specs` | Object | Optional, free key/value pairs |
| `stockCount` | Integer | Required, 0 or more |
| `images` | Array of strings | Optional, image URLs |
| `warrantyMonth` | Integer | Optional, 0 or more |
| `createdAt`, `updatedAt` | Date | Auto |

`inStock` is **not stored**. Your responses include `inStock` and it is always `stockCount > 0`. Storing it would mean two fields that can disagree.

The **effective price** of a product is `discountedPrice` when it exists, otherwise `currentPrice`.

#### `cart`

| Field | Type | Constraint / Rules |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Required, reference to `users._id` |
| `productId` | ObjectId | Required, reference to `products._id` |
| `quantity` | Integer | Required, 1 or more |
| `createdAt`, `updatedAt` | Date | Auto |

One user can have one row per product. The pair (`userId`, `productId`) must be unique. The cart does **not** store the product name or price. Names and prices are read from `products` when the cart is shown, so they are never old or wrong.

#### `coupons`

| Field | Type | Constraint / Rules |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `code` | String | Required, unique. Stored in uppercase |
| `discountPercentage` | Number | Required, from 1 to 100 |
| `isActive` | Boolean | Default `true` |

Coupons are added directly in the database. There is no coupon management endpoint.

#### `orders`

| Field | Type | Constraint / Rules |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Required, reference to `users._id` |
| `customer` | Object | Required, delivery details (see below) |
| `paymentMethod` | String | Required, only `cod` is allowed |
| `items` | Array | Required, not empty. A copy of the products at the time of purchase (see below) |
| `subtotal` | Number | Required, 0 or more |
| `couponCode` | String or null | The coupon used, in uppercase, otherwise `null` |
| `discount` | Number | Required, 0 or more |
| `total` | Number | Required, 0 or more |
| `status` | String | Required, default `pending`, must be `pending`, `approved` or `cancelled` |
| `createdAt`, `updatedAt` | Date | Auto |
| `approvedAt` | Date | Set only when an admin approves the order |

`customer` object:

| Field | Rules |
| --- | --- |
| `fullName` | Required |
| `phone` | Required |
| `email` | Required, valid email format |
| `district` | Required |
| `address` | Required |
| `note` | Optional, default empty string |

Every object in `items`:

| Field | Description |
| --- | --- |
| `productId` | ObjectId of the product |
| `title` | Product title at the time of purchase |
| `price` | Effective price at the time of purchase |
| `quantity` | How many were bought |

The order keeps its own copy of title and price. If the admin changes a price later, old orders must not change.

### 4.2 Relationships

```
users 1 ---- N cart            (cart.userId)
users 1 ---- N orders          (orders.userId)
products 1 -- N cart           (cart.productId)
brands 1 ---- N products       (products.brandId)
categories 1 - N products      (products.categoryId)
orders contain items that copy product data (no live link)
```

- Deleting a product also deletes its cart rows. MongoDB will not do this for you, your code must.
- A product that is in a `pending` or `approved` order cannot be deleted.

### 4.3 Database level rules

Checking in the application is not enough. Add these rules to the database too. Do it in `config/db.js` when the server starts, and make it safe to run many times.

**Unique indexes**
- `users.email`
- `products.slug`, `categories.slug`, `brands.slug`
- `coupons.code`
- `cart`: (`userId`, `productId`)

**Other indexes (recommended)**
- `orders`: (`userId`, `createdAt` descending)
- `products`: `categoryId`, `brandId`

**Schema validators (`$jsonSchema`)** on these collections, so wrong data is refused even if your code has a bug:
- `users`: required fields, `role` must be `user` or `admin`
- `products`: `currentPrice` greater than 0, `stockCount` integer 0 or more
- `cart`: `quantity` integer 1 or more
- `orders`: `status` must be one of the three values, `total` 0 or more

A duplicate key error from MongoDB has the code `11000`. The error middleware must turn it into a `409` response.

### 4.4 Your existing data

Your current database was made for a different server. Clean it before you start.

**Collections you will stop using:** `user`, `account`, `session`, `verification`. They belong to the authentication library your frontend used. With JWT you do not need `session`, `account` or `verification`. Your new users live in the `users` collection (note the `s`). Old passwords were hashed with a different method, so old accounts cannot log in to the new server. Create new accounts through the signup endpoint.

**Fix with a one-time script (`scripts/fix-data.js`):**
- `products.brandId` and `products.categoryId` are strings. Convert them to ObjectId
- `createdAt` and `updatedAt` are strings in some documents. Convert all of them to real `Date` values
- Remove `inStock` and `status` from products (they repeat what `stockCount` says)
- Make sure every `slug` is unique and every coupon `code` is uppercase
- Drop the `cart` documents that contain `productName` and `productPrice`, or delete the two fields. The new cart does not store them
- Remove old test orders, or rebuild them in the new `items` format

---

## 5. Authentication Rules

- Passwords are hashed with `bcrypt`, salt rounds 8 to 12. The plain password is never stored or logged
- Tokens are created with `jsonwebtoken`. The payload is **exactly** `{ id, role }`. `id` is the user `_id` as a string
- Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN` (for example `5d`), `PORT`
- The server must refuse to start if `JWT_SECRET` or `MONGO_URI` is missing

**Authorization header.** The auth middleware must accept both formats:

```
Authorization: Bearer <token>
Authorization: <token>
```

**Which status code, and when**

| Situation | Code |
| --- | --- |
| No token, wrong token, malformed token or expired token | `401` |
| Token is fine but the role is not allowed (for example a `user` calling an admin endpoint) | `403` |
| Token is fine, role is allowed, but the resource belongs to someone else | `403` |
| The resource does not exist | `404` |
| The `:id` in the path is not a valid MongoDB ObjectId | `400` |

**Order of checks when an endpoint uses `:id`:**

1. Token and role (`401`, then `403`)
2. Body validation (`400`)
3. `:id` is a valid ObjectId (`400`)
4. The resource exists (`404`)
5. The resource belongs to this user, or the user is an admin (`403`)
6. Business rules (`400`, `409`)

If steps 4 and 5 are swapped, you will return the wrong status code.

**Signup and login rules**
- Signup email is trimmed and lowercased before it is checked or saved
- An email that already exists returns `409`
- Login with a wrong email and login with a wrong password return the **same message** and `401`
- The user's own `_id` and `role` always come from the decoded token (`req.user`). They never come from the request body or the URL
- Extend the `req.user` shape in one place only and use it everywhere

**Good to know:** a JWT is stateless. If you change a user's role in the database, the old token keeps the old role until it expires. That is why `JWT_EXPIRES_IN` should not be very long.

---

## 6. API Endpoints Specification

Base path: `/api/v1`

Summary:

| # | Method and path | Access |
| --- | --- | --- |
| 1 | `POST /api/v1/auth/signup` | Public |
| 2 | `POST /api/v1/auth/login` | Public |
| 3 | `GET /api/v1/categories` | Public |
| 4 | `GET /api/v1/brands` | Public |
| 5 | `GET /api/v1/products` | Public |
| 6 | `GET /api/v1/products/:id` | Public |
| 7 | `POST /api/v1/products` | Admin |
| 8 | `PATCH /api/v1/products/:id` | Admin |
| 9 | `DELETE /api/v1/products/:id` | Admin |
| 10 | `POST /api/v1/cart` | User |
| 11 | `GET /api/v1/cart` | User |
| 12 | `PATCH /api/v1/cart/:id` | User (own item) |
| 13 | `DELETE /api/v1/cart/:id` | User (own item) |
| 14 | `POST /api/v1/coupons/verify` | User |
| 15 | `POST /api/v1/orders` | User |
| 16 | `GET /api/v1/orders` | User |
| 17 | `GET /api/v1/orders/:id` | User (own order) or Admin |
| 18 | `PATCH /api/v1/orders/:id/cancel` | User (own order) |
| 19 | `GET /api/v1/admin/orders` | Admin |
| 20 | `PATCH /api/v1/admin/orders/:id/approve` | Admin |

For every endpoint below, `401` means the token is missing or not valid, and `403` means the role or ownership is not allowed. They are listed only when they can happen.

---

### Authentication Module

#### 1. User registration

- Endpoint: `POST /api/v1/auth/signup`
- Access: Public

Request body:

```json
{
  "name": "Sazidul Islam",
  "email": "sazid@gmail.com",
  "password": "securePassword123"
}
```

| Field | Rules |
| --- | --- |
| `name` | Required, string, not empty |
| `email` | Required, string, valid email format |
| `password` | Required, string, at least 6 characters |
| `role` | Not accepted. If it is sent, ignore it. The new user is always a `user` |

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "6b013e62999ed58ace8681e1",
    "name": "Sazidul Islam",
    "email": "sazid@gmail.com",
    "role": "user",
    "createdAt": "2026-11-21T06:46:58.447Z",
    "updatedAt": "2026-11-21T06:46:58.447Z"
  }
}
```

Error cases: `400` validation failure · `409` email already registered

#### 2. User login

- Endpoint: `POST /api/v1/auth/login`
- Access: Public

Request body:

```json
{
  "email": "sazid@gmail.com",
  "password": "securePassword123"
}
```

| Field | Rules |
| --- | --- |
| `email` | Required, string |
| `password` | Required, string, not empty |

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "6b013e62999ed58ace8681e1",
      "name": "Sazidul Islam",
      "email": "sazid@gmail.com",
      "role": "user"
    }
  }
}
```

Error cases: `400` validation failure · `401` invalid email or password (use the same message for both cases)

---

### Catalog Module

#### 3. Get all categories

- Endpoint: `GET /api/v1/categories`
- Access: Public
- Only categories with `isActive: true`, sorted by `name` (A to Z)

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Categories retrieved successfully",
  "data": [
    {
      "_id": "6affe6c7d72d9a510652350b",
      "name": "Laptops",
      "slug": "laptops",
      "description": "Ultrabooks, business notebooks, and everyday laptops for work, study, and travel.",
      "parentCategory": null,
      "isActive": true,
      "createdAt": "2026-11-20T06:19:00.000Z",
      "updatedAt": "2026-11-20T06:19:00.000Z"
    }
  ]
}
```

If there is nothing to show, the response is still `200` and `data` is an empty array `[]`.

#### 4. Get all brands

- Endpoint: `GET /api/v1/brands`
- Access: Public
- Same rules as categories: only active brands, sorted by `name`

Success response (`200 OK`): same shape as endpoint 3, with `message` set to `"Brands retrieved successfully"` and brand documents in `data`.

---

### Product Module

#### 5. Get all products

- Endpoint: `GET /api/v1/products`
- Access: Public

Optional query parameters:

| Query | Rules |
| --- | --- |
| `search` | Case-insensitive partial match on `title` or `description` |
| `categoryId` | Only products of this category. Must be a valid ObjectId, otherwise `400` |
| `brandId` | Only products of this brand. Must be a valid ObjectId, otherwise `400` |

Filters can be combined. Without any query, all products are returned, newest first (`createdAt`).

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [
    {
      "_id": "6b000af8d72d9a510652352f",
      "title": "Apple AirPods Pro 2nd Gen",
      "slug": "apple-airpods-pro-2nd-gen",
      "description": "True wireless earbuds powered by the Apple H2 chip...",
      "ratings": 4.8,
      "currentPrice": 249,
      "discountedPrice": 199,
      "brandId": "6affec0ad72d9a5106523521",
      "categoryId": "6affe6c7d72d9a5106523505",
      "color": "White",
      "isFeatured": true,
      "specs": {
        "connectivity": "Bluetooth 5.3",
        "batteryLife": "Up to 6 hours (30 hours with case)"
      },
      "stockCount": 42,
      "inStock": true,
      "images": [
        "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?w=800&h=800&fit=crop"
      ],
      "warrantyMonth": 12,
      "createdAt": "2026-11-20T08:46:00.000Z",
      "updatedAt": "2026-11-20T08:46:00.000Z"
    }
  ]
}
```

If nothing matches, the response is still `200` with `"data": []`.

Error cases: `400` invalid `categoryId` or `brandId`

#### 6. Get a single product

- Endpoint: `GET /api/v1/products/:id`
- Access: Public
- The response includes the brand and the category as nested objects (`_id`, `name`, `slug`)

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Product retrieved successfully",
  "data": {
    "_id": "6b000af8d72d9a510652352f",
    "title": "Apple AirPods Pro 2nd Gen",
    "slug": "apple-airpods-pro-2nd-gen",
    "description": "True wireless earbuds powered by the Apple H2 chip...",
    "ratings": 4.8,
    "currentPrice": 249,
    "discountedPrice": 199,
    "brandId": "6affec0ad72d9a5106523521",
    "categoryId": "6affe6c7d72d9a5106523505",
    "brand": {
      "_id": "6affec0ad72d9a5106523521",
      "name": "Apple",
      "slug": "apple"
    },
    "category": {
      "_id": "6affe6c7d72d9a5106523505",
      "name": "Audio",
      "slug": "audio"
    },
    "color": "White",
    "isFeatured": true,
    "specs": {
      "connectivity": "Bluetooth 5.3"
    },
    "stockCount": 42,
    "inStock": true,
    "images": [
      "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?w=800&h=800&fit=crop"
    ],
    "warrantyMonth": 12,
    "createdAt": "2026-11-20T08:46:00.000Z",
    "updatedAt": "2026-11-20T08:46:00.000Z"
  }
}
```

Error cases: `400` invalid id · `404` product not found

#### 7. Create a product

- Endpoint: `POST /api/v1/products`
- Access: Admin only

Request body:

```json
{
  "title": "Samsung Galaxy A57 5G 256GB",
  "description": "6.7-inch Super AMOLED display, 256GB storage and a 50MP main camera.",
  "currentPrice": 459,
  "discountedPrice": 419,
  "brandId": "6affec0ad72d9a5106523525",
  "categoryId": "6affe6c7d72d9a510652350c",
  "color": "Black",
  "isFeatured": false,
  "specs": {
    "display": "6.7-inch Super AMOLED",
    "storage": "256GB"
  },
  "stockCount": 30,
  "images": ["https://example.com/a57-front.jpg"],
  "warrantyMonth": 12
}
```

| Field | Rules |
| --- | --- |
| `title` | Required, string, not empty |
| `description` | Required, string, not empty |
| `currentPrice` | Required, number, greater than 0 |
| `discountedPrice` | Optional, number, 0 or more, not greater than `currentPrice` |
| `brandId` | Required, valid ObjectId of an existing brand |
| `categoryId` | Required, valid ObjectId of an existing category |
| `stockCount` | Required, integer, 0 or more |
| `color` | Optional, string |
| `isFeatured` | Optional, boolean, default `false` |
| `specs` | Optional, object |
| `images` | Optional, array of strings |
| `warrantyMonth` | Optional, integer, 0 or more |

Server rules:
- `slug` is created from the title (lowercase, words joined with `-`). It is never taken from the body
- `ratings` starts at `0`. `createdAt` and `updatedAt` are set by the server
- If the same slug already exists, return `409`

Success response (`201 Created`): `data` is the new product, in the same shape as an item in endpoint 5 (with `inStock`).

```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "6b0a1c2e5f9d4a3b7c8d9e01",
    "title": "Samsung Galaxy A57 5G 256GB",
    "slug": "samsung-galaxy-a57-5g-256gb",
    "ratings": 0,
    "currentPrice": 459,
    "discountedPrice": 419,
    "stockCount": 30,
    "inStock": true,
    "createdAt": "2026-12-01T10:00:00.000Z",
    "updatedAt": "2026-12-01T10:00:00.000Z"
  }
}
```

(The real response contains all product fields. The example is shortened.)

Error cases: `400` validation failure · `401` · `403` not an admin · `404` brand or category not found · `409` a product with this slug already exists

#### 8. Update a product

- Endpoint: `PATCH /api/v1/products/:id`
- Access: Admin only

Request body: any of `title`, `description`, `currentPrice`, `discountedPrice`, `brandId`, `categoryId`, `color`, `isFeatured`, `specs`, `stockCount`, `images`, `warrantyMonth`. Each sent field follows the same rules as in endpoint 7.

```json
{
  "currentPrice": 439,
  "stockCount": 25
}
```

Rules:
- Only the fields that were sent are changed
- If no updatable field is sent, return `400`
- `slug` never changes, even if the title changes
- After the update, `discountedPrice` must still not be greater than `currentPrice`. Check the final values, not only the sent ones
- If `brandId` or `categoryId` is sent, the brand or category must exist (`404` if not)
- `updatedAt` must be refreshed on every update
- A price change affects only new carts and new orders. Old orders keep their saved price

Success response (`200 OK`): `data` is the updated product, in the same shape as endpoint 6 without the nested `brand` and `category`.

```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "_id": "6b0a1c2e5f9d4a3b7c8d9e01",
    "title": "Samsung Galaxy A57 5G 256GB",
    "currentPrice": 439,
    "discountedPrice": 419,
    "stockCount": 25,
    "inStock": true,
    "updatedAt": "2026-12-01T11:00:00.000Z"
  }
}
```

(The real response contains all product fields. The example is shortened.)

Error cases: `400` empty body, validation failure, invalid id, or `discountedPrice` greater than `currentPrice` · `401` · `403` not an admin · `404` product, brand or category not found

#### 9. Delete a product

- Endpoint: `DELETE /api/v1/products/:id`
- Access: Admin only

Rules:
- A product that is inside any order with status `pending` or `approved` cannot be deleted (`400`)
- Otherwise the product is deleted, and **all cart rows of this product are deleted with it**

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Product deleted successfully",
  "data": null
}
```

Error cases: `400` invalid id, or the product is in a `pending` or `approved` order · `401` · `403` not an admin · `404` product not found

---

### Cart Module

All cart endpoints are for the role `user`. The owner of a cart row is always the user in the token.

#### 10. Add a product to the cart

- Endpoint: `POST /api/v1/cart`
- Access: User

Request body:

```json
{
  "productId": "6b000e18d72d9a510652354b",
  "quantity": 2
}
```

| Field | Rules |
| --- | --- |
| `productId` | Required, valid ObjectId |
| `quantity` | Required, integer, 1 or more |

Rules, in this order:
1. The product must exist (`404`)
2. If the user already has this product in the cart, add `quantity` to the old quantity. Otherwise create a new cart row
3. The final quantity in the cart must not be more than `stockCount` (`400`, message like `Insufficient stock`)

Success response: `201 Created` when a new row was created, `200 OK` when an old row was updated. `data` is the cart row.

```json
{
  "success": true,
  "message": "Product added to cart successfully",
  "data": {
    "_id": "6b051cd346380ba0d20935ad",
    "userId": "6b050919347e90dd37a70da3",
    "productId": "6b000e18d72d9a510652354b",
    "quantity": 2,
    "createdAt": "2026-11-24T06:10:00.000Z",
    "updatedAt": "2026-11-24T06:10:00.000Z"
  }
}
```

Error cases: `400` validation failure or not enough stock · `401` · `403` not a user · `404` product not found

#### 11. Get my cart

- Endpoint: `GET /api/v1/cart`
- Access: User
- Only the cart of the logged in user
- Product details and prices come from the `products` collection, at the time of the request
- `price` is the effective price. `lineTotal` is `price × quantity`. `subtotal` is the sum of all `lineTotal` values

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Cart retrieved successfully",
  "data": {
    "items": [
      {
        "_id": "6b051cd346380ba0d20935ad",
        "productId": "6b000e18d72d9a510652354b",
        "title": "Samsung Galaxy A57 5G 256GB",
        "image": "https://example.com/a57-front.jpg",
        "price": 419,
        "quantity": 2,
        "lineTotal": 838,
        "stockCount": 30
      }
    ],
    "subtotal": 838
  }
}
```

An empty cart returns `200` with `"items": []` and `"subtotal": 0`.

Error cases: `401` · `403` not a user

#### 12. Update a cart item quantity

- Endpoint: `PATCH /api/v1/cart/:id`
- Access: User (only own cart item). `:id` is the cart row `_id`

Request body:

```json
{
  "quantity": 3
}
```

| Field | Rules |
| --- | --- |
| `quantity` | Required, integer, 1 or more. It **replaces** the old quantity |

Rules: the new quantity must not be more than the product's `stockCount` (`400`). `updatedAt` is refreshed.

Success response (`200 OK`): `data` is the updated cart row (same shape as endpoint 10).

```json
{
  "success": true,
  "message": "Cart updated successfully",
  "data": {
    "_id": "6b051cd346380ba0d20935ad",
    "userId": "6b050919347e90dd37a70da3",
    "productId": "6b000e18d72d9a510652354b",
    "quantity": 3,
    "createdAt": "2026-11-24T06:10:00.000Z",
    "updatedAt": "2026-11-24T06:20:00.000Z"
  }
}
```

Error cases: `400` validation failure, invalid id, or not enough stock · `401` · `403` not a user, or the cart row belongs to someone else · `404` cart item not found

#### 13. Remove a cart item

- Endpoint: `DELETE /api/v1/cart/:id`
- Access: User (only own cart item)

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Cart item removed successfully",
  "data": null
}
```

Error cases: `400` invalid id · `401` · `403` not a user, or the cart row belongs to someone else · `404` cart item not found

---

### Coupon Module

#### 14. Verify a coupon

- Endpoint: `POST /api/v1/coupons/verify`
- Access: User

Request body:

```json
{
  "code": "electro25"
}
```

| Field | Rules |
| --- | --- |
| `code` | Required, string, not empty. Trim it and convert it to uppercase before searching |

Rules: the coupon must exist and have `isActive: true`.

Success response (`200 OK`):

```json
{
  "success": true,
  "message": "Coupon is valid",
  "data": {
    "code": "ELECTRO25",
    "discountPercentage": 25
  }
}
```

Error cases: `400` validation failure · `401` · `403` not a user · `404` coupon not available

---

### Order Module

#### 15. Place an order

- Endpoint: `POST /api/v1/orders`
- Access: User
- The order is made from the cart of the logged in user

Request body:

```json
{
  "customer": {
    "fullName": "Sazidul Islam",
    "phone": "01857247176",
    "email": "sazid@gmail.com",
    "district": "Rajshahi",
    "address": "510/24, Basar Road, Boalia",
    "note": ""
  },
  "paymentMethod": "cod",
  "couponCode": "ELECTRO25"
}
```

| Field | Rules |
| --- | --- |
| `customer.fullName`, `customer.phone`, `customer.district`, `customer.address` | Required, string, not empty |
| `customer.email` | Required, valid email format |
| `customer.note` | Optional, string |
| `paymentMethod` | Required, must be `cod` |
| `couponCode` | Optional, string |

The client **never** sends prices, subtotal, discount, total or user id. If they are sent, ignore them. The server calculates everything.

Rules, in this order:
1. The cart must not be empty (`400`)
2. Every item must have enough stock. If any item does not, return `400` (message like `Insufficient stock for <title>`) and change nothing
3. If `couponCode` is sent, the coupon must exist and be active (`400`, message `Invalid coupon code`)
4. Calculate: each item `price` is the effective price. `subtotal` is the sum of `price × quantity`. `discount` is `subtotal × discountPercentage / 100`. `total` is `subtotal − discount`. Round money to 2 decimals
5. Reduce `stockCount` of every product by the bought quantity
6. Save the order with status `pending`, with `items` copied from the products
7. Empty the cart of the user

Steps 5 to 7 must not leave the data half done. Two users buying the last item at the same time must not both succeed, and stock must never go below 0.

Success response (`201 Created`):

```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "_id": "6b0583c545319b1223fa2167",
    "userId": "6b013e62999ed58ace8681e1",
    "customer": {
      "fullName": "Sazidul Islam",
      "phone": "01857247176",
      "email": "sazid@gmail.com",
      "district": "Rajshahi",
      "address": "510/24, Basar Road, Boalia",
      "note": ""
    },
    "paymentMethod": "cod",
    "items": [
      {
        "productId": "6b000f51d72d9a510652355f",
        "title": "ASUS ROG Xbox Ally X 1TB Handheld Console",
        "price": 949,
        "quantity": 1
      },
      {
        "productId": "6b000e18d72d9a510652354b",
        "title": "Samsung Galaxy A57 5G 256GB",
        "price": 419,
        "quantity": 2
      }
    ],
    "subtotal": 1787,
    "couponCode": "ELECTRO25",
    "discount": 446.75,
    "total": 1340.25,
    "status": "pending",
    "createdAt": "2026-11-24T12:32:05.639Z",
    "updatedAt": "2026-11-24T12:32:05.639Z"
  }
}
```

Error cases: `400` validation failure, empty cart, not enough stock, or invalid coupon · `401` · `403` not a user

#### 16. Get my orders

- Endpoint: `GET /api/v1/orders`
- Access: User
- Only orders of the logged in user, newest first

Success response (`200 OK`): `data` is an array of orders (same shape as `data` in endpoint 15).

```json
{
  "success": true,
  "message": "Orders retrieved successfully",
  "data": []
}
```

If the user has no orders, `data` is an empty array `[]`.

Error cases: `401` · `403` not a user

#### 17. Get a single order

- Endpoint: `GET /api/v1/orders/:id`
- Access: User (own order) or Admin (any order)

Success response (`200 OK`): `data` is one order (same shape as `data` in endpoint 15), with `message` set to `"Order retrieved successfully"`.

Error cases: `400` invalid id · `401` · `403` a user asking for someone else's order · `404` order not found

Remember the check order: invalid id (`400`), then not found (`404`), then ownership (`403`).

#### 18. Cancel my order

- Endpoint: `PATCH /api/v1/orders/:id/cancel`
- Access: User (own order only)
- No request body

Rules, in this order:
1. Invalid id (`400`), order not found (`404`), order belongs to another user (`403`)
2. Only a `pending` order can be cancelled. If the status is `approved` or `cancelled`, return `409`
3. Set the status to `cancelled`, refresh `updatedAt`, and add the quantity of every item back to the product `stockCount`

Success response (`200 OK`): `data` is the updated order (status `cancelled`), with `message` set to `"Order cancelled successfully"`.

Error cases: `400` invalid id · `401` · `403` not a user, or the order belongs to another user · `404` order not found · `409` the order is not `pending`

#### 19. Get all orders (admin)

- Endpoint: `GET /api/v1/admin/orders`
- Access: Admin only
- Orders of all users, newest first

Optional query parameter:

| Query | Rules |
| --- | --- |
| `status` | Only orders with this status. Must be `pending`, `approved` or `cancelled`, otherwise `400` |

Success response (`200 OK`): `data` is an array of orders (same shape as endpoint 15), with `message` set to `"Orders retrieved successfully"`. No orders means `[]`.

Error cases: `400` invalid `status` · `401` · `403` not an admin

#### 20. Approve an order (admin)

- Endpoint: `PATCH /api/v1/admin/orders/:id/approve`
- Access: Admin only
- No request body

Rules, in this order:
1. Invalid id (`400`), order not found (`404`)
2. Only a `pending` order can be approved. If the status is `approved` or `cancelled`, return `409`
3. Set the status to `approved`, set `approvedAt` and refresh `updatedAt`

Success response (`200 OK`): `data` is the updated order (status `approved`, with `approvedAt`), with `message` set to `"Order approved successfully"`.

Error cases: `400` invalid id · `401` · `403` not an admin · `404` order not found · `409` the order is not `pending`

---

## 7. Common Mistakes to Avoid

**1. Not matching the endpoint and response exactly**
Copy the path, method, body keys, message and response structure from this document. Every response uses `success`, `message`, `data`. Errors use `success: false` and `message`, and `errors` when validation fails.

**2. Only one `Authorization` header format**
The auth middleware must accept `Authorization: Bearer <token>` and `Authorization: <token>`. When you test with Postman, always use the full `https://...` URL for a live server. Without `https://` Postman starts with `http`, the server redirects, and the `Authorization` header can be dropped. You then see "token missing" even though you sent it.

**3. Mixing up 400, 401, 403 and 404**
- Token missing, wrong or expired: `401`
- Token fine, role or ownership wrong: `403`
- `:id` is not a valid ObjectId: `400`
- Resource does not exist: `404`. Check this **before** ownership (`403`)

**4. Trusting the client**
- The user id and role come only from the token
- Prices, `subtotal`, `discount` and `total` are calculated by the server from the database. A customer could send `"total": 1` otherwise
- Signup never accepts a role. If it did, anyone could register as an admin

**5. NoSQL injection**
MongoDB queries are objects. If you pass `req.body.email` straight into a query and an attacker sends `{ "email": { "$ne": "" }, "password": "x" }`, the filter becomes a query operator. Always check that email, password, code and ids are **strings** in your validation before they reach the repository. This is the MongoDB version of "never join user input into an SQL string".

**6. Using user input in a regex**
For `search`, build a case-insensitive `$regex` only after escaping special characters such as `.`, `*`, `(` and `+`. If you do not, a search for `(` crashes the query, and a bad pattern can make it very slow.

**7. Forgetting that MongoDB has no foreign keys**
- Deleting a product must delete its cart rows (your code does it)
- Check that a `brandId` or `categoryId` really exists before saving a product
- Checking is not enough on its own. Add the unique indexes and `$jsonSchema` validators from section 4.3

**8. Wrong update behavior**
- Update only the fields that were sent. No field at all is a `400`
- Refresh `updatedAt` on every update
- Validate the final prices (`discountedPrice` against `currentPrice`), not only the sent ones

**9. Stock handling**
- Never read stock, check it in JavaScript, and then write it back in a separate step. Two requests can pass the check together. Use one conditional update, for example "reduce `stockCount` by N only where `stockCount` is at least N", and check how many documents it changed
- If an order has several items and the third one fails, the first two must be put back. You can use a MongoDB transaction (needs a replica set, which Atlas gives you) or undo the earlier changes yourself. Both are acceptable, half done data is not
- Cancelling an order must give the stock back

**10. Database access outside the repository**
Controllers and services must not import the database. If you see `collection(...)` anywhere but a repository file, move it.

**11. Leaking errors**
- Stack traces and raw MongoDB errors never go into a response
- The global error handler must turn these into clean JSON: your `AppError`, invalid JSON body (`400`), MongoDB duplicate key code `11000` (`409`), and everything else (`500`, message `Internal Server Error`)
- Express 5 passes errors from async handlers to the error middleware by itself, so you do not need `try/catch` in every controller

**12. One `MongoClient` per request**
Create the client once at startup and reuse it. Creating a new client for every request opens a new connection pool each time and will exhaust your database.

**13. Forgetting to start the server only after the database is ready**
Connect to MongoDB, create indexes and validators, then call `app.listen`.

**14. Inconsistent data**
References must be ObjectId everywhere, never a string in one place and an ObjectId in another. Dates must be `Date` values, never strings.

**15. Route order**
Express matches routes from top to bottom. If you add a fixed path like `/orders/stats` later, put it before `/orders/:id`.

---

## 8. Production-Ready Folder Structure

```
electro-backend/
├── README.md
├── package.json
├── .env
├── .env.example
├── .gitignore
├── scripts/
│   ├── seed-admin.js          creates the first admin user (run once)
│   └── fix-data.js            one-time cleanup of the old data (section 4.4)
└── src/
    ├── app.js                 express app, middleware pipeline, routes
    ├── server.js              connects to the database, then starts listening
    ├── config/
    │   ├── env.js             reads and checks environment variables
    │   └── db.js              MongoClient, collection getters, indexes, validators
    ├── middleware/
    │   ├── auth.middleware.js       token check and role check
    │   ├── validate.middleware.js   runs a validator function and sends the 400 response
    │   └── error.middleware.js      not found handler and global error handler
    ├── utils/
    │   ├── AppError.js
    │   ├── sendResponse.js
    │   └── objectId.js              isValidObjectId and toObjectId helpers
    └── modules/
        ├── auth/
        │   ├── auth.route.js
        │   ├── auth.controller.js
        │   ├── auth.service.js
        │   ├── auth.repository.js
        │   └── auth.validation.js
        ├── category/
        │   └── (route, controller, service, repository)
        ├── brand/
        │   └── (route, controller, service, repository)
        ├── product/
        │   └── (route, controller, service, repository, validation)
        ├── cart/
        │   └── (route, controller, service, repository, validation)
        ├── coupon/
        │   └── (route, controller, service, repository, validation)
        └── order/
            ├── order.route.js          endpoints 15 to 18
            ├── order.admin.route.js    endpoints 19 and 20, mounted at /api/v1/admin/orders
            ├── order.controller.js
            ├── order.service.js
            ├── order.repository.js
            └── order.validation.js
```

What each layer does:

| Layer | Does | Never does |
| --- | --- | --- |
| Route | Connects a path and method to middleware and a controller | Business logic |
| Validation | Checks the shape and type of the request (returns a list of field errors) | Database calls |
| Controller | Reads `req`, calls one service function, sends the response | Database calls, business rules |
| Service | Business rules, the order of checks, throws `AppError` | Touching `req` or `res`, writing queries |
| Repository | Every MongoDB query, and nothing else | Business rules, throwing HTTP errors |

Rules for the structure:

- One module per feature. A module only talks to its own repository. If the order service needs a product, it calls the product service or a repository function that you export on purpose, and it does not copy the query
- Shared code (errors, response helper, id helper) lives in `utils`
- Nothing is hard coded. Secrets and URLs come from `.env`
- `.env` is in `.gitignore`. `.env.example` lists the four variable names with placeholder values

`.env.example`:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=5d
PORT=8000
```

---

## 9. Suggested Practice Plan

This is only a suggestion. Build one endpoint at a time and test it in Postman before you start the next one.

1. **Day 1:** Read this document twice. Create the project and folders. Write `env.js`, `db.js` (connection, indexes, validators), `AppError`, `sendResponse` and the error middleware. Run `fix-data.js`
2. **Day 2:** Auth: signup, login, the auth middleware with the role check, and `seed-admin.js`
3. **Day 3:** Categories, brands, and the product endpoints (public ones first, then the admin ones)
4. **Day 4:** Cart and the coupon check
5. **Day 5:** Orders: place, my orders, one order, cancel, admin list, approve. The stock rules take the most time
6. **Day 6:** Test every endpoint again in Postman (also the error cases), write the project README, deploy and test the live link

For each endpoint, follow the same steps: write the route, write the validator, write the repository query, write the service rules in the right order, write the controller, then test the success case and every error case.

---

## 10. Deployment and Final Checklist

1. Deploy the backend to Render, Railway or Vercel
2. Host the database on MongoDB Atlas. Add the hosting provider to the Atlas network access list
3. Set the four environment variables on the hosting service. Redeploy after you change them
4. After deployment, test **every** endpoint again with the live link (always starting with `https://`), not only on localhost
5. Your project `README.md` must contain: project overview, live deployment URL, setup instructions, `.env.example`, and the full API documentation
6. The repository is public and has at least 10 meaningful commits. Commit as you build each part, not everything on the last day
7. Make sure no secret (`.env`, database password, `JWT_SECRET`) was ever committed
8. Before you finish, open the GitHub link and the live link in an incognito window
9. Run a last check that the server compiles and starts from a clean install (`npm install` then `npm start`)

---

## 11. Concept Check Questions

When the project is done, answer these out loud, in your own words, without reading. If you can explain them using your own code, you understand the project.

1. **JWT authentication flow:** What happens from the login request to a protected request? What is inside the token and what is not? What happens when it expires?
2. **Role based authorization (RBAC):** How does your middleware decide between `401` and `403`? Where do ownership checks happen and why there?
3. **NoSQL injection and input validation:** How can an attacker break a MongoDB query with a JSON body? Why do you validate types before the repository?
4. **MongoDB connection handling:** Why do you create one `MongoClient` and reuse it? What is the connection pool and what goes wrong with a new client per request?
5. **Centralized error handling:** Why one error middleware? How does `AppError` help? What must never appear in an error response?

---

## 12. Rules for Practice

- Write all the code yourself. The goal is practice, not a finished project
- When you are stuck, try for 20 to 30 minutes first, read the related part of this document again, then ask for a **concept or a hint**, not for the full solution
- When you ask, write what you tried and where exactly you are stuck
- Be ready to explain any line of your code, in any file
