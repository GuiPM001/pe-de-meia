import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../ui/button";
import Input from "../ui/input";
import CurrencyInput from "../ui/currencyInput";
import Select from "../ui/select";
import ModalContainer from "./modalContainer";
import ModalActions from "./modalActions";
import ModalTitle from "./modalTitle";
import { useProfile } from "@/app/context/ProfileContext";
import { api } from "@/core/services/api";
import { ErrorResponse } from "@/core/types/ErrorResponse";
import {
  SimulationMonth,
  SimulationRequest,
  SimulationResult,
} from "@/core/types/Simulation";
import { getGoalStatus, getStatusStyles } from "@/core/utils/goalStyle";
import { getMonthNameByDate } from "@/core/utils/date";
import { currencyNumber } from "@/core/utils/numberFormat";
import { getTodayISO } from "@/core/utils/projection";
import { cn } from "@/lib/utils";

const MAX_INSTALLMENTS = 12;

interface SimulationModalProps {
  onClose: () => void;
  open: boolean;
}

const getInitialForm = (): SimulationRequest => ({
  value: 0,
  installments: 1,
  date: getTodayISO(),
});

export default function SimulationModal({ onClose, open }: SimulationModalProps) {
  const { t } = useTranslation();
  const { profile } = useProfile();

  const [form, setForm] = useState<SimulationRequest>(getInitialForm);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ErrorResponse | null>(null);

  useEffect(() => {
    if (!open) return;

    setForm(getInitialForm());
    setResult(null);
    setError(null);
  }, [open]);

  const handleForm = (value: string | number, name: string) => {
    setForm({
      ...form,
      [name]: value,
    });
  };

  const onSimulate = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.post<SimulationResult, SimulationResult>(
        "/simulation",
        form,
      );

      setResult(response);
    } catch (e: unknown) {
      setError(e as ErrorResponse);
    } finally {
      setLoading(false);
    }
  };

  const newSimulation = () => {
    setForm(getInitialForm());
    setResult(null);
    setError(null);
  };

  const installmentOptions = Array.from(
    { length: MAX_INSTALLMENTS },
    (_, index) => ({
      label: index === 0 ? t("modal.simulation.cash") : `${index + 1}x`,
      value: index + 1,
    }),
  );

  const getSummary = () => {
    if (form.installments === 1)
      return t("modal.simulation.summaryCash", {
        value: currencyNumber(form.value),
      });

    const installmentValue = Math.floor((form.value * 100) / form.installments) / 100;

    return t("modal.simulation.summaryInstallments", {
      count: form.installments,
      value: currencyNumber(installmentValue),
    });
  };

  const renderMonth = (month: SimulationMonth) => {
    const status = getGoalStatus(
      month.id,
      month.lowestBalanceWithPurchase,
      profile.savingTarget,
      0,
      "registered",
      true,
    );

    return (
      <li key={month.id} className="flex items-center gap-3 p-3.5">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium capitalize">
            {getMonthNameByDate(month.id)}{" "}
            <span className="text-muted-foreground font-normal">
              {month.id.split("-")[0]}
            </span>
          </p>
          <p className="text-xs text-muted-foreground">
            {t("modal.simulation.withoutPurchase")}{" "}
            {currencyNumber(month.lowestBalance)}
          </p>
        </div>
        <span className="text-sm font-semibold tabular-nums">
          {currencyNumber(month.lowestBalanceWithPurchase)}
        </span>
        <span
          className={cn(
            getStatusStyles(status, false),
            "rounded-md px-2 py-1 text-[11px] font-semibold",
          )}
        >
          {t(`statuses.${status}.short`)}
        </span>
      </li>
    );
  };

  if (result) {
    return (
      <ModalContainer open={open} onClose={onClose}>
        <ModalTitle title={t("modal.simulation.result")} onClose={onClose} />

        <p className="text-sm text-muted-foreground mb-1 -mt-4">{getSummary()}</p>
        <p className="text-xs text-muted-foreground mb-4">
          {t("modal.simulation.lowestBalance")}
        </p>

        {result.months.length === 0 ? (
          <p className="text-sm">{t("modal.simulation.empty")}</p>
        ) : (
          <ul className="bg-card border rounded-2xl divide-y">
            {result.months.map(renderMonth)}
          </ul>
        )}

        {result.uncoveredInstallments > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            {t("modal.simulation.uncovered", {
              count: result.uncoveredInstallments,
            })}
          </p>
        )}

        <div className="flex gap-6 w-full pt-6">
          <Button onClick={onClose} variant="ghost">
            {t("modal.simulation.backHome")}
          </Button>
          <Button onClick={newSimulation}>
            {t("modal.simulation.newSimulation")}
          </Button>
        </div>
      </ModalContainer>
    );
  }

  return (
    <ModalContainer open={open} onClose={onClose}>
      <ModalTitle title={t("modal.simulation.title")} onClose={onClose} />

      <div className="flex flex-row gap-3 mb-4 lg:gap-6 lg:mb-6">
        <CurrencyInput
          label={t("modal.simulation.value")}
          value={form.value}
          onValueChange={(floatValue) => handleForm(floatValue, "value")}
        />
        <Select
          label={t("modal.simulation.payment")}
          value={form.installments}
          onChange={(e) => handleForm(parseInt(e.target.value), "installments")}
          options={installmentOptions}
        />
      </div>

      <div className="flex flex-row gap-3 mb-4 lg:gap-6 lg:mb-6">
        <Input
          label={t("modal.simulation.date")}
          value={form.date}
          type="date"
          min={getTodayISO()}
          onChange={(e) => handleForm(e.target.value, "date")}
        />
      </div>

      <ModalActions
        onClose={onClose}
        onSave={onSimulate}
        loading={loading}
        saveDisabled={!form.value || !form.date}
        labelSaveButton={t("modal.simulation.simulate")}
      />

      {error && <span className="text-red-600 text-sm">{error.message}</span>}
    </ModalContainer>
  );
}
