"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_DOMAIN } from "@/lib/investment-store";
import { usePiAuth } from "@/contexts/pi-auth-context";
import {
  FileText,
  LayoutDashboard,
  PlusCircle,
  BarChart3,
  Menu,
  X,
  Globe,
  Wallet,
  CheckCircle2,
} from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "New Deal",
    href: "/create",
    icon: PlusCircle,
  },
  {
    label: "Executions",
    href: "/records",
    icon: FileText,
  },
  {
    label: "Oversight",
    href: "/oversight",
    icon: BarChart3,
  },
];

export function AppNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { isAuthenticated, userData, reinitialize, authMessage } = usePiAuth();

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 md:gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold text-foreground leading-tight">
                Investments
              </span>
              <Badge variant="outline" className="w-fit text-[10px] h-4 px-1.5 gap-1 flex items-center">
                <Globe className="h-2.5 w-2.5" />
                <span className="font-mono">{APP_DOMAIN}</span>
              </Badge>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    className={cn(
                      "gap-2",
                      isActive && "bg-secondary text-secondary-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* Wallet connection status — desktop */}
          <div className="hidden md:flex items-center gap-2 ml-2 border-l border-border pl-3">
            {isAuthenticated ? (
              <Badge variant="outline" className="gap-1.5 text-xs text-accent border-accent/40">
                <CheckCircle2 className="h-3 w-3" />
                {userData?.username ?? "Connected"}
              </Badge>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="gap-2 text-xs h-8"
                onClick={reinitialize}
              >
                <Wallet className="h-3.5 w-3.5" />
                Connect Wallet
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-card">
            <div className="container mx-auto px-4 py-2 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className={cn(
                        "w-full justify-start gap-3",
                        isActive && "bg-secondary text-secondary-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}

              {/* Wallet connection status — mobile */}
              <div className="border-t border-border mt-1 pt-2">
                {isAuthenticated ? (
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-accent">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="font-medium">{userData?.username ?? "Wallet Connected"}</span>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-3"
                    onClick={() => { reinitialize(); setMobileMenuOpen(false); }}
                  >
                    <Wallet className="h-4 w-4" />
                    Connect Wallet
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
