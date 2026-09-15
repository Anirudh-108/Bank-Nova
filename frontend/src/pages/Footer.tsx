import { Link } from "wouter";
import { motion } from "framer-motion";
import { BrandLogo } from "@/components/BrandLogo";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const productLinks = [
  { href: "/register", text: "Open Account" },
  { href: "/assistant", text: "AI Chat" },
  { href: "/about", text: "About Us" },
  { href: "/dashboard", text: "Dashboard" },
];

const serviceLinks = [
  { href: "/register", text: "Savings & Current" },
  { href: "/register", text: "Secure Transfers" },
  { href: "/assistant", text: "Loan Guidance" },
  { href: "/assistant", text: "Fee & Policy Q&A" },
];

const supportLinks = [
  { href: "/assistant", text: "Ask AI Concierge" },
  { href: "/login", text: "Sign in" },
];

const legalLinks = [
  { href: "#", text: "Terms" },
  { href: "#", text: "Privacy" },
  { href: "#", text: "Security" },
];

export default function Footer() {
  const footerAnim = useScrollAnimation({
    animationType: "fadeIn",
    viewportSize: "small",
  });

  return (
    <motion.footer
      ref={footerAnim.ref}
      variants={footerAnim.variants}
      initial={footerAnim.initial}
      animate={footerAnim.animate}
      className="relative border-t border-slate-200 bg-brand-navy text-white"
    >
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <div className="mb-6 flex items-center">
              <BrandLogo
                variant="onDark"
                imgClassName="h-10 w-10"
                textClassName="text-xl"
              />
            </div>
            <p className="mb-6 text-sm text-slate-400">
              © {new Date().getFullYear()} BankNova Enterprise Banking Platform
            </p>
          </div>

          <div>
            <h3 className="mb-4 font-outfit font-semibold text-white">
              Product
            </h3>
            <ul className="space-y-3">
              {productLinks.map((link) => (
                <li key={link.text}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-outfit font-semibold text-white">
              Banking Services
            </h3>
            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.text}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-outfit font-semibold text-white">
              Support & Learning
            </h3>
            <ul className="space-y-3">
              {supportLinks.map((link) => (
                <li key={link.text}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.text}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-outfit font-semibold text-white">Legal</h3>
            <ul className="space-y-3">
              {legalLinks.map((link) => (
                <li key={link.text}>
                  <a
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
