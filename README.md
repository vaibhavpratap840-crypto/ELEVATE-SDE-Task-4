# CredVault — Full Stack Certificate Issuing & Verification Platform (ELEVATE SDE Task 4)

A complete full-stack web application connecting the **CredVault** frontend with the **Node.js + Express + SQLite** backend APIs. All citizen and admin workflows run on live database records with JWT-protected admin routes.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`Fetch API`)
- **Backend:** Node.js, Express.js
- **Database:** SQLite (`sqlite3`)
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs`

## Features & End-to-End Flow

- **Request Certificate (`/request`)**: Submits citizen details to `POST /api/applications`, validates inputs, saves to SQLite, and returns a real `APP-XXXX` ID.
- **Track Application (`/track`)**: Fetches live application status (`Pending`, `Approved`, `Rejected`) from `GET /api/applications/track/:applicationId`.
- **Verify Certificate (`/verify`)**: Publicly verifies issued certificates (`Valid` or `Revoked`) via `GET /api/certificates/verify/:certificateId`.
- **Admin Login (`/admin/login`)**: Authenticates via `POST /api/admin/login` (default: `admin` / `admin`) and stores a JWT token to protect admin pages.
- **Admin Applications (`/admin/applications`)**: Lists all applications (`GET /api/admin/applications`), approves applications to auto-generate a `CERT-XXXX` certificate (`PATCH /api/admin/applications/:applicationId/approve`), or rejects them (`PATCH /api/admin/applications/:applicationId/reject`).
- **Admin Certificates (`/admin/certificates`)**: Lists all issued certificates (`GET /api/admin/certificates`) and revokes certificates (`PATCH` / `GET /api/admin/certificates/:certificateId/revoke`) without modifying the original application record.

## Setup & Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/vaibhavpratap840-crypto/ELEVATE-SDE-Task-4.git
   cd ELEVATE-SDE-Task-4
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the full-stack server (serves both API and Frontend):
   ```bash
   npm start
   ```
4. Open `http://localhost:5000` in your browser.

## Screenshots

### 1. Home Page
![Home Page](screenshots/home.png)

### 2. Request Certificate Page
![Request Certificate](screenshots/request.png)

### 3. Track Application Page
![Track Application](screenshots/track.png)

### 4. Verify Certificate Page
![Verify Certificate](screenshots/verify.png)

### 5. Admin Login Page
![Admin Login](screenshots/admin-login.png)

### 6. Admin Applications Page
![Admin Applications](screenshots/admin-applications.png)

### 7. Admin Certificates Page
![Admin Certificates](screenshots/admin-certificates.png)
