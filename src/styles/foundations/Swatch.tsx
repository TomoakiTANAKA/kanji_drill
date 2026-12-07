/** CSS 変数の色見本。値は実行時に globals.css から読むので、色を変えても見本の直しは不要 */
export function TokenSwatch({ name, note }: { name: string; note: string }) {
  // Storybook はブラウザだけで描画するので、そのまま読んでよい
  const value = typeof document === "undefined" ? "" : getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return <Swatch color={`var(${name})`} title={name} value={value} note={note} />;
}

export function Swatch({ color, title, value, note }: { color: string; title: string; value?: string; note?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 0" }}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 14,
          background: color,
          border: "1px solid rgba(0,0,0,.08)",
          flex: "0 0 auto",
        }}
      />
      <div style={{ fontSize: 14, lineHeight: 1.5 }}>
        <code>{title}</code> {value && <span style={{ color: "#7d8597" }}>{value}</span>}
        {note && <div>{note}</div>}
      </div>
    </div>
  );
}
