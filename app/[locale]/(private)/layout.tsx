"use client";

import Wrapper from "@/components/ui/wrapper";
import HomePage from "./(calendar)/page";
import FinancePage from "./finance/page";
import ProfilePage from "./profile/page";
import { TabNavProvider, useTabNav } from "@/app/context/TabNavContext";
import { MonthProvider } from "@/app/context/MonthContext";
import { TransactionProvider } from "@/app/context/TransactionContext";
import { TransactionModalProvider } from "@/app/context/TransactionModalContext";
import { SimulationModalProvider } from "@/app/context/SimulationModalContext";
import { TagProvider } from "@/app/context/TagContext";

function PrivatePages() {
  const { tab } = useTabNav();

  return (
    <Wrapper>
      <div className={tab === "calendar" ? "contents" : "hidden"}>
        <HomePage />
      </div>
      <div className={tab === "finance" ? "contents" : "hidden"}>
        <FinancePage />
      </div>
      <div className={tab === "profile" ? "contents" : "hidden"}>
        <ProfilePage />
      </div>
    </Wrapper>
  );
}

export default function PrivateLayout() {
  return (
    <MonthProvider>
      <TransactionProvider>
        <TagProvider>
          <TransactionModalProvider>
            <SimulationModalProvider>
              <TabNavProvider>
                <PrivatePages />
              </TabNavProvider>
            </SimulationModalProvider>
          </TransactionModalProvider>
        </TagProvider>
      </TransactionProvider>
    </MonthProvider>
  );
}
