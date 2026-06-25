import React, { useState } from "react";
import { Sun, Moon, Bell, Search, Menu, LogOut, Settings, Terminal, Shield } from "lucide-react";
import { useTheme } from "../../providers/ThemeProvider";
import { useToast } from "../ui/Toast";

export interface HeaderProps {
  onMenuToggle?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  const handleNotificationClick = () => {
    if (unreadNotifications > 0) {
      setUnreadNotifications(0);
      toast("Notifications Cleared", "All incident alerts have been marked as read.", "success");
    } else {
      setUnreadNotifications(3);
      toast("Alert Simulation", "Simulated 3 unresolved high priority incidents.", "info");
    }
  };

  const handleProfileItemClick = (item: string) => {
    setProfileDropdownOpen(false);
    toast(`${item} clicked`, "Action is simulated for this UI prototype.", "info");
  };

  return (
    <header className="sticky top-0 right-0 z-20 w-full h-16 bg-slate-950/45 border-b border-slate-800/80 backdrop-blur-md flex items-center justify-between px-6 select-none">
      {/* Left side: Hamburger on mobile, Search bar on desktop */}
      <div className="flex items-center gap-4 flex-grow max-w-lg">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Input */}
        <div
          className={`hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-lg border transition-all duration-300 w-full max-w-sm ${
            searchFocused
              ? "bg-slate-900 border-blue-500/50 shadow-md shadow-blue-500/5"
              : "bg-slate-900/40 border-slate-800 hover:border-slate-700"
          }`}
        >
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search incidents, logs, memories, configs..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="bg-transparent text-slate-200 text-xs w-full focus:outline-none placeholder-slate-500"
          />
          <kbd className="hidden md:inline-flex items-center gap-0.5 text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700/60 font-mono">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right side: Actions & User Avatar */}
      <div className="flex items-center gap-3">
        {/* Quick System Badge */}
        <div className="hidden md:flex items-center gap-2 bg-slate-900/60 border border-slate-800/80 px-2.5 py-1 rounded-full text-[11px] font-medium text-slate-400 select-none">
          <Shield className="w-3.5 h-3.5 text-blue-500" />
          <span>Active Agent: <strong className="text-blue-400">Gemini 1.5 Pro</strong></span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to Light Theme" : "Switch to Dark Theme"}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-slate-800/60 transition-colors"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Icon */}
        <button
          onClick={handleNotificationClick}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-slate-800/60 relative transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          )}
        </button>

        <div className="h-6 w-[1px] bg-slate-800" />

        {/* User Profile Avatar Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2 hover:opacity-90 transition-opacity focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center border border-blue-500/30 text-white font-semibold text-xs shadow-md select-none">
              SRE
            </div>
          </button>

          {profileDropdownOpen && (
            <>
              {/* Overlay Backdrop to close dropdown */}
              <div
                className="fixed inset-0 z-40 bg-transparent"
                onClick={() => setProfileDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2.5 w-56 rounded-xl border border-slate-700/60 glass shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-2 border-b border-slate-800/80 mb-1.5 select-none">
                  <p className="text-xs font-semibold text-slate-200">SRE Team Member</p>
                  <p className="text-[10px] text-slate-400 truncate">sre@rootcause.ai</p>
                </div>
                
                <button
                  onClick={() => handleProfileItemClick("Settings")}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Profile Settings</span>
                </button>
                <button
                  onClick={() => handleProfileItemClick("System Status")}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Developer Console</span>
                </button>
                <div className="h-[1px] bg-slate-800/80 my-1" />
                <button
                  onClick={() => handleProfileItemClick("Log Out")}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
