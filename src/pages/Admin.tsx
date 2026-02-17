import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || "sky2024admin";
const STATUSES = ["جديد", "تم التوصيل", "مكتمل", "ملغي"];

interface Order {
  id: string;
  full_name: string;
  phone: string;
  address: string;
  landmark: string | null;
  package: string;
  status: string;
  created_at: string;
}

const Admin = () => {
  const { toast } = useToast();
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("الكل");
  const [searchPhone, setSearchPhone] = useState("");
  const [exporting, setExporting] = useState(false);

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
    } else {
      toast({ title: "كلمة المرور غير صحيحة", variant: "destructive" });
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setOrders(data as Order[]);
    setLoading(false);
  };

  useEffect(() => {
    if (authenticated) fetchOrders();
  }, [authenticated]);

  const filteredOrders = useMemo(() => {
    let filtered = orders;

    // Filter by status
    if (filterStatus !== "الكل") {
      filtered = filtered.filter((o) => o.status === filterStatus);
    }

    // Filter by phone search
    if (searchPhone.trim()) {
      filtered = filtered.filter((o) => o.phone.includes(searchPhone.trim()));
    }

    return filtered;
  }, [orders, filterStatus, searchPhone]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { الكل: orders.length };
    STATUSES.forEach((s) => (counts[s] = orders.filter((o) => o.status === s).length));
    return counts;
  }, [orders]);

  const updateStatus = async (id: string, newStatus: string) => {
    const { error } = await supabase.from("orders").update({ status: newStatus }).eq("id", id);
    if (!error) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o)));
      toast({ title: "تم تحديث الحالة" });
    }
  };

  const exportExcel = async () => {
    setExporting(true);
    try {
      // Export filtered orders instead of all orders
      const dataToExport = filteredOrders.length > 0 ? filteredOrders : orders;

      if (dataToExport.length === 0) {
        toast({
          title: "لا توجد بيانات للتصدير",
          description: "لا توجد طلبات للتصدير",
          variant: "destructive"
        });
        setExporting(false);
        return;
      }

      // Dynamic import for better browser compatibility
      const XLSXModule = await import("xlsx");
      // xlsx exports as a namespace, so we use the module directly
      const XLSX = XLSXModule.default || XLSXModule;

      if (!XLSX || !XLSX.utils) {
        throw new Error("Failed to load xlsx library");
      }

      const wsData = dataToExport.map((o) => ({
        "الاسم": o.full_name,
        "رقم الموبايل": o.phone,
        "العنوان": o.address,
        "أقرب نقطة": o.landmark || "",
        "نوع الباقة": o.package,
        "حالة الطلب": o.status,
        "تاريخ التسجيل": new Date(o.created_at).toLocaleDateString("ar-EG"),
        "وقت التسجيل": new Date(o.created_at).toLocaleTimeString("ar-EG"),
      }));

      const ws = XLSX.utils.json_to_sheet(wsData);

      // Set column widths for better readability
      const colWidths = [
        { wch: 25 }, // الاسم
        { wch: 15 }, // رقم الموبايل
        { wch: 40 }, // العنوان
        { wch: 30 }, // أقرب نقطة
        { wch: 20 }, // نوع الباقة
        { wch: 15 }, // حالة الطلب
        { wch: 15 }, // تاريخ التسجيل
        { wch: 15 }, // وقت التسجيل
      ];
      ws['!cols'] = colWidths;

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "الطلبات");

      // Generate filename with current date
      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `sky-telecom-orders-${dateStr}.xlsx`;
      XLSX.writeFile(wb, filename);

      toast({
        title: "تم التصدير بنجاح",
        description: `تم تصدير ${dataToExport.length} طلب إلى ملف Excel`
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "خطأ في التصدير",
        description: error instanceof Error ? error.message : "حدث خطأ أثناء تصدير البيانات. يرجى المحاولة مرة أخرى.",
        variant: "destructive"
      });
    } finally {
      setExporting(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center p-4">
        <form onSubmit={login} className="glass-card p-8 w-full max-w-sm space-y-4">
          <h2 className="text-2xl font-bold text-center text-foreground">لوحة الإدارة</h2>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-input bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="كلمة المرور"
          />
          <button type="submit" className="btn-primary-hero w-full !text-base !py-3">
            دخول
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary">
      <header className="bg-primary text-primary-foreground py-4 px-4">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold">لوحة إدارة Sky Telecome</h1>
          <button onClick={exportExcel} disabled={exporting} className="btn-outline-hero !text-sm !px-4 !py-2">
            {exporting ? "جاري التصدير..." : "تصدير Excel"}
          </button>
        </div>
      </header>

      <div className="container mx-auto p-4">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {["الكل", ...STATUSES].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`glass-card p-4 text-center transition-all ${filterStatus === status ? "ring-2 ring-ring" : ""
                }`}
            >
              <div className="text-2xl font-bold text-primary">{statusCounts[status] || 0}</div>
              <div className="text-sm text-muted-foreground">{status}</div>
            </button>
          ))}
        </div>

        {/* Search by Phone */}
        <div className="mb-6">
          <div className="glass-card p-4">
            <label className="block text-sm font-semibold text-foreground mb-2">
              بحث برقم الموبايل
            </label>
            <input
              type="tel"
              value={searchPhone}
              onChange={(e) => setSearchPhone(e.target.value)}
              placeholder="ابحث برقم الموبايل..."
              className="w-full md:w-96 rounded-lg border border-input bg-background px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              dir="ltr"
            />
            {searchPhone && (
              <p className="text-sm text-muted-foreground mt-2">
                عدد النتائج: {filteredOrders.length}
              </p>
            )}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <p className="text-center text-muted-foreground py-12">جاري التحميل...</p>
        ) : (
          <div className="overflow-x-auto glass-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted">
                  <th className="p-3 text-right font-semibold text-foreground">الاسم</th>
                  <th className="p-3 text-right font-semibold text-foreground">الموبايل</th>
                  <th className="p-3 text-right font-semibold text-foreground hidden md:table-cell">العنوان</th>
                  <th className="p-3 text-right font-semibold text-foreground hidden lg:table-cell">نقطة مميزة</th>
                  <th className="p-3 text-right font-semibold text-foreground">الباقة</th>
                  <th className="p-3 text-right font-semibold text-foreground">الحالة</th>
                  <th className="p-3 text-right font-semibold text-foreground hidden sm:table-cell">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border hover:bg-muted/50">
                    <td className="p-3 text-foreground">{order.full_name}</td>
                    <td className="p-3 text-foreground" dir="ltr">{order.phone}</td>
                    <td className="p-3 text-foreground hidden md:table-cell">{order.address}</td>
                    <td className="p-3 text-muted-foreground hidden lg:table-cell">{order.landmark || "-"}</td>
                    <td className="p-3 text-foreground">{order.package}</td>
                    <td className="p-3">
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        className="rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 text-muted-foreground hidden sm:table-cell">
                      {new Date(order.created_at).toLocaleDateString("ar-EG")}
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">لا توجد طلبات</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
