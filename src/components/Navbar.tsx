import logo from "@/assets/logo.jpeg";

const Navbar = () => {
  const scrollToForm = () => {
    document.getElementById("order-form")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border shadow-sm">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Sky Telecome ADSL" className="h-[60px] w-[60px] rounded-full object-cover" />
          <span className="text-xl font-bold text-foreground hidden sm:block">Sky Telecome ADSL</span>
        </div>
        <button onClick={scrollToForm} className="btn-primary-hero !text-base !px-6 !py-2.5">
          اشترك الآن
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
