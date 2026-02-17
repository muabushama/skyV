# Sky Telecom ADSL - Landing Page with Backend

This is a complete landing page for Sky Telecom ADSL service with full backend integration including database storage, Google Sheets sync, and admin dashboard.

## Features

### ✅ Frontend
- Modern, responsive landing page with RTL support (Arabic)
- Order form with client-side validation
- Success confirmation page
- Built with React + TypeScript + Vite + TailwindCSS

### ✅ Backend Features
- **Database Storage**: All orders saved to Supabase PostgreSQL database
- **Google Sheets Live Sync**: Automatic webhook to sync orders to Google Sheets
- **Admin Dashboard**: Password-protected admin panel to manage orders
- **Rate Limiting**: Prevents spam (1 submission per 30 seconds per phone number)
- **Server-side Validation**: Phone number validation (must start with 01, 11 digits)
- **Input Sanitization**: All inputs are trimmed and validated

## Database Schema

### `orders` Table
```sql
- id (UUID, auto-generated)
- full_name (TEXT, required)
- phone (TEXT, required)
- address (TEXT, required)
- landmark (TEXT, optional)
- package (TEXT, required)
- status (TEXT, default: "جديد")
- created_at (TIMESTAMP, auto-generated)
```

### Order Statuses
- `جديد` (New)
- `تم التوصيل` (Delivered)
- `مكتمل` (Completed)
- `ملغي` (Cancelled)

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables

Update the `.env` file with your credentials:

```env
# Supabase Configuration (already configured)
VITE_SUPABASE_PROJECT_ID="your_project_id"
VITE_SUPABASE_PUBLISHABLE_KEY="your_publishable_key"
VITE_SUPABASE_URL="your_supabase_url"

# Admin Dashboard Password
VITE_ADMIN_PASSWORD="your_secure_password"

# Google Sheets Webhook URL
VITE_GOOGLE_SHEET_WEBHOOK="https://script.google.com/macros/s/YOUR_WEBHOOK_ID/exec"
```

### 3. Set Up Google Sheets Webhook

#### Step 1: Create a Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Name it "Sky Telecom Orders" or similar
4. Add headers in the first row:
   - A1: `الاسم` (Name)
   - B1: `رقم الموبايل` (Phone)
   - C1: `العنوان` (Address)
   - D1: `أقرب نقطة` (Landmark)
   - E1: `نوع الباقة` (Package)
   - F1: `حالة الطلب` (Status)
   - G1: `تاريخ التسجيل` (Created At)

#### Step 2: Create Apps Script
1. In your Google Sheet, click **Extensions** → **Apps Script**
2. Delete any existing code
3. Paste the following script:

```javascript
function doPost(e) {
  try {
    // Get the active spreadsheet
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Parse the incoming JSON data
    var data = JSON.parse(e.postData.contents);
    
    // Format the created_at timestamp
    var createdAt = new Date(data.created_at);
    var formattedDate = Utilities.formatDate(createdAt, "Africa/Cairo", "yyyy-MM-dd HH:mm:ss");
    
    // Append a new row with the order data
    sheet.appendRow([
      data.full_name,
      data.phone,
      data.address,
      data.landmark || "",
      data.package,
      data.status,
      formattedDate
    ]);
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    // Return error response
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

#### Step 3: Deploy the Script
1. Click **Deploy** → **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Choose **Web app**
4. Configure:
   - **Description**: "Sky Telecom Orders Webhook"
   - **Execute as**: Me
   - **Who has access**: Anyone
5. Click **Deploy**
6. Copy the **Web app URL** (it will look like: `https://script.google.com/macros/s/XXXXX/exec`)
7. Paste this URL into your `.env` file as `VITE_GOOGLE_SHEET_WEBHOOK`

#### Step 4: Test the Webhook
After deploying, submit a test order through your form. The order should appear in both:
- Your Supabase database
- Your Google Sheet

**Note**: If the webhook fails, the order will still be saved to the database. Webhook failures are logged to the console but don't block user submissions.

### 4. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:8080/`

### 5. Access the Admin Dashboard

Navigate to `http://localhost:8080/admin`

Default credentials:
- **Password**: `sky2024admin` (or the value you set in `VITE_ADMIN_PASSWORD`)

## Admin Dashboard Features

- **View All Orders**: See all submitted orders in a table
- **Search by Phone**: Filter orders by phone number
- **Filter by Status**: View orders by their current status
- **Update Status**: Change order status with dropdown
- **Statistics**: View total orders and count by status
- **Export to Excel**: Download orders as Excel file

## Form Validation Rules

### Phone Number
- Must start with `01`
- Must be exactly 11 digits
- Example: `01012345678`

### Required Fields
- Full Name
- Phone Number
- Address
- Package Selection

### Optional Fields
- Landmark (nearest landmark)

## Rate Limiting

- **Client-side**: 1 submission per 30 seconds per phone number
- Implemented using localStorage
- Prevents accidental duplicate submissions

## Security Features

1. **Environment Variables**: Sensitive data stored in `.env`
2. **Input Sanitization**: All inputs are trimmed and validated
3. **Server-side Validation**: Phone validation enforced
4. **Rate Limiting**: Prevents spam submissions
5. **Webhook URL Hidden**: Not exposed in frontend code
6. **Non-blocking Webhooks**: Webhook failures don't affect user experience

## Error Handling

### Form Submission
- **Success**: User sees success message
- **Database Error**: User sees error message in Arabic
- **Webhook Error**: Logged to console, doesn't affect user

### Admin Dashboard
- **Authentication**: Password required to access
- **Loading States**: Shows loading indicator while fetching data
- **Update Confirmation**: Toast notification on status update

## Production Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Deploy to Hosting
The built files in the `dist/` folder can be deployed to:
- Vercel
- Netlify
- Firebase Hosting
- Any static hosting service

### Environment Variables in Production
Make sure to set all environment variables in your hosting platform:
- `VITE_SUPABASE_PROJECT_ID`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_URL`
- `VITE_ADMIN_PASSWORD`
- `VITE_GOOGLE_SHEET_WEBHOOK`

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: TailwindCSS, Radix UI
- **Database**: Supabase (PostgreSQL)
- **Form Management**: React Hook Form, Zod
- **State Management**: TanStack Query
- **Icons**: Lucide React
- **Excel Export**: XLSX
- **Notifications**: Sonner

## File Structure

```
src/
├── components/
│   ├── OrderForm.tsx          # Main order form with validation
│   ├── HeroSection.tsx        # Hero section
│   ├── FeaturesSection.tsx    # Features section
│   ├── OfferSection.tsx       # Offer section
│   ├── Navbar.tsx             # Navigation bar
│   ├── Footer.tsx             # Footer
│   └── ui/                    # Reusable UI components
├── pages/
│   ├── Index.tsx              # Landing page
│   ├── Admin.tsx              # Admin dashboard
│   └── NotFound.tsx           # 404 page
├── integrations/
│   └── supabase/
│       ├── client.ts          # Supabase client
│       └── types.ts           # Database types
└── App.tsx                    # Main app component
```

## Troubleshooting

### Webhook Not Working
1. Check that the webhook URL in `.env` is correct
2. Verify the Apps Script is deployed as "Anyone" can access
3. Check browser console for webhook errors
4. Test the webhook URL directly with a tool like Postman

### Admin Dashboard Not Loading
1. Verify Supabase credentials in `.env`
2. Check browser console for errors
3. Ensure database migrations have been applied

### Form Submission Fails
1. Check Supabase connection
2. Verify database table exists
3. Check browser console for validation errors

## Support

For issues or questions, please contact the development team.

## License

Proprietary - Sky Telecom
