// ESC-50 sound classification: a recap of Stanford's Probability for AI, week by week.
// Single-file React site. Allowed imports only: react, recharts, katex. No network requests.
import React from "react";
import katex from "katex";
import results from "./results.json";
import sounds from "./sounds.json";
import "./App.css";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, LineChart, Line, Legend, Cell, ErrorBar, ReferenceDot, Label, ComposedChart,
} from "recharts";

/* ---------- Look: Stanford-style academic palette, checked for contrast (WCAG AA) ---------- */
const C = {
  cardinal: "#8C1515", cardinalDark: "#5E0E0E", ink: "#2E2D29", body: "#3A3F4B", muted: "#4A4F5C",
  line: "#D5D2CB", stone: "#F4F2EE", sand: "#D2C295", gold: "#9A7F34", train: "#5F5754",
  g1: "#8A817C", g2: "#645B58", g3: "#3F3735", white: "#FFFFFF",
};
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
const MONO = "ui-monospace, 'SF Mono', Consolas, 'Courier New', monospace";




/* ---------- How the network hears a sound: a five-card strip, drawn from data in results.json ---------- */
function MiniSpec({ w, h, patch, full = false }: { w: number; h: number; patch?: [number, number, number, number]; full?: boolean }) {
  // Draws the dog clip's spectrogram (time across, pitch up, darker = louder) as small rectangles.
  const spec = results.flow.spec as number[][];
  const rows = spec.length, cols = spec[0].length;
  return (
    <svg width="100%" height={full ? "100%" : undefined} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true" style={{ display: "block", borderRadius: 4, background: "#FFF" }}>
      {spec.map((row, r) => row.map((v, c) => v > 0.08 ? (
        <rect key={`${r}-${c}`} x={(c * w) / cols} y={(r * h) / rows} width={w / cols + 0.3} height={h / rows + 0.3}
          fill={C.cardinal} fillOpacity={Math.min(1, Math.pow(v, 1.6) * 1.5)} />
      ) : null))}
      {patch && <rect x={patch[0] * w} y={patch[1] * h} width={patch[2] * w} height={patch[3] * h} fill="rgba(154,127,52,.28)" stroke={C.ink} strokeWidth={Math.max(1.5, w / 60)} rx={2} />}
    </svg>
  );
}

