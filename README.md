# HOW TO RUN THE DOCUMENT MANAGEMENT SYSTEM

Complete guide from setup to running the application.

---

## PREREQUISITES

Before starting, make sure to verify installations.

### Verify Installations:

```bash
node --version
npm --version
psql --version
```

---

## COMPLETE SETUP - STEP BY STEP

### STEP 1: Download Project Files

1. Download the files
2. Extract to your desired location, e.g., `C:\Users\ASUS\Documents\`
3. You should have:
```
C:\Users\ASUS\Documents\document_management\
├── backend\
└── frontend\
```

---

### STEP 2: Backend Setup

#### A. Install Dependencies

```bash
cd C:\Users\ASUS\Documents\document_management\backend
npm install
```

This installs all required packages (express, pg, bcryptjs, etc.)

#### B. Create Environment File

Create `.env` file in `backend` folder:

**Method 1: Manually**
- Right-click in `backend` folder → New → Text Document
- Name it `.env` (remove .txt extension)
- Open with Notepad and paste:

```env
PORT=3001
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=dms_db
DB_PORT=5432
JWT_SECRET=dms_secret_key_change_this_in_production_12345
JWT_EXPIRES_IN=24h
UPLOAD_DIR=uploads
```

#### C. Create Uploads Folder

```bash
mkdir uploads
```

#### D. Create Admin Account

**This is REQUIRED before first run!**

```bash
npm run create:admin
```

You should see:
```
=================================
Admin Account Credentials:
=================================
Email: admin@dms.com
Password: password
Role: ADMIN
=================================
```

#### E. Start Backend Server

```bash
npm start
```

You should see:
```
=== Database Configuration ===
DB_HOST: localhost
DB_USER: postgres
DB_PASSWORD: ***
DB_NAME: dms_db
DB_PORT: 5432
==============================

Connected to PostgreSQL
Server running on port 3001
```

**Keep this terminal open**

---

### STEP 3: Frontend Setup

Open a **NEW terminal window**

#### A. Install Dependencies

```bash
cd C:\Users\ASUS\Documents\document_management\frontend
npm install
```

#### B. Start Frontend Server

```bash
npm run dev
```

You should see:
```
ready - started server on 0.0.0.0:3000
```

**Keep this terminal open too**

---

## VERIFICATION

Now you should have:
- **Terminal 1:** Backend running on port 3001
- **Terminal 2:** Frontend running on port 3000

### Test the Application:

1. Open browser: http://localhost:3000
2. Should redirect to login page
3. Login with:
   - Email: `admin@dms.com`
   - Password: `password`
4. Should go to dashboard
5. Should see "Requests" tab (admin only)

---

## DAILY USAGE

After initial setup, to use the system:

1. **Start Backend:**
```bash
cd backend
npm start
```

2. **Start Frontend:**
```bash
cd frontend
npm run dev
```

3. **Open Browser:**
http://localhost:3000

4. **Login:**
- Admin: admin@dms.com / password