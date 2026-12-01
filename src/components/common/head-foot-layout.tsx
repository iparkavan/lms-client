import Footer from "@/lms-pages/landing-page/Footer";

interface LayoutProps {
  children: React.ReactNode;
}

const HeadFootLayout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  );
};

export default HeadFootLayout;
