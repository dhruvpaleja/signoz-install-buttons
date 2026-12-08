import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal, Arrow, easeOut } from "./motion.jsx";
import { CHANNELS, LATEST, CHECKED, CHART_LATEST, RAILWAY, DO, HUB, DOT, TXT, workflow } from "./data.js";

const REPO = "https://github.com/dhruvpaleja/signoz-install-buttons";
const JOB = "https://www.ycombinator.com/companies/signoz/jobs/7uiVVvh-growth-engineer-open-source";

export function Strip() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-snow px-4 py-2 text-center text-[12px] font-medium text-void">
      <span className="sm:hidden">Job sample by Dhruv Paleja · not SigNoz's site</span>
      <span className="hidden sm:inline">A job sample by Dhruv Paleja for SigNoz's Growth Engineer, Open Source role. Not SigNoz's site, not affiliated. No PRs have been opened anywhere.</span>
    </div>
  );
}

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-8 z-40 border-b border-edge bg-void/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-3 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5 text-[15px] font-semibold">
          <img src="./img/signoz-logo.svg" alt="" className="h-6 w-6 rounded-[4px]" />
          <span>SigNoz</span><span className="text-fog">/</span><span className="text-mist">install buttons</span>
        </a>
        <nav className="flex items-center gap-5 text-[14px] text-mist">
          <a href="#board" className="hidden hover:text-snow sm:inline">Board</a>
          <a href="#fixes" className="hidden hover:text-snow sm:inline">Fixes</a>
          <a href="#weekly" className="hidden hover:text-snow sm:inline">Weekly check</a>
          <a href="#about" className="rounded-[3px] bg-robin px-3 py-1.5 font-semibold text-white">About me</a>
        </nav>
      </div>
    </header>
  );
}

