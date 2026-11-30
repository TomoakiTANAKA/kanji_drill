// 地図の外（左右の余白）にラベルを並べて、県の中の点と線でつなぐための配置計算。
// 県の中に文字を入れると小さい県でおさまらないので、かんじれんしゅうではこちらを使う。

/** 大きさ（unitOf の何倍か）。描画側と合わせる */
export const CALLOUT = { r: 0.8, kana: 1.1, answer: 1.2, rowH: 3.1, pad: 0.5 };

export type Callout = {
  code: number;
  /** 番号（order の何番目か。0 始まり） */
  index: number;
  /** 県の中の点 */
  px: number;
  py: number;
  side: "left" | "right";
  /** ラベル側の線の端（番号の丸のふち） */
  ax: number;
  ay: number;
};

export type CalloutLayout = {
  viewBox: [number, number, number, number];
  items: Callout[];
  /** 文字の大きさなどの目安（もとの地図の単位） */
  r: number;
};

/**
 * @param order 番号順の県コード
 * @param labelOf 県の中の点（番号を置いていた場所）
 * @param vb もとの地図の viewBox
 * @param u 文字の大きさの目安（unitOf）
 */
export function layoutCallouts(
  order: number[],
  labelOf: Map<number, [number, number]>,
  bboxOf: Map<number, [number, number, number, number]>,
  vb: [number, number, number, number],
  u: number,
): CalloutLayout {
  const [vx, vy, vw, vh] = vb;
  const r = u * CALLOUT.r; // 番号の丸の半径
  const gap = u * 1.0; // 地図のはしから番号の丸までのすき間
  const rowH = u * CALLOUT.rowH; // 1行（よみがな＋答え）の高さ
  const textW = u * CALLOUT.kana * 6.3; // よみがなは最長 6 文字（ほっかいどう など）

  const pts = order.map((code, index) => {
    const [px, py] = labelOf.get(code)!;
    return { code, index, px, py };
  });

  // その高さにある陸地（この地方の県）の中で、西寄りなら左・東寄りなら右に出す。
  // 地図全体の中心で分けると、北海道・東北のように形がかたよる地方で線がほかの県をまたぐ
  const sideOf = (p: (typeof pts)[number]) => {
    let x0 = Infinity;
    let x1 = -Infinity;
    for (const c of order) {
      const b = bboxOf.get(c)!;
      if (b[1] <= p.py && p.py <= b[3]) {
        x0 = Math.min(x0, b[0]);
        x1 = Math.max(x1, b[2]);
      }
    }
    return p.px < (x0 + x1) / 2 ? "left" : "right";
  };
  const sides = {
    left: pts.filter((p) => sideOf(p) === "left"),
    right: pts.filter((p) => sideOf(p) === "right"),
  };
  // 片方に寄りすぎたら、反対側に近い県から移す
  while (Math.abs(sides.left.length - sides.right.length) > 1) {
    if (sides.left.length > sides.right.length) {
      sides.left.sort((a, b) => a.px - b.px);
      sides.right.push(sides.left.pop()!);
    } else {
      sides.right.sort((a, b) => b.px - a.px);
      sides.left.push(sides.right.pop()!);
    }
  }

  // 縦に並びきらないときは上下を広げる
  const need = Math.max(sides.left.length, sides.right.length) * rowH;
  const extra = Math.max(0, need - vh) / 2;
  const top = vy - extra + rowH / 2;
  const bottom = vy + vh + extra - rowH / 2;

  const items: Callout[] = [];
  for (const side of ["left", "right"] as const) {
    const list = sides[side].sort((a, b) => a.py - b.py);
    // なるべく県と同じ高さに置き、重なるぶんだけ上下にずらす
    const ys = list.map((p) => p.py);
    for (let i = 0; i < ys.length; i++) ys[i] = Math.max(ys[i], i === 0 ? top : ys[i - 1] + rowH);
    for (let i = ys.length - 1; i >= 0; i--) ys[i] = Math.min(ys[i], i === ys.length - 1 ? bottom : ys[i + 1] - rowH);
    for (let i = 0; i < ys.length; i++) ys[i] = Math.max(ys[i], i === 0 ? top : ys[i - 1] + rowH);
    list.forEach((p, i) => {
      const ax = side === "left" ? vx - gap : vx + vw + gap;
      items.push({ ...p, side, ax, ay: ys[i] });
    });
  }

  const colW = gap + r * 2 + u * CALLOUT.pad + textW;
  return {
    viewBox: [vx - colW, vy - extra, vw + colW * 2, vh + extra * 2],
    items,
    r,
  };
}
