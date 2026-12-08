import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Lenis from "lenis";

const BASE = import.meta.env.BASE_URL;
const FILM = "https://www.youtube.com/watch?v=Xvm_DLXGDZM";

/* Steps as they appear in each Short. dur = seconds in the Short. Japanese lines are Snow Peak's own captions. */
const PARTS = [
  { id: "part1-frame", name: "The frame", steps: [
    ["Lay the fly sheet flat", "フライシートを平らな場所に広げます", 4],
    ["Ridge pole through the sleeve", "センタースリーブにリッジポールを通します", 4.8],
    ["A-frames onto the ridge pole", "Aフレームをリッジポールに接続します", 4.7],
    ["A-frame tips into the ring pins", "Aフレームの先端を本体側のリングピンに差し込みます", 4],
    ["C-frames through the sleeves", "スリーブにCフレームを通します", 4.4],
    ["Every frame is connected", "全てのフレームの接続が完了しました", 3.2],
  ] },
  { id: "part2-pegs", name: "Hooks, pegs and ropes", steps: [
    ["Clip the hooks onto every frame", "合計24箇所のプラスチックフックを引っ掛けます", 4.57],
    ["Peg down the frame ends", "フレーム末端箇所をペグダウンします", 3.7],
    ["Peg the front and back rooms", "前室、後室をペグダウンします", 4.7],
    ["Ring ropes around the frame", "リング付きロープ（×8）をフレームに巻き付けます", 4.5],
    ["Peg the ropes out", "合計8箇所をペグダウンします", 4.67],
    ["Pull every rope tight", "ロープの自在を引き、テンションをかけます", 4.4],
    ["Lift the vent bars", "ベンチレーションのバーを起こしてベルクロで固定します", 4],
  ] },
  { id: "part3-inside", name: "The inner tent", steps: [
    ["Open the panel", "インナーテントを取り付けるために、パネルを開けます", 4],
    ["Spread the inner tent inside", "インナーテントを室内に広げます", 3.7],
    ["Hook it to the rings inside", "インナーテントのプラスチックフックをフライシート内側のリングに引っ掛けます", 4],
    ["Roof sheet over the top", "本体に覆いかぶせます", 4.67],
    ["Set up, done", "設営完了", 6],
  ] },
].map((p) => { let t = 0; return { ...p, steps: p.steps.map(([en, jp, d]) => { const s = { en, jp, at: t }; t += d; return s; }) }; });

function Strip() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-ink text-white text-[12.5px] sm:text-[13px] text-center py-1.5 px-3 tracking-[.05em]">
      Concept by Dhruv Paleja, not Snow Peak&rsquo;s official site
    </div>
  );
}

function Header() {
  return (
    <header className="pt-[30px]">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10 h-[78px] flex items-center justify-between border-b border-rule">
        <img src={`${BASE}img/logo.svg`} alt="snow peak" className="h-[24px] sm:h-[28px] w-auto" />
        <a href="#me" className="text-[12px] tracking-[.14em] uppercase hover:text-grey">Who made this</a>
      </div>
    </header>
  );
}

/* The tent goes up on load, in the order of the video: fly sheet, ridge pole, A-frames, C-frames, fabric, pegs. */
const DRAW = [
  { k: "sheet", label: "Fly sheet", d: "M40 232 H560", w: 6 },
  { k: "ridge", label: "Ridge pole", d: "M150 70 H450", w: 3 },
  { k: "a1", label: "A-frames", d: "M92 232 C98 120 118 76 150 70 C182 76 202 120 208 232", w: 3 },
  { k: "a2", d: "M392 232 C398 120 418 76 450 70 C482 76 502 120 508 232", w: 3 },
  { k: "c1", label: "C-frames", d: "M215 232 C222 110 258 58 300 56 C342 58 378 110 385 232", w: 3 },
  { k: "c2", d: "M250 232 C254 140 274 96 300 94 C326 96 346 140 350 232", w: 3, op: 0.0 },
];
function TentDraw({ run }) {
  const reduce = useReducedMotion();
  const t = (i) => (reduce ? 0 : 0.25 + i * 0.55);
  return (
    <svg viewBox="0 0 600 270" className="w-full h-auto" role="img" aria-label="A line drawing of the Land Nest Shelter going up, frame by frame">
      <motion.path key={`fab${run}`} d="M40 232 L92 232 C98 120 118 76 150 70 L300 56 L450 70 C482 76 502 120 508 232 L560 232 Z"
        fill="#6f6152" initial={{ opacity: 0 }} animate={{ opacity: 0.9 }} transition={{ delay: reduce ? 0 : 3.6, duration: 0.9 }} />
      {DRAW.filter((p) => p.op !== 0).map((p, i) => (
        <motion.path key={p.k + run} d={p.d} fill="none" stroke="#000" strokeWidth={p.w} strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: t(i), duration: 0.6, ease: "easeInOut" }} />
      ))}
      {[60, 120, 480, 540].map((x, i) => (
        <motion.path key={`peg${x}${run}`} d={`M${x} 232 L${x - 14} 254`} stroke="#000" strokeWidth="2.5" strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: reduce ? 0 : 4.4 + i * 0.12, duration: 0.25 }} />
      ))}
    </svg>
  );
}

