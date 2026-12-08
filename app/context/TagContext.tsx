"use client";

import React, {
  createContext,
  useState,
  ReactNode,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { NewTag, Tag } from "@/core/types/Tag";
import { api } from "@/core/services/api";

interface TagContextProps {
  tags: Tag[];
  saveTag: (newTag: NewTag) => Promise<Tag>;
}

const TagContext = createContext<TagContextProps>({
  tags: [],
  saveTag: () => Promise.reject(),
});

export const TagProvider = ({ children }: { children: ReactNode }) => {
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    api
      .get<Tag[], Tag[]>("/tag")
      .then(setTags)
      .catch((error) => console.error(error));
  }, []);

  const saveTag = useCallback(async (newTag: NewTag) => {
    const tag = await api.post<Tag, Tag>("/tag", newTag);

    setTags((current) =>
      [...current.filter((t) => t._id !== tag._id), tag].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    );

    return tag;
  }, []);

  return (
    <TagContext.Provider value={{ tags, saveTag }}>
      {children}
    </TagContext.Provider>
  );
};

export const useTag = () => useContext(TagContext);
