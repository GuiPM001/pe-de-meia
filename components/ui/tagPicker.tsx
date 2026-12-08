import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Tag as TagIcon, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { INPUT_CLASSNAME } from "../ui/constants";
import Label from "../ui/label";
import { TAG_COLORS, TAG_NAME_MAX_LENGTH } from "@/core/constants/tagProps";
import { NewTag, Tag } from "@/core/types/Tag";
import { findTagByName, toSearchTerm } from "@/core/utils/tag";
import { cn } from "@/lib/utils";

interface TagPickerProps {
  tags: Tag[];
  value: NewTag | null;
  onChange: (tag: NewTag | null) => void;
}

export default function TagPicker({ tags, value, onChange }: TagPickerProps) {
  const { t } = useTranslation();
  const [pickedColor, setPickedColor] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [listOpen, setListOpen] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const fieldRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const name = value?.name ?? "";
  const selected = findTagByName(tags, name);
  const color = value?.color ?? pickedColor;

  const visibleTags = isSearching
    ? tags.filter((tag) => toSearchTerm(tag.name).includes(toSearchTerm(name)))
    : tags;

  const canCreate = !!name.trim() && !selected;
  const showList = listOpen && (visibleTags.length > 0 || canCreate);
  const optionsCount = visibleTags.length + (canCreate ? 1 : 0);

  useEffect(() => {
    if (!paletteOpen && !listOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (fieldRef.current?.contains(e.target as Node)) return;

      setPaletteOpen(false);
      setListOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [paletteOpen, listOpen]);

  useEffect(() => {
    listRef.current?.children[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const openList = () => {
    setPaletteOpen(false);
    setIsSearching(false);
    setActiveIndex(-1);
    setListOpen(true);
  };

  const handleName = (newName: string) => {
    setPaletteOpen(false);
    setListOpen(true);
    setIsSearching(true);
    setActiveIndex(-1);

    if (!newName) return onChange(null);

    const match = findTagByName(tags, newName);

    onChange({
      name: newName,
      color: match?.color ?? pickedColor ?? TAG_COLORS[0],
    });
  };

  const handleColor = (newColor: string) => {
    setPickedColor(newColor);
    setPaletteOpen(false);
    if (value) onChange({ ...value, color: newColor });
  };

  const handleSelect = (tag: Tag) => {
    onChange({ name: tag.name, color: tag.color });
    setListOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab") return setListOpen(false);
    if (e.key === "Escape") return setListOpen(false);

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!listOpen) return openList();
      if (!optionsCount) return;

      const step = e.key === "ArrowDown" ? 1 : -1;
      const start = activeIndex < 0 && step < 0 ? 0 : activeIndex;
      setActiveIndex((start + step + optionsCount) % optionsCount);
    }

    if (e.key === "Enter" && showList) {
      e.preventDefault();
      const tag = visibleTags[activeIndex];
      if (tag) return handleSelect(tag);

      setListOpen(false);
    }
  };

  const optionClass = (index: number) =>
    cn(
      "flex w-full items-center gap-3 min-h-[40px] px-3 text-left text-sm cursor-pointer hover:bg-secondary",
      index === activeIndex && "bg-secondary",
    );

  return (
    <div className="w-full">
      <Label htmlFor="transaction-tag">
        {t("modal.transaction.tag")}{" "}
        <span className="text-muted-foreground">
          ({t("modal.transaction.optional")})
        </span>
      </Label>

        <div ref={fieldRef} className="relative flex items-center">
          <button
            type="button"
            aria-label={t("modal.transaction.tagColor")}
            aria-expanded={paletteOpen}
            onClick={() => {
              setListOpen(false);
              setPaletteOpen(!paletteOpen);
            }}
            className="flex h-[40px] shrink-0 items-center px-3 rounded-tl-md rounded-bl-md border border-r-0 border-gray-300 bg-gray-200 text-gray-500 cursor-pointer"
          >
            <TagIcon
              className="w-5 h-5"
              style={color ? { color, fill: `${color}40` } : undefined}
            />
          </button>

          <input
            id="transaction-tag"
            role="combobox"
            aria-expanded={showList}
            aria-controls="transaction-tag-list"
            aria-activedescendant={
              showList && activeIndex >= 0
                ? `transaction-tag-option-${activeIndex}`
                : undefined
            }
            className={cn(INPUT_CLASSNAME, "min-w-0 rounded-l-none pr-16")}
            value={name}
            maxLength={TAG_NAME_MAX_LENGTH}
            autoComplete="off"
            placeholder={t("modal.transaction.tagPlaceholder")}
            onChange={(e) => handleName(e.target.value)}
            onFocus={openList}
            onClick={() => !listOpen && openList()}
            onKeyDown={handleKeyDown}
          />

          <div className="absolute right-1 flex items-center text-muted-foreground">
            {name && (
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setListOpen(false);
                }}
                aria-label={t("modal.transaction.clearTag")}
                className="p-1 rounded-md cursor-pointer hover:bg-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {tags.length > 0 && (
              <button
                type="button"
                tabIndex={-1}
                onClick={() => (listOpen ? setListOpen(false) : openList())}
                aria-label={t("modal.transaction.showTags")}
                className="p-1 rounded-md cursor-pointer hover:bg-secondary"
              >
                <ChevronDown
                  className={cn("w-4 h-4 transition", showList && "rotate-180")}
                />
              </button>
            )}
          </div>

          {showList && (
            <ul
              ref={listRef}
              id="transaction-tag-list"
              role="listbox"
              aria-label={t("modal.transaction.showTags")}
              onMouseDown={(e) => e.preventDefault()}
              className="absolute inset-x-0 bottom-full z-30 mb-1 max-h-56 overflow-y-auto overscroll-contain rounded-xl border bg-white py-1 shadow-lg animate-scale-in"
            >
              {visibleTags.map((tag, index) => {
                const isSelected = tag._id === selected?._id;

                return (
                  <li
                    key={tag._id}
                    id={`transaction-tag-option-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(tag)}
                    className={optionClass(index)}
                  >
                    <span
                      className="w-3 h-3 shrink-0 rounded-full"
                      style={{
                        backgroundColor: isSelected ? value!.color : tag.color,
                      }}
                    />
                    <span
                      className={cn("flex-1 truncate", isSelected && "font-semibold")}
                    >
                      {tag.name}
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 shrink-0 text-primary" />
                    )}
                  </li>
                );
              })}

              {canCreate && (
                <li
                  id={`transaction-tag-option-${visibleTags.length}`}
                  role="option"
                  aria-selected={false}
                  onClick={() => setListOpen(false)}
                  className={cn(
                    optionClass(visibleTags.length),
                    visibleTags.length > 0 && "border-t",
                  )}
                >
                  <Plus className="w-3 h-3 shrink-0" />
                  <span className="flex-1 truncate">
                    {t("modal.transaction.createTag", { name: name.trim() })}
                  </span>
                </li>
              )}
            </ul>
          )}

          {paletteOpen && (
            <div
              role="group"
              aria-label={t("modal.transaction.tagColor")}
              onKeyDown={(e) => e.key === "Escape" && setPaletteOpen(false)}
              className="absolute left-0 top-full z-30 mt-1 w-52 rounded-xl border bg-white p-3 shadow-lg animate-scale-in"
            >
              <div className="grid grid-cols-4 gap-3 justify-items-center">
                {TAG_COLORS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-label={option}
                    aria-pressed={color === option}
                    onClick={() => handleColor(option)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white cursor-pointer"
                    style={{ backgroundColor: option }}
                  >
                    {color === option && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>

              {selected && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {t("modal.transaction.tagColorHint")}
                </p>
              )}
            </div>
          )}
        </div>
    </div>
  );
}