function FlowStrip() {
  const wave = results.flow.wave as number[][];
  const narrow = useNarrow(900); // below 900 px wide the five cards stack, with arrows pointing down
  // The CNN's real calibrated probabilities for this clip (step 10-7), drawn in alphabetical order of the 50 kinds of sound.
  const probs = [...results.flow.probs].sort((a, b) => a.k.localeCompare(b.k));
  const top = results.flow.probs[0];                                   // the most likely kind of sound (the file is sorted, most likely first)
  const topIndex = probs.findIndex((d) => d.k === top.k);              // where its bar sits among the 50
  const layers: [string, string, [number, number, number, number]][] = [
    ["Layer 1", "edges", [0.2, 0.55, 0.06, 0.08]],
    ["Layer 2", "short shapes", [0.18, 0.5, 0.13, 0.16]],
    ["Layer 3", "one bark", [0.14, 0.38, 0.24, 0.34]],
    ["Layer 4", "the whole clip", [0.06, 0.08, 0.88, 0.84]],
  ];
  const cardS: React.CSSProperties = { minWidth: 0, background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 10 };
  const head = (t: string) => <p style={{ margin: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 18, color: C.ink }}>{t}</p>;
  const txt = (t: string) => <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, color: C.body }}>{t}</p>;
  const arrow = <div aria-hidden="true" style={{ alignSelf: "center", justifySelf: "center", fontSize: 28, color: C.cardinal, fontWeight: 600 }}>{narrow ? "↓" : "→"}</div>;
  return (
    <section id="how" aria-label="How the network hears a sound" style={{ background: C.stone, borderRadius: 14, padding: "28px 24px", margin: "0 0 40px" }}>
      <h2 style={{ margin: "0 0 16px", fontSize: 28, color: C.cardinal }}>How the network hears a sound</h2>
      <div style={narrow ? { display: "flex", flexDirection: "column", gap: 6 } : { display: "grid", gridTemplateColumns: "1fr auto 1fr auto 1.7fr auto 1fr auto 1fr", gap: 8, alignItems: "stretch" }}>
        <div style={cardS}>
          <svg width="100%" height={110} viewBox={`0 0 ${wave.length} 2`} preserveAspectRatio="none" aria-hidden="true">
            {wave.map(([lo, hi], i) => <rect key={i} x={i} y={1 - hi} width={0.8} height={Math.max(0.01, hi - lo)} fill={C.cardinal} />)}
          </svg>
          {head("1. A 5-second sound")}{txt("a real dog bark from the locked test")}
        </div>{arrow}
        <div style={cardS}>
          <div style={{ height: 110 }}><MiniSpec w={160} h={110} full /></div>
          {head("2. A picture of the sound")}{txt("spectrogram: time across, pitch up, darker = louder")}
        </div>{arrow}
        <div style={cardS}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 10px" }}>
            {layers.map(([n, d, p]) => (
              <div key={n}><MiniSpec w={120} h={50} patch={p} /><p style={{ margin: "2px 0 0", fontSize: 16, color: C.body }}><strong>{n}</strong> {d}</p></div>
            ))}
          </div>
          {head("3. Four convolution layers")}{txt("each layer looks at a bigger patch of the picture")}
        </div>{arrow}
        <div style={cardS}>
          <div style={{ position: "relative", height: 110 }}>
            <svg width="100%" height={110} viewBox="0 0 250 110" preserveAspectRatio="none" aria-hidden="true">
              {probs.map((d, i) => <rect key={d.k} x={i * 5} y={104 - Math.max(1, d.p * 80)} width={3.6} height={Math.max(1, d.p * 80)} fill={i === topIndex ? C.gold : C.g1} />)}
            </svg>
            <span style={{ position: "absolute", left: `${Math.min(70, (topIndex / 50) * 100 + 3)}%`, top: 0, fontSize: 16, fontWeight: 600, color: C.ink }}>{top.k} {(top.p * 100).toFixed(1)}%</span>
          </div>
          {head("4. A final layer")}{txt("turns what was found into 50 probabilities, one per kind of sound")}
        </div>{arrow}
        <div style={cardS}>
          <div style={{ minHeight: 110, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
            <span style={{ background: C.cardinal, color: C.white, fontWeight: 600, fontSize: 16, padding: "6px 10px", borderRadius: 8, lineHeight: 1.3 }}>at least 84% sure → answer</span>
            <span style={{ border: `2px solid ${C.ink}`, fontWeight: 600, fontSize: 16, padding: "4px 10px", borderRadius: 8, lineHeight: 1.3 }}>otherwise → ask a person</span>
          </div>
          {head("5. A decision")}{txt("answer only when sure enough; otherwise, hand the clip to a person")}
        </div>
      </div>
      <p style={{ margin: "12px 0 0", fontSize: 16, color: C.muted }}>Clip {results.flow.clip}. Card 4 shows the CNN's real output for this clip, after calibration: {results.flow.probs.slice(0, 3).map((d) => `${d.k.replace(/_/g, " ")} ${(d.p * 100).toFixed(1)}%`).join(", ")}; the other 47 are each below 0.2%.</p>
      <LayerViewer />
    </section>
  );
}


/* ---------- Interactive training curves (steps 7c and 7d, the student's own saved histories) ---------- */
function TrainingCurves() {
  type Pt = { e: number; tr: number; va: number; tl?: number; vl?: number };
  const runs = results.curves.runs as { name: string; pts: Pt[] }[];   // the chosen CNN run, the 7d and 7g runs, and the MLP runs from 7b
  const [run, setRun] = React.useState(0);                           // which run is shown (0 = the chosen CNN run)
  const [metric, setMetric] = React.useState<"acc" | "loss">("acc"); // accuracy, or loss
  const [compare, setCompare] = React.useState(true);                // also draw the chosen run's validation line
  const narrow = useNarrow();
  const hasLoss = runs[run].pts[0].tl !== undefined;                // the 7b MLP runs saved accuracy only
  const acc = metric === "acc" || !hasLoss;
  const byEpoch = new Map(runs[0].pts.map((d) => [d.e, d]));        // the chosen run, looked up by epoch
  const data = runs[run].pts.map((d) => {
    const c = byEpoch.get(d.e);
    return { e: d.e, train: acc ? d.tr : d.tl, val: acc ? d.va : d.vl, chosen: c ? (acc ? c.va : c.vl) : undefined };
  });
  const lastE = runs[run].pts[runs[run].pts.length - 1].e;          // 20, 80 or 300 epochs
  const xMax = Math.max(80, lastE);
  const ticks = xMax > 80 ? [1, 50, 100, 150, 200, 250, 300] : [1, 20, 40, 60, 80];
  const best = runs[run].pts.reduce((m, d) => (d.va > m.va ? d : m), runs[run].pts[0]);   // the epoch with the best validation accuracy
  const btn = (on: boolean): React.CSSProperties => ({ fontSize: 16, padding: "8px 14px", borderRadius: 8, cursor: "pointer", border: `2px solid ${C.ink}`, background: on ? C.ink : C.white, color: on ? C.white : C.ink, fontWeight: 600 });
  return (
    <figure style={{ margin: "16px 0 0", background: C.stone, borderRadius: 10, padding: "16px 16px 12px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 10 }}>
        <label style={{ fontSize: 16, color: C.ink, fontWeight: 600 }}>
          Run{" "}
          <select value={run} onChange={(e) => setRun(Number(e.target.value))} style={{ fontSize: 16, padding: "6px 8px", borderRadius: 8, border: `2px solid ${C.ink}`, maxWidth: "100%" }}>
            {runs.map((r, i) => <option key={r.name} value={i}>{r.name}</option>)}
          </select>
        </label>
        <div role="group" aria-label="What to show" style={{ display: "flex", gap: 6 }}>
          <button type="button" aria-pressed={acc} onClick={() => setMetric("acc")} style={btn(acc)}>Accuracy</button>
          <button type="button" aria-pressed={!acc} disabled={!hasLoss} title={hasLoss ? undefined : "Step 7b saved accuracy only"} onClick={() => setMetric("loss")} style={{ ...btn(!acc), opacity: hasLoss ? 1 : 0.45, cursor: hasLoss ? "pointer" : "not-allowed" }}>Loss</button>
        </div>
        {run !== 0 && (
          <label style={{ fontSize: 16, color: C.ink, display: "flex", gap: 6, alignItems: "center" }}>
            <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} style={{ width: 20, height: 20 }} />
            compare with the chosen run
          </label>
        )}
      </div>
      <div role="img" aria-label={`Training curves for ${runs[run].name}: best validation accuracy ${pct(best.va)} at epoch ${best.e}.`} style={{ width: "100%", height: narrow ? 380 : 320 }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 320 }}>
          <LineChart data={data} margin={{ left: 10, right: 20, bottom: 18, top: 6 }}>
            <CartesianGrid stroke={C.line} />
            <XAxis dataKey="e" type="number" domain={[1, xMax]} ticks={ticks} tick={axisStyle}><Label value={narrow ? "epoch" : "epoch (one pass over the training clips)"} position="insideBottom" offset={-12} style={axisStyle} /></XAxis>
            <YAxis tickCount={6} domain={acc ? [0, 1] : [0, (m: number) => Math.ceil(m)]} tick={axisStyle} tickFormatter={acc ? tickPct : (v: number) => v.toFixed(1)} width={narrow ? 44 : 56} />
            <Tooltip formatter={(v: number) => (acc ? pct(v) : v.toFixed(3))} labelFormatter={(e: number) => `epoch ${e}`} />
            <Legend verticalAlign="top" height={narrow ? 84 : 32} formatter={(v: string) => <span style={{ color: C.ink, fontSize: 16 }}>{v}</span>} />
            {acc && <ReferenceLine y={0.813} stroke={C.ink} strokeDasharray="6 4"><Label value="humans 81.3%" position="insideBottomLeft" style={axisStyle} /></ReferenceLine>}
            {run === 0 && <ReferenceLine x={results.curves.kept_epoch} stroke={C.gold} strokeWidth={3}><Label value={`kept: epoch ${results.curves.kept_epoch}`} position="insideBottomRight" style={axisStyle} /></ReferenceLine>}
            <Line dataKey="train" name="training clips (folds 1–3)" stroke={C.g1} strokeWidth={2.5} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
            <Line dataKey="val" name="validation clips (fold 4)" stroke={C.cardinal} strokeWidth={3} dot={false} isAnimationActive={false} />
            {run !== 0 && compare && <Line dataKey="chosen" name="chosen run, validation" stroke={C.gold} strokeWidth={3} dot={false} isAnimationActive={false} />}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption style={{ marginTop: 8, fontSize: 16, lineHeight: 1.5, color: C.body }}>
        <strong style={{ color: C.ink }}>Training curves, one point {hasLoss ? "per epoch" : "every 5 epochs"}.</strong>{" "}
        {runs[run].name}: best validation accuracy {pct(best.va)} at epoch {best.e} (training accuracy then {pct(best.tr)}); at the last epoch, {lastE}, validation {pct(runs[run].pts[runs[run].pts.length - 1].va)}.{" "}
        The gap between the two lines is overfitting: the model doing better on clips it learned from than on new ones.{" "}
        Loss is the cross-entropy: minus the average natural-log likelihood the model gives the right answer, per clip, so lower is better (the course's score uses log10 instead of the natural log).{" "}
        {!hasLoss && "Step 7b saved accuracy only, every 5 epochs, so there is no loss view for the two MLP runs on MFCCs. "}
        {runs[run].name.includes("7g") && "This run was trained after the locked test was opened, on folds 1–4 only; it changes nothing about the locked result. "}
        The jagged CNN lines come from mixup and augmentation, which make each epoch's training slightly different.
      </figcaption>
    </figure>
  );
}

/* ---------- The hardest sounds, playable (fold-5 clips; audio stored as numbers in sounds.json) ---------- */
let audioCtx: AudioContext | null = null;                             // one sound output for the whole page, made on the first click
let playing: AudioBufferSourceNode | null = null;                     // the clip that is playing now, if any
const muLaw = Array.from({ length: 256 }, (_, q) => {                  // 8-bit mu-law code → sample value between −1 and 1
  const y = (q / 255) * 2 - 1;
  return Math.sign(y) * (Math.pow(256, Math.abs(y)) - 1) / 255;
});
function playClip(file: string, onEnd: () => void) {
  const clips = sounds.clips as Record<string, string>;
  if (!audioCtx) audioCtx = new AudioContext();
  if (playing) { playing.onended = null; playing.stop(); }
  const bytes = atob(clips[file]);                                    // the clip's bytes, one per sample
  const buf = audioCtx.createBuffer(1, bytes.length, sounds.rate);    // 5 s of mono sound at 16,000 samples per second
  const ch = buf.getChannelData(0);
  for (let i = 0; i < bytes.length; i++) ch[i] = muLaw[bytes.charCodeAt(i)];
  const src = audioCtx.createBufferSource();
  src.buffer = buf; src.connect(audioCtx.destination); src.onended = onEnd; src.start();
  playing = src;
}
function stopClip() { if (playing) { playing.onended = null; playing.stop(); playing = null; } }

function HardestSounds() {
  const [now, setNow] = React.useState<string | null>(null);         // the file playing now
  const nice = (k: string) => k.replace(/_/g, " ");
  const title = (k: string) => nice(k).charAt(0).toUpperCase() + nice(k).slice(1);
  const toggle = (file: string) => {
    if (now === file) { stopClip(); setNow(null); return; }
    playClip(file, () => setNow(null)); setNow(file);
  };
  const play = (file: string, text: string) => (
    <button type="button" onClick={() => toggle(file)} aria-label={`${now === file ? "Stop" : "Play"}: ${text}`}
      style={{ display: "flex", gap: 10, alignItems: "center", width: "100%", textAlign: "left", fontSize: 16, lineHeight: 1.35, padding: "10px 12px", borderRadius: 10, cursor: "pointer", border: `2px solid ${C.ink}`, background: now === file ? C.ink : C.white, color: now === file ? C.white : C.ink }}>
      <span aria-hidden="true" style={{ fontSize: 20, width: 20 }}>{now === file ? "■" : "▶"}</span><span>{text}</span>
    </button>
  );
  return (
    <section id="listen" aria-labelledby="listen-h" style={{ padding: "40px 0", borderTop: `1px solid ${C.line}` }}>
      <h2 id="listen-h" style={{ margin: "0 0 8px", fontSize: 32 }}>Listen: the sounds the network found hardest</h2>
      <p style={{ margin: "0 0 16px", fontSize: 18, lineHeight: 1.55, color: C.body, maxWidth: "78ch" }}>
        On the locked fold 5, these 7 kinds of sound had the fewest right answers: 3 or fewer of their 8 clips. For each, play one clip the CNN got right and one it got wrong, with what it guessed and how sure it was after calibration. Below 84% sure, the abstain rule would have handed the clip to a person.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {results.hardest.map((h) => {
          const asked = h.bad.conf < 0.84;
          return (
            <div key={h.kind} style={{ ...card, display: "flex", flexDirection: "column", gap: 10 }}>
              <p style={{ margin: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 22, color: C.ink }}>{title(h.kind)}</p>
              <p className="num" style={{ margin: 0, fontSize: 16, color: C.body }}>CNN right on <strong>{h.right} of 8</strong> · people {Math.round(h.human * 100)}%</p>
              {play(h.ok.file, `Got it right: ${nice(h.kind)}, ${pct(h.ok.conf)} sure`)}
              {play(h.bad.file, `Got it wrong: guessed ${nice(h.bad.guess)}, ${pct(h.bad.conf)} sure`)}
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, color: asked ? C.body : C.cardinal }}>
                {asked ? "Below 84%: the abstain rule would have asked a person." : "84% or more: the abstain rule would still have answered, confidently wrong."}
                {h.nCommon > 1 ? ` It guessed ${nice(h.common)} for ${h.nCommon} of the ${8 - h.right} it missed.` : ""}
              </p>
              <p style={{ margin: 0, fontSize: 16, color: C.muted }}>
                {h.ok.src === h.bad.src
                  ? <>Both are takes from one Freesound recording, <a href={`https://freesound.org/s/${h.ok.src}/`}>{h.ok.src}</a></>
                  : <>Freesound recordings <a href={`https://freesound.org/s/${h.ok.src}/`}>{h.ok.src}</a> and <a href={`https://freesound.org/s/${h.bad.src}/`}>{h.bad.src}</a></>}
              </p>
            </div>
          );
        })}
      </div>
      <p style={{ margin: "14px 0 0", fontSize: 16, lineHeight: 1.5, color: C.muted, maxWidth: "78ch" }}>
        The clips are from ESC-50 (CC BY-NC 3.0), stored on this page at 16,000 samples per second with the volume evened out. People's accuracy is from the ESC-50 listening test, over all folds. Ties at 3 of 8 are all shown.
      </p>
    </section>
  );
}


