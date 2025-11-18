# MedGuardian - System Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                            │
│                     (Browser - Frontend)                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │Dashboard │  │Medications│  │ Profile  │  │Emergency │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  HTML5 + CSS3 (Flexbox/Grid) + Vanilla JavaScript (ES6+)       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP/HTTPS
                              │ REST API Calls
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXPRESS.JS SERVER                           │
│                     (Node.js Backend)                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                  Middleware Layer                         │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐         │  │
│  │  │   CORS     │  │    Auth    │  │ Validation │         │  │
│  │  │  Handler   │  │    JWT     │  │  Express   │         │  │
│  │  └────────────┘  └────────────┘  └────────────┘         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    API Routes                             │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐         │  │
│  │  │   Users    │  │Medications │  │   Intake   │         │  │
│  │  │  /api/     │  │  /api/     │  │  /api/     │         │  │
│  │  │  users     │  │medications │  │  intake    │         │  │
│  │  └────────────┘  └────────────┘  └────────────┘         │  │
│  │  ┌────────────┐                                           │  │
│  │  │ Emergency  │                                           │  │
│  │  │  /api/     │                                           │  │
│  │  │ emergency  │                                           │  │
│  │  └────────────┘                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Mongoose ODM
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      MONGODB DATABASE                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │    Users     │  │ Medications  │  │   Intakes    │         │
│  │ Collection   │  │  Collection  │  │  Collection  │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                  │
│  Indexes, Relationships, Data Validation                        │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Registration Flow
```
User Input → Frontend Validation → POST /api/users/register
    → Express Validator → Password Hashing (bcrypt)
    → Save to MongoDB → Generate JWT Token
    → Return Token + User Data → Store in localStorage
    → Redirect to Dashboard
```

### 2. Medication Management Flow
```
Add Medication:
User Input → POST /api/medications → JWT Auth Check
    → Validate Data → Create Medication Document
    → Generate Intake Schedules → Save to MongoDB
    → Return Success → Update UI

View Medications:
Page Load → GET /api/medications → JWT Auth Check
    → Query MongoDB → Return Medications Array
    → Render in UI Grid
```

### 3. Daily Tracking Flow
```
View Today's Schedule:
Dashboard Load → GET /api/intake/today → JWT Auth Check
    → Query Intakes (today's date) → Populate Medication Details
    → Return Schedule → Render in UI

Mark as Taken:
User Click → POST /api/intake/:id/taken → JWT Auth Check
    → Update Status + Timestamp → Notify Family (flag)
    → Return Updated Record → Refresh Dashboard
```

### 4. Emergency Summary Flow
```
Emergency Page → GET /api/emergency/summary → JWT Auth Check
    → Query User Profile → Query Active Medications
    → Query Recent Intakes (7 days) → Aggregate Data
    → Return Complete Summary → Render in UI
    → Print Option Available
```

## Component Architecture

### Frontend Components

```
public/
├── index.html
│   ├── Auth Screen (Login/Register)
│   ├── Navigation Bar
│   ├── Dashboard Page
│   │   ├── Stats Cards
│   │   ├── Today's Schedule
│   │   └── Compliance Chart
│   ├── Medications Page
│   │   ├── Medications Grid
│   │   └── Add/Edit Modal
│   ├── Profile Page
│   │   └── Profile Form
│   └── Emergency Page
│       └── Emergency Summary
│
├── app.js
│   ├── API Helper Functions
│   ├── Authentication Logic
│   ├── Navigation Handler
│   ├── Dashboard Functions
│   ├── Medication CRUD
│   ├── Profile Management
│   ├── Emergency Summary
│   └── Notification System
│
└── styles.css
    ├── Global Styles
    ├── Auth Styles
    ├── Navigation Styles
    ├── Dashboard Styles
    ├── Card Styles
    ├── Form Styles
    ├── Modal Styles
    └── Responsive Media Queries
```

### Backend Components

```
Backend/
├── server.js
│   ├── Express Setup
│   ├── MongoDB Connection
│   ├── Middleware Configuration
│   ├── Route Registration
│   └── Error Handling
│
├── models/
│   ├── User.js
│   │   ├── Schema Definition
│   │   ├── Password Hashing Hook
│   │   └── Password Comparison Method
│   ├── Medication.js
│   │   ├── Schema Definition
│   │   └── Indexes
│   └── Intake.js
│       ├── Schema Definition
│       └── Indexes
│
├── routes/
│   ├── users.js
│   │   ├── Register
│   │   ├── Login
│   │   ├── Get Profile
│   │   └── Update Profile
│   ├── medications.js
│   │   ├── List Medications
│   │   ├── Get Single
│   │   ├── Create
│   │   ├── Update
│   │   └── Delete
│   ├── intake.js
│   │   ├── Today's Schedule
│   │   ├── History
│   │   ├── Mark Taken
│   │   ├── Mark Missed
│   │   └── Statistics
│   └── emergency.js
│       └── Get Summary
│
└── middleware/
    └── auth.js
        ├── Extract JWT Token
        ├── Verify Token
        └── Attach User ID
```

