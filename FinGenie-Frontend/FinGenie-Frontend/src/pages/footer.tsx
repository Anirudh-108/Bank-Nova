import { useScrollAnimation } from "../hooks/useScrollAnimation";
import { motion } from "framer-motion";
import geometryAnimationVideo from "../assets/geometric-animation.mp4";
import { BorderBeam } from "../components/lightswind/border-beam";
import finGenieLogo from "../assets/FinGenie-logo.png";

export default function Footer() {
  const footerAnim = useScrollAnimation({
    animationType: "fadeIn",
    viewportSize: "small",
  });
  return (
    <div className="bg-black">
      {/* Video Section - positioned above footer */}
      <div className="relative bg-black py-16 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-auto rounded-lg shadow-2xl"
            style={{ transform: "scale(2.2)" }}
            data-testid="intro-video"
          >
            <source src={geometryAnimationVideo} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>

      {/* Footer */}
      <motion.footer
        ref={footerAnim.ref}
        variants={footerAnim.variants}
        initial={footerAnim.initial}
        animate={footerAnim.animate}
        viewport={footerAnim.viewport}
        className="relative bg-black text-white"
      >
        {/* Footer content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mt-[-100px]">
            {/* Logo and Copyright */}
            <div className="lg:col-span-1">
              <div className="flex items-center mb-6">
                <img
                  src={finGenieLogo}
                  alt="FinGenie Logo"
                  className="w-12 h-12 object-contain"
                />
                <span className="font-outfit text-xl font-semibold text-white">
                  FinGenie
                </span>
              </div>
              <p className="text-zinc-400 text-sm mb-6">© 2025 FinGenie Inc.</p>

              {/* Compliance badges placeholder */}
              <div className="relative inline-flex items-center py-2 bg-accent/50 backdrop-blur rounded-full text-sm font-medium text-accent-foreground mb-8">
                <p className="text-[#FF5A48] font-semibold mr-2">#1</p>
                <p>Next-Gen AI Financial Intelligence Platform</p>
                <BorderBeam
                  width={800}
                  height={190}
                  duration={6}
                  delay={0}
                  colorFrom="#FF5A48"
                  colorTo="#FF5A48"
                  opacity={0.9}
                  glowIntensity={10}
                  borderThickness={5}
                  beamBorderRadius={40}
                  pauseOnHover={true}
                />
              </div>
            </div>

            {/* Product */}
            <div>
              <h3
                className="text-white font-semibold mb-4"
                data-testid="footer-product-title"
              >
                Product
              </h3>
              <ul className="space-y-3">
                {[
                  { href: "#", text: "AI Advisor", testId: "link-features" },
                  { href: "#", text: "Data Security", testId: "link-security" },
                  { href: "#", text: "Financial Insights", testId: "link-insights" },
                ].map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-zinc-400 hover:text-white text-sm transition-colors"
                      data-testid={link.testId}
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Financial Services */}
            <div>
              <h3
                className="text-white font-semibold mb-4"
                data-testid="footer-financial-title"
              >
                Financial Services
              </h3>
              <ul className="space-y-3">
                {[
                  { href: "#", text: "Investment Planning", testId: "link-investment" },
                  { href: "#", text: "Budget Analysis", testId: "link-budget" },
                  { href: "#", text: "Risk Assessment", testId: "link-risk" },
                  { href: "#", text: "Retirement Planning", testId: "link-retirement" },
                ].map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-zinc-400 hover:text-white text-sm transition-colors"
                      data-testid={link.testId}
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h3
                className="text-white font-semibold mb-4"
                data-testid="footer-resources-title"
              >
                Support & Learning
              </h3>
              <ul className="space-y-3">
                {[
                  { href: "#", text: "Help Center", testId: "link-support" },
                  { href: "#", text: "Contact Us", testId: "link-community" },
                ].map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-zinc-400 hover:text-white text-sm transition-colors"
                      data-testid={link.testId}
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h3
                className="text-white font-semibold mb-4 "
                data-testid="footer-legal-title"
              >
                Legal
              </h3>
              <ul className="space-y-3">
                {[
                  { href: "#", text: "Terms", testId: "link-terms" },
                  { href: "#", text: "Privacy", testId: "link-privacy" },
                  { href: "#", text: "Cookies", testId: "link-cookies" },
                ].map((link, index) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-zinc-400 hover:text-white text-sm transition-colors"
                      data-testid={link.testId}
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
    </div>
  );
}
