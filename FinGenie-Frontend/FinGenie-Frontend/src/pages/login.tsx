import { motion } from "framer-motion";
import { useLocationWithScrollTop } from "../hooks/useLocationWithScrollTop";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Sparkles, ArrowLeft } from "lucide-react";
import finGenieLogo from "../assets/FinGenie-logo.png";
import loginImage from "../assets/login-robo-image.png";
import { useToast } from "../hooks/use-toast";
import { GoogleLogin } from "@react-oauth/google";
import authService from "../services/auth.service";
import { useAppContext } from "../App";
import Typewriter from "typewriter-effect";

// Define our own type for the Google credential response
interface GoogleCredentialResponse {
  credential?: string;
  clientId?: string;
  select_by?: string;
}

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
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

export default function Login() {
  const [, setLocation] = useLocationWithScrollTop();
  const { toast } = useToast();
  const { setUser } = useAppContext();

  const handleGoogleSuccess = async (
    credentialResponse: GoogleCredentialResponse
  ) => {
    console.log("Login Successful: ", credentialResponse);

    if (!credentialResponse.credential) {
      toast({
        title: "Login Failed",
        description: "Unable to process login information",
        variant: "destructive",
      });
      return;
    }

    try {
      // Authenticate with backend
      const authResponse = await authService.googleSignIn(credentialResponse);

      if (authResponse.success) {
        // Create the user object for frontend context
        const userData = {
          name: authResponse.data.user.name,
          email: authResponse.data.user.email,
          picture: authResponse.data.user.picture,
          token: authResponse.data.session.token, // Use backend session token
        };

        // Update the global context (which will also update localStorage)
        setUser(userData);

        toast({
          title: authResponse.data.isNewUser
            ? "Welcome to FinGenie!"
            : `Welcome Back!`,
          description: `Welcome Back, ${authResponse.data.user.name}!`,
        });

        // Check if there's a saved redirect URL from a protected route access
        const redirectPath = localStorage.getItem("redirectAfterLogin");

        // Redirect to the saved path or dashboard after successful login
        setTimeout(() => {
          if (redirectPath && redirectPath !== "/login") {
            // Clear the stored path after using it
            localStorage.removeItem("redirectAfterLogin");
            setLocation(redirectPath);
          } else {
            // If no specific path was requested, go to user dashboard
            setLocation("/user-dashboard");
          }
        }, 0);
      } else {
        throw new Error(authResponse.message || "Authentication failed");
      }
    } catch (error) {
      console.error("Authentication error:", error);
      toast({
        title: "Login Failed",
        description:
          error instanceof Error ? error.message : "Authentication failed",
        variant: "destructive",
      });
    }
  };

  const handleGoogleError = () => {
    console.log("Login Failed");
    toast({
      title: "Login Failed",
      description: "There was an issue signing in with Google",
      variant: "destructive",
    });
  };

  return (
    <div className="min-h-screen bg-black flex flex-col relative overflow-hidden">
      {/* Header - Logo and Tagline */}
      <motion.header
        className="absolute top-0 ml-[250px] z-20 p-6 md:p-8 "
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div onClick={() => setLocation("/")} className="flex cursor-pointer items-center space-x-3">
          <img
            src={finGenieLogo}
            alt="FinGenie Logo"
            className="w-16 h-14 object-contain"
          />
          <div>
            <h1 className="font-outfit text-2xl font-semibold text-white">
              FinGenie
            </h1>

            <div className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-normal text-white mb-3 flex flex-wrap items-center">
              <span className="mr-2 text-base text-zinc-300 font-outfit">
                Your smart financial
              </span>
              <span className="text-[#FF5A48] text-base">
                <Typewriter
                  options={{
                    strings: ["Companion", "Ally", "Guide", "Partner"],
                    autoStart: true,
                    loop: true,
                    deleteSpeed: 20,
                    delay: 100,
                    cursor: " >",
                  }}
                />
              </span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content Container */}
      <div className="flex flex-1 w-full">
        {/* Left side - Image */}
        <motion.div
          className="hidden md:flex md:w-1/2 h-screen items-center justify-center"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.8,
            ease: "easeOut",
          }}
        >
          <img
            src={loginImage}
            alt="FinGenie Login"
            className="object-contain w-full h-full mr-[-280px]"
          />
        </motion.div>

        {/* Right side - Form */}
        <motion.div
          className="w-full md:w-1/2 h-screen flex items-center justify-center p-4 md:p-8"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.8,
            ease: "easeOut",
            delay: 0.2,
          }}
        >
          {/* Background elements */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,90,72,0.15),transparent_50%)]" />
            <div
              className="absolute inset-0 bg-[linear-gradient(0deg,transparent_24%,rgba(255,90,72,0.05)_25%,rgba(255,90,72,0.05)_26%,transparent_27%,transparent_74%,rgba(255,90,72,0.05)_75%,rgba(255,90,72,0.05)_76%,transparent_77%,transparent)]"
              style={{ backgroundSize: "100px 100px" }}
            />
          </div>

          <motion.div
            className="w-full max-w-md z-10"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            {/* Logo and Welcome Back section */}
            <motion.div variants={itemVariants} className="text-center mb-8">
              <div className="mb-6">
                {/* FinGenie logo and text centered in a single line */}
                <div
                  className="flex flex-row items-center justify-center mb-8 cursor-pointer"
                  onClick={() => setLocation("/")}
                ></div>

                {/* Welcome back text with animation */}
                {/* <div className="font-outfit relative inline-flex items-center px-6 py-2 backdrop-blur rounded-full text-sm font-medium text-white">
                <div className="block">
                  Welcome Back
                  <BorderBeam
                    width={200}
                    height={40}
                    duration={4}
                    colorFrom="#FF5A48"
                    colorTo="#FF5A48"
                    opacity={0.8}
                    borderThickness={2}
                    beamBorderRadius={25}
                  />
                </div>
              </div> */}
              </div>
            </motion.div>

            {/* Google Sign-In Card */}
            <motion.div variants={itemVariants}>
              <Card className="bg-zinc-900/70 backdrop-blur-lg border-zinc-800/50 p-8 rounded-xl shadow-xl">
                <div className="space-y-8">
                  <div className="flex items-center justify-center">
                   
                    <span className="font-outfit text-2xl font-semibold text-white">
                      Welcome Back
                    </span>
                  </div>

                  <div className="text-center">
                    <h2 className="text-xl font-semibold text-[#FF5A48] mb-2">
                      Sign in to continue
                    </h2>
                    <p className="text-zinc-400 text-sm">
                      Access your personal finance dashboard and chat with
                      FinGenie
                    </p>
                  </div>

                  <div className="flex justify-center">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleError}
                      theme="filled_black"
                      shape="pill"
                      size="large"
                      text="continue_with"
                      useOneTap
                    />
                  </div>

                  <div className="pt-6 border-t border-zinc-800">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <Sparkles className="h-5 w-5 text-[#FF5A48]" />
                          </div>
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-zinc-300">
                              Track and analyze all your expenses
                            </h3>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <Sparkles className="h-5 w-5 text-[#FF5A48]" />
                          </div>
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-zinc-300">
                              Chat with AI to understand your finances
                            </h3>
                          </div>
                        </div>
                        <div className="flex items-center">
                          <div className="flex-shrink-0">
                            <Sparkles className="h-5 w-5 text-[#FF5A48]" />
                          </div>
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-zinc-300">
                              Get personalized financial advice
                            </h3>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <Button
                      type="button"
                      variant="link"
                      className="text-zinc-400 hover:text-[#FF5A48] hover:no-underline flex items-center mx-auto text-sm"
                      onClick={() => setLocation("/")}
                    >
                      <ArrowLeft className="mr-1 h-4 w-4" />
                      Back to home
                    </Button>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-zinc-800">
                  <div className="flex flex-col space-y-4">
                    <p className="text-xs text-zinc-500 text-center">
                      By continuing, you agree to FinGenie's Terms of Service
                      and Privacy Policy.
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
