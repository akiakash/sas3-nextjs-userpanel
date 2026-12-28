import { CreditCard, Heart, LayoutDashboard, MessagesSquare, ShoppingBag, User, type LucideIcon } from "lucide-react";
import type { PortalSummary } from "@/lib/portal-api";

export type DashboardNavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  badgeKey?: keyof PortalSummary;
};

export const dashboardNavItems: DashboardNavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "Orders", to: "/dashboard/orders", icon: ShoppingBag, badgeKey: "orders" },
  { label: "Payments", to: "/dashboard/payments", icon: CreditCard },
  { label: "Offers", to: "/dashboard/negotiations", icon: MessagesSquare, badgeKey: "negotiations" },
  { label: "Saved lots", to: "/dashboard/wishlist", icon: Heart, badgeKey: "wishlist" },
  { label: "Profile", to: "/dashboard/profile", icon: User },
];
