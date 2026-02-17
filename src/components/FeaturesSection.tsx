import { Wifi, Clock, Headphones, Package } from "lucide-react";

const features = [
  { icon: Wifi, title: "سرعة إنترنت فائقة", description: "تمتع بأعلى سرعات الإنترنت المنزلي" },
  { icon: Clock, title: "تركيب خلال 24 ساعة", description: "فريق متخصص لتركيب الخدمة بأسرع وقت" },
  { icon: Headphones, title: "دعم فني 24/7", description: "فريق دعم متاح على مدار الساعة" },
  { icon: Package, title: "باقات متنوعة تناسب الجميع", description: "اختر الباقة المناسبة لاحتياجاتك" },
];

const FeaturesSection = () => {
  return (
    <section className="section-padding bg-secondary">
      <div className="container mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-12">
          لماذا تختار Sky Telecome؟
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass-card p-6 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent">
                <feature.icon className="h-8 w-8 text-accent-foreground" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
