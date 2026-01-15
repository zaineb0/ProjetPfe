# Installation Guide

Follow these steps to set up the ticketing platform locally.

## Prerequisites

- PHP 8.2+
- Composer
- Node.js & NPM
- SQLite (or another database supported by Laravel)

## Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pfe
   ```

2. **Install PHP dependencies**
   ```bash
   composer install
   ```

3. **Install JS dependencies**
   ```bash
   npm install
   ```

4. **Environment Setup**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   *Note: Ensure `DB_CONNECTION` is set (default is `sqlite`).*

5. **Database Migration & Seeding**
   ```bash
   php artisan migrate:fresh --seed
   ```

6. **Run the Application**
   - Start the Laravel server:
     ```bash
     php artisan serve
     ```
   - Start the Vite dev server:
     ```bash
     npm run dev
     ```

7. **Login Credentials (Seeded)**
   - **Admin**: `admin@example.com` / `password`
   - **Manager**: `manager@example.com` / `password`
   - **Technician**: `tech1@example.com`, `tech2@example.com`, `tech3@example.com` / `password`
   - **Client**: Check the `users` table for generated client emails.

## Testing

Run the automated tests:
```bash
php artisan test
```
