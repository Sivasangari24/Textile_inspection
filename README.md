# 🧵 Secure Textile Quality Inspection Management System (MERN Stack)

An enterprise-grade, modern, and responsive web application designed for the textile manufacturing and apparel export industry. The system enforces strict quality assurance protocols—from raw yarn spinning lots to finished woven fabric rolls—complying with **ASTM D5430 4-Point Inspection Standards** and **ISO 9001:2015 Quality Management Systems**.

---

## 🎨 UI/UX Theme & Visual Palette

The application is styled with an elegant, textile-industry-themed interface:
- **Navy Blue Primary:** `#0b132b`, `#1c2541`, `#1e293b` (representing precision industrial engineering)
- **Lavender & Indigo Accents:** `#6366f1`, `#818cf8`, `#ede9fe` (representing delicate thread and woven cloth)
- **Soft Greys & Pure White:** `#f8fafc`, `#ffffff` (clean laboratory inspection standards)
- **Textile Motifs:** Spindle needles, interwoven fabric textures, yarn coils, and ASTM defect density gauges.
- **Custom Textile Logo:** Intertwined yarn ball, weaving shield, and inspection spindle.

---

## 🚀 Key Modules & Capabilities

### 1. User Login and Authentication (Module 1)
- **Secure Authentication:** JWT (JSON Web Tokens) with 256-bit signature and bcrypt password hashing.
- **Role-Based Access Control:** Configured for `Admin`, `Quality Inspector`, and `Production Manager`.
- **Form Controls:** Password visibility toggle (Show/Hide), "Remember Me" persistent device storage, and "Forgot Password" modal.
- **Demo Credentials:** Instant one-click demo login buttons for testing.
- **Protected Routes:** Secure React router guards with token expiration interception.

