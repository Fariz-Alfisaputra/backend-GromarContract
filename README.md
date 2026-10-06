# Gromar Backend API

Backend Express.js + Prisma ORM + PostgreSQL untuk platform Gromar.

## 🐳 Docker Deployment & Containerization (Modul 4 - UTS)

### Docker Hub Repository
* **Repository:** `https://hub.docker.com/r/farizalfisaputra/gromar-backend` 
* **Tag Image:** `:v1-UTS` (contoh: `farizalfisaputra/gromar-backend:v1-UTS`)

### Menjalankan dengan Docker Compose
Aplikasi backend beserta database PostgreSQL dapat dijalankan sekaligus menggunakan Docker Compose:

```bash
# 1. Jalankan PostgreSQL dan Backend
docker compose up -d

# 2. Cek status container
docker compose ps

# 3. Matikan service
docker compose down
```

### Build & Push Manual ke Docker Hub
```bash
# Build image
docker compose build

# Tag image dengan username Docker Hub
docker tag gromar/backend:v1-UTS farizalfisaputra/gromar-backend:v1-UTS

# Push ke Docker Hub
docker push farizalfisaputra/gromar-backend:v1-UTS
```

---

## 🚀 Quick Start (Local Development)

### 1. Isi Environment Variables di `.env`

Salin dari `.env.example` lalu sesuaikan isinya:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key
DATABASE_URL="postgresql://gromar:gromar123@localhost:5432/gromar_db?schema=public"
MIDTRANS_SERVER_KEY=SB-Mid-server-XXXXXXXXXXXXXXXX
MIDTRANS_CLIENT_KEY=SB-Mid-client-XXXXXXXXXXXXXXXX
```

### 2. Jalankan Backend

```bash
npm run dev
```

Server berjalan di `http://localhost:5000`

---

## 📋 Available Scripts

| Script | Keterangan |
|---|---|
| `npm run dev` | Jalankan server development (hot-reload) |
| `npm run build` | Compile TypeScript ke JavaScript |
| `npm start` | Jalankan production build |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Push schema ke database |
| `npm run db:migrate` | Jalankan database migration |
| `npm run db:seed` | Isi database dengan data sample |
| `npm run db:studio` | Buka Prisma Studio (GUI database) |
| `npm run db:reset` | Reset database + seed ulang |

---

## 🔗 API Endpoints

### Auth
| Method | URL | Keterangan |
|---|---|---|
| POST | `/api/auth/register` | Daftar akun baru |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Info user (butuh token) |

### Products
| Method | URL | Keterangan |
|---|---|---|
| GET | `/api/products` | Daftar produk (filter: `?category=&search=&sort=&page=&limit=`) |
| GET | `/api/products/:slug` | Detail produk |
| POST | `/api/products` | Tambah produk (Admin) |
| PUT | `/api/products/:id` | Update produk (Admin) |
| DELETE | `/api/products/:id` | Hapus produk (Admin) |

### Cart
| Method | URL | Keterangan |
|---|---|---|
| GET | `/api/cart` | Lihat keranjang |
| POST | `/api/cart` | Tambah item `{ productId, quantity }` |
| PUT | `/api/cart/:id` | Update quantity `{ quantity }` |
| DELETE | `/api/cart/:id` | Hapus item |
| DELETE | `/api/cart/clear` | Kosongkan keranjang |

### Orders
| Method | URL | Keterangan |
|---|---|---|
| POST | `/api/orders` | Buat order dari keranjang → dapat Snap Token |
| GET | `/api/orders` | Daftar order user |
| GET | `/api/orders/:id` | Detail order |
| GET | `/api/orders/all` | Semua order (Admin) |
| PATCH | `/api/orders/:id/status` | Update status (Admin) |

### Payment
| Method | URL | Keterangan |
|---|---|---|
| POST | `/api/payment/webhook` | Webhook Midtrans (auto-update status) |
| GET | `/api/payment/snap-token/:orderId` | Get Snap token |

---

## 👤 Demo Accounts (Seed)

| Role | Email | Password |
|---|---|---|
| Admin | admin@gromar.id | admin123 |
| Customer | user@gromar.id | customer123 |

---

## 🏗️ Project Structure

```
backend-gromar/
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Seed data
├── src/
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Auth + Admin middleware
│   ├── routes/             # Route definitions
│   ├── services/           # Midtrans payment service
│   ├── lib/                # Prisma client singleton
│   ├── types/              # TypeScript types
│   ├── app.ts              # Express app setup
│   └── index.ts            # Server entry point
├── Dockerfile              # Docker container definition (Debian node:22-slim)
├── docker-compose.yml      # Multi-container orchestration (Backend + Postgres)
├── entrypoint.sh           # Migration & startup script
└── .env                    # Environment variables
```
