
# 🚀 طريقة رفع المشروع على Vercel (خطوة بخطوة)

لقد قمت بإضافة ملف `vercel.json` لضمان عمل الروابط (مثل `/admin`) بشكل صحيح. الآن اتبع الخطوات التالية:

## الطريقة الأسهل والأسرع (بدون GitHub)

1. **افتح التيرمينال (Terminal)** في مجلد المشروع.
2. نفذ الأمر التالي:
   ```bash
   npx vercel
   ```
3. سيطلب منك تسجيل الدخول (إذا لم تكن مسجلاً):
   - اختر `Continue with GitHub` أو `Email`.
   - سيفتح المتصفح لتأكيد الدخول.
4. بعد الدخول، سيسألك عدة أسئلة في التيرمينال، أجب عليها كالتالي (اضغط Enter للموافقة على الافتراضي):
   - `Set up and deploy?` -> **y**
   - `Which scope do you want to deploy to?` -> (اختر حسابك)
   - `Link to existing project?` -> **n**
   - `What’s your project’s name?` -> (اكتب اسماً مثل `sky-telecom` أو اضغط Enter)
   - `In which directory is your code located?` -> (اضغط Enter)
   - `Want to modify these settings?` -> **n** (الإعدادات الافتراضية ممتازة لـ Vite)

5. **انتظر قليلاً** حتى يتم الرفع. سيظهر لك رابط الموقع (Production: ...).

---

## ⚡ خطوة مهمة جداً (إعداد المتغيرات البيئية)

بعد الرفع، لن يعمل الموقع بشكل كامل (خاصة قاعدة البيانات ولوحة الأدمن) إلا بعد إضافة المتغيرات البيئية.

1. اذهب إلى لوحة تحكم Vercel (سيعطيك الرابط في التيرمينال، عادة `https://vercel.com/DASHBOARD`).
2. اختر مشروعك الجديد.
3. اذهب إلى **Settings** -> **Environment Variables**.
4. أضف المتغيرات التالية (انسخ قيمها من ملف `.env` الموجود في جهازك):

   | المفتاح (Key) | القيمة (Value) |
   | :--- | :--- |
   | `VITE_SUPABASE_PROJECT_ID` | (قيمتها من ملف .env) |
   | `VITE_SUPABASE_URL` | (قيمتها من ملف .env) |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | (قيمتها من ملف .env) |
   | `VITE_ADMIN_PASSWORD` | `sky2024admin` (أو كلمة السر التي اخترتها) |
   | `VITE_GOOGLE_SHEET_WEBHOOK` | (رابط الويب هوك الخاص بك) |

5. **أعد النشر (Redeploy)**:
   - اذهب إلى تبويب **Deployments**.
   - اختر آخر عملية نشر (Deployment) واضغط على الثلاث نقاط (...).
   - اختر **Redeploy**.
   - اضغط **Redeploy** مرة أخرى.

الآن سيعمل الموقع بنجاح! 🚀
