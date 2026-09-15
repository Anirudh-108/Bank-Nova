import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Home, RefreshCcw } from "lucide-react";
import { useAppContext } from "../App";
import { useLocationWithScrollTop } from "../hooks/useLocationWithScrollTop";
import errorVideo from "../assets/error-404.mp4";
import { BorderBeam } from "../components/lightswind/border-beam";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

export default function NotFound() {
  const { setCurrentSection } = useAppContext();
  const [, setLocation] = useLocationWithScrollTop();

  const goToHome = () => {
    setCurrentSection("landing");
    setLocation("/");
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-black text-white overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,90,72,0.15),transparent_50%)]" />
        <div
          className="absolute inset-0 bg-[linear-gradient(0deg,transparent_24%,rgba(255,90,72,0.05)_25%,rgba(255,90,72,0.05)_26%,transparent_27%,transparent_74%,rgba(255,90,72,0.05)_75%,rgba(255,90,72,0.05)_76%,transparent_77%,transparent)]"
          style={{ backgroundSize: "100px 100px" }}
        />
      </div>

      <motion.div
        className="max-w-4xl mx-auto text-center px-4 py-12 relative z-10"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <motion.div
          variants={itemVariants}
          className="relative mb-8 mx-auto"
          style={{ maxWidth: "350px" }}
        >
          <video
            className="w-full rounded-lg shadow-glow"
            autoPlay
            loop
            muted
            playsInline
            style={{ boxShadow: "0 0 20px rgba(255, 90, 72, 0.3)" }}
          >
            <source src={errorVideo} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="mt-8 space-y-4 max-w-md mx-auto"
        >
          <h1 className="text-3xl font-outlet">Page Not Found</h1>
          <p className="text-zinc-400">
            The financial insights you're looking for seem to have ventured into
            another dimension.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Button
              onClick={goToHome}
              className="bg-[#FF5A48] hover:bg-[#FF5A48]/90 text-white px-6 py-2 rounded-md flex items-center gap-2"
            >
              <Home size={18} />
              Return to Home
            </Button>

            <Button
              onClick={() => window.history.back()}
              variant="outline"
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 px-6 py-2 rounded-md flex items-center gap-2"
            >
              <RefreshCcw size={18} />
              Go Back
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
