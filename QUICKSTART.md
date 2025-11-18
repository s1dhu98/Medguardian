# MedGuardian - Quick Start Guide

## 🚀 Get Started in 3 Minutes

### Step 1: Install Dependencies (1 minute)
```bash
npm install
```

### Step 2: Setup MongoDB (Choose One)

**Option A: Local MongoDB** (if installed)
```bash
# MongoDB should be running automatically
# Verify with: mongosh
```

**Option B: MongoDB Atlas** (Cloud - Recommended)
1. Go to https://mongodb.com/cloud/atlas
2. Create free account & cluster
3. Get connection string
4. Update `.env` file:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/medguardian
```

### Step 3: Start Server (30 seconds)
```bash
npm run dev
```

### Step 4: Open Browser
```
http://localhost:3000
```

## ✅ Quick Test

1. **Register** → Enter name, email, age, password
2. **Add Medication** → Click "+ Add Medication"
3. **View Dashboard** → See today's schedule
4. **Mark as Taken** → Click ✓ button
5. **Check Emergency** → View summary

## 📋 Default Configuration

The `.env` file is already configured:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/medguardian
JWT_SECRET=medguardian_secret_key_change_in_production_2024
NODE_ENV=development
```

## 🔧 Common Issues

### "Cannot connect to MongoDB"
```bash
# Check if MongoDB is running
mongosh

# Or use MongoDB Atlas (cloud)
```

### "Port 3000 in use"
Change PORT in `.env` to 3001 or 3002

### "Module not found"
```bash
npm install
```

## 📱 Features to Test

- ✅ User Registration & Login
- ✅ Add/Edit/Delete Medications
- ✅ View Today's Schedule
- ✅ Mark Medications Taken/Missed
- ✅ View Compliance Statistics
- ✅ Update Profile Information
- ✅ View Emergency Summary
- ✅ Print Emergency Summary

## 🎯 Project Requirements Met

- ✅ HTML5 Structure
- ✅ CSS3 Responsive Design (Flexbox/Grid)
- ✅ Vanilla JavaScript (ES6+)
- ✅ MongoDB Database
- ✅ Node.js Backend
- ✅ Express.js APIs
- ✅ JWT Authentication
- ✅ CRUD Operations (100%)
- ✅ ARIA Accessibility

## 📚 Documentation

- `README.md` - Complete project documentation
- `INSTALLATION.md` - Detailed setup instructions
- `PROJECT_SUMMARY.md` - Project overview & achievements
- `setup.md` - Additional setup notes

## 👥 Team

- Anushka Dudhe (251810700086)
- Sehajdeep Kaur (251810700108)

## 🆘 Need Help?

1. Check browser console (F12)
2. Check terminal for errors
3. Verify MongoDB connection
4. Review `.env` configuration

---

**Ready to go!** 🎉 Start with `npm run dev`
