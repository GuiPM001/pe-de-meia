"use client";

import { useEffect } from "react";
import { useRouter, usePathname, useParams } from "next/navigation";
import { Wallet, CalendarDays, User } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { AppTab, useTabNav } from "@/app/context/TabNavContext";

const TabBar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useParams();
  const { t } = useTranslation();
  const { tab, setTab } = useTabNav();
  const reduceMotion = useReducedMotion();

  const base = `/${locale}`;

  const tabs: { id: AppTab; label: string; icon: typeof Wallet; href: string }[] = [
    { id: "finance", label: t("tabbar.finance"), icon: Wallet, href: `${base}/finance` },
    { id: "calendar", label: t("tabbar.calendar"), icon: CalendarDays, href: base },
    { id: "profile", label: t("tabbar.profile"), icon: User, href: `${base}/profile` },
  ];

  useEffect(() => {
    router.prefetch(`${base}/finance`);
    router.prefetch(`${base}/profile`);
    router.prefetch(base);
  }, [base, router]);

  const getActiveTab = (): AppTab => {
    if (pathname.startsWith(`${base}/finance`)) return "finance";
    if (pathname.startsWith(`${base}/profile`)) return "profile";
    return "calendar";
  };

  const active = tab || getActiveTab();

  return (
    <nav className="min-h-[78px] bg-background fixed bottom-0 inset-x-0 z-50 glass border-t pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md items-stretch gap-8 px-4 pt-2 pb-2">
        {tabs.map(({ id, label, icon: Icon, href }) => {
          const isActive = active === id;
          return (
            <li key={id} className="flex-1">
              <button
                onClick={() => {
                  setTab(id);
                  router.push(href);
                }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex w-full flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors duration-200",
                  isActive
                    ? "text-white font-bold"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="tabbar-indicator"
                    className="absolute inset-0 rounded-xl bg-gradient-primary shadow-card"
                    transition={
                      reduceMotion
                        ? { duration: 20000 }
                        : { type: "spring", stiffness: 400, damping: 28 }
                    }
                  />
                )}
                <Icon
                  className={cn(
                    "relative transition-all duration-200",
                    isActive ? "h-6 w-6" : "h-5 w-5",
                  )}
                  strokeWidth={isActive ? 2.6 : 1.8}
                />
                <span className="relative">{label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default TabBar;
