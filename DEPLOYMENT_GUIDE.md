# MedGuardian - Deployment Guide

## Deployment Options

This guide covers three popular deployment platforms:
1. **Render** (Recommended - Free tier available)
2. **Heroku** (Popular platform)
3. **Vercel** (Great for full-stack apps)

---

## Option 1: Deploy to Render (Recommended)

### Step 1: Setup MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a new cluster (M0 Free tier)
4. Click "Database Access" → Add new database user
5. Click "Network Access" → Add IP Address → Allow access from anywhere (0.0.0.0/0)
6. Click "Connect" → "Connect your application"
7. Copy the connection string (save for later)

### Step 2: Prepare Your Code

1. Ensure all code is committed to GitHub:
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

2. Verify `package.json` has correct start script:
```json
{
  "scripts": {
    "start": "node server.js"
  }
}
```

### Step 3: Deploy to Render

1. Go to https://render.com
2. Sign up with GitHub
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure the service:
   - **Name:** medguardian
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

6. Add Environment Variables:
   - Click "Advanced" → "Add Environment Variable"
   - Add these variables:
     ```
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/medguardian
     JWT_SECRET=your_secure_random_string_here
     NODE_ENV=production
     PORT=3000
     ```

7. Click "Create Web Service"
8. Wait for deployment (5-10 minutes)
9. Your app will be live at: `https://medguardian.onrender.com`

### Step 4: Test Deployment

1. Visit your Render URL
2. Register a new account
3. Test all features
4. Check logs if any issues

---

## Option 2: Deploy to Heroku

### Step 1: Setup MongoDB Atlas
(Same as Render - Step 1 above)

### Step 2: Install Heroku CLI

Download from: https://devcenter.heroku.com/articles/heroku-cli

Verify installation:
```bash
heroku --version
```

### Step 3: Login to Heroku

```bash
heroku login
```

### Step 4: Create Heroku App

```bash
# Navigate to project directory
cd medguardian

# Create Heroku app
heroku create medguardian-app

# Add Node.js buildpack
heroku buildpacks:set heroku/nodejs
```

### Step 5: Configure Environment Variables

```bash
heroku config:set MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/medguardian"
heroku config:set JWT_SECRET="your_secure_random_string"
heroku config:set NODE_ENV="production"
```

### Step 6: Deploy

```bash
# Add Heroku remote (if not already added)
heroku git:remote -a medguardian-app

# Push to Heroku
git push heroku main

# Open app
heroku open
```

### Step 7: View Logs

```bash
heroku logs --tail
```

---

## Option 3: Deploy to Vercel

### Step 1: Setup MongoDB Atlas
(Same as Render - Step 1 above)

### Step 2: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 3: Create vercel.json

Create `vercel.json` in project root:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    },
    {
      "src": "public/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server.js"
    },
    {
      "src": "/(.*)",
      "dest": "public/$1"
    }
  ]
}
```

### Step 4: Deploy

```bash
# Login to Vercel
vercel login

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? medguardian
# - Directory? ./
# - Override settings? No
```

### Step 5: Add Environment Variables

```bash
vercel env add MONGODB_URI
# Paste your MongoDB connection string

vercel env add JWT_SECRET
# Enter a secure random string

vercel env add NODE_ENV
# Enter: production
```

### Step 6: Deploy to Production

```bash
vercel --prod
```

Your app will be live at: `https://medguardian.vercel.app`

---

## Post-Deployment Configuration

### 1. Update CORS Settings

In `server.js`, update CORS to allow your production domain:

```javascript
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://medguardian.onrender.com',
    'https://medguardian-app.herokuapp.com',
    'https://medguardian.vercel.app'
  ],
  credentials: true
}));
```

### 2. Update Frontend API URL

In `public/app.js`, update API URL for production:

```javascript
const API_URL = window.location.hostname === 'localhost' 
  ? '/api' 
  : '/api';
```

### 3. Enable HTTPS

All platforms provide HTTPS by default. Ensure your app redirects HTTP to HTTPS:

```javascript
// Add to server.js
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

---

## Environment Variables Reference

### Required Variables

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/medguardian?retryWrites=true&w=majority

# JWT Secret (generate a random string)
JWT_SECRET=use_a_long_random_secure_string_here_min_32_chars

# Environment
NODE_ENV=production

# Port (usually auto-assigned by platform)
PORT=3000
```

### Generating Secure JWT Secret

```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or use online generator
# https://www.grc.com/passwords.htm
```

---

## Troubleshooting Deployment Issues

### Issue: "Application Error" or "Cannot GET /"

