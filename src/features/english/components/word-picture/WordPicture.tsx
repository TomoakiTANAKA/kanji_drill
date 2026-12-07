import { assetPath } from "@/lib/asset/asset-path";
import type { EnglishWord } from "@/features/english/types";

/** 単語の絵。絵がまだない単語は何も出さない（public/english/images/<ID>.png などを置くと出る） */
export default function WordPicture({ word, size = 160 }: { word: EnglishWord; size?: number }) {
  if (!word.image) return null;
  return (
    // 静的出力なので next/image の最適化は使わない
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="word-picture"
      src={assetPath(word.image)}
      alt={word.en}
      width={size}
      height={size}
      style={{ width: size, height: size }}
    />
  );
}
