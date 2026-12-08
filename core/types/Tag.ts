export type Tag = {
  _id?: string;
  name: string;
  color: string;
  idUser: string;
};

export type NewTag = Pick<Tag, "name" | "color">;
