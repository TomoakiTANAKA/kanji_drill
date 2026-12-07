"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { JapanMapData } from "@/features/social/types";
import { PREF_BY_CODE, colorOf, getArea } from "@/features/social/domain/prefectures";
import { useHydrated } from "@/hooks/browser/useHydrated";
import JapanMap, { MapText, unitOf } from "@/features/social/components/japan-map/JapanMap";
import "@/features/social/styles/social.css";

// 県名カードを地図にドラッグしてうめるパズル（きがるに遊ぶほう）。
// ドラッグがむずかしいときは「カードをタップ → 県をタップ」でもうめられる。

const shuffle = <T,>(arr: T[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** 指を少しはずしても入るように、県の中心からこの距離（画面のpx）までは近い県に入れる */
const SNAP_PX = 28;
/** これより動かなければタップとみなす */
const TAP_PX = 6;

type Drag = { code: number; x: number; y: number };

export default function MapPuzzle({ areaId, map }: { areaId: string; map: JapanMapData }) {
  const hydrated = useHydrated();
  const area = getArea(areaId)!;
  return (
    <div className="app wide">
      <header className="app-header">
        <h1 className="brand">
          {area.label}<small>県名パズル</small>
        </h1>
        <Link href="/social/japan-map/" className="progress">
          ← ちほうを えらぶ
        </Link>
      </header>
      {hydrated ? <Puzzle codes={area.codes} map={map} key={areaId} /> : <main className="app-main" />}
      <MapCredit />
    </div>
  );
}

function Puzzle({ codes, map }: { codes: number[]; map: JapanMapData }) {
  const [cards, setCards] = useState(() => shuffle(codes));
  const [placed, setPlaced] = useState<Set<number>>(() => new Set());
  const [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [wrong, setWrong] = useState<{ card: number; pref: number } | null>(null);
  const [justPlaced, setJustPlaced] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  // 始めた時刻は描画に使わないので ref に持つ（かかった時間だけ state にする）
  const startedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const press = useRef<{ code: number; x0: number; y0: number; moved: boolean } | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const u = unitOf(map);
  const isAll = codes.length > 40;
  const labelOf = new Map(map.prefs.map((p) => [p.code, p.label]));
  const remaining = cards.filter((c) => !placed.has(c));
  const done = remaining.length === 0;

  /** 画面の座標 → その場所の県（この地方の、まだうまっていない県だけ） */
  function hitTest(x: number, y: number): number | null {
    const el = document.elementFromPoint(x, y)?.closest("[data-code]");
    const hit = el ? Number(el.getAttribute("data-code")) : null;
    if (hit && codes.includes(hit) && !placed.has(hit)) return hit;
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return hit;
    let best: number | null = null;
    let bestD = SNAP_PX;
    for (const c of codes) {
      if (placed.has(c)) continue;
      const [lx, ly] = labelOf.get(c)!;
      const d = Math.hypot(ctm.a * lx + ctm.e - x, ctm.d * ly + ctm.f - y);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best ?? (hit && codes.includes(hit) ? hit : null);
  }

  function tryPlace(card: number, pref: number | null) {
    if (pref == null) return;
    if (card === pref) {
      const next = new Set(placed).add(card);
      setPlaced(next);
      setSelected(null);
      setWrong(null);
      setJustPlaced(card);
      if (next.size === codes.length) setElapsed(now() - (startedAt.current ?? now()));
    } else {
      setMistakes((m) => m + 1);
      setWrong({ card, pref });
      clearTimeout(wrongTimer.current);
      wrongTimer.current = setTimeout(() => setWrong(null), 900);
    }
  }

  const onPointerDown = (e: React.PointerEvent, code: number) => {
    if (e.button !== 0) return;
    startedAt.current ??= now();
    e.currentTarget.setPointerCapture(e.pointerId);
    press.current = { code, x0: e.clientX, y0: e.clientY, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const p = press.current;
    if (!p) return;
    if (!p.moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < TAP_PX) return;
    p.moved = true;
    setDrag({ code: p.code, x: e.clientX, y: e.clientY });
    setHover(hitTest(e.clientX, e.clientY));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const p = press.current;
    press.current = null;
    setDrag(null);
    setHover(null);
    if (!p) return;
    if (!p.moved) {
      setSelected((s) => (s === p.code ? null : p.code));
      return;
    }
    tryPlace(p.code, hitTest(e.clientX, e.clientY));
  };
  const onPointerCancel = () => {
    press.current = null;
    setDrag(null);
    setHover(null);
  };

  const onMapClick = (e: React.MouseEvent) => {
    if (selected == null) return;
    tryPlace(selected, hitTest(e.clientX, e.clientY));
  };

  const restart = () => {
    setCards(shuffle(codes));
    setPlaced(new Set());
    setSelected(null);
    setWrong(null);
    setJustPlaced(null);
    setMistakes(0);
    startedAt.current = null;
    setElapsed(0);
  };

  const fillOf = (c: number) => {
    if (wrong?.pref === c) return "#f4b4b4";
    if (placed.has(c)) return colorOf(c);
    if (hover === c) return "#fff4c2";
    return undefined;
  };

  const nameOnMap = (c: number) => {
    const n = PREF_BY_CODE.get(c)!.name;
    return isAll && c !== 1 ? n.replace(/[都府県]$/, "") : n;
  };

  return (
    <main className="app-main top puzzle">
      <div className="map-box">
        <JapanMap
          ref={svgRef}
          map={map}
          active={codes}
          fillOf={fillOf}
          focus={hover ?? (wrong ? wrong.pref : null)}
          onClick={onMapClick}
        >
          {[...placed].map((c) => {
            const [x, y] = labelOf.get(c)!;
            return (
              <MapText key={c} x={x} y={y} size={u} className={c === justPlaced ? "pop" : ""}>
                {nameOnMap(c)}
              </MapText>
            );
          })}
        </JapanMap>
      </div>

      {done ? (
        <div className="card puzzle-done">
          <div className="big">🎉</div>
          <h2>ぜんぶ うまった！</h2>
          <p>
            まちがい {mistakes} かい ／ {formatTime(elapsed)}
          </p>
          <div className="row">
            <button className="btn-ok" onClick={restart}>
              もういちど
            </button>
            <Link className="btn btn-ghost" href="/social/japan-map/">
              ほかの ちほう
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p className="hint">
            {selected != null
              ? `「${PREF_BY_CODE.get(selected)!.name}」は どこかな？ ちずを タップしてね`
              : wrong
                ? "ちがうみたい。もういちど！"
                : "カードを ちずに ドラッグしよう（タップして えらんでもOK）"}
          </p>
          <div className="tray">
            {remaining.map((c) => (
              <button
                key={c}
                className={`name-card ${selected === c ? "selected" : ""} ${drag?.code === c ? "lifted" : ""} ${wrong?.card === c ? "shake" : ""}`}
                onPointerDown={(e) => onPointerDown(e, c)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
              >
                {PREF_BY_CODE.get(c)!.name}
              </button>
            ))}
          </div>
          <div className="puzzle-status">
            のこり <b>{remaining.length}</b> ／ まちがい {mistakes}
          </div>
        </>
      )}

      {drag && (
        <div className="drag-ghost" style={{ left: drag.x, top: drag.y }}>
          {PREF_BY_CODE.get(drag.code)!.name}
        </div>
      )}
    </main>
  );
}

const now = () => Date.now();

function formatTime(ms: number) {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} びょう` : `${Math.floor(s / 60)} ふん ${s % 60} びょう`;
}

export function MapCredit() {
  return <p className="map-credit">地図：地球地図日本（国土地理院）を加工して作成</p>;
}
