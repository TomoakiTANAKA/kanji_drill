// public/ のファイルのパス。サブパス配信（GitHub Pages の /kanji_drill）のときは前に付ける。
// next/link は自動で付くが、<img src> などは自分で付ける必要がある
export const assetPath = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`;
