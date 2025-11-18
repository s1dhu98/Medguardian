# 🔍 MedGuardian - Debug Your Deployment

## Quick Diagnosis Steps

### Step 1: Test API Health (30 seconds)

Visit this URL in your browser:
```
https://your-app-url.onrender.com/api/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "MedGuardian API is running",
  "timestamp": "2024-11-18T..."
}
```

**If you see this:** ✅ Your API is working! Go to Step 2.

**If you see error:** ❌ Your API has issues. See "API Not Working" section below.

---

### Step 2: Use Test Page (2 minutes)

Visit this URL in your browser:
```
https://your-app-url.onrender.com/test.html
```

This page will automatically test:
1. ✅ Health check
2. ✅ Database connection
3. ✅ User registration
4. ✅ User login

**Click "Run All Tests"** and see which ones fail.

---

## Common Issues & Quick Fixes

### Issue A: API Not Working (404 errors)

**Symptoms:**
- `/api/health` returns 404
- Login/Register don't work
- Console shows "Cannot GET /api/..."

**Fix:**
✅ **Already fixed in latest code!** 
- Redeploy your application
- Route order has been corrected

**How to redeploy:**

**Render:**
1. Go to Dashboard
2. Click your service
3. Click "Manual Deploy"
4. Click "Deploy latest commit"

**Heroku:**
```bash
git add .
git commit -m "Fix API routes"
git push heroku main
```

---

### Issue B: MongoDB Not Connected

**Symptoms:**
- Health check works
- Registration fails with "database error"
- Logs show "MongoDB Connection Error"

**Fix:**

#### 1. Check MongoDB Atlas IP Whitelist
1. Go to https://cloud.mongodb.com
2. Click "Network Access" (left sidebar)
3. Click "Add IP Address"
4. Click "Allow Access from Anywhere"
5. Enter: `0.0.0.0/0`
6. Click "Confirm"

#### 2. Check Connection String
Your MONGODB_URI should look like:
```
mongodb+srv://username:password@cluster.mongodb.net/medguardian?retryWrites=true&w=majority
```

**Common mistakes:**
- ❌ Still has `<password>` instead of actual password
- ❌ Special characters in password not encoded
- ❌ Wrong cluster name
- ❌ Wrong database name

**Fix special characters:**
```
If your password is: MyP@ss123!
Change to: MyP%40ss123%21

@ becomes %40
! becomes %21
# becomes %23
$ becomes %24
```

#### 3. Update Environment Variable

**Render:**
1. Dashboard → Your Service
2. Click "Environment" (left sidebar)
3. Find MONGODB_URI
4. Click "Edit"
5. Paste correct connection string
6. Click "Save Changes"
7. Service will auto-redeploy

**Heroku:**
```bash
heroku config:set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/medguardian"
```

---

### Issue C: Environment Variables Missing

**Symptoms:**
- App crashes on startup
- Logs show "JWT_SECRET is not defined"
- Random errors

**Fix:**

Check that ALL these variables are set:

**Render:**
Dashboard → Environment → Should have:
```
MONGODB_URI = mongodb+srv://...
JWT_SECRET = (32+ character random string)
NODE_ENV = production
```

**Generate JWT_SECRET:**
```bash
# Run this command locally:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Copy the output and use it as JWT_SECRET
```

---

### Issue D: White Screen / Nothing Loads

**Symptoms:**
- Blank white page
- No login form
- Nothing visible

**Fix:**

#### 1. Check Browser Console
1. Press F12
2. Click "Console" tab
3. Look for red errors

**Common errors:**
- "Failed to load resource" → Static files not found
- "Unexpected token" → JavaScript error
- "CORS error" → API configuration issue

#### 2. Check Network Tab
1. Press F12
2. Click "Network" tab
3. Refresh page
4. Look for failed requests (red)

#### 3. Verify File Structure
Make sure these files exist:
```
public/
  ├── index.html
  ├── app.js
  ├── styles.css
  └── test.html
```

---

### Issue E: Can't Register/Login

**Symptoms:**
- Click Register → Nothing happens
- Click Login → Nothing happens
- No error messages

**Fix:**

#### 1. Open Browser Console (F12)
Look for errors when you click the button.

#### 2. Check Network Tab
1. Press F12
2. Click "Network" tab
3. Click Register button
4. Look for the API call
5. Click on it to see details

