# HelpDesk UltraSoft

A modern, full-featured Ticket Management System built with Laravel 12, Inertia.js (React), and Tailwind CSS.

## 🚀 About The Project

HelpDesk UltraSoft is designed to streamline customer support and IT service management. It enables users to submit tickets via email or a web portal, automates ticket creation from incoming emails, and provides a powerful dashboard for technicians and managers to track and resolve issues.

### Key Features

*   **⚡ Modern Stack:** Built with the latest Laravel 12, React 19, and Inertia 2.0 (Modern Monolith Architecture).

*   **📧 Email Integration:** Automatically converts incoming emails (via IMAP) into support tickets.
    *   Creates accounts for new users automatically.
    *   Syncs replies between email and the ticket dashboard.

*   **👥 Role-Based Access Control:**
    *   **Manager:** Full system access, user management, and reporting.
    *   **Technician:** Manage assigned tickets, update statuses, and communicate with clients.
    *   **Client:** Submit tickets, view history, and reply to ongoing issues.

*   **🎨 Premium UI/UX:** Sleek, responsive design using Tailwind CSS, Radix UI, and Lucide Icons.

*   **📊 Dashboard & Analytics:** Visual insights into ticket status, priority, and resolution times.

*   **🔒 Secure Authentication:** Powered by Laravel Fortify and Sanctum.

---

## 🛠️ Technology Stack

### Backend
*   **Framework:** Laravel 12.0 (PHP 8.2+)
*   **Authentication:** Laravel Fortify (Headless) & Sanctum (API)
*   **Authorization:** Spatie Laravel Permission (RBAC)
*   **Email Processing:** Webklex Laravel IMAP
*   **Architecture:** Service Layer Pattern, Job Queues, Event-Driven Notifications

### Frontend
*   **Core:** React 19, Inertia.js 2.0
*   **Styling:** Tailwind CSS 4.0, Shadcn/ui (Radix Primitives & Headless UI)
*   **Icons:** Lucide React
*   **Visualization:** Chart.js (react-chartjs-2)
*   **Notifications:** React Hot Toast
*   **Utils:** Date-fns, clsx, tailwind-merge

### Tools & DevOps
*   **Build:** Vite 7.0
*   **Environment:** Laravel Sail (Docker)
*   **Testing:** Pest PHP
*   **Reporting:** Barryvdh DOMPDF, Maatwebsite Excel

---

## ⚙️ Installation & Setup

Follow these steps to set up the project locally.

### Prerequisites

*   PHP >= 8.2
*   Composer
*   Node.js & npm
*   MySQL

### 1. Clone the Repository

```bash
git clone <repository-url>
cd pfe
```

### 2. Install Dependencies

```bash
# Install PHP dependencies
composer install

# Install Node.js dependencies
npm install
```

### 3. Environment Configuration

Copy the example environment file and configure it.

```bash
cp .env.example .env
```

Update `.env` with your database and email credentials:

```env
DB_DATABASE=ticketing_db
DB_USERNAME=root
DB_PASSWORD=

# Email Sending (SMTP) - Required for notifications
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=zaineib.benameur05@gmail.com
MAIL_PASSWORD=zlhipqfkbbuzjqrr
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=zaineib.benameur05@gmail.com
MAIL_FROM_NAME=""

# Email Fetching (IMAP) - Required for email-to-ticket
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_ENCRYPTION=ssl
IMAP_USERNAME=zaineib.benameur05@gmail.com
IMAP_PASSWORD=zlhipqfkbbuzjqrr
IMAP_PROTOCOL=imap
```

### 4. Database Setup

Create the database and run migrations/seeders.

```bash
php artisan key:generate
php artisan migrate --seed
```

### 5. Run the Application

You need two terminals running simultaneously:

**Terminal 1 (Backend Server):**
```bash
php artisan serve
```

**Terminal 2 (Frontend Builder):**
```bash
npm run dev
```

**Terminal 3 (Scheduler - Optional but recommended for email import):**
```bash
php artisan schedule:work
```

Access the app at `http://localhost:8000`.

---

## 📧 Email Automation

To enable automatic ticket creation from emails:

1.  Ensure your `.env` IMAP settings are correct.
2.  Run the import command manually to test:
    ```bash
    php artisan tickets:import-mail
    ```
3.  For continuous checking, keep the scheduler running:
    ```bash
    php artisan schedule:work
    ```

---

## 👤 Default Users (Seeder)

The database seeder creates the following accounts for testing (Password: `password`):

*   **Manager:** `manager@ticketing.com`
*   **Technicians:** `tech1@ticketing.com`, `tech2@ticketing.com`

> **Note:** For email notifications to work with these accounts, update them in the database to use valid email aliases (e.g., `your.email+tech1@gmail.com`).

---

## 🤝 Contributing

1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/NewFeature`).
3.  Commit your changes (`git commit -m 'Add NewFeature'`).
4.  Push to the branch (`git push origin feature/NewFeature`).
5.  Open a Pull Request.