## Database Schema Relationships

```
┌─────────────────┐
│      User       │
│  _id (PK)       │◄─────────┐
│  name           │          │
│  email          │          │
│  password       │          │
│  age            │          │
│  healthCond...  │          │
│  allergies      │          │
│  emergencyCon...│          │
│  familyCont...  │          │
└─────────────────┘          │
                             │
                             │ userId (FK)
                             │
┌─────────────────┐          │
│   Medication    │          │
│  _id (PK)       │◄─────────┤
│  userId (FK)    │──────────┘
│  name           │
│  dosage         │          ┌─────────────────┐
│  frequency      │          │     Intake      │
│  times[]        │          │  _id (PK)       │
│  startDate      │          │  userId (FK)    │───┐
│  endDate        │          │  medicationId   │───┼──┐
│  instructions   │          │  scheduledTime  │   │  │
│  isActive       │◄─────────│  actualTime     │   │  │
└─────────────────┘          │  status         │   │  │
                             │  notes          │   │  │
                             │  photoUrl       │   │  │
                             │  notificationS..│   │  │
                             │  familyNotif... │   │  │
                             └─────────────────┘   │  │
                                                    │  │
                                                    │  │
                             References:            │  │
                             medicationId (FK) ─────┘  │
                             userId (FK) ──────────────┘
```

## Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Security Layers                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. Frontend Security                                        │
│     ├── Input Validation (Client-side)                      │
│     ├── JWT Token Storage (localStorage)                    │
│     └── HTTPS (Production)                                   │
│                                                              │
│  2. Transport Security                                       │
│     ├── CORS Configuration                                   │
│     ├── HTTPS/TLS (Production)                              │
│     └── Secure Headers                                       │
│                                                              │
│  3. API Security                                             │
│     ├── JWT Authentication Middleware                        │
│     ├── Token Verification                                   │
│     ├── Protected Routes                                     │
│     └── Input Validation (express-validator)                │
│                                                              │
│  4. Database Security                                        │
│     ├── Password Hashing (bcrypt)                           │
│     ├── Schema Validation                                    │
│     ├── MongoDB Authentication                               │
│     └── Connection String Security (.env)                   │
│                                                              │
│  5. Environment Security                                     │
│     ├── Environment Variables (.env)                        │
│     ├── Secret Key Management                               │
│     └── .gitignore Configuration                            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Production Deployment                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Frontend (Static Files)                                     │
│  ├── Vercel / Netlify / Render                              │
│  └── CDN Distribution                                        │
│                                                              │
│  Backend (Node.js Server)                                    │
│  ├── Render / Heroku / Railway                              │
│  ├── Environment Variables                                   │
│  └── Auto-scaling                                            │
│                                                              │
│  Database (MongoDB)                                          │
│  ├── MongoDB Atlas (Cloud)                                   │
│  ├── Automatic Backups                                       │
│  ├── Replica Sets                                            │
│  └── Global Distribution                                     │
│                                                              │
│  Monitoring & Logging                                        │
│  ├── Server Logs                                             │
│  ├── Error Tracking                                          │
│  └── Performance Monitoring                                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack Summary

### Frontend
- **HTML5**: Semantic markup, ARIA attributes
- **CSS3**: Flexbox, Grid, Responsive design
- **JavaScript ES6+**: Async/await, Fetch API, DOM manipulation

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **Mongoose**: MongoDB ODM

### Database
- **MongoDB**: NoSQL document database
- **Indexes**: Optimized queries
- **Relationships**: References between collections

### Security
- **JWT**: Stateless authentication
- **bcrypt**: Password hashing
- **express-validator**: Input validation
- **CORS**: Cross-origin resource sharing

### Development Tools
- **nodemon**: Auto-reload during development
- **dotenv**: Environment variable management
- **Git**: Version control

## Performance Optimizations

1. **Database Indexes**: Fast queries on userId, dates, status
2. **Pagination Ready**: API supports limit/skip parameters
3. **Efficient Queries**: Populate only required fields
4. **Client-side Caching**: localStorage for auth token
5. **Responsive Images**: Optimized for mobile devices
6. **Minification Ready**: CSS/JS can be minified for production

## Scalability Considerations

1. **Horizontal Scaling**: Stateless JWT authentication
2. **Database Sharding**: MongoDB supports sharding
3. **Caching Layer**: Redis can be added for sessions
4. **Load Balancing**: Multiple server instances possible
5. **CDN Integration**: Static assets can be served via CDN
6. **Microservices Ready**: Routes can be split into separate services

---

**Architecture Version**: 1.0.0  
**Last Updated**: November 2024  
**Team**: Anushka Dudhe & Sehajdeep Kaur