### 2. Textile Production Management (Module 2)
- **Automated Batch Tracking:** Unique Batch ID generator (e.g. `BATCH-2026-0001`).
- **Comprehensive Specs:** Fabric name, fabric type (Cotton Twill, Denim, Poplin, Mulberry Silk, Linen, Knit, etc.), yarn material composition, and yarn lot references.
- **Manufacturing Telemetry:** Quantity produced (Meters), measured weight (GSM: g/m²), color shade, and roll width / size details (e.g., 58" / 148 cm).
- **Loom Information:** Loom machine designation and production supervisor assignment.
- **Production Status:** `Planned`, `In Production`, `Completed`, `Under Inspection`, `Dispatched`.
- **Full CRUD:** Add, View, Edit, and Delete production records with dynamic multi-criteria search and filter.

### 3. Fabric Quality Inspection (Module 3)
- **Production Batch Association:** Direct linkage to production batches via MongoDB ObjectId references, auto-populating fabric name, type, and width.
- **Configurable ASTM D5430 4-Point System:** Calculates total penalty points from recorded defect lengths (`1-pt <=3"`, `2-pt 3"-6"`, `3-pt 6"-9"`, `4-pt >9"`) and computes points per 100 sq. yards (`(Penalty Points × 3600) / (Length in Yards × Width in Inches)`).
- **Configurable Acceptance Limits:** Inspector-configurable thresholds for maximum 4-Point score, maximum shrinkage (%), and minimum color fastness grade to determine Pass / Fail verdicts.
- **Physical & Chemical Testing:** Tensile strength pull resistance (Newtons), dimensional shrinkage (%), and color fastness to washing (Grade 1–5).
- **Manual Visual Inspection Photos:** Multi-file image uploader (Multer) for archiving inspection photos for manual review (no automated AI defect detection).
- **Search & Multi-Filter:** Search by ID/fabric/inspector and filter by Batch ID, result (Pass/Fail), and date range.
- **Printable Inspection Certificate:** Formal mill audit document with signature block, compliance stamp, and print capability.

### 4. Yarn Quality Inspection (Module 4)
- **Pre-Production Auditing:** Inspect raw yarn lots before committing to high-speed warping and loom weaving.
- **Spinning Parameters:** Yarn count (e.g. `40s Ne Compact`, `16s Ne Ring`, `150D/48F`), yarn spinning type (Ring-Spun Combed, Carded, Open-End Rotor, Vortex, Filament), and yarn color.
- **Laboratory Metrics:** Yarn tenacity / strength (RKM / cN/tex), yarn uniformity (Uster CVm%), and hairiness index (H).
- **Supplier Traceability:** Supplier name, mill location, and lot batch certificates.
- **Status Approval:** `Approved`, `Rejected`, or `Pending` with inspector recommendations.

### 5. Interactive Real-Time Dashboard
- **Summary KPI Cards:** Total Batches, Fabric Inspections, Yarn Inspections, Approved lots, and Non-compliant rejections.
- **Compliance Ratio Bar:** Visual gauge showing approved vs. rejected inspection percentages.
- **Defect Telemetry Graph:** Breakdown of warp flaws, weft flaws, and surface stains across tested yardage.
- **Recent Batches & Audit Feed:** Live timeline of the latest loom outputs and inspection certifications.
- **Quick-Action Modals:** Direct shortcuts to register batches or initiate inspections.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router DOM v6, Axios, Lucide Icons |
| **Styling** | Custom CSS3 Textile Design System, Modern Flexbox & Grid, Glassmorphism Cards |
| **Backend** | Node.js, Express.js RESTful API, Multer (image uploads), Cors, Dotenv |
| **Security** | JSON Web Tokens (JWT), Bcrypt.js, Route Middleware, Request Sanitization |
| **Database** | MongoDB with Mongoose ODM (Relationships, Virtuals & Aggregation Pipelines) |

---

## 📦 Directory Structure

```
Textileinspection/
├── backend/
│   ├── config/
│   │   └── db.js                       # MongoDB connection & fallback handler
│   ├── controllers/
│   │   ├── authController.js           # Login, Register, Forgot Password
│   │   ├── productionController.js     # Production CRUD & ID generation
│   │   ├── qualityInspectionController.js # Fabric QA & ASTM 4-Point scoring
│   │   ├── yarnInspectionController.js # Yarn QA & tenacity auditing
│   │   └── dashboardController.js      # Aggregated metrics & defect telemetry
│   ├── middleware/
│   │   ├── auth.js                     # JWT verification & role authorization
│   │   └── upload.js                   # Multer image upload storage
│   ├── models/
│   │   ├── User.js                     # User schema with bcrypt hashing
│   │   ├── Production.js               # Production batch schema
│   │   ├── QualityInspection.js        # Fabric QA inspection schema
│   │   └── YarnInspection.js           # Pre-production yarn inspection schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productionRoutes.js
│   │   ├── qualityInspectionRoutes.js
│   │   ├── yarnInspectionRoutes.js
│   │   └── dashboardRoutes.js
│   ├── utils/
│   │   └── seedData.js                 # Initial realistic textile demo data
│   ├── uploads/                        # Uploaded fabric inspection images
│   ├── .env                            # Environment configuration
│   ├── package.json
│   └── server.js                       # Express application entry point
├── frontend/
│   ├── public/
│   │   └── logo.svg                    # Custom SVG textile emblem
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx              # Main app layout with Navbar & Sidebar
│   │   │   ├── Logo.jsx                # Vector brand logo
│   │   │   ├── Modal.jsx               # Accessible animated modal
│   │   │   ├── Navbar.jsx              # Top bar with notifications & user profile
│   │   │   ├── ProtectedRoute.jsx      # Auth route guard
│   │   │   ├── Sidebar.jsx             # Collapsible textile navigation menu
│   │   │   └── StatCard.jsx            # Metric card with textile styling
│   │   ├── context/
│   │   │   └── AuthContext.jsx         # Global user & notification state
│   │   ├── pages/
│   │   │   ├── Login.jsx               # Module 1: Login & demo accounts
│   │   │   ├── Register.jsx            # Module 1: User registration
│   │   │   ├── Dashboard.jsx           # Main KPI dashboard & defect telemetry
│   │   │   ├── Production/
│   │   │   │   ├── ProductionList.jsx  # Module 2: Production records
│   │   │   │   └── ProductionModal.jsx # Module 2: Add/Edit batch modal
│   │   │   ├── QualityInspection/
│   │   │   │   ├── QualityInspectionList.jsx # Module 3: Fabric QA
│   │   │   │   ├── QualityInspectionModal.jsx# Module 3: Inspection form
│   │   │   │   └── InspectionCertificateModal.jsx # Official QA certificate
│   │   │   └── YarnInspection/
│   │   │       ├── YarnInspectionList.jsx    # Module 4: Yarn QA
│   │   │       └── YarnInspectionModal.jsx   # Module 4: Yarn inspection form
│   │   ├── services/
│   │   │   └── api.js                  # Axios interceptor instance
│   │   ├── App.jsx                     # Router declaration
│   │   ├── index.css                   # Textile theme styling
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json
└── README.md
```

---

## ⚡ Getting Started & Running the Application

### Prerequisites
- **Node.js:** v18 or higher (v26 LTS recommended)
- **MongoDB:** Local MongoDB daemon (`mongodb://127.0.0.1:27017`) or MongoDB Atlas cloud connection URI.

---

### Step 1: Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install backend dependencies (if not already installed):
   ```bash
   npm install
   ```
3. Configure environment variables in `.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/textile_inspection
   JWT_SECRET=textile_secure_jwt_secret_key_2026_qms
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```
4. Start the Express API server:
   ```bash
   npm start
   ```
   *The server starts on port `5000` and automatically populates the database with realistic sample users, production batches, and inspection audits!*

---

### Step 2: Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies (if not already installed):
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## 🔑 Demo Login Accounts

You can sign in using any of the following pre-configured demonstration accounts, or click the **Quick Demo Login** buttons on the login screen:

| Role | Email Address | Password | Privileges |
| :--- | :--- | :--- | :--- |
| **Quality Inspector** | `inspector@textile-qms.com` | `inspector123` | Log & certify fabric and yarn quality inspections |
| **Administrator** | `admin@textile-qms.com` | `admin123` | Full access across all batches and audit history |
| **Production Manager** | `manager@textile-qms.com` | `manager123` | Oversee weaving batches, loom schedules, and roll outputs |

---

## 📋 API Endpoints Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Create a new user account
- `POST /api/auth/login` - Sign in and receive JWT token
- `GET /api/auth/me` - Retrieve current user profile (Protected)
- `POST /api/auth/forgot-password` - Request password recovery instructions

### Production Batches (`/api/production`)
- `GET /api/production` - Get all batches (supports `?search=`, `?status=`, `?fabricType=`)
- `GET /api/production/next-id` - Get next auto-generated batch ID
- `GET /api/production/:id` - Get single batch details and associated inspections
- `POST /api/production` - Create a new production batch
- `PUT /api/production/:id` - Update existing batch
- `DELETE /api/production/:id` - Remove batch and its inspection logs

### Fabric Quality Inspections (`/api/quality-inspections`)
- `GET /api/quality-inspections` - Get fabric inspections (supports `?search=`, `?result=`, `?batchId=`)
- `GET /api/quality-inspections/next-id` - Get next auto-generated inspection ID
- `GET /api/quality-inspections/:id` - Get single inspection report
- `POST /api/quality-inspections` - Create inspection record (supports image uploads via `multipart/form-data`)
- `PUT /api/quality-inspections/:id` - Update inspection record
- `DELETE /api/quality-inspections/:id` - Delete inspection record

### Yarn Quality Inspections (`/api/yarn-inspections`)
- `GET /api/yarn-inspections` - Get yarn inspections (supports `?search=`, `?status=`, `?yarnType=`)
- `GET /api/yarn-inspections/next-id` - Get next auto-generated yarn inspection ID
- `GET /api/yarn-inspections/:id` - Get single yarn inspection record
- `POST /api/yarn-inspections` - Record incoming yarn lot inspection
- `PUT /api/yarn-inspections/:id` - Update yarn inspection record
- `DELETE /api/yarn-inspections/:id` - Delete yarn inspection record

### Dashboard Metrics (`/api/dashboard`)
- `GET /api/dashboard/stats` - Consolidated KPI metrics, compliance ratio, defect charts, and recent activity logs

---

## 📜 License
Developed for Secure Textile Quality Inspection Management. Licensed under the ISC License.

