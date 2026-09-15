import React from "react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import {
  LayoutDashboard,
  Briefcase,
  LineChart,
  MessageSquare,
  Settings,
  LogOut,
} from "lucide-react";

interface DashboardSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function DashboardSidebar({ activeTab, setActiveTab }: DashboardSidebarProps) {
  const navItems = [
    { id: "overview", label: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { id: "portfolio", label: "Portfolio", icon: <Briefcase size={20} /> },
    { id: "insights", label: "Insights", icon: <LineChart size={20} /> },
  ];

  return (
    <div className="hidden lg:flex flex-col w-64 bg-black border-r border-zinc-800 p-4 pt-6 h-[calc(100vh-4rem)] overflow-y-auto">
      <div className="flex items-center gap-2 mb-8">
        <div className="rounded-full bg-gradient-to-r from-[#FF5A48] to-orange-500 p-2">
          <DollarSign className="text-white" size={24} />
        </div>
        <h1 className="text-xl font-bold text-white">FinGenie</h1>
      </div>

      <div className="flex flex-col space-y-2">
        {navItems.map((item) => (
          <Button
            key={item.id}
            variant={activeTab === item.id ? "secondary" : "ghost"}
            className={cn(
              "justify-start",
              activeTab === item.id && "bg-zinc-800 text-[#FF5A48]"
            )}
            onClick={() => setActiveTab(item.id)}
          >
            <span className={cn(
              "mr-2",
              activeTab === item.id ? "text-[#FF5A48]" : "text-zinc-400"
            )}>
              {item.icon}
            </span>
            {item.label}
          </Button>
        ))}
      </div>

      <div className="mt-auto">
        <Separator className="my-4 bg-zinc-800" />
        {/* <Button variant="ghost" className="justify-start w-full text-zinc-400">
          <LogOut size={20} className="mr-2" />
          Logout
        </Button> */}
      </div>
    </div>
  );
}

// Missing DollarSign icon
function DollarSign(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="2" x2="12" y2="22"></line>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
  );
}