import {
  Wallet,
  Briefcase,
  TrendingUp,
  Gift,
  Home,
  Utensils,
  Car,
  ShoppingBag,
  HeartPulse,
  Gamepad2,
  Plane,
  GraduationCap,
  Zap,
  Smartphone,
  Coffee,
  Shirt,
  Film,
  Dumbbell,
  Baby,
  PawPrint,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, LucideIcon> = {
  wallet: Wallet,
  briefcase: Briefcase,
  "trending-up": TrendingUp,
  gift: Gift,
  home: Home,
  utensils: Utensils,
  car: Car,
  "shopping-bag": ShoppingBag,
  "heart-pulse": HeartPulse,
  "gamepad-2": Gamepad2,
  plane: Plane,
  "graduation-cap": GraduationCap,
  zap: Zap,
  smartphone: Smartphone,
  coffee: Coffee,
  shirt: Shirt,
  film: Film,
  dumbbell: Dumbbell,
  baby: Baby,
  "paw-print": PawPrint,
  "more-horizontal": MoreHorizontal,
};

interface CategoryIconProps {
  icon: string;
  color?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "size-7 [&_svg]:size-3.5",
  md: "size-9 [&_svg]:size-4",
  lg: "size-11 [&_svg]:size-5",
};

export function CategoryIcon({
  icon,
  color = "#6366f1",
  className,
  size = "md",
}: CategoryIconProps) {
  const Icon = ICON_MAP[icon] ?? MoreHorizontal;

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        sizeMap[size],
        className
      )}
      style={{ backgroundColor: `${color}22`, color }}
    >
      <Icon />
    </div>
  );
}

export function getCategoryLucideIcon(icon: string): LucideIcon {
  return ICON_MAP[icon] ?? MoreHorizontal;
}

export { ICON_MAP };
