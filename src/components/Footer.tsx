import logo from "@/assets/logo.jpeg";

const Footer = () => (
  <footer className="bg-foreground text-background py-8 px-4">
    <div className="container mx-auto flex flex-col items-center gap-4 text-center">
      <img src={logo} alt="Sky Telecome" className="h-16 w-16 rounded-full" />
      <p className="font-bold text-lg">Sky Telecome ADSL</p>
      <p className="text-background/70 text-sm">جميع الحقوق محفوظة © {new Date().getFullYear()}</p>
    </div>
  </footer>
);

export default Footer;
