# MedGuardian - Installation Instructions

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - Choose one option:
  - Local: [Download MongoDB Community](https://www.mongodb.com/try/download/community)
  - Cloud: [MongoDB Atlas Free Tier](https://www.mongodb.com/cloud/atlas)

## Installation Steps

### Step 1: Install Node.js Dependencies

Open terminal in the project directory and run:

```bash
npm install
```

This will install all required packages:
- express (web framework)
- mongoose (MongoDB ODM)
- bcryptjs (password hashing)
- jsonwebtoken (authentication)
- express-validator (input validation)
- cors (cross-origin requests)
- dotenv (environment variables)

### Step 2: Setup MongoDB

#### Option A: Local MongoDB

1. Install MongoDB Community Edition
2. Start MongoDB service:
   - **Windows**: MongoDB should start automatically as a service
   - **Mac**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`

3. Verify MongoDB is running:
   ```bash
   mongosh
   ```
   If connected successfully, you'll see MongoDB shell.

#### Option B: MongoDB Atlas (Cloud - Recommended)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster (free tier M0)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database user password
7. Update `.env` file with this connection string

### Step 3: Configure Environment Variables

The `.env` file is already created. Update if needed:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/medguardian
JWT_SECRET=medguardian_secret_key_change_in_production_2024
NODE_ENV=development
```

**For MongoDB Atlas**, update MONGODB_URI:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/medguardian?retryWrites=true&w=majority
```

### Step 4: Start the Application

Run the development server:

```bash
npm run dev
```

Or for production:

```bash
npm start
```

You should see:
```
✅ MongoDB Connected Successfully
🚀 MedGuardian Server running on port 3000
```

### Step 5: Access the Application

Open your web browser and navigate to:
```
http://localhost:3000
```

## First Time Setup

1. **Register a New Account**
   - Click "Register" on the login page
   - Enter your details (Name, Email, Age, Password)
   - Click "Register"

2. **Complete Your Profile**
   - Navigate to "Profile" tab
   - Add health conditions and allergies
   - Add emergency contact number
   - Add family contact emails (comma-separated)
   - Click "Save Profile"

3. **Add Your First Medication**
   - Go to "Medications" tab
   - Click "+ Add Medication"
   - Fill in medication details:
     - Name (e.g., "Aspirin")
     - Dosage (e.g., "500mg")
     - Frequency (Once/Twice/Thrice daily or Custom)
     - Start date
     - Instructions (optional)
   - Click "Save Medication"

4. **Use the Dashboard**
   - View today's medication schedule
   - Mark medications as "Taken" or "Missed"
   - View compliance statistics
   - Track your adherence over 7 days

5. **Emergency Summary**
   - Go to "Emergency" tab
   - View complete medical summary
   - Print for emergency responders

## Troubleshooting

### Issue: "Cannot connect to MongoDB"

**Solution:**
- Verify MongoDB is running: `mongosh` or check MongoDB Compass
- Check MONGODB_URI in .env file
- For Atlas: Verify IP whitelist (add 0.0.0.0/0 for testing)
- Check username/password in connection string

### Issue: "Port 3000 already in use"

**Solution:**
- Change PORT in .env to another port (e.g., 3001)
- Or stop the process using port 3000:
  - Windows: `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`
  - Mac/Linux: `lsof -ti:3000 | xargs kill`

### Issue: "npm install fails"

**Solution:**
- Delete `node_modules` folder
- Delete `package-lock.json`
- Run `npm cache clean --force`
- Run `npm install` again

### Issue: "Module not found"

**Solution:**
- Ensure all files are in correct directories
- Run `npm install` again
- Check that server.js is in root directory

## Testing the API

You can test the backend API using tools like Postman or curl:

### Register User
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30,
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

## Project Features Checklist

✅ User Authentication (Register/Login)
✅ Profile Management (CRUD)
✅ Medication Management (CRUD)
✅ Daily Medication Schedule
✅ Intake Tracking (Taken/Missed)
✅ Compliance Statistics
✅ Emergency Summary
✅ Responsive Design
✅ MongoDB Integration
✅ JWT Authentication
✅ Input Validation
✅ Secure Password Hashing

## Development Team

**Students:**
- Anushka Dudhe - Roll No: 251810700086
- Sehajdeep Kaur - Roll No: 251810700108

**Course:** Sem-1 / Sec-B

## Support

If you encounter any issues:
1. Check browser console (F12) for frontend errors
2. Check terminal for backend errors
3. Verify MongoDB connection
4. Review .env configuration
5. Ensure all dependencies are installed

## Next Steps

After successful installation:
1. Test all CRUD operations
2. Add multiple medications
3. Track daily intake
4. Review compliance statistics
5. Test emergency summary
6. Share with family members

Good luck with your project! 🚀