**Solution:**
- Check that `server.js` is in the root directory
- Verify `package.json` has correct start script
- Check deployment logs for errors

### Issue: "Cannot connect to MongoDB"

**Solution:**
- Verify MONGODB_URI is correct
- Check MongoDB Atlas IP whitelist (should include 0.0.0.0/0)
- Verify database user credentials
- Check MongoDB Atlas cluster is running

### Issue: "Module not found"

**Solution:**
- Ensure all dependencies are in `package.json`
- Run `npm install` locally to verify
- Check that `node_modules` is in `.gitignore`
- Redeploy after fixing

### Issue: "Port already in use"

**Solution:**
- Don't hardcode PORT in server.js
- Use: `const PORT = process.env.PORT || 3000;`

### Issue: "CORS errors"

**Solution:**
- Update CORS configuration in `server.js`
- Add your production domain to allowed origins
- Ensure credentials are properly configured

### Issue: "JWT token invalid"

**Solution:**
- Verify JWT_SECRET is set in environment variables
- Ensure JWT_SECRET is the same across deployments
- Check token expiration settings

---

## Monitoring & Maintenance

### View Logs

**Render:**
```
Dashboard → Your Service → Logs tab
```

**Heroku:**
```bash
heroku logs --tail
```

**Vercel:**
```
Dashboard → Your Project → Deployments → View Logs
```

### Database Monitoring

1. Go to MongoDB Atlas Dashboard
2. Click "Metrics" tab
3. Monitor:
   - Connections
   - Operations per second
   - Storage usage
   - Network traffic

### Performance Monitoring

Consider adding:
- **Sentry** for error tracking
- **LogRocket** for session replay
- **New Relic** for performance monitoring

---

## Scaling Considerations

### Free Tier Limitations

**Render:**
- Spins down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds

**Heroku:**
- Sleeps after 30 minutes of inactivity
- 550-1000 free dyno hours per month

**Vercel:**
- 100GB bandwidth per month
- Serverless function timeout: 10 seconds

### Upgrading for Production

When ready for production:
1. Upgrade to paid tier for 24/7 uptime
2. Enable auto-scaling
3. Add custom domain
4. Enable CDN for static assets
5. Set up automated backups
6. Configure monitoring and alerts

---

## Custom Domain Setup

### 1. Purchase Domain
- Namecheap, GoDaddy, Google Domains, etc.

### 2. Configure DNS

**For Render:**
1. Dashboard → Your Service → Settings → Custom Domain
2. Add your domain
3. Update DNS records at your registrar:
   ```
   Type: CNAME
   Name: www
   Value: your-app.onrender.com
   ```

**For Heroku:**
```bash
heroku domains:add www.yourdomain.com
heroku domains:add yourdomain.com
```

**For Vercel:**
1. Dashboard → Your Project → Settings → Domains
2. Add your domain
3. Follow DNS configuration instructions

### 3. Enable SSL
All platforms provide free SSL certificates automatically.

---

## Backup Strategy

### Database Backups

**MongoDB Atlas:**
1. Go to Clusters → Backup tab
2. Enable Cloud Backup
3. Configure backup schedule
4. Set retention policy

### Code Backups

1. Keep code in GitHub
2. Tag releases:
```bash
git tag -a v1.0.0 -m "Production release"
git push origin v1.0.0
```

---

## Deployment Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Database user created with strong password
- [ ] IP whitelist configured (0.0.0.0/0 for cloud platforms)
- [ ] Connection string tested
- [ ] Code pushed to GitHub
- [ ] Environment variables configured
- [ ] Application deployed
- [ ] HTTPS enabled
- [ ] Custom domain configured (optional)
- [ ] All features tested in production
- [ ] Error monitoring set up
- [ ] Backup strategy in place

---

## Support & Resources

### Platform Documentation
- **Render:** https://render.com/docs
- **Heroku:** https://devcenter.heroku.com
- **Vercel:** https://vercel.com/docs
- **MongoDB Atlas:** https://docs.atlas.mongodb.com

### Community Support
- Stack Overflow
- GitHub Issues
- Platform-specific forums

---

## Deployment Success!

Once deployed, share your live URL:
- Add to README.md
- Share with team members
- Include in project submission
- Test all features thoroughly

**Example URLs:**
- Render: `https://medguardian.onrender.com`
- Heroku: `https://medguardian-app.herokuapp.com`
- Vercel: `https://medguardian.vercel.app`

---

**Project:** MedGuardian  
**Team:** Anushka Dudhe & Sehajdeep Kaur  
**Version:** 1.0.0  
**Last Updated:** November 2024
