import { Gift } from "lucide-react";

const OfferSection = () => {
  return (
    <section className="section-padding">
      <div className="container mx-auto max-w-3xl">
        <div className="relative overflow-hidden rounded-2xl bg-primary p-8 md:p-12 text-center shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-foreground/20 opacity-90" />
          <div className="relative z-10">
            <Gift className="mx-auto mb-4 h-14 w-14 text-primary-foreground" />
            <h2 className="text-2xl md:text-3xl font-black text-primary-foreground mb-4">
              عرض لفترة محدودة
            </h2>
            <p className="text-xl md:text-2xl font-bold text-primary-foreground/95">
              شهر مجاني + خصم 50% على جميع الباقات
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OfferSection;
