import React, { useEffect, useMemo, useState } from "react";
import Input from "../ui/input";
import CurrencyInput from "../ui/currencyInput";
import { TransactionType } from "@/core/enums/transactionType";
import Checkbox from "../ui/checkbox";
import { Transaction } from "@/core/types/Transaction";
import ModalContainer from "./modalContainer";
import ModalActions from "./modalActions";
import ModalTitle from "./modalTitle";
import { ErrorResponse } from "@/core/types/ErrorResponse";
import { api } from "@/core/services/api";
import { useTransaction } from "@/app/context/TransactionContext";
import { useTranslation } from "react-i18next";
import { useMonth } from "@/app/context/MonthContext";
import { useTag } from "@/app/context/TagContext";
import { NewTag } from "@/core/types/Tag";
import TagPicker from "@/components/ui/tagPicker";
import TransactionTypeSelector from "../transactionTypeSelector";
import { findTagByName } from "@/core/utils/tag";
import "@/core/utils/date.extensions";

export interface TransactionModalProps {
  onClose: () => void;
  open: boolean;
  idMonth: string;
  day?: number;
  transaction?: Transaction;
}

export default function TransactionModal({
  onClose,
  open,
  idMonth,
  day,
  transaction,
}: TransactionModalProps) {
  const { transactions, setTransactions } = useTransaction();
  const { getMonths } = useMonth();
  const { tags, saveTag } = useTag();
  const { t } = useTranslation();

  const initialState = useMemo(() => {
    const initialDay = day ?? new Date().getDate();

    const actualDate = !!idMonth ? idMonth : new Date().toISODateString();
    const [year, month] = actualDate.split("-").map(Number);

    return {
      year,
      date: new Date(year, month - 1, initialDay).toISODateString(),
      description: "",
      recurrent: false,
      type: TransactionType.daily,
      value: 0,
      idUser: "",
      idMonth,
      recurrenceId: null,
      idTag: null,
      _id: undefined,
    };
  }, [idMonth, day]);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ErrorResponse | null>(null);
  const [form, setForm] = useState<Transaction>(transaction ?? initialState);
  const [tagDraft, setTagDraft] = useState<NewTag | null | undefined>();

  useEffect(() => {
    setForm(transaction ?? initialState);
    setTagDraft(undefined);
    setError(null);
  }, [open, transaction, initialState]);

  const handleForm = (
    value: string | boolean | number | TransactionType,
    name: string
  ) => {
    setForm({
      ...form,
      [name]: value,
    });
  };

  const handleType = (type: TransactionType) => {
    const canRecur =
      type !== TransactionType.daily && type !== TransactionType.investment;

    setForm({ ...form, type, recurrent: canRecur && form.recurrent });
  };

  const currentTag = tags.find((tag) => tag._id === form.idTag);
  const selectedTag = tagDraft === undefined ? currentTag ?? null : tagDraft;

  const getIdTag = async () => {
    if (tagDraft === undefined) return form.idTag ?? null;
    if (!tagDraft?.name.trim()) return null;

    const existing = findTagByName(tags, tagDraft.name);
    if (existing?.color === tagDraft.color) return existing._id!;

    const name = existing?.name ?? tagDraft.name;

    return (await saveTag({ ...tagDraft, name }))._id!;
  };

  const handleDateChange = (value: string) => {
    const originalDate = new Date(form.date);
    const newDate = new Date(value);

    const updatedDate = new Date(
      originalDate.getUTCFullYear(),
      originalDate.getUTCMonth(),
      newDate.getUTCDate()
    );

    handleForm(updatedDate.toISODateString(), "date");
  };

  const onSave = async () => {
    try {
      setLoading(true);

      const newTransaction = {
        ...form,
        type: parseInt(form.type.toString()),
        idTag: await getIdTag(),
      };

      const response: Transaction = await api.post("/transaction", newTransaction);

      await getMonths();
      setTransactions([...transactions ?? [], response]);

      setLoading(false);
      setForm(initialState);
      closeModal();
    } catch (e: unknown) {
      setError(e as ErrorResponse);
      setLoading(false);
    }
  };

  const onEdit = async () => {
    try {
      setLoading(true);

      const response: Transaction = await api.put("/transaction", {
        ...form,
        idTag: await getIdTag(),
      });
      const newTransactions = transactions?.filter(t => t._id !== response._id) ?? [];

      await getMonths();
      setTransactions([...newTransactions, response]);

      setLoading(false);
      setForm(initialState);
      closeModal();
    } catch (e: unknown) {
      setError(e as ErrorResponse);
      setLoading(false);
    }
  };

  const closeModal = () => {
    setForm(initialState);
    onClose();
  };

  return (
    <ModalContainer open={open} onClose={closeModal}>
      <ModalTitle
        title={`${!!transaction ? t('modal.transaction.edit') : t('modal.transaction.register')}`}
        onClose={closeModal}
      />

      <div className="flex flex-col gap-4">
        <TransactionTypeSelector
          value={form.type}
          disabled={!!transaction}
          onChange={handleType}
        />

        <Input
          label={t('modal.transaction.description')}
          value={form.description}
          onChange={(e) => handleForm(e.target.value, "description")}
        />

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 lg:gap-6 items-end">
          <div className="min-w-0">
            <CurrencyInput
              label={t('modal.transaction.value')}
              value={form.value}
              onValueChange={(floatValue) => handleForm(floatValue, "value")}
            />
          </div>
          <div className="min-w-0">
            <Input
              label={t('modal.transaction.date')}
              value={form.date}
              type="date"
              onChange={(e) => handleDateChange(e.target.value)}
            />
          </div>
        </div>

        <TagPicker tags={tags} value={selectedTag} onChange={setTagDraft} />

        <div className="w-fit">
          <Checkbox
            label={t('modal.transaction.recurrent')}
            checked={form.recurrent}
            disabled={!!transaction || form.type == TransactionType.investment || form.type == TransactionType.daily}
            onChange={(e) => handleForm(e.target.checked, "recurrent")}
          />
        </div>
      </div>

      <ModalActions
        onClose={() => closeModal()}
        onSave={!!transaction ? onEdit : onSave}
        loading={loading}
        saveDisabled={!form.description || !form.date || !form.value}
      />

      {error && <span className="text-red-600 text-sm">{error.message}</span>}
    </ModalContainer>
  );
}