/* ---------- Inside the network: the real outputs of each convolution block for the dog clip (step 10-8) ---------- */
function HeatMap({ values, label }: { values: number[][]; label: string }) {
  // Draws one map: time across, pitch up (row 0 is the lowest mel band, so it is drawn at the bottom), darker = stronger.
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    const rows = values.length, cols = values[0].length;
    cv.width = cols; cv.height = rows;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, cols, rows);
    values.forEach((row, r) => row.forEach((v, c) => {
      ctx.fillStyle = `rgba(140,21,21,${Math.min(1, v / 100)})`;
      ctx.fillRect(c, rows - 1 - r, 1, 1);
    }));
  }, [values]);
  return <canvas ref={ref} role="img" aria-label={label} style={{ width: "100%", height: 120, imageRendering: "pixelated", borderRadius: 4, border: `1px solid ${C.line}`, display: "block" }} />;
}

function LayerViewer() {
  const lm = results.layerMaps;
  const [k, setK] = React.useState(1);                                // 0 = the input spectrogram, 1–4 = convolution blocks
  const what = ["the spectrogram itself", "thin lines: some filters light up where each bark starts (vertical lines), others along steady pitches (horizontal lines)", "pieces of sound: one filter shows each bark as its own blob, others follow the harmonic bands", "coarse blocks: bars at each bark, or bands at certain pitches, now 4 times coarser than the input", "bands across the whole clip: mostly which pitch ranges are active, and in this clip the strongest response is at the last bark"];
  const btn = (on: boolean): React.CSSProperties => ({ fontSize: 16, padding: "8px 12px", borderRadius: 8, cursor: "pointer", border: `2px solid ${C.ink}`, background: on ? C.ink : C.white, color: on ? C.white : C.ink, fontWeight: 600 });
  const L = k > 0 ? lm.layers[k - 1] : null;
  return (
    <figure style={{ margin: "20px 0 0", background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: 16 }}>
      <p style={{ margin: "0 0 10px", fontFamily: SERIF, fontWeight: 700, fontSize: 20, color: C.ink }}>Look inside: what each layer actually outputs for this bark</p>
      <div role="group" aria-label="Choose a layer" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {["Input", "Layer 1", "Layer 2", "Layer 3", "Layer 4"].map((t, i) => (
          <button key={t} type="button" aria-pressed={k === i} onClick={() => setK(i)} style={btn(k === i)}>{t}</button>
        ))}
      </div>
      {L ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
          {L.maps.map((m) => (
            <div key={m.filter}>
              <HeatMap values={m.values} label={`Layer ${L.block}, filter ${m.filter}: a ${L.size[0]} by ${L.size[1]} map`} />
              <p style={{ margin: "4px 0 0", fontSize: 16, color: C.muted }}>filter {m.filter + 1} of {L.filters}</p>
            </div>
          ))}
        </div>
      ) : (
        <HeatMap values={lm.input} label="The dog clip's spectrogram" />
      )}
      <figcaption style={{ marginTop: 10, fontSize: 16, lineHeight: 1.5, color: C.body }}>
        <strong style={{ color: C.ink }}>{k === 0 ? "Input" : `Layer ${k}`}: {what[k]}.</strong>{" "}
        {L ? `This layer has ${L.filters} filters; each turns its input into a map of ${L.size[0]} pitch rows × ${L.size[1]} time steps, bright where its pattern appears. Shown: the 4 filters that respond most strongly to this clip. ` : "Time runs left to right (5 seconds), pitch upwards, darker = louder. "}
        Each layer works on the previous layer's maps, and after layers 1–3 the picture is halved, so later maps are coarser but each pixel covers more of the sound. What a filter looks for is learned, not designed; the descriptions are a reading of these pictures, not something the network reports. Real outputs of the locked CNN for clip {lm.clip}, each map scaled to its own range.
      </figcaption>
    </figure>
  );
}