**If status is 404:**
- API routes not working → Redeploy

**If status is 500:**
- Server error → Check logs

**If status is 400:**
- Validation error → Check what you're entering

#### 3. Test with test.html
Visit: `https://your-app-url.onrender.com/test.html`
Run the tests to see exactly what's failing.

---

## Step-by-Step Debugging Process

### 1. Check Deployment Logs

**Render:**
1. Dashboard → Your Service
2. Click "Logs" tab
3. Look for errors (red text)

**Look for:**
- ✅ "MongoDB Connected Successfully" → Good!
- ❌ "MongoDB Connection Error" → Fix MongoDB
- ✅ "Server running on port..." → Good!
- ❌ "Error: Cannot find module" → Missing dependency

### 2. Test API Endpoints

Open these URLs in your browser:

```
1. https://your-app-url.onrender.com/api/health
   Should return: {"success": true, ...}

2. https://your-app-url.onrender.com/test.html
   Should show test page

3. https://your-app-url.onrender.com
   Should show login page
```

### 3. Test Registration with curl

```bash
curl -X POST https://your-app-url.onrender.com/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","age":25,"password":"test123"}'
```

**Expected response:**
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "name": "Test User",
    "email": "test@test.com",
    "age": 25
  }
}
```

### 4. Check Browser Console

1. Open your deployed app
2. Press F12
3. Click "Console" tab
4. Try to register
5. Look for errors

**Common console errors:**

```
❌ "Failed to fetch" 
   → API not accessible, check CORS

❌ "404 Not Found"
   → API routes not working, redeploy

❌ "500 Internal Server Error"
   → Server error, check logs

❌ "Unexpected token < in JSON"
   → Server returning HTML instead of JSON
```

---

## Checklist: Is Everything Configured?

### MongoDB Atlas
- [ ] Cluster is running (not paused)
- [ ] Database user created
- [ ] Password is correct
- [ ] IP whitelist includes 0.0.0.0/0
- [ ] Connection string is correct

### Deployment Platform (Render/Heroku)
- [ ] App is deployed successfully
- [ ] Build completed without errors
- [ ] App is running (not crashed)
- [ ] Logs show "MongoDB Connected"
- [ ] Logs show "Server running"

### Environment Variables
- [ ] MONGODB_URI is set
- [ ] JWT_SECRET is set (32+ characters)
- [ ] NODE_ENV is set to "production"
- [ ] No typos in variable names

### Code Files
- [ ] server.js exists in root
- [ ] public/ folder exists
- [ ] public/index.html exists
- [ ] public/app.js exists
- [ ] public/styles.css exists
- [ ] All route files exist in routes/
- [ ] All model files exist in models/

---

## Still Not Working?

### Collect This Information:

1. **Deployment URL:**
   ```
   https://your-app-url.onrender.com
   ```

2. **Health Check Result:**
   Visit: `https://your-app-url.onrender.com/api/health`
   Copy the response or error

3. **Test Page Results:**
   Visit: `https://your-app-url.onrender.com/test.html`
   Click "Run All Tests"
   Screenshot the results

4. **Browser Console Errors:**
   Press F12 → Console tab
   Copy any red errors

5. **Deployment Logs:**
   Copy the last 50 lines from your deployment logs

6. **What Happens:**
   Describe exactly what you see when you:
   - Visit the main URL
   - Try to register
   - Try to login

---

## Quick Test Commands

### Test Health
```bash
curl https://your-app-url.onrender.com/api/health
```

### Test Registration
```bash
curl -X POST https://your-app-url.onrender.com/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","age":25,"password":"test123"}'
```

### Test Login
```bash
curl -X POST https://your-app-url.onrender.com/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

---

## Most Likely Issues (90% of problems)

1. **MongoDB not connected** (50%)
   - Fix: Check IP whitelist and connection string

2. **Environment variables not set** (30%)
   - Fix: Add MONGODB_URI and JWT_SECRET

3. **API routes not working** (10%)
   - Fix: Redeploy with latest code

4. **Build failed** (10%)
   - Fix: Check package.json and dependencies

---

## Need More Help?

Share these details:
1. Your deployment URL
2. Results from `/api/health`
3. Results from `/test.html`
4. Browser console errors (F12)
5. Deployment logs (last 50 lines)

---

**Last Updated:** November 2024  
**Project:** MedGuardian
