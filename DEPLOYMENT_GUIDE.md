
# 🚀 دليل رفع المشروع على Vercel أو Netlify

يمكنك رفع المشروع بسهولة ومجاناً باستخدام Vercel أو Netlify. إليك الخطوات بالتفصيل:

## الخيار الأول: الرفع باستخدام GitHub (الأفضل والأسهل)

1. **إنشاء حساب GitHub**: 
   - إذا لم يكن لديك حساب، قم بإنشائه على [github.com](https://github.com/).

2. **إنشاء مستودع جديد (Repository)**:
   - اضغط على علامة `+` في أعلى اليمين واختر **New repository**.
   - سمّه مثلاً `sky-telecom-boost`.
   - اتركه **Public** أو **Private** (حسب رغبتك).
   - لا تضف README أو gitignore (لأننا أضفناها بالفعل).
   - اضغط **Create repository**.

3. **رفع الكود من جهازك**:
   - افتح التيرمينال في مجلد المشروع ونفذ الأوامر التالية (بدل الرابط برابط المستودع الخاص بك):
     ```bash
     git remote add origin https://github.com/YOUR_USERNAME/sky-telecom-boost.git
     git branch -M main
     git push -u origin main
     ```

4. **الربط مع Vercel**:
   - اذهب إلى [vercel.com](https://vercel.com) وسجل الدخول بحساب GitHub.
   - اضغط **Add New Project**.
   - اختر المستودع `sky-telecom-boost` واضغط **Import**.
   - في خانة **Environment Variables**، أضف المتغيرات الموجودة في ملف `.env` (مهم جداً لعمل قاعدة البيانات):
     - `VITE_SUPABASE_PROJECT_ID`
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_PUBLISHABLE_KEY`
     - `VITE_ADMIN_PASSWORD`
     - `VITE_GOOGLE_SHEET_WEBHOOK`
     *(يمكنك نسخ القيم من ملف `.env` في جهازك)*.
   - اضغط **Deploy**.

---

## الخيار الثاني: الرفع اليدوي (Netlify Drop)

إذا كنت لا تريد استخدام GitHub:

1. نفذ الأمر التالي لعمل Export للمشروع:
   ```bash
   npm run build
   ```
   سيظهر مجلد جديد اسمه `dist`.

2. اذهب إلى [app.netlify.com/drop](https://app.netlify.com/drop).
3. اسحب مجلد `dist` وقم بإفلاته في الموقع.
4. سيتم رفع الموقع فوراً.
5. **هام**: لكي تعمل قاعدة البيانات والوحة التحكم، يجب الذهاب لصفحة إعدادات الموقع في Netlify (Site Settings > Environment variables) وإضافة المتغيرات المذكورة سابقاً.

---

## ⚠️ ملاحظات هامة

- **Environment Variables**: بدون إضافة المتغيرات البيئية (الموجودة في `.env`) في لوحة تحكم الاستضافة، لن يعمل الاتصال بقاعدة البيانات ولا لوحة الأدمن.
- **Supabase**: تأكد من أن عنوان URL الخاص بالمشروع الجديد (مثلاً `https://your-project.vercel.app`) مضاف في إعدادات Supabase (Authentication -> URL Configuration -> Site URL) لكي يعمل تسجيل الدخول وتوجيه الروابط بشكل صحيح (إذا لزم الأمر مستقبلاً).
