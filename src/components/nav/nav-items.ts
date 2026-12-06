import {
  LayoutDashboard,
  CheckSquare,
  Users,
  StickyNote,
  Package,
  Wallet,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const primaryNavItems: NavItem[] = [
  { href: "/dashboard", label: "Áttekintés", icon: LayoutDashboard },
  { href: "/tasks", label: "Feladatok", icon: CheckSquare },
  { href: "/customers", label: "Ügyfelek", icon: Users },
  { href: "/notes", label: "Jegyzetek", icon: StickyNote },
];

export const secondaryNavItems: NavItem[] = [
  { href: "/products", label: "Termékek", icon: Package },
  { href: "/finances", label: "Pénzügyek", icon: Wallet },
  { href: "/settings", label: "Beállítások", icon: Settings },
];

export const allNavItems = [...primaryNavItems, ...secondaryNavItems];