function Hero() {
  const [run, setRun] = useState(0);
  return (
    <section className="mx-auto max-w-[1280px] px-5 sm:px-10 pt-14 sm:pt-20 pb-16 sm:pb-24">
      <div className="grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16 items-center">
        <div>
          <p className="jp text-[15px] text-grey" lang="ja">ランドネストシェルター 設営手順</p>
          <h1 className="serif mt-3 text-[46px] sm:text-[68px] leading-[1.02] tracking-[-.005em]">Ten minutes of tent, in three Shorts.</h1>
          <p className="mt-6 text-[16px] sm:text-[17px] leading-[1.75] text-char max-w-[46ch]">
            Your Land Nest Shelter setup video, cut into three short vertical guides. One step at a time, in English, with your Japanese line under it.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[12px] tracking-[.14em] uppercase">
            <a href="#watch" className="border-b border-ink pb-1">Watch the steps</a>
            <button onClick={() => setRun((r) => r + 1)} className="border-b border-rule pb-1 hover:border-ink text-[12px] tracking-[.14em] uppercase">Put the tent up again</button>
          </div>
        </div>
        <div className="relative">
          <TentDraw run={run} />
          <div className="mt-2 grid grid-cols-4 text-[11px] sm:text-[12px] tracking-[.1em] uppercase text-grey">
            {["Fly sheet", "Ridge pole", "A-frames", "C-frames"].map((l, i) => (
              <motion.span key={l + run} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 + i * 0.55 + 0.3 }}>{l}</motion.span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* Tap any step and the right Short opens at that step. The list follows along as it plays. */
function Watch() {
  const [pi, setPi] = useState(0);
  const [cur, setCur] = useState(0);
  const [playing, setPlaying] = useState(false);
  const v = useRef(null);
  const seekTo = useRef(null);
  const part = PARTS[pi];
  const box = useRef(null);
  const jump = (p, s) => {
    if (window.innerWidth < 1024 && box.current) box.current.scrollIntoView({ behavior: "smooth", block: "start" });
    const at = PARTS[p].steps[s].at + 0.05;
    if (p !== pi) { seekTo.current = at; setPi(p); setCur(s); }
    else if (v.current) { v.current.currentTime = at; start(v.current); }
  };
  const start = (el) => { el.muted = false; el.play().catch(() => { el.muted = true; el.play().catch(() => {}); }); };
  const onMeta = () => {
    const el = v.current;
    if (seekTo.current != null && el) { el.currentTime = seekTo.current; seekTo.current = null; start(el); }
  };
  useEffect(() => { const el = v.current; if (el && seekTo.current != null && el.readyState >= 1) onMeta(); }, [pi]);
  const onTime = () => {
    const t = v.current.currentTime; let k = 0;
    part.steps.forEach((s, i) => { if (t >= s.at) k = i; });
    setCur(k);
  };
  const toggle = () => { const el = v.current; if (el.paused) start(el); else el.pause(); };
  return (
    <section id="watch" className="bg-canvas scroll-mt-8">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10 py-16 sm:py-28 grid lg:grid-cols-[auto_1fr] gap-10 lg:gap-20 items-start">
        <div ref={box} className="mx-auto lg:mx-0 w-full max-w-[340px] lg:sticky lg:top-16 scroll-mt-10">
          <div className="relative bg-white shadow-[0_1px_0_#e6e6e6]">
            <video ref={v} key={part.id} className="w-full aspect-[9/16]" src={`${BASE}videos/${part.id}.mp4`} poster={`${BASE}videos/${part.id}.jpg`}
              playsInline preload="metadata" onLoadedMetadata={onMeta} onTimeUpdate={onTime}
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
            <button onClick={toggle} className="absolute left-3 bottom-3 bg-ink text-white px-4 py-2 text-[11px] tracking-[.14em] uppercase">
              {playing ? "Pause" : "Play with sound"}
            </button>
          </div>
          <a href={`${BASE}videos/${part.id}-1080.mp4`} download className="mt-4 inline-block text-[12px] tracking-[.12em] uppercase border-b border-rule hover:border-ink pb-1">
            Download part {pi + 1}, full size
          </a>
        </div>
        <div>
          <h2 className="serif text-[36px] sm:text-[52px] leading-[1.05]">Pick a step. The Short opens right there.</h2>
          <p className="mt-4 text-[16px] leading-[1.75] text-char max-w-[56ch]">Eighteen steps from your video, in the order you film them. Each Short ends on your logo and points to the next part.</p>
          <div className="mt-10 space-y-10">
            {PARTS.map((p, a) => (
              <div key={p.id}>
                <h3 className="text-[12px] tracking-[.16em] uppercase text-grey">Part {a + 1} &nbsp; {p.name}</h3>
                <ol className="mt-3 border-t border-rule">
                  {p.steps.map((s, i) => {
                    const on = a === pi && i === cur;
                    return (
                      <li key={s.en}>
                        <button onClick={() => jump(a, i)} aria-current={on ? "step" : undefined}
                          className={`w-full text-left grid grid-cols-[2.2rem_1fr] gap-x-3 py-3.5 border-b border-rule transition-colors ${on ? "bg-white" : "hover:bg-white/60"}`}>
                          <span className={`pl-2 pt-1 text-[12px] tabular-nums ${on ? "text-ink" : "text-grey"}`}>{String(i + 1).padStart(2, "0")}</span>
                          <span>
                            <span className={`serif block text-[21px] sm:text-[23px] leading-[1.2] ${on ? "" : "text-char"}`}>{s.en}</span>
                            <span className="jp block mt-1 text-[13px] text-grey" lang="ja">{s.jp}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section>
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10 py-16 sm:py-28 grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-20 items-center">
        <img src={`${BASE}img/done.jpg`} alt="The Land Nest Shelter fully set up, from Snow Peak's video" className="w-full" />
        <div className="text-[16px] sm:text-[17px] leading-[1.8] text-char space-y-5 max-w-[52ch]">
          <h2 className="serif text-ink text-[34px] sm:text-[44px] leading-[1.08]">People want to watch you set it up.</h2>
          <p>
            The <a className="border-b border-ink" href={FILM}>Land Nest Shelter setup</a> is the most watched video on your channel, and it runs about ten minutes.
            The channel doesn&rsquo;t have a Shorts tab yet.
          </p>
          <p>Short, one-step guides are what people look up at the campsite, phone in one hand, pole in the other. The same cut works for every tent and tarp you film.</p>
        </div>
      </div>
    </section>
  );
}

function Me() {
  return (
    <section id="me" className="bg-ink text-white scroll-mt-8">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10 py-16 sm:py-28 grid lg:grid-cols-[1fr_1.1fr] gap-8 lg:gap-20">
        <h2 className="serif text-[42px] sm:text-[60px] leading-[1.02]">Hello, I&rsquo;m Dhruv.</h2>
        <div className="text-[16px] sm:text-[17px] leading-[1.8] space-y-5 max-w-[56ch] text-white/85">
          <p>I&rsquo;m 20 and I live in Mumbai. I build websites, edit video, and run SEO and ads. Our astrology app at Soul Yatri is used by 5,000 astrologers.</p>
          <p>You already film every product with care. I&rsquo;d love to help those films reach campers on their phones, as Shorts, Reels and pages.</p>
          <p className="flex flex-wrap gap-x-7 gap-y-2 pt-2 text-[12px] tracking-[.14em] uppercase text-white [&>a]:border-b [&>a]:border-white/40 hover:[&>a]:border-white [&>a]:pb-1">
            <a href="https://dhruvpaleja.vercel.app">My work</a>
            <a href="https://www.youtube.com/@dhruvpaleja4090">YouTube</a>
            <a href="https://x.com/dhruvpaleja_19">X</a>
            <a href="https://www.instagram.com/dhruvpaleja19/">Instagram</a>
          </p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10 py-10 text-[13px] leading-[1.7] text-grey max-w-[96ch]">
        Unofficial concept by Dhruv Paleja. Not made by, endorsed by, or affiliated with Snow Peak, Inc. The footage, music, Japanese step text and logo come from
        Snow Peak&rsquo;s own YouTube video &ldquo;How to SET UP | Land Nest Shelter&rdquo; and are used here only to show the idea. The English step titles are my own.
        Nothing on this page sells anything or collects data.
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.12 });
    let id; const raf = (t) => { l.raf(t); id = requestAnimationFrame(raf); }; id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); l.destroy(); };
  }, []);
  return (
    <>
      <Strip />
      <Header />
      <main>
        <Hero />
        <Watch />
        <Why />
        <Me />
      </main>
      <Footer />
    </>
  );
}
