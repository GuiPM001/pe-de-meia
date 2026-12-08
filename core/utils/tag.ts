import { Tag } from "../types/Tag";

// Ignores case and accents, so "saude" finds "Saúde"
export const toSearchTerm = (name: string) =>
  name
    .trim()
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

export const findTagByName = (tags: Tag[], name: string) =>
  tags.find((tag) => toSearchTerm(tag.name) === toSearchTerm(name));
