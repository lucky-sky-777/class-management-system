import type { DocumentSourceDto } from "@/features/document/types";

export interface ExtendedSourceDto extends DocumentSourceDto {
  title?: string;
  file_name?: string;
  documentId?: number;
  document_id?: number;
}

const getSourceDocId = (
  src: ExtendedSourceDto,
): number | string | undefined => {
  return src.id ?? src.documentId ?? src.document_id;
};

const normalizeForMatch = (str: string): string => {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/\.[a-z0-9]{1,6}$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
};

export const injectSourceLinks = (
  text: string,
  sources?: ExtendedSourceDto[],
) => {
  if (!text) return "";
  if (!sources || sources.length === 0) {
    return text.replace(
      /(?:^|\n|\s)(\[?(?:Nguồn|nguồn):\s*[^\n\]]+\]?)/gi,
      " *$1* ",
    );
  }

  const normalizedSources = sources
    .map((src) => {
      const docId = getSourceDocId(src);
      const rawNames = [src.title, src.fileName, src.file_name].filter(
        Boolean,
      ) as string[];
      const keys = rawNames.map(normalizeForMatch).filter(Boolean);
      return { docId, keys };
    })
    .filter((item) => item.docId && item.keys.length > 0);

  let formattedText = text;

  // 1. Bracketed form: [Nguồn: ...] or (Nguồn: ...)
  formattedText = formattedText.replace(
    /(?:\[|\()((?:Nguồn|nguồn|Tài liệu|tài liệu):\s*([^\])]+))(?:\]|\))(?!\()/gi,
    (fullMatch, innerLabel, rawCitedName) => {
      const citedKey = normalizeForMatch(rawCitedName);
      if (!citedKey) return fullMatch;

      const matchedSrc =
        normalizedSources.find((s) =>
          s.keys.some(
            (k) =>
              k === citedKey || k.includes(citedKey) || citedKey.includes(k),
          ),
        ) || (normalizedSources.length === 1 ? normalizedSources[0] : null);

      if (matchedSrc?.docId) {
        return `[${innerLabel.trim()}](#doc-${matchedSrc.docId})`;
      }
      return fullMatch;
    },
  );

  // 2. Bare line form: "Nguồn: ..."
  formattedText = formattedText.replace(
    /(^|\n)((?:Nguồn|nguồn|Tài liệu|tài liệu):\s*([^\n[]+))(?=\n|$)/gi,
    (fullMatch, prefix, innerLabel, rawCitedName) => {
      const citedKey = normalizeForMatch(rawCitedName);
      if (!citedKey) return fullMatch;

      const matchedSrc =
        normalizedSources.find((s) =>
          s.keys.some(
            (k) =>
              k === citedKey || k.includes(citedKey) || citedKey.includes(k),
          ),
        ) || (normalizedSources.length === 1 ? normalizedSources[0] : null);

      if (matchedSrc?.docId) {
        return `${prefix}[${innerLabel.trim()}](#doc-${matchedSrc.docId})`;
      }
      return fullMatch;
    },
  );

  return formattedText;
};
