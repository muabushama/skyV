import coverImage from "@/assets/cover.jpeg";

const HeroSection = () => {
  const scrollToForm = () => {
    document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative overflow-hidden">
      {/* Cover Image */}
      <div className="w-full">
        <img
          src={coverImage}
          alt="عروض Sky Telecome ADSL"
          className="w-full h-auto"
          loading="eager"
        />
      </div>

      {/* Hero Content */}
      <div className="bg-primary section-padding text-center">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-2xl md:text-4xl lg:text-5xl font-black text-primary-foreground leading-tight mb-6 animate-fade-in-up">
            اشترك الآن في باقات HOME DSL واحصل على شهر مجاني وخصم 50%
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/90 mb-8 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            استمتع بأسرع إنترنت منزلي مع أفضل العروض وخدمة عملاء متميزة
          </p>
          <button
            onClick={scrollToForm}
            className="btn-outline-hero animate-fade-in-up animate-pulse-glow"
            style={{ animationDelay: "0.4s" }}
          >
            سجل بياناتك الآن
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
