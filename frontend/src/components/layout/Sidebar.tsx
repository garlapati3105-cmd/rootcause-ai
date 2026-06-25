import React from "react";
import * as Icons from "lucide-react";
import { NAVIGATION_ITEMS } from "../../constants/navigation";
import { Badge } from "../ui/Badge";
import { useTheme } from "../../providers/ThemeProvider";

export interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  activePath?: string;
  onNavigate?: (path: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  activePath = "/",
  onNavigate,
}) => {
  const { theme } = useTheme();

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-30 transition-all duration-300 border-r ${
        theme === "light"
          ? "bg-slate-50 border-slate-200 text-slate-900"
          : "bg-slate-950/70 border-slate-800/80 text-slate-100"
      } backdrop-blur-md flex flex-col ${collapsed ? "w-16" : "w-64"}`}
    >
      {/* Sidebar Header / Logo */}
      <div className="h-16 flex items-center px-4 border-b border-slate-800/80 justify-between select-none">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="bg-blue-600/10 p-2 rounded-lg border border-blue-500/20 flex-shrink-0">
            <Icons.Terminal className="w-5 h-5 text-blue-500" />
          </div>
          {!collapsed && (
            <span className="font-bold text-sm tracking-wide bg-gradient-to-r from-slate-50 to-slate-300 bg-clip-text text-transparent">
              RootCause AI
            </span>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-grow p-3 space-y-1.5 overflow-y-auto">
        {NAVIGATION_ITEMS.map((item) => {
          const IconComponent = Icons[item.iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
          const isActive = activePath === item.path;

          return (
            <button
              key={item.name}
              onClick={() => onNavigate && onNavigate(item.path)}
              title={collapsed ? item.name : undefined}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <div className="flex items-center gap-3">
                {IconComponent && <IconComponent className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"}`} />}
                {!collapsed && <span className="truncate">{item.name}</span>}
              </div>
              
              {!collapsed && item.badge && (
                <Badge
                  variant={isActive ? "secondary" : "primary"}
                  size="sm"
                  className="font-bold uppercase tracking-wider"
                >
                  {item.badge}
                </Badge>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer / Toggle */}
      <div className="p-3 border-t border-slate-800/80">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 transition-colors border border-slate-800/60"
        >
          {collapsed ? (
            <Icons.ChevronRight className="w-4 h-4" />
          ) : (
            <div className="flex items-center gap-2 text-xs font-medium w-full justify-center">
              <Icons.ChevronLeft className="w-4 h-4" />
              <span>Collapse Menu</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};
