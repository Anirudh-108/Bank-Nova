import React from "react";

interface DashboardLayoutProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  children: React.ReactNode;
}

export function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="flex flex-col relative min-h-[calc(100vh-4rem)]">
      {/* Main content - centered with max-w-7xl like the home section */}
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 pb-24">
          {children}
        </div>
      </div>
    </div>
  );
}