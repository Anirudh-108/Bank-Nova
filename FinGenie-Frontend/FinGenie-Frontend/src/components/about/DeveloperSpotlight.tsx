import { motion } from "framer-motion";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { BorderBeam } from "../lightswind/border-beam";
import developerPhoto from "../../assets/profile-pic.jpg";
import {
  Heart,
  Mail,
  Code,
  Sparkles,
  MessageCircle,
  ExternalLink,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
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

const floatVariants = {
  animate: {
    y: [-10, 10, -10],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export default function DeveloperSpotlight() {
  const handleFeedback = () => {
    // Open email client with pre-filled subject
    window.location.href = "mailto:feedback@fingenie.com?subject=FinGenie Feedback&body=Hi! I'd love to share some feedback about FinGenie...";
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,90,72,0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(59,130,246,0.1),transparent_50%)]" />
      </div>

      <motion.div
        className="max-w-6xl mx-auto relative z-10"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={containerVariants}
      >
        {/* Section Header */}
        <motion.div variants={itemVariants} className="text-center mb-16">
          <div className="relative inline-flex items-center px-6 py-3 bg-black/80 backdrop-blur rounded-full text-sm font-medium text-white mb-8">
            {/* <Sparkles className="w-4 h-4 mr-2 text-[#FF5A48]" /> */}
            Developer Spotlight
            <BorderBeam
              width={200}
              height={50}
              duration={3}
              colorFrom="#FF5A48"
              colorTo="#FF5A48"
              opacity={0.6}
              borderThickness={2}
              beamBorderRadius={25}
            />
          </div>
          
          <h2 className="font-outfit text-3xl sm:text-4xl text-foreground mb-4 text-center mb-8">
            Meet the Mind Behind{" "}
            <span className="text-[#FF5A48]">FinGenie</span>
          </h2>
        </motion.div>

        {/* Main Developer Card */}
        <motion.div variants={itemVariants} className="mb-16">
          <Card className="relative bg-black/50 backdrop-blur-xl border border-zinc-800/50 hover:border-[#FF5A48]/30 transition-all duration-500 overflow-hidden group">            
            <CardContent className="p-8 lg:p-12">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                {/* Developer Photo */}
                <motion.div 
                  className="flex justify-center lg:justify-start"
                  variants={floatVariants}
                  animate="animate"
                >
                  <div className="relative">
                    <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-gradient-to-br from-[#FF5A48]/50 to-[#3B82F6]/50 group-hover:from-[#FF5A48]/80 group-hover:to-[#3B82F6]/80 transition-all duration-500 shadow-2xl ml-14">
                      <img
                        src={developerPhoto}
                        alt="Developer"
                        className="w-full h-full object-cover rounded-full"
                        loading="lazy"
                        data-testid="developer-photo"
                      />
                      
                      {/* Overlay with subtle gradient */}
                      <div className="absolute inset-0 bg-gradient-to-br from-[#FF5A48]/10 to-[#3B82F6]/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                    
                    {/* Floating Icons */}
                    <motion.div
                      className="absolute -top-2 -right-2 w-8 h-8 bg-[#FF5A48]/90 rounded-full flex items-center justify-center shadow-lg"
                     
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    >
                      <Sparkles className="w-4 h-4 text-white" />
                    </motion.div>
                    
                    {/* Code Icon Badge */}
                    <motion.div
                      className="absolute -bottom-2 -left-2 w-10 h-10 bg-[#3B82F6]/90 rounded-full flex items-center justify-center shadow-lg ml-10"
                      animate={{
                        scale: [1, 1.1, 1],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 1,
                      }}
                    >
                      <Code className="w-5 h-5 text-white" />
                    </motion.div>
                  </div>
                </motion.div>

                {/* Developer Info */}
                <div className="lg:col-span-2 text-center lg:text-left space-y-6">
                  <div>
                    <h3 className="font-outfit text-2xl lg:text-3xl text-white mb-2">
                      Anirudh Suryawanshi
                    </h3>
                    <p className="text-[#FF5A48] font-medium text-lg mb-4">
                      Full-Stack Developer & AI Enthusiast
                    </p>
                    
                    {/* Catchy Lines */}
                    <div className="space-y-3 text-zinc-300">
                      <p className="text-lg italic">
                        "Crafted with passion and pixels by <span className="text-[#FF5A48]"> Anirudh Suryawanshi</span>"
                      </p>
                      <p className="text-lg italic">
                        "Turning ideas into interactive experiences—one line of code at a time"
                      </p>
                      <p className="text-lg italic text-[#FF5A48]">
                        "Thanks for being part of this journey!"
                      </p>
                    </div>
                  </div>

                  {/* Bio */}
                  <div className="bg-zinc-900/50 rounded-xl p-6 border border-zinc-800/50">
                    <p className="text-zinc-300 leading-relaxed">
                      A passionate developer dedicated to creating innovative financial tools that empower users to make smarter decisions. With expertise in modern web technologies and AI integration, Anirudh believes in building applications that combine cutting-edge technology with user-friendly design.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* User Appreciation & Feedback Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Appreciation */}
          <motion.div variants={itemVariants}>
            <Card className="relative bg-gradient-to-br from-[#FF5A48]/10 to-transparent backdrop-blur border border-[#FF5A48]/20 hover:border-[#FF5A48]/40 transition-all duration-500 h-full">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-[#FF5A48]/20 rounded-xl flex items-center justify-center mr-4">
                    <Heart className="w-6 h-6 text-[#FF5A48]" />
                  </div>
                  <h3 className="font-outfit text-xl lg:text-2xl text-white">
                    Grateful for You
                  </h3>
                </div>
                
                <p className="text-zinc-300 leading-relaxed text-lg">
                  We're grateful for every user who explores this platform. Your support fuels our innovation and drives us to create better financial tools for everyone. Thank you for trusting FinGenie with your financial journey!
                </p>
                
                <div className="mt-6 flex items-center space-x-2 text-[#FF5A48]">
                  <Sparkles className="w-5 h-5" />
                  <span className="font-medium">You make this possible</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Feedback Invitation */}
          <motion.div variants={itemVariants}>
            <Card className="relative bg-gradient-to-br from-[#3B82F6]/10 to-transparent backdrop-blur border border-[#3B82F6]/20 hover:border-[#3B82F6]/40 transition-all duration-500 h-full">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-[#3B82F6]/20 rounded-xl flex items-center justify-center mr-4">
                    <MessageCircle className="w-6 h-6 text-[#3B82F6]" />
                  </div>
                  <h3 className="font-outfit text-xl lg:text-2xl text-white">
                    Share Your Thoughts
                  </h3>
                </div>
                
                <p className="text-zinc-300 leading-relaxed text-lg mb-6">
                  Got ideas or suggestions? We'd love to hear from you! Your feedback helps us improve and build features that matter most to our users.
                </p>
                
                <Button
                  onClick={handleFeedback}
                  className="w-full bg-[#3B82F6] hover:bg-[#3B82F6]/80 text-white border-none transition-all duration-300 group"
                  size="lg"
                  data-testid="feedback-button"
                >
                  <Mail className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                  Send Feedback
                  <ExternalLink className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Bottom Decorative Element */}
        
      </motion.div>
    </section>
  );
}