/* ---------- "How it decides, step by step": naive Bayes (Week 3) and logistic regression (Week 4) on the dog clip (step 10-9) ---------- */
const ST = results.strips;
function TexBox({ keys, note }: { keys: string[]; note?: string }) {
  const tex = ST.tex as Record<string, string>;
  return (
    <div style={{ background: C.white, borderLeft: `4px solid ${C.cardinal}`, borderRadius: 8, padding: "10px 14px", height: "100%", boxSizing: "border-box", color: C.ink }}>
      <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: C.cardinal, letterSpacing: ".02em" }}>FORMULA AND WORKED EXAMPLE</p>
      {keys.map((k) => <div key={k} style={{ overflowX: "auto", margin: "8px 0", fontSize: 17 }}><Tex display tex={tex[k]} /></div>)}
      {note && <p style={{ margin: "4px 0 0", fontSize: 16, lineHeight: 1.45, color: C.muted }}>{note}</p>}
    </div>
  );
}
function ZBars({ hl = [] as number[] }) {
  return (
    <svg viewBox="0 0 200 110" width="100%" height={130} aria-hidden="true">
      <line x1={0} y1={55} x2={200} y2={55} stroke={C.ink} strokeWidth={1} />
      {ST.z.map((v0, i) => {
        const v = Math.max(-3, Math.min(3, v0)), h = (Math.abs(v) / 3) * 50;
        return <rect key={i} x={i * 5} y={v > 0 ? 55 - h : 55} width={4} height={Math.max(h, 0.5)} fill={hl.includes(i) ? C.cardinal : i < 20 ? C.g1 : "#B6AFA6"} />;
      })}
      <text x={2} y={108} fontSize={13} fill={C.muted}>20 means</text>
      <text x={102} y={108} fontSize={13} fill={C.muted}>20 spreads</text>
    </svg>
  );
}
function Bell({ b }: { b: typeof ST.bellDog }) {
  const lo0 = Math.min(b.dog[0] - 3 * b.dog[1], b.frog[0] - 3 * b.frog[1], b.x), hi0 = Math.max(b.dog[0] + 3 * b.dog[1], b.frog[0] + 3 * b.frog[1], b.x);
  const pad = (hi0 - lo0) * 0.04, lo = lo0 - pad, hi = hi0 + pad, X = (v: number) => ((v - lo) / (hi - lo)) * 200;
  const ym = Math.max(1 / b.dog[1], 1 / b.frog[1]);
  const path = (m: number, s: number) =>
    Array.from({ length: 81 }, (_, t) => { const v = lo + ((hi - lo) * t) / 80; return `${X(v).toFixed(1)},${(60 - (Math.exp(-0.5 * ((v - m) / s) ** 2) / s / ym) * 52).toFixed(1)}`; }).join(" ");
  return (
    <div>
      <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: C.ink }}>{b.name}: favours {b.favours} by {b.by.toFixed(1)}</p>
      <svg viewBox="0 0 200 70" width="100%" height={90} aria-hidden="true">
        <line x1={0} y1={60} x2={200} y2={60} stroke={C.ink} />
        <polyline points={path(b.dog[0], b.dog[1])} fill="none" stroke={C.cardinal} strokeWidth={2.5} />
        <polyline points={path(b.frog[0], b.frog[1])} fill="none" stroke="#006B81" strokeWidth={2.5} strokeDasharray="5 3" />
        <line x1={X(b.x)} y1={4} x2={X(b.x)} y2={60} stroke={C.ink} strokeWidth={2.5} />
      </svg>
    </div>
  );
}
function HBars({ items, fmt, lo, hi }: { items: { k: string; v: number; col: string }[]; fmt: (v: number) => string; lo: number; hi: number }) {
  return (
    <>
      {items.map((it) => (
        <div key={it.k} style={{ fontSize: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 6 }}><span style={{ color: it.col, fontWeight: 600 }}>{it.k}</span><span className="num">{fmt(it.v)}</span></div>
          <div style={{ height: 10, background: "#ECEAE5", borderRadius: 3, marginTop: 2 }}>
            <div style={{ height: 10, background: it.col, width: `${Math.max(1.5, Math.min(1, Math.max(0, (it.v - lo) / (hi - lo))) * 100)}%`, borderRadius: 3 }} />
          </div>
        </div>
      ))}
    </>
  );
}
function Signed() {
  const m = Math.max(...ST.lrContrib.map((c) => Math.abs(c.v)));
  return (
    <>
      {ST.lrContrib.map((c) => {
        const w = (Math.abs(c.v) / m) * 50;
        return (
          <div key={c.f} style={{ fontSize: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>{c.f}</span><span className="num">{c.v > 0 ? "+" : ""}{c.v.toFixed(2)}</span></div>
            <div style={{ position: "relative", height: 10, marginTop: 2, background: "#ECEAE5", borderRadius: 3 }}>
              <div style={{ position: "absolute", left: "50%", top: -3, bottom: -3, width: 2, background: C.ink }} />
              <div style={{ position: "absolute", left: `${c.v > 0 ? 50 : 50 - w}%`, width: `${Math.max(w, 1)}%`, height: 10, background: c.v > 0 ? C.cardinal : C.g1, borderRadius: 3 }} />
            </div>
          </div>
        );
      })}
    </>
  );
}
const kcol = (k: string) => (k === "dog" ? C.cardinal : k === "frog" ? "#006B81" : C.g2);
const pctSmall = (v: number) => (v >= 0.001 ? `${(v * 100).toFixed(1)}%` : v > 1e-6 ? "< 0.1%" : "< 0.0001%");
function StepRow({ title, children, tex, note }: { title: string; children: React.ReactNode; tex: string[]; note?: string }) {
  return (
    <div className="step-row">
      <div style={{ minWidth: 0, background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <p style={{ margin: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 18, color: C.ink }}>{title}</p>
        {children}
      </div>
      <div style={{ minWidth: 0 }}><TexBox keys={tex} note={note} /></div>
    </div>
  );
}
const T16 = (props: { children: React.ReactNode }) => <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, color: C.body }}>{props.children}</p>;
// Link to a separate interactive explorer page. The pages live in the repository's explorers/ folder; the GitHub Pages build copies them
// next to this page, so the relative address works on the published site (not in the local "npm run dev" preview).
const ExplorerLink = (props: { file: string; what: string }) => (
  <p style={{ margin: "16px 0 0", fontSize: 17, lineHeight: 1.5 }}>
    <a href={`explorers/${props.file}`} target="_blank" rel="noopener" style={{ color: C.cardinal, fontWeight: 600 }}>Try it yourself: interactive explorer of {props.what} (opens a new page)</a>
  </p>
);
const Down = () => <div aria-hidden="true" style={{ textAlign: "center", fontSize: 26, color: C.cardinal, fontWeight: 600, lineHeight: 1, margin: "4px 0" }}>↓</div>;
function Answer({ word, line, col }: { word: string; line: string; col: string }) {
  return (
    <>
      <p style={{ margin: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 34, color: C.ink }}>{word}</p>
      <p style={{ margin: 0, fontSize: 18, fontWeight: 600, color: col }}>{line}</p>
    </>
  );
}
function Steps({ summary, children }: { summary: string; children: React.ReactNode }) {
  return (
    <details style={{ marginTop: 18, background: C.stone, borderRadius: 12, padding: "12px 16px" }}>
      <summary style={{ cursor: "pointer", fontSize: 18, fontWeight: 700, color: C.cardinal }}>{summary}</summary>
      <p style={{ margin: "10px 0 14px", fontSize: 16, lineHeight: 1.5, color: C.body }}>The same dog bark as “How the network hears a sound” (clip 5-213855-A-0, locked fold 5), with every number from the model locked in step 10 (trained on folds 1–3). One clip is an example, not the whole story.</p>
      {children}
    </details>
  );
}
function NaiveBayesSteps() {
  const totals = [...ST.nbTot.map((t) => ({ k: t.k, v: t.v, col: kcol(t.k) })), { k: `dog (ranked ${ST.dogRank})`, v: ST.dogTot, col: C.cardinal }];
  const post = [...ST.nbPost.map((t) => ({ k: t.k, v: t.v, col: kcol(t.k) })), { k: "dog", v: ST.dogPost, col: C.cardinal }];
  return (
    <Steps summary="How naive Bayes decides, step by step (with formulas)">
      <StepRow title="1. The clip’s 40 numbers" tex={["nb1", "nb1b"]} note="The example in steps 2–4: the mean of MFCC 3. MFCCs are numbered from 0.">
        <ZBars />
        <T16>MFCCs (mel-frequency cepstral coefficients) are 20 numbers that describe the shape of the spectrum at each moment. Over the 5 seconds, each gets a mean and a spread: 40 numbers per clip. Drawn here relative to an average training clip.</T16>
      </StepRow>
      <Down />
      <StepRow title="2. Fit a bell curve for every kind × feature" tex={["nbfit", "nbfit2", "nbfit3"]}>
        <Bell b={ST.bellDog} />
        <T16>For each of the 50 kinds and each of the 40 features, take that feature’s values in the kind’s 24 training clips and fit a bell curve: μ = their average, σ = their spread. This is maximum likelihood (above); bell curves are <a href="#week2" style={{ color: C.cardinal }}>Week 2</a>. 50 × 40 = 2,000 curves, 4,000 numbers.</T16>
      </StepRow>
      <Down />
      <StepRow title="3. How typical is this clip’s value?" tex={["nb2", "nb2b", "nb2c"]} note={`Natural logs. Higher (less negative) = more typical. On ${ST.bellDog.name}, dog wins by ${ST.bellDog.by.toFixed(1)}; on ${ST.bellFrog.name}, frog wins by ${ST.bellFrog.by.toFixed(1)}.`}>
        <Bell b={ST.bellFrog} />
        <Bell b={ST.bellDog} />
        <T16><span style={{ color: C.cardinal, fontWeight: 600 }}>dog</span> solid, <span style={{ color: "#006B81", fontWeight: 600 }}>frog</span> dashed; the black line is this clip. The height of a curve at the clip’s value says how typical that value is for that kind. It is a density, not a probability (it can be above 1); only comparisons between kinds matter.</T16>
      </StepRow>
      <Down />
      <StepRow title="4. Add up the evidence" tex={["nb3", "nb3a", "nb3b"]} note="MFCC 3 mean adds −3.63 to dog’s total and −7.97 to frog’s; the other 39 features decide the rest.">
        <HBars items={totals} fmt={(v) => v.toFixed(1)} lo={ST.dogTot - 3} hi={ST.nbTot[0].v} />
        <T16>“Naive” = treat the 40 features as independent, so the 40 heights can be multiplied. Multiplying 40 small numbers runs out of precision, so their logs are added instead (log turns multiplying into adding, and keeps the same winner). Frog beats dog by {ST.nbGap.toFixed(1)}.</T16>
      </StepRow>
      <Down />
      <StepRow title="5. Bayes’ rule" tex={["nb4", "nb4b", "nb4c"]}>
        <HBars items={post} fmt={pctSmall} lo={0} hi={1} />
        <T16>Step 5 simply picked the largest total. Turning totals into probabilities is the same decision written as Bayes’ rule: every kind has 24 training clips, so each prior is exactly 1/50 and cancels. A gap of {ST.nbGap.toFixed(0)} in log units is a factor of about {(Math.exp(ST.nbGap) / 1e6).toFixed(0)} million.</T16>
      </StepRow>
      <Down />
      <StepRow title="6. The answer" tex={["nb5"]}>
        <Answer word="frog" line={`${(ST.nbFrog * 100).toFixed(1)}% sure, and wrong`} col={C.cardinal} />
        <T16>arg max = the kind with the largest probability. The 40 MFCCs are not really independent (neighbouring coefficients move together), so the same evidence is counted several times. That makes naive Bayes overconfident: if the 84% rule used for the CNN were applied here, it would still answer, wrongly.</T16>
      </StepRow>
    </Steps>
  );
}
function LogisticSteps() {
  return (
    <Steps summary="How logistic regression decides, step by step (with formulas)">
      <StepRow title="1. Standardize" tex={["lr1"]} note="mean and SD of each feature over the 1,200 training clips (folds 1–3).">
        <ZBars hl={ST.hl} />
        <T16>The same 40 numbers, each rescaled to “how many standard deviations from the training average”. Without this, a feature measured in large units (like MFCC 0, around −250) would get tiny weights and one in small units huge ones, and the weights could not be compared. Red: the 6 features that matter most for “dog” on this clip.</T16>
      </StepRow>
      <Down />
      <StepRow title="2. Train the weights" tex={["lrt1", "lrt2", "lrt2b", "lrt3"]} note="1[y = k] is 1 for the right kind and 0 for the others; P(k | z) is the current probability. The weights move until the predicted probabilities match the right answers as well as the penalty allows.">
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 16, lineHeight: 1.5, color: C.body }}>
          <li>Start with all 2,050 numbers at 0: every kind gets 1/50.</li>
          <li>Score J: the average log-likelihood of the right answer on the training clips, minus a penalty for large weights.</li>
          <li>Gradient ascent: nudge every weight uphill on J, 3,000 times.</li>
          <li>λ = 0.01 was chosen on fold 4.</li>
        </ul>
        <T16>The same idea as fitting the bell curves (maximum likelihood), but there is no closed form, so the answer is found by climbing.</T16>
      </StepRow>
      <Down />
      <StepRow title="3. Weigh the evidence for “dog”" tex={["lr2"]} note="MFCC 3 mean: a negative weight times a negative value pushes dog’s score up.">
        <Signed />
        <T16>Weight × feature for the 6 biggest of 40. All 40 plus the bias give dog a score of {ST.dogScore.toFixed(2)}; frog gets {ST.frogScore.toFixed(2)}.</T16>
      </StepRow>
      <Down />
      <StepRow title="4. 50 scores" tex={["lr3", "lr3b", "lr3c"]} note="The first number is the sum of all 40 weight × feature terms, the second the bias.">
        <HBars items={ST.lrScores.map((t) => ({ k: t.k, v: t.v, col: kcol(t.k) }))} fmt={(v) => v.toFixed(2)} lo={0} hi={ST.lrScores[0].v} />
        <T16>One weighted sum + bias per kind of sound: 50 × (40 + 1) = 2,050 learned numbers.</T16>
      </StepRow>
      <Down />
      <StepRow title="5. Softmax" tex={["lr4", "lr4b"]} note="190.95 is the sum of e to the power of all 50 scores.">
        <HBars items={ST.lrProbs.map((t) => ({ k: t.k, v: t.v, col: kcol(t.k) }))} fmt={(v) => `${(v * 100).toFixed(1)}%`} lo={0} hi={1} />
        <T16>Softmax turns scores into probabilities: e to the power of a score is always positive, and dividing by the total makes the 50 add up to 1. A score gap of {ST.lrGap.toFixed(1)} is only a factor of {Math.exp(ST.lrGap).toFixed(1)}.</T16>
      </StepRow>
      <Down />
      <StepRow title="6. The answer" tex={["lr5"]}>
        <Answer word="frog" line={`${Math.round(ST.lrFrog * 100)}% sure, wrong, with dog second (${Math.round(ST.lrDog * 100)}%)`} col="#7A5F12" />
        <T16>Also wrong, but its probabilities are much less extreme than naive Bayes’. Because its weights are learned together, related features share the credit instead of each adding the full amount. If the same 84% rule were applied, this clip would go to a person.</T16>
      </StepRow>
    </Steps>
  );
}
function ThreeModels() {
  const box = (dark: boolean): React.CSSProperties => ({ border: `2px solid ${dark ? C.ink : C.line}`, borderRadius: 12, padding: 14, background: dark ? C.ink : C.white, color: dark ? C.white : C.ink });
  const cnnTop = results.flow.probs[0];
  return (
    <div style={{ marginTop: 18 }}>
      <p style={{ margin: "0 0 8px", fontFamily: SERIF, fontWeight: 700, fontSize: 20, color: C.ink }}>Same dog bark, three models</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <div style={box(false)}><p style={{ margin: 0, fontSize: 16, color: C.muted }}>Naive Bayes (Week 3)</p><p className="num" style={{ margin: "2px 0 0", fontSize: 24, fontWeight: 700 }}>frog · {(ST.nbFrog * 100).toFixed(1)}%</p><p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: C.cardinal }}>wrong and very sure</p></div>
        <div style={box(false)}><p style={{ margin: 0, fontSize: 16, color: C.muted }}>Logistic regression (Week 4)</p><p className="num" style={{ margin: "2px 0 0", fontSize: 24, fontWeight: 700 }}>frog · {Math.round(ST.lrFrog * 100)}%</p><p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#7A5F12" }}>wrong but unsure (dog second)</p></div>
        <div style={box(true)}><p style={{ margin: 0, fontSize: 16, opacity: 0.85 }}>CNN (Week 5)</p><p className="num" style={{ margin: "2px 0 0", fontSize: 24, fontWeight: 700 }}>{cnnTop.k} · {(cnnTop.p * 100).toFixed(1)}%</p><p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>right and sure</p></div>
      </div>
      <p style={{ margin: "8px 0 0", fontSize: 16, lineHeight: 1.5, color: C.muted }}>One clip is one example: on all 400 fold-5 clips, naive Bayes was right 35.7% of the time, logistic regression 40.5% and the CNN 76.7%. The CNN’s probability is after temperature scaling (Week 6); the other two are raw.</p>
    </div>
  );
}

