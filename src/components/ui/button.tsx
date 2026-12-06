import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";

function Button({ className, variant = "default", size = "default", asChild = false, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "brand" | "outline" | "ghost" | "destructive" | "secondary" | "admin";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
}) {
  const Component = asChild ? Slot : "button";
  const variants = {
    default: "bg-gradient-to-br from-green-600 to-brand-green hover:from-green-500 hover:to-brand-green-light text-white shadow-md shadow-brand-green/20 hover:shadow-xl hover:shadow-brand-green/30",
    brand: "bg-gradient-to-br from-green-600 to-brand-green hover:from-green-500 hover:to-brand-green-light text-white shadow-md shadow-brand-green/20 hover:shadow-xl hover:shadow-brand-green/30",
    outline: "border border-brand-border bg-brand-dark/30 text-brand-text shadow-sm hover:border-brand-green/50 hover:bg-brand-green/10 hover:text-brand-green-light hover:shadow-md hover:shadow-brand-green/10",
    ghost: "text-brand-text-muted hover:bg-brand-green/10 hover:text-brand-green-light hover:shadow-sm hover:shadow-brand-green/10",
    destructive: "bg-gradient-to-br from-red-600 to-red-700 text-white shadow-md shadow-red-600/20 hover:from-red-500 hover:to-red-600 hover:shadow-lg hover:shadow-red-600/30",
    secondary: "border border-brand-border bg-brand-dark text-brand-text shadow-sm hover:border-brand-green/40 hover:bg-brand-border hover:shadow-md",
    admin: "bg-gradient-to-br from-yellow-400 to-brand-yellow hover:from-yellow-300 hover:to-brand-yellow-light text-black shadow-md shadow-brand-yellow/20 hover:shadow-lg hover:shadow-brand-yellow/30 font-semibold",
  };
  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-8 px-3 text-sm",
    lg: "h-12 px-6 text-lg",
    icon: "h-10 w-10",
  };
  return (
    <Component
      className={cn(
        "button1 button2 inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-[0.01em] transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2 focus-visible:ring-offset-brand-black",
        "disabled:pointer-events-none disabled:opacity-50",
        "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
        variants[variant],
        sizes[size],
        className
      )}
      data-shared-button="true"
      {...props}
    />
  );
}

export { Button };
