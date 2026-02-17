/**
 * Google Apps Script for Sky Telecom Orders Webhook
 * 
 * This script receives order data from the landing page form
 * and automatically adds it to a Google Sheet.
 * 
 * Setup Instructions:
 * 1. Create a new Google Sheet
 * 2. Add headers in row 1: الاسم | رقم الموبايل | العنوان | أقرب نقطة | نوع الباقة | حالة الطلب | تاريخ التسجيل
 * 3. Go to Extensions > Apps Script
 * 4. Paste this code
 * 5. Deploy as Web App (Anyone can access)
 * 6. Copy the deployment URL to your .env file as VITE_GOOGLE_SHEET_WEBHOOK
 */

function doPost(e) {
    try {
        // Get the active spreadsheet
        var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

        // Parse the incoming JSON data
        var data = JSON.parse(e.postData.contents);

        // Format the created_at timestamp to Cairo timezone
        var createdAt = new Date(data.created_at);
        var formattedDate = Utilities.formatDate(
            createdAt,
            "Africa/Cairo",
            "yyyy-MM-dd HH:mm:ss"
        );

        // Append a new row with the order data
        sheet.appendRow([
            data.full_name,      // الاسم
            data.phone,          // رقم الموبايل
            data.address,        // العنوان
            data.landmark || "", // أقرب نقطة
            data.package,        // نوع الباقة
            data.status,         // حالة الطلب
            formattedDate        // تاريخ التسجيل
        ]);

        // Optional: Send email notification to admin
        // Uncomment the lines below and replace with your email
        /*
        MailApp.sendEmail({
          to: "admin@skytelecom.com",
          subject: "طلب جديد - " + data.full_name,
          body: "تم استلام طلب جديد:\n\n" +
                "الاسم: " + data.full_name + "\n" +
                "الموبايل: " + data.phone + "\n" +
                "العنوان: " + data.address + "\n" +
                "الباقة: " + data.package + "\n" +
                "التاريخ: " + formattedDate
        });
        */

        // Return success response
        return ContentService
            .createTextOutput(JSON.stringify({
                success: true,
                message: "Order added successfully"
            }))
            .setMimeType(ContentService.MimeType.JSON);

    } catch (error) {
        // Log error for debugging
        Logger.log("Error: " + error.toString());

        // Return error response
        return ContentService
            .createTextOutput(JSON.stringify({
                success: false,
                error: error.toString()
            }))
            .setMimeType(ContentService.MimeType.JSON);
    }
}

/**
 * Test function to verify the script works
 * Run this from the Apps Script editor to test
 */
function testWebhook() {
    var testData = {
        full_name: "أحمد محمد",
        phone: "01012345678",
        address: "القاهرة، مصر الجديدة",
        landmark: "بجوار مسجد الفتح",
        package: "باقة 100 ميجا",
        status: "جديد",
        created_at: new Date().toISOString()
    };

    var mockEvent = {
        postData: {
            contents: JSON.stringify(testData)
        }
    };

    var result = doPost(mockEvent);
    Logger.log(result.getContent());
}
