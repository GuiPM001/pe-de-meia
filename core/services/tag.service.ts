import { connectMongo } from "@/core/db/mongodb";
import { SupportedLocale, t } from "@/lib/errorHandler";
import { TAG_COLORS, TAG_NAME_MAX_LENGTH } from "../constants/tagProps";
import { Tags } from "../models/tags";
import { NewTag, Tag } from "../types/Tag";

// strength 2: ignores case when comparing and sorting names
const COLLATION = { locale: "pt", strength: 2 };

const getByIdUser = async (idUser: string): Promise<Tag[]> => {
  await connectMongo();

  return await Tags.find({ idUser }).collation(COLLATION).sort({ name: 1 });
};

const save = async (
  idUser: string,
  request: NewTag,
  locale: SupportedLocale,
): Promise<Tag> => {
  const name = typeof request.name === "string" ? request.name.trim() : "";
  const { color } = request;

  if (!name || name.length > TAG_NAME_MAX_LENGTH || !TAG_COLORS.includes(color))
    throw new Error(t(locale, "errors.tag.invalid"));

  await connectMongo();

  const existingTag = await Tags.findOne({ idUser, name }).collation(COLLATION);
  if (existingTag) {
    existingTag.color = color;
    return await existingTag.save();
  }

  return await Tags.create({ name, color, idUser });
};

export const tagService = {
  getByIdUser,
  save,
};
