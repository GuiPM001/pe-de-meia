import React, { useState } from "react";
import Checkbox from "../ui/checkbox";
import ModalContainer from "./modalContainer";
import ModalActions from "./modalActions";
import ModalTitle from "./modalTitle";
import { ErrorResponse } from "@/core/types/ErrorResponse";
import { api } from "@/core/services/api";
import { useTransaction } from "@/app/context/TransactionContext";
import { Transaction } from "@/core/types/Transaction";
import "@/core/utils/date.extensions";
import { useTranslation } from "react-i18next";
import { useMonth } from "@/app/context/MonthContext";
import { currencyNumber } from "@/core/utils/numberFormat";

interface DeleteTransactionModalProps {
  onClose: () => void;
  open: boolean;
  transactionToDelete: Transaction;
}

export default function DeleteTransactionModal({
  onClose,
  open,
  transactionToDelete,
}: DeleteTransactionModalProps) {
  const { transactions, setTransactions } = useTransaction();
  const { getMonths } = useMonth();
  const { t } = useTranslation();

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ErrorResponse | null>(null);
  const [deleteRecurrent, setDeleteRecurrent] = useState<boolean>(false);

  const confirm = async () => {
    try {
      setLoading(true);

      await api.delete("/transaction", {
        data: {
          transaction: transactionToDelete,
          deleteRecurrent,
        },
      });

      await getMonths();
      filterTransactions();
      setLoading(false);
      onClose();
    } catch (e: unknown) {
      setError(e as ErrorResponse);
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    if (deleteRecurrent) {
      setTransactions(
        transactions?.filter((x) => x.recurrenceId !== transactionToDelete.recurrenceId) ?? [],
      );
      return;
    }
    setTransactions(
      transactions?.filter((x) => x._id !== transactionToDelete._id) ?? [],
    );
  };

  return (
    <ModalContainer open={open} onClose={onClose}>
      <ModalTitle
        title={t("modal.deleteTransaction.title")}
        onClose={onClose}
      />

      <div className="flex flex-col text-start mb-6">
        <p>
          {t("modal.deleteTransaction.p1")}
          <span className="font-bold">{transactionToDelete.description}</span>
        </p>

        <p>
          {t("modal.deleteTransaction.p2")}
          <span className="font-bold">
            {currencyNumber(transactionToDelete.value!)}
          </span>
        </p>
      </div>

      {transactionToDelete.recurrent && (
        <div className="flex flex-row gap-6 mb-6 w-2/3">
          <Checkbox
            label={t("modal.deleteTransaction.recurrent")}
            checked={deleteRecurrent}
            onChange={(e) => setDeleteRecurrent(e.target.checked)}
          />
        </div>
      )}

      <ModalActions
        onClose={onClose}
        onSave={confirm}
        loading={loading}
        saveDisabled={false}
        labelSaveButton={t("modal.deleteTransaction.saveButton")}
      />

      {error && <span className="text-red-600 text-sm">{error.message}</span>}
    </ModalContainer>
  );
}
