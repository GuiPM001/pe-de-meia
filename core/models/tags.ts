import { model, models, Schema } from "mongoose";

const TagSchema = new Schema({
  name: {
    type: String,
    required: [true, "Nome da tag é obrigatório"],
  },
  color: {
    type: String,
    required: [true, "Cor da tag é obrigatória"],
  },
  idUser: {
    type: String,
    required: [true, "idUser é obrigatorio"],
  },
});

export const Tags = models.Tags || model("Tags", TagSchema);
