"use client";

import { ReactNode, useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/lib/i18n";
import { useParams } from "next/navigation";
import { ProfileProvider } from "../context/ProfileContext";
import { SessionProvider } from "next-auth/react";

export function ClientProviders({ children }: { children: ReactNode }) {
  const { locale } = useParams();

  useEffect(() => {
    if (locale && i18n.language !== locale) {
      i18n.changeLanguage(locale as string);
    }
  }, [locale]);

  return (
    <SessionProvider>
      <I18nextProvider i18n={i18n}>
        <ProfileProvider>{children}</ProfileProvider>
      </I18nextProvider>
    </SessionProvider>
  );
}
