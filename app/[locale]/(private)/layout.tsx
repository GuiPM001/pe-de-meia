"use client";

import Wrapper from "@/components/ui/wrapper";
import HomePage from "./(calendar)/page";
import FinancePage from "./finance/page";
import ProfilePage from "./profile/page";
import { AppTab, TabNavProvider, useTabNav } from "@/app/context/TabNavContext";
import { MonthProvider } from "@/app/context/MonthContext";
import { TransactionProvider } from "@/app/context/TransactionContext";
import { TransactionModalProvider } from "@/app/context/TransactionModalContext";
import { SimulationModalProvider } from "@/app/context/SimulationModalContext";
import { TagProvider } from "@/app/context/TagContext";
import { useRef } from "react";
import TabPane from "@/components/ui/tabPane";

const TAB_ORDER: AppTab[] = ["finance", "calendar", "profile"];

function PrivatePages() {
  const { tab } = useTabNav();

  const previousTab = useRef<AppTab>(tab);
  const direction = useRef<1 | -1>(1);

  if (previousTab.current !== tab) {
    direction.current = TAB_ORDER.indexOf(tab) > TAB_ORDER.indexOf(previousTab.current) ? 1 : -1;
    previousTab.current = tab;
  }

  return (
    <Wrapper>
      <TabPane active={tab === "calendar"} direction={direction.current}>
        <HomePage />
      </TabPane>
      <TabPane active={tab === "finance"} direction={direction.current}>
        <FinancePage />
      </TabPane>
      <TabPane active={tab === "profile"} direction={direction.current}>
        <ProfilePage />
      </TabPane>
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