export function Marquee() {
  const shots = [...CHANNELS, { id: "signoz", name: "signoz.io", status: "green" }];
  const row = [...shots, ...shots];
  return (
    <section aria-label="Install pages checked" className="overflow-hidden border-b border-edge bg-ink py-6">
      <div className="marq flex w-max gap-5">
        {row.map((c, k) => (
          <figure key={k} className="w-[260px] shrink-0 sm:w-[320px]">
            <img src={`./img/ch-${c.id}.jpg`} alt={`${c.name} page`} loading="lazy" className="aspect-[16/10] w-full rounded-[3px] border border-edge object-cover object-top" />
            <figcaption className="mt-2 flex items-center gap-2 text-[13px] text-mist"><i className={`h-1.5 w-1.5 rounded-full ${DOT[c.status]}`} />{c.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Board() {
  const [id, setId] = useState("digitalocean");
  const c = CHANNELS.find((x) => x.id === id);
  return (
    <section id="board" className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <p className="mono text-[13px] text-robin2">The board</p>
        <h2 className="kin mt-3 max-w-4xl text-[clamp(2.2rem,5.4vw,4.4rem)]">Six ways in. <span className="text-fog">One is from July 2025.</span></h2>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-mist">Every row is the script's real output from {CHECKED}. Pick a button to see what it installs, who keeps it, and what's off.</p>
      </Reveal>
      <div className="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.3fr] [&>*]:min-w-0">
        <div className="divide-y divide-edge border-y border-edge" role="tablist" aria-label="Install buttons">
          {CHANNELS.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === id} onClick={() => setId(x.id)}
              className={`grid w-full grid-cols-[auto_1fr_auto] items-center gap-3 px-3 py-4 text-left transition ${x.id === id ? "bg-slab" : "hover:bg-ink"}`}>
              <i className={`h-2.5 w-2.5 rounded-full ${DOT[x.status]}`} />
              <span className="min-w-0"><span className="block truncate text-[15.5px] font-semibold">{x.name}</span><span className="mono block truncate text-[12px] text-fog">{x.version}</span></span>
              <span className={`mono text-[13px] ${TXT[x.status]}`}>{x.behind == null ? "unpinned" : x.behind === 0 ? "current" : `−${x.behind}`}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: easeOut }}
            className="rounded-[4px] border border-edge bg-ink">
            <img src={`./img/ch-${c.id}.jpg`} alt="" className="aspect-[16/8] w-full rounded-t-[4px] border-b border-edge object-cover object-top" />
            <div className="p-5 sm:p-6">
              <p className="text-[19px] font-semibold leading-snug">{c.say}</p>
              <dl className="mt-5 grid gap-x-6 gap-y-3 text-[14px] sm:grid-cols-2">
                <div><dt className="text-fog">Installs</dt><dd className="mono mt-0.5">{c.version}</dd></div>
                <div><dt className="text-fog">Kept by</dt><dd className="mt-0.5">{c.owner}</dd></div>
                {c.touched && <div><dt className="text-fog">Last touched</dt><dd className="mono mt-0.5">{c.touched}</dd></div>}
                {c.pulls && <div><dt className="text-fog">Docker pulls</dt><dd className="mono mt-0.5">{c.pulls.toLocaleString("en-US")}</dd></div>}
                {c.projects != null && <div><dt className="text-fog">Deploys / still active</dt><dd className="mono mt-0.5">{c.projects} / {c.active}</dd></div>}
                {c.platforms && <div><dt className="text-fog">Platforms it knows</dt><dd className="mono mt-0.5">{c.platforms.join(", ")}</dd></div>}
              </dl>
              {c.notes.length > 0 && (
                <ul className="mt-5 space-y-2 border-t border-edge pt-4 text-[14.5px] text-mist">
                  {c.notes.map((n) => <li key={n} className="flex gap-2"><span className={TXT[c.status]}>›</span><span>{n}</span></li>)}
                </ul>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-4 text-[14px]">
                <a href={c.url} target="_blank" rel="noreferrer" className="text-robin2 hover:underline">Open the real page ↗</a>
                {c.fix && <a href="#fixes" className="text-snow hover:underline">See the fix →</a>}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

export function Retention() {
  const dots = Array.from({ length: RAILWAY.projects });
  return (
    <section className="border-y border-edge bg-ink py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center [&>*]:min-w-0">
        <Reveal>
          <p className="mono text-[13px] text-robin2">The number you asked for</p>
          <h2 className="kin mt-3 text-[clamp(2.2rem,5vw,4rem)]">{RAILWAY.active} of {RAILWAY.projects} Railway deploys are still running.</h2>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-mist">Your job post wants installs by source, and how many are still alive a month later. One channel already shows it on a public page. Railway counts every SigNoz deploy and how many are active right now. That's about 1 in 6.</p>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-fog">It's one channel and a rough proxy, not your telemetry. But it's free, it updates itself, and the script pulls it every week next to the version drift.</p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1.5 sm:grid-cols-[repeat(20,minmax(0,1fr))] sm:gap-2" aria-label={`${RAILWAY.active} of ${RAILWAY.projects} deploys active`}>
            {dots.map((_, k) => (
              <motion.i key={k} className={`aspect-square rounded-full ${k < RAILWAY.active ? "bg-robin" : "bg-line"}`}
                initial={{ opacity: 0, scale: 0.4 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: k * 0.006 }} />
            ))}
          </div>
          <p className="mono mt-4 text-[12px] text-fog">each dot is one deploy of railway.com/deploy/signoz · blue = active · read {CHECKED}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function Fixes() {
  const withFix = CHANNELS.filter((c) => c.fix);
  const [id, setId] = useState(withFix[0].id);
  const [copied, setCopied] = useState(false);
  const c = withFix.find((x) => x.id === id);
  const copy = () => { navigator.clipboard?.writeText(c.fix.body); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  return (
    <section id="fixes" className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <p className="mono text-[13px] text-robin2">The fixes</p>
        <h2 className="kin mt-3 max-w-4xl text-[clamp(2.2rem,5.4vw,4.4rem)]">Four files. <span className="text-fog">Each one is a PR waiting to happen.</span></h2>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-mist">I haven't opened any of them. Those repos are yours to speak for. The DigitalOcean one moves to a new major chart, so it needs one test install on a fresh cluster first.</p>
      </Reveal>
      <div className="mt-10 flex flex-wrap gap-2">
        {withFix.map((x) => (
          <button key={x.id} onClick={() => setId(x.id)} aria-pressed={x.id === id}
            className={`flex items-center gap-2 rounded-[3px] border px-3 py-1.5 text-[13.5px] font-semibold transition ${x.id === id ? "border-snow bg-snow text-void" : "border-line text-mist hover:border-mist"}`}>
            <i className={`h-1.5 w-1.5 rounded-full ${DOT[x.status]}`} />{x.short}
          </button>
        ))}
      </div>
      <div className="mt-5 overflow-hidden rounded-[4px] border border-edge bg-ink">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-edge px-4 py-3">
          <span className="mono min-w-0 truncate text-[12px] text-mist">{c.fix.file} <span className="text-fog">→ {c.fix.where}</span></span>
          <button onClick={copy} className="rounded-[3px] bg-robin px-3 py-1 text-[12px] font-semibold text-white">{copied ? "Copied" : "Copy"}</button>
        </div>
        <AnimatePresence mode="wait">
          <motion.pre key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="mono max-h-[460px] overflow-auto p-4 text-[11.5px] leading-[1.7] sm:text-[12.5px]" data-lenis-prevent>
            {c.fix.body.split("\n").slice(0, 140).map((l, k) => (
              <span key={k} className={l.startsWith("+") && !l.startsWith("+++") ? "text-forest" : l.startsWith("-") && !l.startsWith("---") ? "text-cherry" : l.trim().startsWith("#") ? "text-fog" : "text-mist"}>{l + "\n"}</span>
            ))}
          </motion.pre>
        </AnimatePresence>
      </div>
    </section>
  );
}

const CODE = `d = raw("digitalocean/marketplace-kubernetes", "stacks/signoz/deploy.sh")
cv = re.search(r'CHART_VERSION="([^"]+)"', d).group(1)   # 0.86.0
app, made = CHART.get(cv)                                # v0.89.0, 2025-07-10
add(id="digitalocean", version=app, behind=behind(app),  # 96 releases
    notes=["reads values.yaml from main, so an old chart meets new values"
           if "refs/heads/main" in d else ""])`;

export function Weekly() {
  return (
    <section id="weekly" className="border-t border-edge bg-ink py-24 sm:py-32">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <Reveal>
          <p className="mono text-[13px] text-robin2">Runs every Monday</p>
          <h2 className="kin mt-3 max-w-4xl text-[clamp(2.2rem,5.4vw,4.4rem)]">About 140 lines of Python. <span className="text-fog">Twenty seconds. No keys besides GitHub's.</span></h2>
        </Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
          <Reveal>
            <div className="overflow-hidden rounded-[4px] border border-edge bg-void">
              <div className="flex items-center justify-between border-b border-edge px-4 py-3">
                <span className="mono text-[12px] text-fog">tools/install_buttons.py</span>
                <a href={`${REPO}/blob/main/tools/install_buttons.py`} className="mono text-[12px] text-robin2 hover:underline">full source ↗</a>
              </div>
              <pre className="mono overflow-x-auto p-4 text-[11.5px] leading-[1.7] text-mist sm:text-[12.5px]" data-lenis-prevent>{CODE}</pre>
            </div>
            <ul className="mt-6 space-y-3 text-[15.5px] text-mist">
              {["Reads your releases, your chart index and every listing's own source file.", "Works out which SigNoz version each button really installs, and how far behind that is.", "Flags what a person would miss: unpinned images, mixed versions, missing badges, old layouts.", "Pulls the one public retention number (Railway) alongside it."].map((t) => (
                <li key={t} className="flex gap-3"><span className="text-robin2">›</span>{t}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-[4px] border border-edge bg-void">
              <div className="border-b border-edge px-4 py-3"><span className="mono text-[12px] text-fog">.github/workflows/install-buttons.yml</span></div>
              <pre className="mono max-h-[520px] overflow-auto p-4 text-[11.5px] leading-[1.7] text-mist sm:text-[12.5px]" data-lenis-prevent>{workflow}</pre>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function AtSigNoz() {
  const rows = [
    ["Know where installs come from", "Started", `Version drift per channel, plus Railway's live count. Next: tag each template so your own telemetry can tell a Coolify install from a plain Docker one (today Coolify's says docker-standalone-amd).`],
    ["Make installing just work", "Started", "The DigitalOcean path pairs an old chart with today's values. That's the first install failure I'd go and reproduce."],
    ["Templates and marketplaces", "Four fixes drafted", "Coolify, DigitalOcean, Railway, Artifact Hub. Render has a Foundry blueprint, but I couldn't find a public Render button. That's the next listing."],
    ["Coding agents", "Not started", "Same idea, new channel: check what an agent installs when asked to 'add observability', weekly, next to the rest."],
  ];
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <p className="mono text-[13px] text-robin2">Against the job post</p>
        <h2 className="kin mt-3 max-w-4xl text-[clamp(2.2rem,5.4vw,4.4rem)]">What this covers, <span className="text-fog">said plainly.</span></h2>
      </Reveal>
      <div className="mt-12">
        {rows.map(([a, b, c], k) => (
          <Reveal key={a} delay={0.05 * k}>
            <div className="grid gap-2 border-t border-edge py-6 md:grid-cols-[1.1fr_0.7fr_1.8fr] md:gap-8">
              <h3 className="text-[19px] font-semibold">{a}</h3>
              <p className={`mono text-[13.5px] ${k === 3 ? "text-fog" : k === 2 ? "text-forest" : "text-amber"}`}>{b}</p>
              <p className="text-[15.5px] leading-relaxed text-mist">{c}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 max-w-3xl text-[14px] leading-relaxed text-fog">Limits: the script reads public files, not your telemetry. Release counts include patch releases. I didn't run test installs, so "old chart meets new values" is a risk I'd check first, not a failure I've seen.</p>
    </section>
  );
}

export function Final() {
  return (
    <section id="about" className="grid-bg relative overflow-hidden border-t border-edge">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-robin/25 blur-[130px]" />
      <div className="relative mx-auto max-w-[1280px] px-5 py-24 sm:px-8 sm:py-32">
        <Reveal>
          <p className="mono text-[13px] text-fog">About me</p>
          <h2 className="kin mt-3 max-w-4xl text-[clamp(2.2rem,5.8vw,4.8rem)]">I'm Dhruv. I'd like to own <span className="text-robin2">the install number.</span></h2>
        </Reveal>
        <Reveal delay={0.1} className="mt-8 max-w-2xl space-y-4 text-[17px] leading-relaxed text-mist">
          <p>I'm 20, in Mumbai. I've built for the web for 5 years and done SEO for 4, so I care about where people come from as much as what they land on. At Soul Yatri I built the Jyotish app, now used by 5,000 astrologers.</p>
          <p>Your post asks for 3 to 7 years. I don't have that. I'd rather show you a Monday morning of the job than argue about it.</p>
        </Reveal>
        <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-3">
          <a href="mailto:chindhru@gmail.com" className="btn bg-robin text-white">chindhru@gmail.com <Arrow className="h-4 w-4" /></a>
          <a href={REPO} className="btn border border-line text-snow">The code</a>
          <a href={JOB} className="btn border border-line text-snow">The role</a>
        </Reveal>
        <p className="mt-16 max-w-3xl text-[12px] leading-relaxed text-fog">Sample by Dhruv Paleja, not made by or for SigNoz. Checked {CHECKED} against SigNoz {LATEST} and chart {CHART_LATEST}. Screenshots of public pages are used only to show what was checked. Docker Hub: {HUB.pulls?.toLocaleString("en-US")} pulls of signoz/signoz. DigitalOcean listing: {DO.url}.</p>
      </div>
    </section>
  );
}
