import { ar } from "@/i18n/ar";
import fil from "@/i18n/catalogs/fil.json";
import id from "@/i18n/catalogs/id.json";
import ms from "@/i18n/catalogs/ms.json";
import ro from "@/i18n/catalogs/ro.json";
import ru from "@/i18n/catalogs/ru.json";
import th from "@/i18n/catalogs/th.json";
import { de } from "@/i18n/de";
import { deskLabels } from "@/i18n/desk-labels";
import { es } from "@/i18n/es";
import { fr } from "@/i18n/fr";
import { hi } from "@/i18n/hi";
import { ja } from "@/i18n/ja";
import { ko } from "@/i18n/ko";
import { pt } from "@/i18n/pt";
import { rowsAsia } from "@/i18n/rows-asia";
import { rowsEu } from "@/i18n/rows-eu";
import { zh } from "@/i18n/zh";

function fill(base: Record<string, string>, rows: string[][], index: number) {
 const next = { ...base };
 for (const row of rows) {
 const key = row[0];
 const value = row[index];
 if (key && value && !(key in next)) next[key] = value;
 }
 return next;
}

function withDesk(locale: string, base: Record<string, string>) {
 return { ...base, ...(deskLabels[locale] ?? {}) };
}

export const catalog: Record<string, Record<string, string>> = {
 es: withDesk("es", es),
 fr: withDesk("fr", fill(fr, rowsEu, 1)),
 de: withDesk("de", fill(de, rowsEu, 2)),
 pt: withDesk("pt", fill(pt, rowsEu, 3)),
 zh: withDesk("zh", fill(zh, rowsAsia, 1)),
 ja: withDesk("ja", fill(ja, rowsAsia, 2)),
 ko: withDesk("ko", fill(ko, rowsAsia, 3)),
 hi: withDesk("hi", fill(hi, rowsAsia, 4)),
 ar: withDesk("ar", fill(ar, rowsAsia, 5)),
 id,
 ms,
 ro,
 ru,
 th,
 fil,
 tl: fil,
};
