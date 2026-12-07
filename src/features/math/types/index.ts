// サーバ（ビルド時）とクライアントの両方から使う型

export type MathStepMeta = {
  unit: string;
  step: string; // ファイル名（"01" など）
  title: string;
  order: number;
  source?: string;
};

export type MathUnit = { unit: string; title: string; steps: MathStepMeta[] };
