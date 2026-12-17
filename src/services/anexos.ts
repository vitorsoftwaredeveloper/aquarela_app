import axios from "axios";
import { api } from "./api";
import { exigirItem } from "./unwrap";
import type { AnexoUploadUrl, EscopoAnexo } from "@/types/anexo";

export const AnexosService = {
  async criarUploadUrl(
    escopo: EscopoAnexo,
    nome: string,
    contentType: string,
    tamanho: number,
  ): Promise<AnexoUploadUrl> {
    const { data } = await api.post("/anexos/upload-url", {
      escopo,
      nome,
      contentType,
      tamanho,
    });
    return exigirItem<AnexoUploadUrl>(data, "preparar o envio do arquivo");
  },

  async subirParaS3(
    uploadUrl: string,
    corpo: Blob,
    contentType: string,
    onProgress?: (percentual: number) => void,
  ): Promise<void> {
    await axios.put(uploadUrl, corpo, {
      headers: { "Content-Type": contentType },
      onUploadProgress: (evento) => {
        if (!onProgress || !evento.total) return;
        onProgress(Math.round((evento.loaded / evento.total) * 100));
      },
    });
  },
};
