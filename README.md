# E-Commerce Product Catalog (Scalable Backend Design)

A full-stack product catalog built with **React**, **Node.js + Express**, and **MongoDB**, demonstrating scalable backend design patterns for an internship submission.

## Features

- Product listing with **search** (MongoDB text index), **filtering** (category, price range, rating, brand, in-stock, tags), and **sorting**
- **Category-based data modeling** with one level of parent/child nesting (e.g. Electronics → Laptops)
- **Backend pagination** (`page`/`limit` query params) and **MongoDB indexes** matched to real query patterns (text index, compound category+price index, etc. — see `models/Product.js`)
- **API-driven frontend** — React never talks to the database; every request goes through `client/src/services/api.js`, a single documented REST contract
- **Data validation and sanitization** — `express-validator` on every input field, `express-mongo-sanitize` blocking NoSQL operator-injection, `helmet` for security headers
- **Modular backend services** — controllers (HTTP) → services (business logic) → models (data), each in its own folder
- **RESTful API standards** — plural resource nouns, correct HTTP verbs/status codes, consistent JSON envelope, centralized error handling

## Project structure

```
ecommerce-catalog/
├── server/
│   ├── src/
│   │   ├── config/db.js            # MongoDB connection
│   │   ├── models/                 # Product, Category (Mongoose schemas + indexes)
│   │   ├── services/               # Business logic (productService, categoryService)
│   │   ├── controllers/            # Thin HTTP layer, calls services
│   │   ├── routes/                 # RESTful route definitions
│   │   ├── middleware/             # validators.js, errorHandler.js
│   │   ├── utils/                  # pagination, query builder, slugify, ApiError
│   │   └── seed/seed.js            # Populates demo categories + products
│   ├── .env.example
│   └── package.json
└── client/
    ├── src/
    │   ├── services/api.js         # Single place the frontend talks to the backend
    │   ├── hooks/useProductCatalog.js
    │   ├── components/             # SearchBar, FilterSidebar, ProductCard, ProductGrid, Pagination
    │   ├── pages/CatalogPage.jsx
    │   ├── App.js / App.css
    │   └── index.js
    ├── .env.example
    └── package.json
```

## Setup (you already have MongoDB installed locally from the chat app project — reuse it)

### 1. Backend

```bash
cd server
cp .env.example .env      # defaults already point to your local MongoDB
npm install
npm run seed               # populates demo categories + products
npm run dev
```

Server starts on `http://localhost:5000`.

**API endpoints:**
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/products` | List products — supports `?search=&category=&minPrice=&maxPrice=&minRating=&inStock=&brand=&tags=&sort=&page=&limit=` |
| GET | `/api/products/:id` | Get one product |
| POST | `/api/products` | Create a product |
| PATCH | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Soft-delete (deactivate) a product |
| GET | `/api/categories` | List all categories |
| POST | `/api/categories` | Create a category |

Try it directly in a browser once running: `http://localhost:5000/api/products?minPrice=50&sort=price_asc&limit=5`

### 2. Frontend

```bash
cd client
cp .env.example .env
npm install
npm start
```

Opens `http://localhost:3000` — a live catalog page with search, category/price/rating filters, sorting, and pagination.

## How the pieces fit together

1. **Search & filtering** — `utils/queryBuilder.js` turns validated query params into a MongoDB filter object. Free-text search uses a weighted text index (`Product.js`) so name matches rank above description matches.
2. **Pagination** — `utils/pagination.js` normalizes `page`/`limit` and returns both the Mongo `skip`/`limit` values and ready-to-send metadata (`totalPages`, `hasNextPage`, etc.), used identically across endpoints.
3. **Category modeling** — `Category` documents can reference a `parent` category, letting the frontend render "Electronics → Laptops" style nesting without a separate join table.
4. **Validation & sanitization** — every route runs its field-level rules (`middleware/validators.js`) before the controller ever runs; `express-mongo-sanitize` strips any `$`/`.`-prefixed keys from input to block operator injection.
5. **Modular services** — `services/productService.js` owns all product business rules (slug generation, category-existence checks, soft delete). Controllers never touch Mongoose directly, so this logic is reusable from a script, a cron job, or a future GraphQL layer without rewriting anything.
6. **RESTful design** — resources are plural nouns (`/products`, `/categories`), verbs map to HTTP methods (GET/POST/PATCH/DELETE), and every response uses the same `{ success, ...data }` / `{ success: false, message }` envelope via the central error handler.

## Scalability notes (for your write-up)

- **Indexes are deliberate, not automatic** — each one in `Product.js` matches an actual query the API runs (text search, category+price browsing, brand filter). Indexing everything "just in case" would slow down writes for no benefit.
- **Stateless API** — no server-side sessions; any request can be served by any server instance, which is what makes horizontal scaling (multiple Node processes behind a load balancer) straightforward.
- **Soft deletes** (`isActive: false`) instead of removing documents — keeps referential integrity if products are later linked to orders/carts.
- **Pagination is mandatory, not optional** — `listProducts` never returns an unbounded result set, which protects the database and network regardless of catalog size.
- Read-heavy catalog traffic like this is also a natural fit for a caching layer (e.g. Redis) in front of `GET /api/products` if traffic grew — the service layer's clean boundary makes that a drop-in addition later.
