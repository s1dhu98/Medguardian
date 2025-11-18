# MedGuardian - Deployment Troubleshooting Guide

## 🔍 Common Deployment Issues & Solutions

### Issue 1: "Cannot GET /api/..." or API Routes Not Working

**Symptoms:**
- Login/Register buttons don't work
- API calls return 404 errors
- Console shows "Cannot GET /api/users/login"

**Solution:**
✅ **FIXED** - Route order corrected in server.js
- API routes now come before the wildcard route
- Added health check endpoint: `/api/health`

**Test:**
```bash
# Visit this URL in browser:
https://your-app.onrender.com/api/health

# Should return:
{
  "success": true,
  "message": "MedGuardian API is running",
  "timestamp": "2024-11-18T..."
}
```

---

### Issue 2: MongoDB Connection Failed

**Symptoms:**
- "MongoDB Connection Error" in logs
- App loads but can't register/login
- Database operations fail

**Solutions:**

#### A. Check MongoDB Atlas Configuration
1. Go to MongoDB Atlas Dashboard
2. Click "Network Access"
3. Ensure IP whitelist includes: `0.0.0.0/0` (allow from anywhere)
4. Click "Database Access"
5. Verify database user exists with correct password

#### B. Check Connection String
Your MONGODB_URI should look like:
```
mongodb+srv://username:password@cluster.mongodb.net/medguardian?retryWrites=true&w=majority
```

**Common mistakes:**
- ❌ `<password>` not replaced with actual password
- ❌ Special characters in password not URL-encoded
- ❌ Wrong database name
- ❌ Missing `?retryWrites=true&w=majority`

**Fix special characters in password:**
```
If password is: P@ssw0rd!
URL encode it as: P%40ssw0rd%21

@ = %40
! = %21
# = %23
$ = %24
% = %25
```

#### C. Test Connection Locally
```bash
# In your .env file, use your Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/medguardian

# Run locally
npm run dev

# Check console for connection success
```

---

### Issue 3: Environment Variables Not Set

**Symptoms:**
- JWT errors
- MongoDB connection fails
- App crashes on startup

**Solution:**

#### For Render:
1. Dashboard → Your Service → Environment
2. Add these variables:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/medguardian
JWT_SECRET=your_secure_random_string_min_32_characters
NODE_ENV=production
```

#### For Heroku:
```bash
heroku config:set MONGODB_URI="mongodb+srv://..."
heroku config:set JWT_SECRET="your_secure_random_string"
heroku config:set NODE_ENV="production"
```

#### For Vercel:
```bash
vercel env add MONGODB_URI
vercel env add JWT_SECRET
vercel env add NODE_ENV
```

**Generate secure JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

### Issue 4: CORS Errors

**Symptoms:**
- "CORS policy" errors in browser console
- API calls blocked
- "Access-Control-Allow-Origin" errors

**Solution:**
The server.js already has CORS enabled, but if you're using a custom domain:

```javascript
// In server.js, update CORS:
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://your-app.onrender.com',
    'https://your-custom-domain.com'
  ],
  credentials: true
}));
```

---

### Issue 5: Static Files Not Loading

**Symptoms:**
- Blank white page
- CSS not loading
- JavaScript not loading
- 404 for index.html

**Solution:**
✅ **Already configured** - Check that:
1. `public/` folder exists
2. Files are in correct location:
   - `public/index.html`
   - `public/app.js`
   - `public/styles.css`

**Verify in deployment logs:**
```
Build Command: npm install
Start Command: npm start
```

---

### Issue 6: Port Configuration

**Symptoms:**
- "Port already in use"
- App won't start
- Deployment fails

**Solution:**
✅ **Already configured** - server.js uses:
```javascript
const PORT = process.env.PORT || 3000;
```

Most platforms (Render, Heroku) automatically set PORT.

---

### Issue 7: Build Fails

**Symptoms:**
- Deployment fails during build
- "Module not found" errors
- npm install fails

**Solutions:**

#### A. Check package.json
Ensure all dependencies are listed:
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "express-validator": "^7.0.1"
  }
}
```

#### B. Clear Cache and Rebuild
**Render:**
- Dashboard → Manual Deploy → Clear build cache & deploy

**Heroku:**
```bash
heroku repo:purge_cache -a your-app-name
git commit --allow-empty -m "Rebuild"
git push heroku main
```

---

### Issue 8: App Crashes After Deployment

**Symptoms:**
- App starts then crashes
- "Application Error" page
- Logs show errors

**Check Logs:**

**Render:**
- Dashboard → Logs tab

**Heroku:**
```bash
heroku logs --tail
```

**Common causes:**
1. MongoDB connection failed → Check connection string
2. Missing environment variables → Add them
3. Port binding issue → Already fixed in server.js
4. Module not found → Run `npm install` locally first

