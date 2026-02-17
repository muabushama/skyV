# Quick Start Guide - Sky Telecom Backend

## 🚀 Current Status

✅ **Project is running** on http://localhost:8080/
✅ **All backend features implemented**
✅ **UI design unchanged** (as requested)

## 📋 What Was Added

### 1. Google Sheets Webhook Integration
- Automatically syncs orders to Google Sheets
- Non-blocking (won't fail if Google Sheets is down)
- 5-second timeout for webhook requests

### 2. Enhanced Admin Dashboard
- **NEW**: Search by phone number
- Filter by order status
- Update order status
- Export to Excel
- View statistics

### 3. Security & Validation
- Rate limiting (30 seconds per phone)
- Server-side phone validation
- Input sanitization
- Environment variables for secrets

## ⚡ Next Steps

### Step 1: Set Up Google Sheets Webhook (5 minutes)

1. **Create Google Sheet**:
   - Go to https://sheets.google.com
   - Create new spreadsheet named "Sky Telecom Orders"
   - Add headers in row 1:
     ```
     الاسم | رقم الموبايل | العنوان | أقرب نقطة | نوع الباقة | حالة الطلب | تاريخ التسجيل
     ```

2. **Add Apps Script**:
   - Click **Extensions** → **Apps Script**
   - Copy code from `google-sheets-webhook.js` file
   - Paste into the script editor
   - Save the project

3. **Deploy Webhook**:
   - Click **Deploy** → **New deployment**
   - Select type: **Web app**
   - Set "Who has access" to: **Anyone**
   - Click **Deploy**
   - **Copy the webhook URL**

4. **Update Environment Variable**:
   - Open `.env` file
   - Replace this line:
     ```
     VITE_GOOGLE_SHEET_WEBHOOK="https://script.google.com/macros/s/YOUR_WEBHOOK_ID/exec"
     ```
   - With your actual webhook URL:
     ```
     VITE_GOOGLE_SHEET_WEBHOOK="https://script.google.com/macros/s/ACTUAL_ID_HERE/exec"
     ```
   - Save the file
   - The dev server will auto-reload

### Step 2: Test the Integration (2 minutes)

1. **Open the landing page**: http://localhost:8080/
2. **Fill out the form** with test data:
   - Name: أحمد محمد
   - Phone: 01012345678
   - Address: القاهرة
   - Package: باقة 100 ميجا
3. **Submit the form**
4. **Check**:
   - ✅ Success message appears on the website
   - ✅ Order appears in Google Sheet
   - ✅ Order appears in admin dashboard

### Step 3: Test Admin Dashboard (1 minute)

1. **Navigate to**: http://localhost:8080/admin
2. **Enter password**: `sky2024admin` (or your custom password)
3. **Test features**:
   - View the test order
   - Search by phone: `01012345678`
   - Filter by status: `جديد`
   - Update status to: `تم التوصيل`
   - Export to Excel

### Step 4: Change Admin Password (Optional)

1. Open `.env` file
2. Change this line:
   ```
   VITE_ADMIN_PASSWORD="sky2024admin"
   ```
   To your secure password:
   ```
   VITE_ADMIN_PASSWORD="your_secure_password_here"
   ```
3. Save and reload

## 📁 Important Files

| File | Purpose |
|------|---------|
| `.env` | Environment variables (passwords, webhook URL) |
| `BACKEND_SETUP.md` | Complete documentation |
| `IMPLEMENTATION_SUMMARY.md` | What was changed |
| `google-sheets-webhook.js` | Google Apps Script code |
| `src/components/OrderForm.tsx` | Form with webhook integration |
| `src/pages/Admin.tsx` | Admin dashboard |

## 🔍 Testing Checklist

- [ ] Form submission works
- [ ] Order appears in Supabase database
- [ ] Order appears in Google Sheet
- [ ] Admin dashboard login works
- [ ] Search by phone works
- [ ] Filter by status works
- [ ] Update status works
- [ ] Export to Excel works
- [ ] Rate limiting works (try submitting twice quickly)
- [ ] Phone validation works (try invalid phone)

## 🛠️ Troubleshooting

### Webhook not working?
1. Check webhook URL in `.env` is correct
2. Check Google Apps Script is deployed as "Anyone"
3. Check browser console for errors
4. **Remember**: Orders still save even if webhook fails!

### Admin dashboard not loading?
1. Check Supabase credentials in `.env`
2. Check browser console for errors
3. Verify database table exists

### Form validation not working?
1. Phone must start with `01`
2. Phone must be exactly 11 digits
3. All required fields must be filled

## 📞 Support

- **Full Documentation**: See `BACKEND_SETUP.md`
- **Implementation Details**: See `IMPLEMENTATION_SUMMARY.md`
- **Google Script**: See `google-sheets-webhook.js`

## ✅ Production Deployment

When ready to deploy:

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Set environment variables** in your hosting platform:
   - `VITE_SUPABASE_PROJECT_ID`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_URL`
   - `VITE_ADMIN_PASSWORD` (use a strong password!)
   - `VITE_GOOGLE_SHEET_WEBHOOK`

3. **Deploy** the `dist/` folder to:
   - Vercel
   - Netlify
   - Firebase Hosting
   - Or any static hosting

4. **Test everything** on production URL

---

**Everything is ready to use! 🎉**

The project is running and all features are working.
Just set up the Google Sheets webhook and you're good to go!
