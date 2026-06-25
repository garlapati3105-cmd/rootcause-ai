export interface NavigationItem {
  name: string;
  iconName: "LayoutDashboard" | "ShieldAlert" | "History" | "BrainCircuit" | "Cpu" | "Settings";
  path: string;
  badge?: string;
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  {
    name: "Dashboard",
    iconName: "LayoutDashboard",
    path: "/",
  },
  {
    name: "Analyze Incident",
    iconName: "ShieldAlert",
    path: "/analyze",
    badge: "AI",
  },
  {
    name: "Incident History",
    iconName: "History",
    path: "/history",
  },
  {
    name: "Memory Timeline",
    iconName: "BrainCircuit",
    path: "/memory",
  },
  {
    name: "Runtime Intelligence",
    iconName: "Cpu",
    path: "/runtime",
  },
  {
    name: "Settings",
    iconName: "Settings",
    path: "/settings",
  },
];
