import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const PACKAGES = [
  { name: "30 Mbps - 200 GB", speed: "30 Mbps", data: "200 GB", price: "165 جنيه/شهر" },
  { name: "30 Mbps - 300 GB", speed: "30 Mbps", data: "300 GB", price: "245 جنيه/شهر" },
  { name: "30 Mbps - 600 GB", speed: "30 Mbps", data: "600 GB", price: "485 جنيه/شهر" },
];

interface FormData {
  full_name: string;
  phone: string;
  landline: string;
  address: string;
  landmark: string;
  package: string;
}

interface FormErrors {
  full_name?: string;
  phone?: string;
  landline?: string;
  address?: string;
  package?: string;
}

const OrderForm = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState<FormData>({
    full_name: "",
    phone: "",
    landline: "",
    address: "",
    landmark: "",
    package: PACKAGES[0].name,
  });
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderStatus, setOrderStatus] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.full_name.trim()) newErrors.full_name = "الاسم مطلوب";
    if (!form.phone.trim()) {
      newErrors.phone = "رقم الموبايل مطلوب";
    } else if (!/^01\d{9}$/.test(form.phone.trim())) {
      newErrors.phone = "رقم الموبايل يجب أن يبدأ بـ 01 ويكون 11 رقم";
    }

    if (!form.landline.trim()) {
      newErrors.landline = "رقم الأرضي مطلوب";
    } else if (!/^\d{7,10}$/.test(form.landline.trim())) {
      newErrors.landline = "رقم الأرضي غير صحيح";
    }

    if (!form.address.trim()) newErrors.address = "العنوان مطلوب";
    if (!form.package) newErrors.package = "نوع الباقة مطلوب";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Rate limiting check - max 1 submission per 30 seconds per phone number
    const lastSubmitKey = `last_submit_${form.phone.trim()}`;
    const lastSubmitTime = localStorage.getItem(lastSubmitKey);
    const now = Date.now();

    if (lastSubmitTime && now - parseInt(lastSubmitTime) < 30000) {
      toast({
        title: "يرجى الانتظار",
        description: "يمكنك إرسال طلب جديد بعد 30 ثانية",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Step 1: Save to database (primary operation)
      // Note: Appending landline to address to avoid database schema changes for now
      const orderData = {
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        address: `${form.address.trim()} | الأرضي: ${form.landline.trim()}`,
        landmark: form.landmark.trim() || null,
        package: form.package,
        status: "جديد",
      };

      const { data, error } = await supabase
        .from("orders")
        .insert(orderData)
        .select()
        .single();

      if (error) throw error;

      // Step 2: Send to Google Sheets webhook (non-blocking)
      const webhookUrl = import.meta.env.VITE_GOOGLE_SHEET_WEBHOOK;
      if (webhookUrl && webhookUrl !== "https://script.google.com/macros/s/YOUR_WEBHOOK_ID/exec") {
        try {
          const webhookPayload = {
            ...orderData,
            created_at: data.created_at || new Date().toISOString(),
          };

          // Send webhook request with timeout
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

          await fetch(webhookUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(webhookPayload),
            signal: controller.signal,
          });

          clearTimeout(timeoutId);
        } catch (webhookError) {
          // Log webhook error but don't fail the submission
          console.warn("Google Sheets webhook failed:", webhookError);
          // Optionally notify admin about webhook failure
        }
      }

      // Success - update rate limiting
      localStorage.setItem(lastSubmitKey, now.toString());

      setSuccess(true);
      setOrderId(data.id);
      setOrderStatus(data.status);
      setForm({ full_name: "", phone: "", landline: "", address: "", landmark: "", package: PACKAGES[0].name });

      // Subscribe to real-time status updates
      const channel = supabase
        .channel(`order-${data.id}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'orders',
            filter: `id=eq.${data.id}`,
          },
          (payload) => {
            setOrderStatus(payload.new.status);
          }
        )
        .subscribe();

      // Cleanup subscription after 10 minutes
      setTimeout(() => {
        channel.unsubscribe();
      }, 600000);
    } catch (error) {
      console.error("Submission error:", error);
      toast({
        title: "حدث خطأ",
        description: "يرجى المحاولة مرة أخرى أو التواصل معنا مباشرة",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (success && orderId) {
    const getStatusColor = (status: string) => {
      switch (status) {
        case "جديد":
          return "bg-blue-500";
        case "تم التوصيل":
          return "bg-yellow-500";
        case "مكتمل":
          return "bg-green-500";
        case "ملغي":
          return "bg-red-500";
        default:
          return "bg-gray-500";
      }
    };

    const getStatusIcon = (status: string) => {
      switch (status) {
        case "جديد":
          return (
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
        case "تم التوصيل":
          return (
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
        case "مكتمل":
          return (
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
        case "ملغي":
          return (
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
        default:
          return null;
      }
    };

    return (
      <section id="order-form" className="section-padding bg-secondary">
        <div className="container mx-auto max-w-2xl">
          <div className="glass-card p-8">
            {/* Success Header */}
            <div className="text-center mb-8">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-500">
                <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">تم استلام طلبك بنجاح!</h3>
              <p className="text-muted-foreground">رقم الطلب: #{orderId.substring(0, 8)}</p>
            </div>

            {/* Order Status */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-foreground mb-4 text-center">حالة الطلب</h4>
              <div className="flex items-center justify-center gap-4 p-6 rounded-lg bg-background border-2 border-border">
                <div className={`flex h-16 w-16 items-center justify-center rounded-full ${getStatusColor(orderStatus || "جديد")} text-white`}>
                  {getStatusIcon(orderStatus || "جديد")}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-foreground">{orderStatus || "جديد"}</div>
                  <div className="text-sm text-muted-foreground">
                    {orderStatus === "جديد" && "سيتم التواصل معك قريباً"}
                    {orderStatus === "تم التوصيل" && "جاري تجهيز الخدمة"}
                    {orderStatus === "مكتمل" && "تم تفعيل الخدمة بنجاح"}
                    {orderStatus === "ملغي" && "تم إلغاء الطلب"}
                  </div>
                </div>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="mb-6">
              <div className="flex justify-between items-center">
                {["جديد", "تم التوصيل", "مكتمل"].map((status, index) => (
                  <div key={status} className="flex-1 flex flex-col items-center">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-bold ${orderStatus === status || (orderStatus === "مكتمل" && index < 3)
                        ? getStatusColor(status)
                        : "bg-gray-300"
                        }`}
                    >
                      {index + 1}
                    </div>
                    <div className="text-xs text-center mt-2 text-muted-foreground">{status}</div>
                    {index < 2 && (
                      <div className={`h-1 w-full ${orderStatus === "مكتمل" || (orderStatus === "تم التوصيل" && index === 0) ? "bg-primary" : "bg-gray-300"}`} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6">
              <div className="flex gap-3">
                <svg className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="text-sm text-blue-800 dark:text-blue-200">
                  <p className="font-semibold mb-1">ملاحظة هامة:</p>
                  <p>ستتحدث حالة طلبك تلقائياً على هذه الصفحة. احتفظ بهذه الصفحة مفتوحة لمتابعة التحديثات.</p>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={() => {
                setSuccess(false);
                setOrderId(null);
                setOrderStatus(null);
              }}
              className="btn-primary-hero w-full"
            >
              تقديم طلب جديد
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="order-form" className="section-padding bg-secondary">
      <div className="container mx-auto max-w-xl">
        <h2 className="text-3xl font-bold text-center text-foreground mb-2">سجل بياناتك</h2>
        <p className="text-center text-muted-foreground mb-8">وسنتواصل معك فوراً</p>

        <form onSubmit={handleSubmit} className="glass-card p-6 md:p-8 space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">الاسم بالكامل *</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="أدخل اسمك بالكامل"
              maxLength={100}
            />
            {errors.full_name && <p className="text-destructive text-sm mt-1">{errors.full_name}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">رقم الموبايل *</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="01xxxxxxxxx"
              maxLength={11}
              dir="ltr"
            />
            {errors.phone && <p className="text-destructive text-sm mt-1">{errors.phone}</p>}
          </div>

          {/* Landline */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">رقم التليفون الأرضي (بكود المحافظة) *</label>
            <input
              type="tel"
              value={form.landline}
              onChange={(e) => setForm({ ...form, landline: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="مثال: 022xxxxxxx"
              dir="ltr"
            />
            <p className="text-xs font-semibold text-primary mt-1">يشترط فودافون</p>
            {errors.landline && <p className="text-destructive text-sm mt-1">{errors.landline}</p>}
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">العنوان بالكامل *</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="أدخل عنوانك بالتفصيل"
              maxLength={255}
            />
            {errors.address && <p className="text-destructive text-sm mt-1">{errors.address}</p>}
          </div>

          {/* Landmark */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">أقرب نقطة مميزة</label>
            <input
              type="text"
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="مثال: بجوار مسجد..."
              maxLength={255}
            />
          </div>

          {/* Package */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-1.5">نوع الباقة *</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PACKAGES.map((pkg) => (
                <label
                  key={pkg.name}
                  className={`flex flex-col items-center p-4 rounded-lg border-2 cursor-pointer transition-all relative ${form.package === pkg.name
                    ? "border-primary bg-primary/5 scale-105 shadow-md"
                    : "border-input hover:border-primary/50 hover:shadow-sm"
                    }`}
                >
                  <div className="absolute top-2 right-2">
                    <input
                      type="radio"
                      name="package"
                      value={pkg.name}
                      checked={form.package === pkg.name}
                      onChange={(e) => setForm({ ...form, package: e.target.value })}
                      className="w-5 h-5 text-primary"
                    />
                  </div>

                  <div className="text-center mb-3 mt-2">
                    <div className="font-black text-lg text-foreground mb-1">{pkg.speed}</div>
                    <div className="font-bold text-xl text-primary">{pkg.data}</div>
                  </div>

                  <div className="text-center mt-auto pt-2 border-t w-full border-border/50">
                    <div className="text-2xl font-black text-primary">{pkg.price.split(' ')[0]}</div>
                    <div className="text-xs text-muted-foreground">جنيه/شهر</div>
                  </div>
                </label>
              ))}
            </div>
            {errors.package && <p className="text-destructive text-sm mt-1">{errors.package}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary-hero w-full disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "جاري الإرسال..." : "سجل بياناتك الآن"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default OrderForm;