/* ---------- Small building blocks ---------- */
function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  // KaTeX draws the formula straight into this element as MathML, which browsers show natively (no extra files).
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => {
    if (ref.current) katex.render(tex, ref.current, { output: "mathml", displayMode: display, throwOnError: false });
  }, [tex, display]);
  return <span ref={ref} role="math" aria-label={tex} />;
}

// The project mark, "Machine vs. Ear": an ear listening to a sound wave (drawn here, no picture file needed).
function EarLogo({ size = 40 }: { size?: number }) {
  const wave = [18, 40, 64, 34, 52, 24];
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Machine vs. Ear logo: an ear listening to a sound wave" style={{ flex: "none" }}>
      <rect width="200" height="200" rx="40" fill={C.cardinal} />
      <path d="M112 44 C76 40 52 66 56 98 C59 120 76 126 80 142 C84 160 102 168 114 154" fill="none" stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" />
      <path d="M102 72 C84 70 76 90 88 100 C98 108 98 118 88 122" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
      {wave.map((h, i) => <rect key={i} x={128 + i * 10} y={100 - h / 2} width={6} height={h} rx={3} fill={C.sand} />)}
    </svg>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div style={{ background: C.white, border: `1px solid ${C.line}`, borderRadius: 10, padding: "14px 16px", flex: "1 1 170px" }}>
      <p className="num" style={{ margin: "0 0 2px", fontFamily: SERIF, fontSize: 26, fontWeight: 700, color: C.cardinal }}>{value}</p>
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, color: C.body }}>{label}</p>
    </div>
  );
}

function Figure({ title, summary, height = 280, children }: { title: string; summary: string; height?: number; children: React.ReactElement }) {
  // Every chart has a visible title and a one-line text summary, so it reads without the picture.
  return (
    <figure style={{ margin: "16px 0 0", background: C.stone, borderRadius: 10, padding: "16px 16px 12px" }}>
      <div role="img" aria-label={`${title}. ${summary}`} style={{ width: "100%", height }}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height }}>{children}</ResponsiveContainer>
      </div>
      <figcaption style={{ marginTop: 8, fontSize: 16, lineHeight: 1.5, color: C.body }}>
        <strong style={{ color: C.ink }}>{title}.</strong> {summary}
      </figcaption>
    </figure>
  );
}

const axisStyle = { fontSize: 16, fill: C.body };
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;          // labels and tooltips: one decimal
const tickPct = (v: number) => `${Math.round(v * 100)}%`;        // axis ticks: whole percent
// Legend on top, with dark text (the default takes each series colour, which is too pale for the light colours).
const legend = <Legend verticalAlign="top" height={32} formatter={(v: string) => <span style={{ color: C.ink, fontSize: 16 }}>{v}</span>} />;

function Week(props: { id: string; tag: string; topic: string; step: string; question: string; stats: [string, string][]; lesson: React.ReactNode; formula?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section id={props.id} aria-labelledby={`${props.id}-h`} style={{ padding: "36px 0", borderTop: `1px solid ${C.line}`, display: "flex", flexWrap: "wrap", gap: "24px 40px" }}>
      <div style={{ flex: "1 1 220px", maxWidth: 280 }}>
        <p style={{ margin: "0 0 6px", display: "inline-block", background: C.cardinal, color: C.white, fontSize: 16, fontWeight: 600, padding: "3px 10px", borderRadius: 999 }}>{props.tag}</p>
        <h2 id={`${props.id}-h`} style={{ margin: "6px 0", fontSize: 28, lineHeight: 1.2 }}>{props.topic}</h2>
        <p style={{ margin: 0, fontSize: 16, color: C.muted }}>{props.step}</p>
      </div>
      <div style={{ flex: "999 1 560px", minWidth: 0 }}>
        <p style={{ margin: "0 0 14px", fontSize: 18, lineHeight: 1.6, color: C.ink }}><strong>Question:</strong> {props.question}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {props.stats.map(([v, l]) => <Stat key={v + l} value={v} label={l} />)}
        </div>
        <p style={{ margin: "14px 0 0", fontSize: 17, lineHeight: 1.6, color: C.body, maxWidth: "70ch" }}><strong style={{ color: C.ink }}>What it taught:</strong> {props.lesson}</p>
        {props.formula && <div style={{ marginTop: 12, overflowX: "auto", color: C.ink }}>{props.formula}</div>}
        {props.children}
      </div>
    </section>
  );
}

/* ---------- Data: every number comes from the project notebooks (folds 1–3 train, fold 4 validation, fold 5 locked), kept in results.json ---------- */
const R = results;
const onboarding = R.onboarding;
const independence = R.independence;
// Bayes alarm: P(bark | alarm) as the base rate changes, computed from Bayes' theorem.
const { hitRate: h, falseAlarmRate: f } = R.bayesAlarm;
const bayesCurve = R.bayesAlarm.baseRates.map((p) => ({
  base: p, label: p < 0.01 ? `${p * 100}%` : `${Math.round(p * 100)}%`,
  post: (h * p) / (h * p + f * (1 - p)),
}));
// Fitted bell curves of recorded level (dBFS), step 4.
const gauss = (x: number, m: number, s: number) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
const L = R.levelFits;
const levelCurve = Array.from({ length: 71 }, (_, i) => -50 + i * 0.6).map((x) => ({
  x: Math.round(x * 10) / 10,
  chainsaw: gauss(x, L.chainsaw.mu, L.chainsaw.sigma), dog: gauss(x, L.dog.mu, L.dog.sigma), clock: gauss(x, L.clock.mu, L.clock.sigma),
}));
const ladderColors = [C.g1, C.g2, C.g3, C.g1, C.cardinal];
const ladder = R.ladder.map((d, i) => ({ ...d, color: ladderColors[i] }));
const ablation = R.ablation;
const temperature = R.temperature;
// Reliability on fold 4 (step 8): accuracy in each confidence bin, before (T = 1) and after (T = 0.68); ideal = bin centre.
const reliability = R.reliability.map((r, i) => ({ ...r, ideal: 0.15 + i * 0.1 }));
const abstain = R.abstain;
const lockedColors = [C.g1, C.g2, C.cardinal];
const locked = R.locked.map((d, i) => ({ ...d, err: [d.acc - d.low, d.high - d.acc], color: lockedColors[i] }));

/* ---------- Page ---------- */
// True on phone-width screens, so horizontal bar charts can give their bars more room.
function useNarrow(limit = 640) {
  const [narrow, setNarrow] = React.useState(typeof window !== "undefined" && window.innerWidth < limit);
  React.useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < limit);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [limit]);
  return narrow;
}
const P = (props: React.HTMLAttributes<HTMLParagraphElement>) => <p {...props} style={{ margin: "0 0 16px", fontSize: 18, lineHeight: 1.6, color: C.body, maxWidth: "68ch", ...props.style }} />;
const card = { background: C.white, border: `1px solid ${C.line}`, borderRadius: 12, padding: 20 } as const;

