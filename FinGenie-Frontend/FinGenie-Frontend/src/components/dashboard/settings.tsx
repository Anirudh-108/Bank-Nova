import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Typewriter from "typewriter-effect";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { ScrollArea } from "../../components/ui/scroll-area";
import { Switch } from "../../components/ui/switch";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Settings as SettingsIcon,
  User,
  Shield,
  Bell,
  CreditCard,
  PiggyBank,
  Moon,
  Sun,
  Monitor,
  Smartphone,
  Lock,
  LogOut,
  Mail,
  Check,
  Trash2,
  Download,
  HelpCircle,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { useAppContext } from "../../App";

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

// Mock user data
const mockUserData = {
  name: "Alex Johnson",
  email: "alex.johnson@example.com",
  phone: "+1 (555) 123-4567",
  profileImage: "/src/assets/profile-pic.jpg",
  accountType: "Premium",
  memberSince: "January 2025",
  twoFactorEnabled: true,
  language: "English",
  currency: "USD",
  theme: "dark",
  connectedAccounts: [
    {
      name: "Bank of America",
      type: "checking",
      connected: true,
      lastSync: "2025-09-23",
    },
    { name: "Chase", type: "credit", connected: true, lastSync: "2025-09-22" },
    {
      name: "Fidelity",
      type: "investment",
      connected: true,
      lastSync: "2025-09-20",
    },
    { name: "Venmo", type: "payment", connected: true, lastSync: "2025-09-18" },
  ],
  notifications: {
    email: {
      weeklyReport: true,
      unusualActivity: true,
      budgetAlerts: true,
      newFeatures: false,
      tips: true,
    },
    push: {
      largeTransactions: true,
      goalProgress: true,
      billReminders: true,
      priceDrop: true,
      securityAlerts: true,
    },
  },
  privacySettings: {
    shareData: false,
    analyzeTransactions: true,
    allowTargetedTips: true,
    storeHistory: true,
  },
};

