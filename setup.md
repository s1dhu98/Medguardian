# MedGuardian Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup MongoDB

**Option A: Local MongoDB**
- Install MongoDB from https://www.mongodb.com/try/download/community
- Start MongoDB service:
  ```bash
  mongod
  ```

**Option B: MongoDB Atlas (Cloud)**
- Create free account at https://www.mongodb.com/cloud/atlas
- Create a cluster
- Get connection string
- Update MONGODB_URI in .env file

### 3. Configure Environment
```bash
# Copy example env file
cp .env.example .env
```

Edit `.env` file with your settings:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/medguardian
JWT_SECRET=change_this_to_a_random_secure_string
NODE_ENV=development
```

### 4. Start the Server
```bash
# Development mode (auto-reload)
npm run dev

# OR Production mode
npm start
```

### 5. Access Application
Open browser: http://localhost:3000

## First Time Usage

1. **Register Account**
   - Click "Register" on login page
   - Fill in: Name, Email, Age, Password
   - Click "Register" button

2. **Complete Profile**
   - Go to "Profile" tab
   - Add health conditions, allergies
   - Add emergency contact
   - Add family contact emails
   - Click "Save Profile"

3. **Add Medications**
   - Go to "Medications" tab
   - Click "+ Add Medication"
   - Fill in medication details
   - Click "Save Medication"

4. **Track Daily Intake**
   - Go to "Dashboard"
   - View today's schedule
   - Mark medications as "Taken" or "Missed"
   - View compliance statistics

5. **Emergency Summary**
   - Go to "Emergency" tab
   - View complete medical summary
   - Print for emergency responders

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Verify network connectivity

### Port Already in Use
- Change PORT in .env file
- Or stop other service using port 3000

### Dependencies Installation Failed
- Delete node_modules folder
- Delete package-lock.json
- Run `npm install` again

## Project Structure
```
medguardian/
├── models/          # MongoDB schemas
├── routes/          # API endpoints
├── middleware/      # Authentication
├── public/          # Frontend files
├── server.js        # Main server
└── package.json     # Dependencies
```

## API Testing

Use tools like Postman or curl to test APIs:

**Register:**
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","age":25,"password":"test123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

## Development Notes

- Frontend: Vanilla JavaScript (ES6+)
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT tokens
- Validation: express-validator

## Support

For issues, check:
1. Console logs in browser (F12)
2. Server terminal output
3. MongoDB connection status
4. .env configuration

## Team
- Anushka Dudhe (251810700086)
- Sehajdeep Kaur (251810700108)
