import { Link } from "wouter";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const productLinks = [
  { href: "/register", text: "Open Account" },
  { href: "/assistant", text: "AI Concierge" },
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
  { href: "#", text: "Terms of Service" },
  { href: "#", text: "Privacy Policy" },
  { href: "#", text: "Security Architecture" },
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
      className="relative border-t border-slate-800 bg-brand-navy text-white"
    >
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <div className="mb-4 flex items-center">
              <BrandLogo
                variant="onDark"
                imgClassName="h-9 w-9"
                textClassName="text-xl"
              />
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Enterprise digital banking with saga-backed transfers and a
              policy-grounded RAG AI Concierge.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-sky-200/90">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Bank-grade TLS & JWT
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-outfit text-sm font-semibold uppercase tracking-wider text-slate-200">
              Product
            </h3>
            <ul className="space-y-2.5">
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
            <h3 className="mb-4 font-outfit text-sm font-semibold uppercase tracking-wider text-slate-200">
              Banking Services
            </h3>
            <ul className="space-y-2.5">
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
            <h3 className="mb-4 font-outfit text-sm font-semibold uppercase tracking-wider text-slate-200">
              Support & Learning
            </h3>
            <ul className="space-y-2.5">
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
            <h3 className="mb-4 font-outfit text-sm font-semibold uppercase tracking-wider text-slate-200">
              Legal
            </h3>
            <ul className="space-y-2.5">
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

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} BankNova Enterprise Banking Platform. All rights reserved.</p>
          <p>Banking · Innovation · Trust</p>
        </div>
      </div>
    </motion.footer>
  );
}