export default function App() {
  const narrow = useNarrow();
  const small = { fontSize: 16, fill: C.body };
  const weeks: [string, string][] = [
    ["onboarding", "Onboarding"], ["week1a", "Wk 1 · Independence"], ["week1b", "Wk 1 · Bayes"], ["week2", "Wk 2 · Random variables"],
    ["week3", "Wk 3 · Maximum likelihood"], ["week4", "Wk 4 · Logistic"], ["week5", "Wk 5 · Deep learning"], ["week6", "Wk 6 · Alignment"], ["final", "Final · Locked test"],
  ];
  return (
    <div className="site" style={{ fontFamily: SANS, color: C.ink, background: C.white, lineHeight: 1.6 }}>
      <a className="skip" href="#content">Skip to content</a>
      <div style={{ background: C.cardinal, color: C.white, fontSize: 16 }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "7px 24px" }}>Student project · Probability for AI, final project · December 2026</div>
      </div>
      <header style={{ borderBottom: `1px solid ${C.line}` }}>
        <nav aria-label="Page sections" style={{ maxWidth: 1120, margin: "0 auto", padding: "14px 24px", display: "flex", flexWrap: "wrap", gap: "8px 24px", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}><EarLogo size={40} /><span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 22 }}>Machine vs. Ear</span></div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", fontSize: 16 }}>
            <a href="#question">Question</a><a href="#map">Course map</a><a href="#final">Locked test</a><a href="#listen">Listen</a><a href="#failed">What didn't work</a><a href="#thanks">Thank you</a>
          </div>
        </nav>
      </header>

      <main id="content" style={{ maxWidth: 1120, margin: "0 auto", padding: "0 24px 64px" }}>
        {/* The question, the guess and the answer */}
        <section id="question" style={{ padding: "56px 0 40px", display: "flex", flexWrap: "wrap", gap: 40, alignItems: "flex-start" }}>
          <div style={{ flex: "999 1 560px", minWidth: 0 }}>
            <p style={{ margin: "0 0 12px", fontSize: 16, color: C.muted, fontWeight: 600 }}>Machine vs. Ear · the question</p>
            <h1 style={{ margin: "0 0 20px", fontSize: 50, lineHeight: 1.08, color: C.ink }}>Can a deep convolutional neural network (CNN) recognise everyday sounds as well as people do?</h1>
            <P style={{ fontSize: 20, maxWidth: "62ch" }}>ESC-50 holds 2,000 five-second clips of 50 kinds of sound: a dog barking, rain, a chainsaw, a crying baby, a clock ticking. Human listeners name the right sound 81.3% of the time. Following the course week by week, I built models from a bell curve to a convolutional network, and tested the best one once on clips nobody had touched.</P>
            <p style={{ margin: 0, fontSize: 16, color: C.muted }}>An acoustic engineer's final project for Stanford's Probability for AI · December 2026</p>
          </div>
          <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={card}>
              <p style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 600, color: C.muted }}>Written before seeing any data</p>
              <p style={{ margin: 0, fontSize: 21, lineHeight: 1.35, fontFamily: SERIF }}>“I'm 60% sure the DNN beats the 81% human accuracy on the locked fold.”</p>
              <p style={{ margin: "8px 0 0", fontSize: 16, color: C.muted }}>DNN: deep neural network, a network with several layers. Here it is the convolutional network of week 5.</p>
            </div>
            <div style={{ background: C.ink, color: C.white, borderRadius: 12, padding: 20 }}>
              <p style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 600, color: "#C9C6BC" }}>Locked fold 5, opened once</p>
              <p className="num" style={{ margin: "0 0 4px", fontSize: 44, fontFamily: SERIF, fontWeight: 700 }}>76.7%</p>
              <p style={{ margin: "0 0 12px", fontSize: 16, color: "#C9C6BC" }}>95% interval 72.5% to 80.7% · humans 81.3%</p>
              <p style={{ margin: 0, fontSize: 18 }}>The guess was <strong style={{ color: "#F4B6B6" }}>wrong</strong>. P(network beats humans) = 1.3%.</p>
            </div>
          </div>
        </section>

        <FlowStrip />

        {/* Course map */}
        <section id="map" style={{ padding: "32px 0 24px", borderTop: `1px solid ${C.line}` }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 32 }}>Course map</h2>
          <P>The project follows the course week by week. Each week's idea became one notebook, one question about the same 2,000 sounds, and one prediction written before running.</P>
          <nav aria-label="Course weeks" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {weeks.map(([id, t]) => (
              <a key={id} href={`#${id}`} style={{ padding: "6px 12px", border: `1px solid ${C.line}`, borderRadius: 999, fontSize: 16, textDecoration: "none", color: C.ink }}>{t}</a>
            ))}
          </nav>
        </section>

        <Week id="onboarding" tag="Onboarding" topic="What is a probability?" step="Step 1 · 01_explore"
          question="if a clip is loud, how much more likely is it to be a dog?"
          stats={[["0.02", "P(dog): 1 kind of sound in 50"], ["0.0288", "P(dog | loud), by Bayes' rule and by counting: identical"]]}
          lesson="the loudest kinds of sound were crying baby, chainsaw and helicopter; the quietest were clock tick and mouse click. A probability is a count turned into a share, and conditioning on “loud” changes the count."
          formula={<Tex display tex={String.raw`P(\text{dog}\mid\text{loud})=\frac{P(\text{loud}\mid\text{dog})\,P(\text{dog})}{P(\text{loud})}`} />}>
          <Figure title="Knowing a clip is loud makes “dog” a little more likely" summary="P(dog) rises from 0.020 to 0.0288 once we know the clip is louder than the median clip." height={220}>
            <BarChart data={onboarding} layout="vertical" margin={{ left: 20, right: 40 }}>
              <CartesianGrid stroke={C.line} horizontal={false} />
              <XAxis type="number" domain={[0, 0.035]} tick={axisStyle} tickFormatter={(v) => v.toFixed(3)} />
              <YAxis type="category" dataKey="name" width={narrow ? 90 : 120} tick={small} />
              <Tooltip formatter={(v: number) => v.toFixed(4)} />
              <Bar dataKey="value" name="probability" isAnimationActive={false}>
                {onboarding.map((d, i) => <Cell key={d.name} fill={i ? C.cardinal : C.g1} />)}
              </Bar>
            </BarChart>
          </Figure>
        </Week>

        <Week id="week1a" tag="Week 1" topic="Axioms and independence" step="Step 2 · 02_independence"
          question="are “loud” and “bright” independent?"
          stats={[["0.206", "P(loud and bright), vs 0.25 if they were independent"], ["< 0.0001", "permutation-test p-value: none of 10,000 shuffles came this far"]]}
          lesson="loud clips tend to be duller, not brighter. Independence is a claim you can test, and here it fails."
          formula={<Tex display tex={String.raw`\text{independent}\iff P(A\cap B)=P(A)\,P(B)=0.5\times0.5=0.25`} />}>
          <Figure title="Measured probabilities against what independence predicts" summary="Both measured values (red) fall below the independence values (gold): loud and bright occur together less often than chance." height={240}>
            <BarChart data={independence} margin={{ left: 10, right: 20 }}>
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="name" tick={axisStyle} />
              <YAxis domain={[0, 0.6]} tick={axisStyle} />
              <Tooltip formatter={(v: number) => v.toFixed(3)} />
              {legend}
              <Bar dataKey="independent" name="if independent" fill={C.gold} isAnimationActive={false} />
              <Bar dataKey="measured" name="measured (folds 1–4)" fill={C.cardinal} isAnimationActive={false} />
            </BarChart>
          </Figure>
        </Week>

        <Week id="week1b" tag="Week 1" topic="Bayes: the medical test" step="Step 3 · 03_bayes_alarm"
          question="a bark alarm catches 95% of barks and false-alarms on 5% of other clips. When it goes off, how likely is a real bark?"
          stats={[["27.9%", "in the dataset (1 bark in 50); simulation of 1,000,000 clips: 28.07%"], ["1.87%", "at home (1 bark in 1,000); simulation: 1.83%"]]}
          lesson="the base rate rules. When barks are rare, false alarms outnumber real ones, so a good detector is still usually wrong when it fires."
          formula={<Tex display tex={String.raw`P(\text{bark}\mid\text{alarm})=\frac{0.95\,p}{0.95\,p+0.05\,(1-p)}`} />}>
          <Figure title="P(bark | alarm) against how common barks are" summary="The same detector is right 27.9% of the time when 1 clip in 50 is a bark, and only 1.87% when 1 in 1,000 is." height={260}>
            <LineChart data={bayesCurve} margin={{ left: 10, right: 30, bottom: 10 }}>
              <CartesianGrid stroke={C.line} />
              <XAxis dataKey="label" tick={axisStyle}><Label value="base rate p = P(bark)" position="insideBottom" offset={-6} style={axisStyle} /></XAxis>
              <YAxis domain={[0, 1]} tick={axisStyle} tickFormatter={tickPct} />
              <Tooltip formatter={(v: number) => pct(v)} />
              <Line type="monotone" dataKey="post" name="P(bark | alarm)" stroke={C.cardinal} strokeWidth={3} dot={{ r: 4 }} isAnimationActive={false} />
              <ReferenceDot x="0.1%" y={0.0187} r={7} fill={C.ink} stroke="none"><Label value="home 1.87%" position="top" style={axisStyle} /></ReferenceDot>
              <ReferenceDot x="2%" y={0.279} r={7} fill={C.ink} stroke="none"><Label value="dataset 27.9%" position="left" style={axisStyle} /></ReferenceDot>
            </LineChart>
          </Figure>
        </Week>

        <Week id="week2" tag="Week 2" topic="Random variables and the bell curve" step="Step 4 · 04_gaussian"
          question="can a normal curve for each kind of sound predict how often its clips are loud?"
          stats={[["47 of 50", "kinds of sound where the curve agrees with counting within 0.10"], ["−16.7 dBFS", "chainsaw's fitted mean level, σ = 4.1 dB. dBFS = decibels below the loudest level a recording can hold"]]}
          lesson="a bell curve is a useful summary even when the histogram is lopsided, but with 32 clips a few unusual ones can bend it (thunderstorm, frog and rooster disagree most)."
          formula={<Tex display tex={String.raw`P(\text{loud}\mid\text{class})=P(X>-23.0\ \text{dBFS})=1-\Phi\!\left(\frac{-23.0-\mu}{\sigma}\right)`} />}>
          <Figure title="Fitted bell curves of recorded level for three kinds of sound" summary="Chainsaw sits mostly above the −23.0 dBFS threshold (loud), clock tick almost entirely below it, and dog straddles it." height={260}>
            <LineChart data={levelCurve} margin={{ left: 10, right: 20, bottom: 10 }}>
              <CartesianGrid stroke={C.line} />
              <XAxis dataKey="x" type="number" domain={[-50, -8]} ticks={[-50, -45, -40, -35, -30, -25, -20, -15, -10]} tick={axisStyle}><Label value="level (dBFS)" position="insideBottom" offset={-6} style={axisStyle} /></XAxis>
              <YAxis tick={false} width={10} />
              <Tooltip formatter={(v: number) => v.toFixed(3)} labelFormatter={(x) => `${x} dBFS`} />
              {legend}
              <ReferenceLine x={-23} stroke={C.ink} strokeDasharray="5 4"><Label value="threshold −23.0 dBFS" position="insideTopLeft" offset={8} style={axisStyle} /></ReferenceLine>
              <Line dataKey="clock" name="clock tick" stroke={C.g1} strokeWidth={3} dot={false} isAnimationActive={false} />
              <Line dataKey="dog" name="dog" stroke={C.g3} strokeWidth={3} strokeDasharray="8 4" dot={false} isAnimationActive={false} />
              <Line dataKey="chainsaw" name="chainsaw" stroke={C.cardinal} strokeWidth={3} dot={false} isAnimationActive={false} />
            </LineChart>
          </Figure>
        </Week>

        <Week id="week3" tag="Week 3" topic="Maximum likelihood and gradient ascent" step="Step 5 · 05_mle_classifier"
          question="how well can a Bayes classifier built from bell curves name the 50 sounds?"
          stats={[["38.0%", "fold-4 accuracy from 40 MFCC features (chance: 2%). MFCC = mel-frequency cepstral coefficients: numbers that describe the shape of a sound's spectrum"], ["4,000", "numbers estimated: μ and σ for 40 features × 50 classes"], ["3.6 × 10⁻¹⁵", "gap between gradient ascent and the closed-form answer (dB)"]]}
          lesson="maximum likelihood is the one idea that trains every model on this page: choose the numbers that make the observed data most probable."
          formula={<Tex display tex={String.raw`\hat\mu,\hat\sigma=\arg\max_{\mu,\sigma}\sum_{i=1}^{n}\log f(x_i\mid\mu,\sigma)\ \Rightarrow\ \hat\mu=\bar{x},\ \hat\sigma=\sqrt{\tfrac{1}{n}\textstyle\sum_i (x_i-\bar{x})^2}`} />}>
          <NaiveBayesSteps />
          <ExplorerLink file="gradient-ascent.html" what="gradient ascent on a bell curve" />
        </Week>

        <Week id="week4" tag="Week 4" topic="Logistic regression and the train/test split" step="Step 6 · 06_logistic"
          question="can weights learned directly from the features beat the bell curves?"
          stats={[["46.5%", "fold-4 accuracy, +8.5 points on the same features"], ["2,050", "weights and biases; penalty λ = 0.01 chosen on fold 4"], ["18.2", "points between training (64.7%) and validation accuracy: overfitting"]]}
          lesson="learning the weights helps, but 40 sound-shape numbers (MFCCs) per clip are not enough to tell 50 sounds apart. Folds 1–3 train, fold 4 chooses, fold 5 waits."
          formula={<Tex display tex={String.raw`P(y=k\mid x)=\frac{e^{w_k^\top x+b_k}}{\sum_{j=1}^{50}e^{w_j^\top x+b_j}},\qquad J(W,b)=\frac{1}{n}\sum_{i=1}^{n}\log P(y_i\mid x_i)-\frac{\lambda}{2}\lVert W\rVert^2`} />}>
          <LogisticSteps />
          <ThreeModels />
          <ExplorerLink file="logistic-regression.html" what="logistic regression on real sounds" />
        </Week>

        <Week id="week5" tag="Week 5" topic="Deep learning, and inside a large language model" step="Step 7 · 07_dnn"
          question="does a network that learns its own features beat logistic regression, and does seeing the whole spectrogram help?"
          stats={[["49.2%", "multilayer perceptron (MLP): a small network of fully connected layers, 128 hidden units, on the 40 MFCCs"], ["87.0%", "convolutional neural network (CNN): it scans the spectrogram, a picture of sound, with small filters; 1,185,490 parameters"], ["28.5%", "the MLP given the whole spectrogram: the CNN's way of looking matters, not just the input"]]}
          lesson="local filters reused everywhere (convolution) were the big step. Temperature, the parameter behind how large language models (LLMs) such as ChatGPT or Claude pick words, never changes the top answer but changes how sure the model sounds.">
          <Figure title="Fold-4 accuracy, step by step" summary="Bell curves 38.0%, logistic regression 46.5%, the small network (MLP) 49.2%, the same network on the spectrogram only 28.5%, and the convolutional network (CNN) 87.0%; the dashed line is human listeners at 81.3%." height={300}>
            <BarChart data={ladder} layout="vertical" margin={{ left: 20, right: 50 }}>
              <CartesianGrid stroke={C.line} horizontal={false} />
              <XAxis type="number" domain={[0, 1]} tick={axisStyle} tickFormatter={tickPct} />
              <YAxis type="category" dataKey="name" width={narrow ? 130 : 270} tick={small} />
              <Tooltip formatter={(v: number) => pct(v)} />
              <ReferenceLine x={0.813} stroke={C.ink} strokeDasharray="6 4"><Label value="humans 81.3%" position="top" style={axisStyle} /></ReferenceLine>
              <Bar dataKey="acc" name="fold-4 accuracy" isAnimationActive={false} label={{ position: "right", formatter: (v: number) => pct(v), style: axisStyle }}>
                {ladder.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Bar>
            </BarChart>
          </Figure>
          <Figure title="One change at a time (convolutional network, fold 4)" summary="A new random seed alone moves the result 2.3 points; only 20 epochs (−20.3), a 10× learning rate (−10.5) and no augmentation (−6.0) clearly hurt." height={300}>
            <BarChart data={ablation} layout="vertical" margin={{ left: 20, right: 50 }}>
              <CartesianGrid stroke={C.line} horizontal={false} />
              <XAxis type="number" domain={[0.5, 0.9]} tick={axisStyle} tickFormatter={tickPct} />
              <YAxis type="category" dataKey="name" width={narrow ? 100 : 150} tick={small} />
              <Tooltip formatter={(v: number) => pct(v)} />
              <Bar dataKey="acc" name="fold-4 accuracy" isAnimationActive={false} label={{ position: "right", formatter: (v: number) => pct(v), style: axisStyle }}>
                {ablation.map((d, i) => <Cell key={d.name} fill={i === 0 ? C.cardinal : C.g2} />)}
              </Bar>
            </BarChart>
          </Figure>
          <TrainingCurves />
          <Figure title="Temperature: same top answer, different sampling" summary="Top-1 accuracy stays 87.0% at every temperature; picking at random by the probabilities falls from 84.7% (T = 0.25) to 11.1% (T = 4)." height={260}>
            <LineChart data={temperature} margin={{ left: 10, right: 30, bottom: 10 }}>
              <CartesianGrid stroke={C.line} />
              <XAxis dataKey="T" tick={axisStyle}><Label value="temperature T" position="insideBottom" offset={-6} style={axisStyle} /></XAxis>
              <YAxis domain={[0, 1]} tick={axisStyle} tickFormatter={tickPct} />
              <Tooltip formatter={(v: number) => pct(v)} />
              {legend}
              <Line dataKey="top1" name="top-1 (greedy)" stroke={C.ink} strokeWidth={3} strokeDasharray="6 4" dot={{ r: 4 }} isAnimationActive={false} />
              <Line dataKey="sampling" name="sampling" stroke={C.cardinal} strokeWidth={3} dot={{ r: 4 }} isAnimationActive={false} />
            </LineChart>
          </Figure>
        </Week>

        <Week id="week6" tag="Week 6" topic="Alignment: the AI doctor" step="Step 8 · 08_calibration"
          question="can the convolutional network's confidence be trusted, and can it hand hard clips to a person?"
          stats={[["0.152 → 0.052", "average gap between confidence and accuracy, after one temperature parameter, T = 0.68"], ["66.5% at 95.1%", "clips answered, and accuracy on them, when answering only if ≥ 84% sure"]]}
          lesson="the network was underconfident: it said 72% and was right 87% of the time. Honest confidence is what makes “I'm not sure, ask a human” possible."
          formula={<Tex display tex={String.raw`\hat T=\arg\max_T\ \text{score}(T)=\arg\max_T\sum_{i=1}^{N}\log_{10}\frac{e^{z_{y_i}/T}}{\sum_k e^{z_k/T}},\qquad \text{average gap}=\sum_b\frac{n_b}{N}\,\lvert\text{accuracy}_b-\text{confidence}_b\rvert`} />}>
          <Figure title="Reliability: accuracy in each confidence bin (fold 4)" summary="Before (gold) every bin is right more often than it claims, so it sits above the dashed ideal: underconfident. After T = 0.68 (red) the bars sit close to it: calibrated." height={280}>
            <ComposedChart data={reliability} margin={{ left: 10, right: 20, bottom: 10 }}>
              <CartesianGrid stroke={C.line} vertical={false} />
              <XAxis dataKey="bin" tick={{ ...axisStyle, fontSize: 16 }}><Label value="stated confidence" position="insideBottom" offset={-6} style={axisStyle} /></XAxis>
              <YAxis domain={[0, 1]} tick={axisStyle} tickFormatter={tickPct} />
              <Tooltip formatter={(v: number) => pct(v)} />
              {legend}
              <Bar dataKey="before" name="as trained (T = 1)" fill={C.gold} isAnimationActive={false} />
              <Bar dataKey="after" name="calibrated (T = 0.68)" fill={C.cardinal} isAnimationActive={false} />
              <Line dataKey="ideal" name="perfect calibration" stroke={C.ink} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
            </ComposedChart>
          </Figure>
          <Figure title="Answer only when confident (fold 4)" summary="Answering every clip gives 87.0%; answering only clips at least 84% sure covers 66.5% of them at 95.1%." height={260}>
            <LineChart data={abstain} margin={{ left: 10, right: 30, bottom: 10 }}>
              <CartesianGrid stroke={C.line} />
              <XAxis dataKey="coverage" type="number" reversed domain={[0.45, 1]} tick={axisStyle} tickFormatter={tickPct}><Label value="share of clips answered" position="insideBottom" offset={-6} style={axisStyle} /></XAxis>
              <YAxis domain={[0.8, 1]} tick={axisStyle} tickFormatter={tickPct} />
              <Tooltip formatter={(v: number) => pct(v)} labelFormatter={(v) => `answers ${pct(Number(v))}`} />
              <ReferenceLine y={0.813} stroke={C.muted} strokeDasharray="3 3"><Label value="humans 81.3%" position="insideBottomLeft" style={axisStyle} /></ReferenceLine>
              <Line dataKey="acc" name="accuracy on answered clips" stroke={C.cardinal} strokeWidth={3} dot={{ r: 4 }} isAnimationActive={false} />
              <ReferenceDot x={0.665} y={0.951} r={8} fill={C.ink} stroke="none"><Label value="threshold 0.84" position="top" style={axisStyle} /></ReferenceDot>
            </LineChart>
          </Figure>
        </Week>

        {/* Final: the honest test */}
        <section id="final" aria-labelledby="final-h" style={{ padding: "40px 0", borderTop: `1px solid ${C.line}` }}>
          <h2 id="final-h" style={{ margin: "0 0 8px", fontSize: 32 }}>Final · The honest test</h2>
          <P>Steps 9 and 10. The guess was written before any data, the model was frozen with file fingerprints (a code computed from every byte of a file, so any change would show), and fold 5, 400 clips no model had seen, was opened once on 6 December 2026 at 15:22. 10,000 bootstrap resamples give each interval.</P>
          <div role="img" aria-label="Folds 1 to 3 train, fold 4 chooses settings, fold 5 is locked and opened once." style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 8 }}>
            {["Fold 1", "Fold 2", "Fold 3"].map((f) => <div key={f} style={{ background: C.train, color: C.white, borderRadius: 8, padding: "14px 12px", fontSize: 16 }}><strong>{f}</strong><br />train</div>)}
            <div style={{ background: C.sand, color: C.ink, borderRadius: 8, padding: "14px 12px", fontSize: 16 }}><strong>Fold 4</strong><br />choose λ, epoch, T</div>
            <div style={{ background: C.ink, color: C.white, borderRadius: 8, padding: "14px 12px", fontSize: 16 }}><strong>Fold 5</strong><br />locked, opened once</div>
          </div>
          <div style={{ overflowX: "auto", marginTop: 28 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 17, minWidth: 560 }}>
              <caption style={{ textAlign: "left", fontSize: 16, color: C.muted, paddingBottom: 8 }}>Accuracy on the locked fold 5 (400 clips), with 95% bootstrap intervals, and on fold 4 for comparison.</caption>
              <thead>
                <tr style={{ textAlign: "left", color: C.muted, fontSize: 16 }}>
                  {["Model", "Fold 5", "95% interval", "Fold 4"].map((h) => <th key={h} scope="col" style={{ padding: "10px 8px", borderBottom: `2px solid ${C.ink}` }}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="num">
                {[["Gaussian naive Bayes", "35.7%", "31.0–40.5%", "38.0%"], ["Logistic regression", "40.5%", "35.7–45.3%", "46.5%"], ["Convolutional network (CNN)", "76.7%", "72.5–80.7%", "87.0%"], ["Human listeners", "81.3%", "—", "—"]].map((r) => (
                  <tr key={r[0]} style={r[0].includes("CNN") ? { fontWeight: 700 } : undefined}>
                    <th scope="row" style={{ textAlign: "left", fontWeight: "inherit", padding: "10px 8px", borderBottom: `1px solid ${C.line}`, color: r[0].includes("CNN") ? C.cardinal : C.ink }}>{r[0]}</th>
                    {r.slice(1).map((c, i) => <td key={i} style={{ padding: "10px 8px", borderBottom: `1px solid ${C.line}`, fontFamily: MONO }}>{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 8 }}>
            <div style={{ flex: "1 1 100%", minWidth: 0 }}>
              <Figure title="The locked test" summary="The CNN (76.7%) is far above both older models, but its whole 95% interval ends just below the human line at 81.3%." height={300}>
                <BarChart data={locked} margin={{ left: 10, right: 20, top: 20 }}>
                  <CartesianGrid stroke={C.line} vertical={false} />
                  <XAxis dataKey="name" tick={axisStyle} />
                  <YAxis domain={[0, 1]} tick={axisStyle} tickFormatter={tickPct} />
                  <Tooltip formatter={(v: number) => pct(v)} />
                  <ReferenceLine y={0.813} stroke={C.ink} strokeDasharray="6 4"><Label value="humans 81.3%" position="insideTopLeft" style={axisStyle} /></ReferenceLine>
                  <Bar dataKey="acc" name="fold-5 accuracy" isAnimationActive={false}>
                    {locked.map((d) => <Cell key={d.name} fill={d.color} />)}
                    <ErrorBar dataKey="err" width={10} strokeWidth={2} stroke={C.ink} />
                  </Bar>
                </BarChart>
              </Figure>
            </div>
            <div style={{ ...card, flex: "1 1 100%", marginTop: 16, fontSize: 17, color: C.body, maxWidth: "78ch" }}>
              <p style={{ margin: "0 0 10px", fontWeight: 700, color: C.ink }}>What it means</p>
              <p style={{ margin: "0 0 8px" }}>The CNN is clearly better than both older models: +36.2 points over logistic regression (paired interval +31.0 to +41.5) and +41.0 over the Gaussian model.</p>
              <p style={{ margin: "0 0 8px" }}>It does not beat people on this fold: only 1.3% of the bootstrap resamples reach 81.3%.</p>
              <p style={{ margin: "0 0 8px" }}>Its confidence still helped: the fold-4 temperature cut the average gap between confidence and accuracy from 0.091 to 0.057 on fold 5, and the abstain rule answered 60.2% of clips at 92.9%, just short of the 95% target (interval 89.4–96.1%).</p>
              <p style={{ margin: 0 }}>All three models scored lower on fold 5 than on fold 4; the CNN dropped 10.3 points, more than chance explains, so fold 5 appears harder.</p>
              <p style={{ margin: "8px 0 0" }}><strong style={{ color: C.ink }}>My reading:</strong> all three models scored lower on clips they had never seen, which is to be expected. For listening, the CNN is not yet strong enough to compete with people; one possible reason is that people pick up many more features of a sound than the CNN.</p>
            </div>
          </div>
        </section>

        <HardestSounds />

        <section id="failed" aria-labelledby="failed-h" style={{ padding: "40px 0", borderTop: `1px solid ${C.line}` }}>
          <h2 id="failed-h" style={{ margin: "0 0 8px", fontSize: 32 }}>What didn't work</h2>
          <P>Predictions were written before every run, and many missed. These are the ones that taught the most.</P>
          <ul style={{ ...card, margin: 0, paddingLeft: 40, fontSize: 17, lineHeight: 1.7, color: C.body, maxWidth: "80ch" }}>
            <li>The 60% guess: the CNN reached 76.7% on the locked fold, not above 81.3%.</li>
            <li>A small network (MLP) given the whole spectrogram reached only 28.5%: more input without the right structure made things worse.</li>
            <li>A deeper or wider MLP on the 40 sound-shape numbers (MFCCs) never got clearly above 50%.</li>
            <li>I expected the best temperature near 0.2; maximum likelihood chose 0.68.</li>
            <li>The abstain rule promised 95% on fold 4 and delivered 92.9% on fold 5.</li>
            <li>The CNN dropped the most from fold 4 to fold 5: −10.3 points, against −6.0 and −2.3 for the two older models.</li>
          </ul>
        </section>

        <section id="thanks" aria-labelledby="thanks-h" style={{ padding: "40px 0 48px", borderTop: `1px solid ${C.line}` }}>
          <h2 id="thanks-h" style={{ margin: "0 0 16px", fontSize: 32 }}>Thank you</h2>
          <div style={{ background: C.stone, borderRadius: 12, padding: 28, fontSize: 18, lineHeight: 1.6, color: C.ink, maxWidth: "78ch" }}>
            <p style={{ margin: "0 0 18px" }}><strong style={{ fontFamily: SERIF, fontSize: 20 }}>To Professor Chris Piech, Professor Mehran Sahami and Dr. Kelly Cochran:</strong> thank you for creating Probability for AI, offering it free, and teaching it to everyone. This class made a real difference to how I understand AI, and it will remain one of the most important classes of my AI journey, and of my life.</p>
            <p style={{ margin: 0 }}><strong style={{ fontFamily: SERIF, fontSize: 20 }}>To Sinem Erisken, Section Leader:</strong> thank you for leading the live sections and for giving us your own free time. You made the class much easier to follow.</p>
          </div>
        </section>

        <footer style={{ borderTop: `1px solid ${C.line}`, paddingTop: 28, fontSize: 16, lineHeight: 1.6, color: C.muted, display: "flex", flexWrap: "wrap", gap: 24 }}>
          <p style={{ flex: "1 1 420px", margin: 0 }}><strong style={{ color: C.ink }}>Disclosure of AI use.</strong> This project was done together with Claude AI (Anthropic). AI wrote most of the code, analysis and text, and built the website and video. ElevenLabs was used to synthesize the voice. <strong style={{ color: C.ink }}>What I did:</strong> set the project’s goals and structure; wrote every prediction, with a confidence, before running each step; ran all the code on my own machine and checked the AI’s output; wrote the interpretations; guided and corrected the AI throughout.</p>
          <p style={{ flex: "1 1 300px", margin: 0 }}><strong style={{ color: C.ink }}>Data.</strong> ESC-50: Dataset for Environmental Sound Classification, K. J. Piczak, 2015 (CC BY-NC 3.0). Human accuracy 81.3% from the same paper.</p>
        </footer>
      </main>
    </div>
  );
}
