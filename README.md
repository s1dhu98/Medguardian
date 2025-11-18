# MedGuardian - Smart Medication Management System

A comprehensive medication management system built with Node.js, Express, MongoDB, and vanilla JavaScript.

## Features

### Core Features (Must-Haves)
1. **Smart Medication Reminders** - Timely notifications for medication schedules
2. **Family Notification System** - Automatic alerts to family members
3. **Medicine Intake Tracking** - Complete adherence monitoring
4. **Emergency Summary Access** - Quick medical information for first responders
5. **User-Friendly Dashboard** - Intuitive interface for managing medications

### Technical Stack
- **Frontend**: HTML5, CSS3 (Flexbox/Grid), Vanilla JavaScript (ES6+)
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) with bcrypt
- **Validation**: express-validator

## Project Structure

```
medguardian/
├── models/
│   ├── User.js          # User schema with authentication
│   ├── Medication.js    # Medication schema
│   └── Intake.js        # Medication intake tracking
├── routes/
│   ├── users.js         # Authentication & profile routes
│   ├── medications.js   # CRUD operations for medications
│   ├── intake.js        # Intake tracking & statistics
│   └── emergency.js     # Emergency summary endpoint
├── middleware/
│   └── auth.js          # JWT authentication middleware
├── public/
│   ├── index.html       # Frontend HTML
│   ├── app.js           # Frontend JavaScript
│   └── styles.css       # Responsive CSS
├── server.js            # Express server setup
├── package.json         # Dependencies
└── .env.example         # Environment variables template
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Setup Steps

1. **Clone the repository**
```bash
cd medguardian
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` file:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/medguardian
JWT_SECRET=your_secure_secret_key_here
NODE_ENV=development
```

4. **Start MongoDB**
```bash
# If using local MongoDB
mongod
```

5. **Run the application**
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

6. **Access the application**
Open your browser and navigate to: `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)

### Medications
- `GET /api/medications` - Get all medications (protected)
- `GET /api/medications/:id` - Get single medication (protected)
- `POST /api/medications` - Create medication (protected)
- `PUT /api/medications/:id` - Update medication (protected)
- `DELETE /api/medications/:id` - Delete medication (protected)

### Intake Tracking
- `GET /api/intake/today` - Get today's schedule (protected)
- `GET /api/intake/history?days=7` - Get intake history (protected)
- `POST /api/intake/:id/taken` - Mark as taken (protected)
- `POST /api/intake/:id/missed` - Mark as missed (protected)
- `GET /api/intake/stats?days=7` - Get compliance statistics (protected)

### Emergency
- `GET /api/emergency/summary` - Get emergency summary (protected)

## Database Schema

### User Model
- name, email, password (hashed)
- age, healthConditions, allergies
- emergencyContact, familyContacts[]
- timestamps

### Medication Model
- userId (ref: User)
- name, dosage, frequency
- times[], startDate, endDate
- instructions, isActive
- timestamps

### Intake Model
- userId (ref: User)
- medicationId (ref: Medication)
- scheduledTime, actualTime
- status (pending/taken/missed/skipped)
- notes, photoUrl
- notificationSent, familyNotified
- timestamps

## Features Implementation

### CRUD Operations ✅
- Create, Read, Update, Delete medications
- User profile management
- Intake record tracking

### Data Persistence ✅
- MongoDB for permanent storage
- Indexed queries for performance
- Relationship management with references

### Authentication & Security ✅
- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Input validation

### Responsive Design ✅
- Mobile-first approach
- Flexbox/Grid layouts
- ARIA attributes for accessibility
- Print-friendly emergency summary

### Compliance Tracking ✅
- Daily medication schedules
- Status tracking (taken/missed/pending)
- 7-day compliance statistics
- Visual dashboard with charts

## Development Team

**Students:**
- Anushka Dudhe (Roll No: 251810700086)
- Sehajdeep Kaur (Roll No: 251810700108)

**Academic Details:**
- Year & Section: Sem-1 / Sec-B
- Project Type: Product
- Success Metric: 80% CRUD functionality ✅

## Future Enhancements (Stretch Goals)

1. Voice and Smartwatch Integration
2. AI-Based Health Insights
3. Cloud Sync and Backup
4. Doctor and Pharmacy Integration
5. Multilingual Support
6. Push Notifications (Firebase/Twilio)
7. Photo upload for medication verification
8. SMS/Email notifications to family

## License

MIT License - Academic Project

## Support

For issues or questions, please contact the development team.
