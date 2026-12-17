import { Link } from "wouter";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { AppleReveal } from "@/components/motion/AppleMotion";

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
  return (
    <footer className="border-t border-black/[0.08] bg-[#F5F5F7] text-[#1D1D1F]">
      <AppleReveal y={16} duration={0.6}>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-1">
              <div className="mb-4 flex items-center">
                <BrandLogo imgClassName="h-8 w-8" textClassName="text-lg" />
              </div>
              <p className="text-xs leading-relaxed text-[#6E6E73]">
                Enterprise digital banking engineered with saga-backed transfers
                and a policy-grounded RAG AI Concierge.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-white px-3 py-1 text-[11px] font-medium text-[#1D1D1F] shadow-xs">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Bank-grade TLS &amp; JWT
              </div>
            </div>

            <div>
              <h3 className="mb-3.5 text-xs font-semibold tracking-tight text-[#1D1D1F]">
                Product
              </h3>
              <ul className="space-y-2.5">
                {productLinks.map((link) => (
                  <li key={link.text}>
                    <Link
                      href={link.href}
                      className="text-xs text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
                    >
                      {link.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3.5 text-xs font-semibold tracking-tight text-[#1D1D1F]">
                Banking Services
              </h3>
              <ul className="space-y-2.5">
                {serviceLinks.map((link) => (
                  <li key={link.text}>
                    <Link
                      href={link.href}
                      className="text-xs text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
                    >
                      {link.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3.5 text-xs font-semibold tracking-tight text-[#1D1D1F]">
                Support &amp; Learning
              </h3>
              <ul className="space-y-2.5">
                {supportLinks.map((link) => (
                  <li key={link.text}>
                    <Link
                      href={link.href}
                      className="text-xs text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
                    >
                      {link.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3.5 text-xs font-semibold tracking-tight text-[#1D1D1F]">
                Legal
              </h3>
              <ul className="space-y-2.5">
                {legalLinks.map((link) => (
                  <li key={link.text}>
                    <a
                      href={link.href}
                      className="text-xs text-[#6E6E73] transition-colors hover:text-[#1D1D1F]"
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-black/[0.08] pt-6 text-xs text-[#86868B] sm:flex-row">
            <p>
              Copyright © {new Date().getFullYear()} BankNova Enterprise Banking
              Platform. All rights reserved.
            </p>
            <p>Banking · Innovation · Trust</p>
          </div>
        </div>
      </AppleReveal>
    </footer>
  );
}
