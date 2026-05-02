# Roth Shop — POS System

A self-hosted point-of-sale system for a small accessories shop.  
Built with **vanilla JS + PHP 8 + SQLite** — zero external dependencies.

---

## Quick Start (Docker — recommended)

**Prerequisites:** Docker + Docker Compose installed.

```bash
# 1. Clone / unzip the project
cd roth_shop

# 2. Copy the env template and edit it
cp .env.example .env
#    → open .env and adjust values as needed

# 3. Build & run
docker compose up -d

# 4. Open your browser
open http://localhost:8080
```

The SQLite database is created automatically on first launch and stored in a
named Docker volume (`roth_data`), so your data survives container restarts.

---

## Quick Start (Shared Hosting / cPanel)

1. Upload all files to your `public_html` (or any subfolder).
2. Copy `.env.example` → `.env` and edit the values.
3. Make sure PHP 8.0+ is selected in cPanel → **MultiPHP Manager**.
4. Ensure the `data/` directory is writable by the web server:
   ```bash
   chmod 775 data/
   ```
5. Visit your site URL.

> **Note:** The `.htaccess` rules block direct access to `.env` and `data/`.  
> If your host uses Nginx, ask your provider to add the equivalent `location` rules.

---

## Environment Variables

| Variable              | Default              | Description                                    |
|-----------------------|----------------------|------------------------------------------------|
| `APP_NAME`            | `Roth Shop`          | Shop name (displayed in invoices)              |
| `APP_ENV`             | `production`         | `production` or `development`                  |
| `APP_DEBUG`           | `false`              | Show PHP errors (`true` for local dev only)    |
| `DB_PATH`             | `data/roth_shop.db`  | Path to SQLite file (relative to project root) |
| `CORS_ORIGIN`         | `*`                  | Restrict CORS to your domain in production     |
| `TAX_RATE`            | `0.10`               | Applied tax rate (10 %)                        |
| `DISCOUNT_THRESHOLD`  | `500`                | Cart subtotal that triggers the discount       |
| `DISCOUNT_RATE`       | `0.05`               | Discount percentage (5 %)                      |
| `API_USER` / `API_PASS` | *(blank)*          | Enable HTTP Basic Auth on the API (optional)   |

---

## Project Structure

```
roth_shop/
├── .env                 ← your local config  (never commit)
├── .env.example         ← template to commit
├── .gitignore
├── .htaccess            ← Apache security & caching rules
├── Dockerfile
├── README.md
├── docker-compose.yml
│
├── index.html           ← single-page app shell
├── app.js               ← all frontend logic
├── styles.css           ← all styles
│
├── src/
│   └── logo.png
│
├── api/
│   ├── .htaccess        ← locks down the API directory
│   ├── config.php       ← .env loader + env() helper
│   ├── db.php           ← PDO factory + schema migrations + seed
│   ├── products.php     ← GET / POST / PUT / DELETE /api/products.php
│   └── sales.php        ← GET / POST /api/sales.php
│
└── data/                ← auto-created, gitignored
    └── roth_shop.db     ← SQLite database
```

---

## Development Mode

```bash
# In .env, set:
APP_ENV=development
APP_DEBUG=true
```

Then run with live file mounting:

```bash
# Uncomment the volume line in docker-compose.yml first
docker compose up
```

---

## Backup

```bash
# Dump the database
cp data/roth_shop.db backups/roth_shop_$(date +%Y%m%d).db

# Or inside Docker
docker exec roth_shop sqlite3 /var/www/html/data/roth_shop.db ".backup /tmp/backup.db"
docker cp roth_shop:/tmp/backup.db ./backups/
```

---

## API Reference

### Products

| Method | Endpoint                      | Body / Params                                | Response         |
|--------|-------------------------------|----------------------------------------------|------------------|
| GET    | `/api/products.php`           | —                                            | `Product[]`      |
| POST   | `/api/products.php`           | `{name, barcode, price, stock, category}`    | `Product` (201)  |
| PUT    | `/api/products.php?id=X`      | any subset of POST fields                    | `Product`        |
| DELETE | `/api/products.php?id=X`      | —                                            | `{deleted: id}`  |

### Sales

| Method | Endpoint           | Body                                                              | Response        |
|--------|--------------------|-------------------------------------------------------------------|-----------------|
| GET    | `/api/sales.php`   | —                                                                 | `Sale[]`        |
| POST   | `/api/sales.php`   | `{invoiceNo, date, method, subtotal, discount, tax, total, items}` | `Sale` (201)   |

---

## License

MIT — free to use, modify, and deploy.