export function Settings() {
  const { user, setCurrentSection } = useAppContext();
  const [activeTab, setActiveTab] = useState("profile");

  // Set the current section to settings when component mounts
  useEffect(() => {
    setCurrentSection("settings");
  }, [setCurrentSection]);
  const [theme, setTheme] = useState(mockUserData.theme);
  const [emailNotifications, setEmailNotifications] = useState(
    mockUserData.notifications.email
  );
  const [pushNotifications, setPushNotifications] = useState(
    mockUserData.notifications.push
  );
  const [privacySettings, setPrivacySettings] = useState(
    mockUserData.privacySettings
  );
  // Removed password-related state since we're using Google authentication

  const handleEmailNotificationChange = (key: string, value: boolean) => {
    setEmailNotifications({
      ...emailNotifications,
      [key]: value,
    });
  };

  const handlePushNotificationChange = (key: string, value: boolean) => {
    setPushNotifications({
      ...pushNotifications,
      [key]: value,
    });
  };

  const handlePrivacyChange = (key: string, value: boolean) => {
    setPrivacySettings({
      ...privacySettings,
      [key]: value,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6 pb-10"
      >
        <motion.div
          className="max-w-7xl mx-auto text-left"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="mb-6 mt-2">
            <div>
              <h1 className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white mb-3 flex flex-wrap items-center">
                <span className="mr-2">Your </span>
                <span className="text-[#FF5A48]">
                  <Typewriter
                    options={{
                      strings: [
                        "Account Settings",
                        "Profile Manager",
                        "Security Center",
                        "Personalization Panel",
                      ],
                      autoStart: true,
                      loop: true,
                      deleteSpeed: 20,
                      delay: 100,
                      cursor: " >",
                    }}
                  />
                </span>
              </h1>

              <p className="text-md text-zinc-400 mb-6">
                Manage your account preferences, security, and connected
                services.
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Tabs Navigation */}
        <motion.div variants={itemVariants}>
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid grid-cols-5 w-full bg-zinc-950">
              <TabsTrigger
                value="profile"
                className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
              >
                <User className="w-4 h-4 mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
              >
                <Shield className="w-4 h-4 mr-2" />
                Security
              </TabsTrigger>
              <TabsTrigger
                value="notifications"
                className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
              >
                <Bell className="w-4 h-4 mr-2" />
                Notifications
              </TabsTrigger>
              <TabsTrigger
                value="accounts"
                className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Accounts
              </TabsTrigger>
              <TabsTrigger
                value="preferences"
                className="data-[state=active]:text-[#FF5A48] data-[state=active]:bg-inherit"
              >
                <SettingsIcon className="w-4 h-4 mr-2" />
                Preferences
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab Content */}
            <TabsContent value="profile" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Google Account Info */}
                <Card className="bg-black border-zinc-700 md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center justify-between text-zinc-100">
                      <div className="flex items-center">
                        <User className="mr-2 h-5 w-5 text-[#FF5A48]" />
                        Google Account Information
                      </div>
                      <Badge className="bg-blue-600 text-white font-normal font-outfit">
                        Google Account
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-4 rounded-lg bg-blue-950/20 border border-blue-900/50">
                      <div className="flex items-center mb-3">
                        <div className="bg-blue-600 rounded-full p-2 mr-3">
                          <svg
                            className="w-4 h-4 text-white"
                            viewBox="0 0 24 24"
                          >
                            <path
                              fill="currentColor"
                              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                              fill="currentColor"
                              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                              fill="currentColor"
                              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                              fill="currentColor"
                              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-medium text-white">
                            Connected via Google
                          </h3>
                          <p className="text-sm text-zinc-400">
                            Your account is authenticated through Google Sign-In
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Full Name</Label>
                        <div className="relative">
                          <Input
                            value={user?.name || "Not available"}
                            readOnly
                            className="bg-zinc-900/50 border-zinc-700 text-zinc-400 cursor-not-allowed"
                          />
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                            <Lock className="h-4 w-4 text-zinc-500" />
                          </div>
                        </div>
                        <p className="text-xs text-zinc-500">
                          Managed by your Google account
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label>Email Address</Label>
                        <div className="relative">
                          <Input
                            value={user?.email || "Not available"}
                            readOnly
                            className="bg-zinc-900/50 border-zinc-700 text-zinc-400 cursor-not-allowed"
                          />
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                            <Lock className="h-4 w-4 text-zinc-500" />
                          </div>
                        </div>
                        <p className="text-xs text-zinc-500">
                          Managed by your Google account
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number (Optional)</Label>
                        <Input
                          id="phone"
                          type="tel"
                          defaultValue={mockUserData.phone}
                          className="bg-zinc-950 border-zinc-700 focus-visible:ring-[#FF5A48]"
                          placeholder="Add your phone number"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="language">Language</Label>
                        <Select defaultValue={mockUserData.language}>
                          <SelectTrigger className="bg-zinc-950 border-zinc-700">
                            <SelectValue placeholder="Select language" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-950 border-zinc-700">
                            <SelectItem value="English">English</SelectItem>
                            <SelectItem value="Spanish">Spanish</SelectItem>
                            <SelectItem value="French">French</SelectItem>
                            <SelectItem value="German">German</SelectItem>
                            <SelectItem value="Japanese">Japanese</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {/* 
                  <div className="space-y-2">
                    <Label htmlFor="bio">About</Label>
                    <Input
                      id="bio"
                      placeholder="Tell us about yourself"
                      className="bg-zinc-900 border-zinc-700 focus-visible:ring-[#FF5A48]"
                    />
                    <p className="text-xs text-zinc-400">
                      This information will be visible to FinGenie advisors to
                      better tailor their advice.
                    </p>
                  </div> */}

                    <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-700 flex items-start">
                      <HelpCircle className="h-5 w-5 text-[#FF5A48] mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-zinc-400">
                        <p>
                          Your name and email are managed by Google and cannot
                          be changed here. To update this information, please
                          visit your
                          <Button
                            variant="link"
                            className="p-0 h-auto text-blue-400 hover:text-blue-300 ml-1 inline-flex items-center"
                            onClick={() =>
                              window.open(
                                "https://myaccount.google.com",
                                "_blank"
                              )
                            }
                          >
                            Google Account settings
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </Button>
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button className="bg-[#FF5A48] hover:bg-[#FF5A48]/90">
                        <Check className="mr-2 h-4 w-4" />
                        Save Changes
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Profile Image */}
                <Card className="bg-black border-zinc-700">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <User className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      Profile Image
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center justify-center space-y-4 py-6">
                    <div className="w-32 h-32 rounded-full border-4 border-zinc-400/20 p-1">
                      <img
                        src={user?.picture || mockUserData.profileImage}
                        alt={user?.name || mockUserData.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                    <div className="text-center">
                      {/* <p className="text-sm text-zinc-400">
                      Member since {mockUserData.memberSince}
                    </p> */}
                      <div className="flex items-center justify-center mt-2">
                        <div className="bg-blue-600 rounded-full p-1 mr-2">
                          <svg
                            className="w-3 h-3 text-white"
                            viewBox="0 0 24 24"
                          >
                            <path
                              fill="currentColor"
                              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                              fill="currentColor"
                              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                              fill="currentColor"
                              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                              fill="currentColor"
                              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                          </svg>
                        </div>
                        <p className="text-xs text-zinc-500">
                          From Google Account
                        </p>
                      </div>
                    </div>
                    <div className="text-center p-3 bg-zinc-950 rounded-lg border border-zinc-700">
                      <Lock className="h-4 w-4 text-zinc-500 mx-auto mb-2" />
                      <p className="text-xs text-zinc-500">
                        Profile picture is managed by your Google account
                      </p>
                      <Button
                        variant="link"
                        className="p-0 h-auto text-blue-400 hover:text-blue-300 mt-1 text-xs inline-flex items-center"
                        onClick={() =>
                          window.open("https://myaccount.google.com", "_blank")
                        }
                      >
                        Change in Google Account
                        <ExternalLink className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Security Tab Content */}
            <TabsContent value="security" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Google Authentication Security */}
                <Card className="bg-black border-zinc-700">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <Shield className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      Google Authentication
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 rounded-lg bg-green-950/20 border border-green-900/50">
                      <div className="flex items-center mb-3">
                        <div className="bg-green-600 rounded-full p-2 mr-3">
                          <Check className="h-4 w-4 text-white" />
                        </div>
                        <div>
                          <h3 className="font-medium text-white">
                            Secure Authentication
                          </h3>
                          <p className="text-sm text-zinc-400">
                            Your account is protected by Google's security
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-700">
                        <div className="flex items-center">
                          <Lock className="h-5 w-5 text-green-500 mr-3" />
                          <div>
                            <h4 className="font-medium text-white">
                              Password Security
                            </h4>
                            <p className="text-sm text-zinc-400">
                              Managed by Google Account
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-green-600 text-white">
                          Active
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-700">
                        <div className="flex items-center">
                          <Shield className="h-5 w-5 text-green-500 mr-3" />
                          <div>
                            <h4 className="font-medium text-white">
                              Account Recovery
                            </h4>
                            <p className="text-sm text-zinc-400">
                              Protected by Google recovery options
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-green-600 text-white">
                          Protected
                        </Badge>
                      </div>
                    </div>

                    <div className="pt-2">
                      <Button
                        className="bg-blue-600 hover:bg-blue-600/90 w-full"
                        onClick={() =>
                          window.open(
                            "https://myaccount.google.com/security",
                            "_blank"
                          )
                        }
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Manage Google Security
                      </Button>
                    </div>

                    <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-700 flex items-start">
                      <HelpCircle className="h-5 w-5 text-[#FF5A48] mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-zinc-400">
                        <p>
                          Password changes, two-factor authentication, and other
                          security settings are managed through your Google
                          Account for enhanced security.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Google Account Security Features */}
                <Card className="bg-black border-zinc-700">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <Shield className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      Google Security Features
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-700">
                      <div className="flex items-center">
                        <div className="bg-green-600 rounded-full p-1 mr-3">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                        <div>
                          <h3 className="font-medium text-white">
                            Two-Factor Authentication
                          </h3>
                          <p className="text-sm text-zinc-400">
                            Managed by your Google Account settings
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-blue-600 text-white text-xs">
                        Google
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-700">
                      <div className="flex items-center">
                        <div className="bg-green-600 rounded-full p-1 mr-3">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                        <div>
                          <h3 className="font-medium text-white">
                            Advanced Protection
                          </h3>
                          <p className="text-sm text-zinc-400">
                            Google's advanced security features available
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-blue-600 text-white text-xs">
                        Google
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-700">
                      <div className="flex items-center">
                        <div className="bg-green-600 rounded-full p-1 mr-3">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                        <div>
                          <h3 className="font-medium text-white">
                            Recovery Options
                          </h3>
                          <p className="text-sm text-zinc-400">
                            Account recovery via Google security settings
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-blue-600 text-white text-xs">
                        Google
                      </Badge>
                    </div>

                    <div className="pt-2">
                      <Button
                        className="bg-blue-600 hover:bg-blue-600/90 w-full"
                        onClick={() =>
                          window.open(
                            "https://myaccount.google.com/security",
                            "_blank"
                          )
                        }
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Configure Google Security
                      </Button>
                    </div>

                    <div className="mt-4 p-3 bg-blue-950/20 rounded-lg border border-blue-900/50 flex items-start">
                      <HelpCircle className="h-5 w-5 text-blue-400 mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-zinc-400">
                        <p>
                          All security features including two-factor
                          authentication, recovery codes, and advanced
                          protection are managed through your Google Account for
                          maximum security.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Session Management */}
                <Card className="bg-black border-zinc-700 md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <Smartphone className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      Active Sessions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[200px]">
                      <div className="space-y-3">
                        {[
                          {
                            device: "MacBook Pro",
                            location: "New York, USA",
                            browser: "Chrome",
                            current: true,
                            lastActive: "Now",
                          },
                          {
                            device: "iPhone 15",
                            location: "New York, USA",
                            browser: "Safari",
                            current: false,
                            lastActive: "2 hours ago",
                          },
                          {
                            device: "iPad",
                            location: "Boston, USA",
                            browser: "Safari",
                            current: false,
                            lastActive: "Yesterday",
                          },
                          {
                            device: "Windows PC",
                            location: "Chicago, USA",
                            browser: "Edge",
                            current: false,
                            lastActive: "3 days ago",
                          },
                        ].map((session, i) => (
                          <div
                            key={i}
                            className={`p-3 rounded-lg flex items-center justify-between ${
                              session.current
                                ? "bg-[#FF5A48]/10 border border-[#FF5A48]/30"
                                : "bg-zinc-950 border border-zinc-700"
                            }`}
                          >
                            <div className="flex items-center">
                              <div className="mr-3">
                                {session.browser === "Chrome" ? (
                                  <Monitor className="h-10 w-10 text-zinc-400" />
                                ) : (
                                  <Smartphone className="h-10 w-10 text-zinc-400" />
                                )}
                              </div>
                              <div>
                                <div className="flex items-center">
                                  <h3 className="font-medium text-white">
                                    {session.device}
                                  </h3>
                                  {session.current && (
                                    <Badge className="ml-2 bg-green-600 text-white">
                                      Current
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-xs text-zinc-400 space-y-1">
                                  <p>
                                    {session.browser} • {session.location}
                                  </p>
                                  <p>Active: {session.lastActive}</p>
                                </div>
                              </div>
                            </div>
                            {!session.current && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-white hover:text-red-500 hover:bg-inherit"
                              >
                                Sign Out
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                    <div className="mt-4 flex justify-end ">
                      <Button
                        className="text-red-500 bg-black hover:text-white hover:bg-red-500"
                        variant="destructive"
                        size="sm"
                      >
                        <span className="text-white-500 hover:text-white">
                          <LogOut className="mr-2 h-4 w-4" />
                        </span>
                        Sign Out All Other Devices
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Notifications Tab Content */}
            <TabsContent value="notifications" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Email Notifications */}
                <Card className="bg-black border-zinc-700">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <Mail className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      Email Notifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {Object.entries(emailNotifications).map(
                        ([key, value]) => (
                          <div
                            key={key}
                            className="flex items-center justify-between"
                          >
                            <div>
                              <h3 className="font-medium text-white capitalize">
                                {key
                                  .replace(/([A-Z])/g, " $1")
                                  .split(/(?=[A-Z])/)
                                  .join(" ")}
                              </h3>
                              <p className="text-sm text-zinc-400">
                                {key === "weeklyReport" &&
                                  "Receive a summary of your weekly financial activity"}
                                {key === "unusualActivity" &&
                                  "Get alerted about suspicious account activity"}
                                {key === "budgetAlerts" &&
                                  "Notifications when approaching budget limits"}
                                {key === "newFeatures" &&
                                  "Updates about new app features and improvements"}
                                {key === "tips" &&
                                  "Personalized financial tips and advice"}
                              </p>
                            </div>
                            <Switch
                              checked={value}
                              onCheckedChange={(checked) =>
                                handleEmailNotificationChange(key, checked)
                              }
                              className="data-[state=checked]:bg-[#FF5A48]"
                            />
                          </div>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Push Notifications */}
                <Card className="bg-black border-zinc-700">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <Bell className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      Push Notifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {Object.entries(pushNotifications).map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between"
                        >
                          <div>
                            <h3 className="font-medium text-white capitalize">
                              {key
                                .replace(/([A-Z])/g, " $1")
                                .split(/(?=[A-Z])/)
                                .join(" ")}
                            </h3>
                            <p className="text-sm text-zinc-400">
                              {key === "largeTransactions" &&
                                "Get notified about large account transactions"}
                              {key === "goalProgress" &&
                                "Updates on your financial goal progress"}
                              {key === "billReminders" &&
                                "Reminders about upcoming bill payments"}
                              {key === "priceDrop" &&
                                "Alerts about price drops on tracked items"}
                              {key === "securityAlerts" &&
                                "Critical security notifications"}
                            </p>
                          </div>
                          <Switch
                            checked={value}
                            onCheckedChange={(checked) =>
                              handlePushNotificationChange(key, checked)
                            }
                            className="data-[state=checked]:bg-[#FF5A48]"
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Connected Accounts Tab Content */}
            <TabsContent value="accounts" className="mt-6">
              <Card className="bg-black border-zinc-700">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                    <CreditCard className="mr-2 h-5 w-5 text-[#FF5A48]" />
                    Connected Financial Accounts
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-zinc-400">
                    Securely connect your financial accounts to get the most out
                    of FinGenie.
                  </p>

                  <div className="space-y-3">
                    {mockUserData.connectedAccounts.map((account, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-lg bg-zinc-950 border border-zinc-700 flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          <div
                            className={`
                          rounded-full p-3 mr-3 flex items-center justify-center
                          ${
                            account.type === "checking"
                              ? "bg-blue-500/10 text-blue-500"
                              : account.type === "credit"
                              ? "bg-[#FF5A48]/10 text-[#FF5A48]"
                              : account.type === "investment"
                              ? "bg-green-500/10 text-green-500"
                              : "bg-purple-500/10 text-purple-500"
                          }
                        `}
                          >
                            {account.type === "checking" ? (
                              <CreditCard className="h-5 w-5" />
                            ) : account.type === "credit" ? (
                              <CreditCard className="h-5 w-5" />
                            ) : account.type === "investment" ? (
                              <PiggyBank className="h-5 w-5" />
                            ) : (
                              <CreditCard className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium text-white">
                              {account.name}
                            </h3>
                            <p className="text-xs text-zinc-400">
                              <span className="capitalize">{account.type}</span>{" "}
                              • Last synced:{" "}
                              {new Date(account.lastSync).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-zinc-300 bg-zinc-950 border-none hover:text-white hover:bg-inherit"
                          >
                            <RefreshCw className="h-4 w-4" />
                            <span className="sr-only">Refresh</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-white hover:text-red-500 hover:bg-inherit"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 p-4 rounded-lg border border-dashed border-zinc-700 flex flex-col items-center justify-center">
                    <p className="text-zinc-400 mb-2">
                      Connect a new financial account
                    </p>
                    <Button className="bg-[#FF5A48] hover:bg-[#FF5A48]/90">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Link Account
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Preferences Tab Content */}
            <TabsContent value="preferences" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Display Settings */}
                <Card className="bg-black border-zinc-700">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <Monitor className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      Display Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Theme</Label>
                      <div className="flex space-x-2">
                        <Button
                          variant={theme === "light" ? "default" : "outline"}
                          size="sm"
                          className={
                            theme === "light"
                              ? "bg-[#FF5A48]"
                              : "border-zinc-700"
                          }
                          onClick={() => setTheme("light")}
                        >
                          <Sun className="mr-2 h-4 w-4" />
                          Light
                        </Button>
                        <Button
                          variant={theme === "dark" ? "default" : "outline"}
                          size="sm"
                          className={
                            theme === "dark"
                              ? "bg-[#FF5A48]"
                              : "border-zinc-700"
                          }
                          onClick={() => setTheme("dark")}
                        >
                          <Moon className="mr-2 h-4 w-4" />
                          Dark
                        </Button>
                        <Button
                          variant={theme === "system" ? "default" : "outline"}
                          size="sm"
                          className={
                            theme === "system"
                              ? "bg-[#FF5A48]"
                              : "border-zinc-700"
                          }
                          onClick={() => setTheme("system")}
                        >
                          <Monitor className="mr-2 h-4 w-4" />
                          System
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Currency</Label>
                      <Select defaultValue={mockUserData.currency}>
                        <SelectTrigger className="bg-zinc-950 border-zinc-700">
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-950 border-zinc-700">
                          <SelectItem value="USD">USD - US Dollar</SelectItem>
                          <SelectItem value="EUR">EUR - Euro</SelectItem>
                          <SelectItem value="GBP">
                            GBP - British Pound
                          </SelectItem>
                          <SelectItem value="JPY">
                            JPY - Japanese Yen
                          </SelectItem>
                          <SelectItem value="CAD">
                            CAD - Canadian Dollar
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Date Format</Label>
                      <Select defaultValue="MM/DD/YYYY">
                        <SelectTrigger className="bg-zinc-950 border-zinc-700">
                          <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-950 border-zinc-700">
                          <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                          <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                          <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                {/* Privacy Settings */}
                <Card className="bg-black border-zinc-700 md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center text-zinc-100">
                      <Shield className="mr-2 h-5 w-5 text-[#FF5A48]" />
                      Privacy Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {Object.entries(privacySettings).map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between"
                        >
                          <div>
                            <h3 className="font-medium text-white capitalize">
                              {key
                                .replace(/([A-Z])/g, " $1")
                                .split(/(?=[A-Z])/)
                                .join(" ")}
                            </h3>
                            <p className="text-sm text-zinc-400">
                              {key === "shareData" &&
                                "Share anonymized data to improve services"}
                              {key === "analyzeTransactions" &&
                                "Analyze transactions for personalized insights"}
                              {key === "allowTargetedTips" &&
                                "Receive tailored financial advice based on spending habits"}
                              {key === "storeHistory" &&
                                "Store transaction history for long-term analysis"}
                            </p>
                          </div>
                          <Switch
                            checked={value}
                            onCheckedChange={(checked) =>
                              handlePrivacyChange(key, checked)
                            }
                            className="data-[state=checked]:bg-[#FF5A48]"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 p-3 bg-zinc-950 rounded-lg border border-zinc-700 flex items-start">
                      <HelpCircle className="h-5 w-5 text-[#FF5A48] mr-2 flex-shrink-0 mt-0.5" />
                      <div className="text-sm text-zinc-400 space-y-2">
                        <p>
                          Your privacy is important to us. We use
                          industry-standard encryption and security practices to
                          protect your data.
                        </p>
                        <p>
                          You can request a copy of your data or complete
                          account deletion at any time through the Data &
                          Privacy section.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Data Management */}
                <Card className="bg-black border-zinc-700 md:col-span-3">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex font-normal font-outfit items-center justify-between text-zinc-100">
                      <div className="flex items-center">
                        <Download className="mr-2 h-5 w-5 text-[#FF5A48]" />
                        Data Management
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-700 flex flex-col items-center text-center">
                        <Download className="h-6 w-6 text-[#FF5A48] mb-2" />
                        <h3 className="font-medium text-white mb-1">
                          Export Your Data
                        </h3>
                        <p className="text-xs text-zinc-400 mb-3">
                          Download all your financial data in CSV format
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-zinc-700 hover:bg-zinc-800 w-full"
                        >
                          Export Data
                        </Button>
                      </div>

                      <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-700 flex flex-col items-center text-center">
                        <Trash2 className="h-6 w-6 text-[#FF5A48] mb-2" />
                        <h3 className="font-medium text-white mb-1">
                          Clear History
                        </h3>
                        <p className="text-xs text-zinc-400 mb-3">
                          Remove all transaction history and insights
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-zinc-700 hover:bg-zinc-800 w-full"
                        >
                          Clear History
                        </Button>
                      </div>

                      <div className="p-4 rounded-lg bg-red-950/20 border border-red-900/50 flex flex-col items-center text-center">
                        <AlertCircle className="h-6 w-6 text-red-500 mb-2" />
                        <h3 className="font-medium text-white mb-1">
                          Delete Account
                        </h3>
                        <p className="text-xs text-zinc-400 mb-3">
                          Permanently delete your account and all data
                        </p>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="w-full bg-red-500/10 border border-red-500 text-red-500 hover:text-white hover:bg-red-500"
                        >
                          Delete Account
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </div>
  );
}
