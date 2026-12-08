import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { easeOut, Arrow } from "./motion.jsx";
import { CHANNELS, LATEST, DOT, TXT } from "./data.js";

// the hero's live element: a release meter that walks each install button up to today's version
function Meter({ c }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const target = c.behind ?? 0;
  useEffect(() => {
    if (reduce || !target) { setN(target); return; }
    setN(0);
    let i = 0;
    const step = Math.max(1, Math.round(target / 40));
    const id = setInterval(() => { i = Math.min(target, i + step); setN(i); if (i >= target) clearInterval(id); }, 28);
    return () => clearInterval(id);
  }, [c.id, target, reduce]);
  return (
    <div className="mono">
      <div className="flex items-baseline gap-3">
        <span className={`text-[clamp(3.5rem,9vw,7.5rem)] font-semibold leading-none tracking-[-0.06em] ${TXT[c.status]}`}>{c.behind == null ? "?" : n}</span>
        <span className="text-[14px] text-mist">{c.behind == null ? "unpinned" : `release${target === 1 ? "" : "s"} behind`}</span>
      </div>
      <p className="mt-3 text-[13px] text-fog">installs <span className="text-snow">{c.version}</span> · today is <span className="text-snow">{LATEST}</span></p>
    </div>
  );
}

export default function Hero() {
  const order = ["digitalocean", "coolify", "railway", "artifacthub", "dockerhub"].map((id) => CHANNELS.find((c) => c.id === id));
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const c = order[i];
  useEffect(() => {
    if (hold || reduce) return;
    const id = setTimeout(() => setI((x) => (x + 1) % order.length), 4200);
    return () => clearTimeout(id);
  }, [i, hold, reduce]);

  const line1 = ["Your", "install"];
  return (
    <section ref={ref} className="grid-bg relative overflow-hidden border-b border-edge">
      <div className="pointer-events-none absolute -left-40 top-20 h-[460px] w-[460px] rounded-full bg-robin/20 blur-[140px]" />
      <div className="relative mx-auto max-w-[1280px] px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <h1 className="kin text-[clamp(3.1rem,10vw,9.2rem)]">
          {line1.map((w, k) => (
            <motion.span key={w} className="mr-[0.2em] inline-block" initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: 0.08 * k, ease: easeOut }}>{w}</motion.span>
          ))}
          <br />
          <motion.span className="inline-block text-robin2" initial={{ opacity: 0, y: 40, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, delay: 0.25, ease: easeOut }}>buttons drifted.</motion.span>
        </h1>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-start [&>*]:min-w-0">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.4, ease: easeOut }}>
            <p className="max-w-[34rem] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-relaxed text-mist">
              Thousands of people meet SigNoz through someone else's one-click button: DigitalOcean, Coolify, Railway, Artifact Hub.
              I wrote a script that checks every one of them against today's release. <b className="font-semibold text-snow">The DigitalOcean one installs a SigNoz from July 2025.</b>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#board" className="btn bg-robin text-white">See every button <Arrow className="h-4 w-4" /></a>
              <a href="#fixes" className="btn border border-line text-snow hover:border-mist">The fixes, ready to PR</a>
            </div>

            <div className="mt-12 rounded-[3px] border border-edge bg-ink/80 p-5 backdrop-blur" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
              <div className="flex items-center justify-between">
                <AnimatePresence mode="wait">
                  <motion.p key={c.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }}
                    className="flex items-center gap-2 text-[15px] font-semibold"><i className={`blip h-2 w-2 rounded-full ${DOT[c.status]}`} />{c.name}</motion.p>
                </AnimatePresence>
                <span className="mono text-[11px] uppercase tracking-wider text-fog">live check</span>
              </div>
              <div className="mt-4"><Meter c={c} /></div>
              <div className="mt-5 flex gap-1.5" role="tablist" aria-label="Pick an install button">
                {order.map((x, k) => (
                  <button key={x.id} role="tab" aria-selected={k === i} aria-label={x.name} onClick={() => { setI(k); setHold(true); }}
                    className={`h-1.5 flex-1 rounded-full transition ${k === i ? DOT[x.status] : "bg-line hover:bg-fog"}`} />
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div style={{ y: reduce ? 0 : y }} className="relative">
            <AnimatePresence mode="popLayout">
              <motion.figure key={c.id} initial={{ opacity: 0, scale: 0.98, filter: "blur(6px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: easeOut }} className="overflow-hidden rounded-[4px] border border-edge bg-ink shadow-[0_40px_90px_-40px_rgba(78,116,248,.45)]">
                <div className="flex items-center gap-2 border-b border-edge px-3 py-2">
                  <span className="flex gap-1.5" aria-hidden><i className="h-2 w-2 rounded-full bg-line" /><i className="h-2 w-2 rounded-full bg-line" /><i className="h-2 w-2 rounded-full bg-line" /></span>
                  <span className="mono min-w-0 flex-1 truncate text-[11.5px] text-fog">{c.url.replace(/^https:\/\//, "")}</span>
                </div>
                <img src={`./img/ch-${c.id}.jpg`} alt={`${c.name} page, captured for this check`} className="aspect-[16/10] w-full object-cover object-top" />
                <figcaption className="border-t border-edge px-4 py-3 text-[13.5px] text-mist">{c.say}</figcaption>
              </motion.figure>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