---

### Issue 9: Authentication Not Working

**Symptoms:**
- Can't login/register
- "Invalid token" errors
- Session doesn't persist

**Solutions:**

#### A. Check JWT_SECRET
Must be the same across all deployments:
```bash
# Generate once and use everywhere
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### B. Check Browser Console
Press F12 and look for:
- Network errors (red in Network tab)
- JavaScript errors (red in Console tab)
- Failed API calls

#### C. Test API Directly
```bash
# Test registration
curl -X POST https://your-app.onrender.com/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","age":25,"password":"test123"}'

# Should return token and user data
```

---

### Issue 10: Slow First Load (Render Free Tier)

**Symptoms:**
- First request takes 30-60 seconds
- App "wakes up" slowly

**Explanation:**
Render free tier spins down after 15 minutes of inactivity.

**Solutions:**
1. **Accept it** - Free tier limitation
2. **Upgrade** - Paid tier stays active 24/7
3. **Use UptimeRobot** - Ping your app every 5 minutes (free)
   - https://uptimerobot.com
   - Add monitor for your URL
   - Keeps app awake

---

## 🧪 Testing Checklist After Deployment

### 1. Test Health Check
```
Visit: https://your-app.onrender.com/api/health
Expected: {"success": true, "message": "MedGuardian API is running"}
```

### 2. Test Frontend
```
Visit: https://your-app.onrender.com
Expected: Login/Register page loads
```

### 3. Test Registration
1. Click "Register"
2. Fill in details
3. Click "Register" button
4. Should redirect to dashboard

### 4. Test Login
1. Use registered credentials
2. Click "Login"
3. Should redirect to dashboard

### 5. Test Medications
1. Go to "Medications" tab
2. Click "+ Add Medication"
3. Fill in details
4. Click "Save"
5. Should appear in list

### 6. Test Dashboard
1. Go to "Dashboard" tab
2. Should show today's medications
3. Click "Mark as Taken"
4. Status should update

### 7. Check Browser Console
Press F12 → Console tab
- Should have no red errors
- May have info logs (blue/gray) - that's OK

---

## 🔧 Quick Fixes

### Fix 1: Redeploy
Sometimes a simple redeploy fixes issues:

**Render:**
- Dashboard → Manual Deploy → Deploy latest commit

**Heroku:**
```bash
git commit --allow-empty -m "Redeploy"
git push heroku main
```

### Fix 2: Restart App
**Render:**
- Dashboard → Manual Deploy → Restart service

**Heroku:**
```bash
heroku restart
```

### Fix 3: Check Environment Variables
**Render:**
- Dashboard → Environment
- Verify all variables are set
- No typos in variable names

### Fix 4: View Logs in Real-Time
**Render:**
- Dashboard → Logs (auto-updates)

**Heroku:**
```bash
heroku logs --tail
```

---

## 📞 Getting Help

### 1. Check Logs First
Always check deployment logs for error messages.

### 2. Test Locally
If it works locally but not in production:
- Environment variables issue
- Database connection issue
- CORS issue

### 3. Test API Endpoints
Use browser or curl to test API directly:
```bash
# Health check
curl https://your-app.onrender.com/api/health

# Register
curl -X POST https://your-app.onrender.com/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","age":25,"password":"test123"}'
```

### 4. Check Browser Console
Press F12 → Console tab for JavaScript errors

### 5. Check Network Tab
Press F12 → Network tab to see failed requests

---

## ✅ Deployment Success Checklist

- [ ] MongoDB Atlas cluster created
- [ ] IP whitelist set to 0.0.0.0/0
- [ ] Database user created
- [ ] Connection string tested locally
- [ ] All environment variables set in deployment platform
- [ ] JWT_SECRET is secure (32+ characters)
- [ ] App deployed successfully
- [ ] Health check endpoint works: `/api/health`
- [ ] Frontend loads (login page visible)
- [ ] Can register new account
- [ ] Can login
- [ ] Can add medication
- [ ] Dashboard shows data
- [ ] No errors in browser console
- [ ] No errors in deployment logs

---

## 🎯 Most Common Issue

**90% of deployment issues are:**
1. ❌ MongoDB connection string incorrect
2. ❌ Environment variables not set
3. ❌ IP whitelist not configured in MongoDB Atlas

**Fix these first!**

---

## 📧 Still Having Issues?

If you've tried everything above:

1. **Share these details:**
   - Deployment platform (Render/Heroku/Vercel)
   - Error messages from logs
   - Browser console errors (F12)
   - What happens when you try to register/login

2. **Check these:**
   - MongoDB Atlas dashboard - is cluster running?
   - Environment variables - are they all set?
   - Deployment logs - any red error messages?

---

**Last Updated:** November 2024  
**Project:** MedGuardian  
**Version:** 1.0.0
