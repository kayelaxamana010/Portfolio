import { useState } from "react";
import { Modal, IconButton, Backdrop } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Code2, Info, Star, Wrench, Lightbulb } from "lucide-react";
import ProjectPageShell, { metricAccentClasses } from "../components/ProjectPageShell";

const METRICS = [
  { value: "10", label: "n8n workflows: 8 for marketing, 1 error handler, 1 GitHub backup", accent: "purple" },
  { value: "11", label: "Slack channels, each with one job", accent: "pink" },
  { value: "9", label: "Google Sheet tabs used as logs, queues and a data mart", accent: "blue" },
  { value: "45", label: "Real App Store reviews labelled in one test run (15 per market)", accent: "green" },
];

const BADGES = [
  { label: "n8n", tone: "pink" },
  { label: "OpenAI gpt-4o-mini", tone: "green" },
  { label: "AI Agents + Tools", tone: "purple" },
  { label: "Slack", tone: "purple" },
  { label: "Google Sheets", tone: "green" },
  { label: "PostgreSQL", tone: "blue" },
  { label: "JavaScript", tone: "amber" },
];

const PROBLEMS = [
  { task: "Exporting ad, GA4 and product data into one sheet and writing commentary", freq: "Weekly", cost: "Hours of copy-paste; stale by the time it's read", fix: "08 Cross-channel aggregator" },
  { task: "Pulling signups, trials and MRR into an update", freq: "Daily", cost: "Numbers disagree; nobody explains the change", fix: "07 Funnel report + 04 Insights agent" },
  { task: "Building lifecycle lists and sending one generic upgrade email", freq: "Weekly", cost: "Low relevance for very different users", fix: "01 Lifecycle nudges" },
  { task: "Reading app store reviews", freq: "Rarely", cost: "Bugs, churn signals and testimonials get missed", fix: "02 Review intelligence" },
  { task: "Checking competitor pricing pages", freq: "Ad hoc", cost: "Price moves spotted weeks late", fix: "03 Competitor watch" },
  { task: "Drafting pages, emails and ads per industry and language", freq: "Daily", cost: "Drafts drift off-brand or make claims we can't back up", fix: "05 Content agent" },
  { task: "Calling A/B tests and writing them up", freq: "Per test", cost: "Tests called early; learnings lost", fix: "06 Experimentation agent" },
];

const LAYERS = [
  {
    icon: "📥",
    label: "1 · Data in",
    desc: "Product events (webhook), data warehouse, Google Ads, Meta, Apple Search Ads, GA4, App Store reviews, competitor pricing pages, a brief form.",
  },
  {
    icon: "🧠",
    label: "2 · Intelligence",
    desc: "Code does the numbers, rules and routing. AI classifies, explains and writes. Every AI output is validated as JSON against fixed lists before it moves on.",
  },
  {
    icon: "📤",
    label: "3 · Action",
    desc: "Slack alerts and digests, lifecycle email, Google Sheets logs, a human review queue, and feedback columns on AI outputs.",
  },
];

const RULES = [
  { title: "1. Numbers in code, words in AI.", desc: "The model never calculates a KPI, a p-value or a price." },
  { title: "2. Structured JSON, validated with enums.", desc: "Off-list values fall back to safe defaults." },
  { title: "3. Approved facts only.", desc: "Content can only use an approved-claims list, and a critic quotes anything else." },
  { title: "4. Cheapest step that can do the job.", desc: "AI runs only on a change, on a critical week, or on a decidable test." },
  { title: "5. Everything logged, with a feedback column,", desc: "so the team's ratings can improve the prompts over time." },
  { title: "Plus a number guard:", desc: "any figure the AI writes that isn't in the computed data blocks or flags the summary." },
];

const WORKFLOWS = [
  {
    num: "01",
    title: "Lifecycle upgrade nudges",
    sub: "Free limit reached · trial ending · inactive 7 days → a personal email",
    points: [
      "Validates and dedupes each product event (once per user, event and week).",
      "Rules in code pick the segment and offer; the AI only writes the email, in the user's language.",
      "A QA step checks length, banned phrases and any altered price; if anything fails, a safe template is sent instead.",
      "High-intent users are flagged to #growth-high-intent.",
    ],
    img: "/marketing-automation-01-lifecycle.jpg",
    caption: "n8n canvas · sample users",
  },
  {
    num: "02",
    title: "App review intelligence",
    realData: true,
    sub: "Public App Store reviews (US, UK, Australia) → labelled, routed, summarised",
    points: [
      "Daily: fetches new reviews only, takes them evenly from each market, and caps a run at 45 as a cost guard.",
      "The AI (temperature 0) labels sentiment, one of 10 fixed themes, feature requests, churn risk and testimonial candidates. Code enforces the lists.",
      "Churn-risk reviews go to #cx-escalations as one grouped message. Quotable 5-star reviews go to a testimonial bank (permission is asked before use).",
      "Weekly: a Monday digest of the last 7 days goes to #marketing, with a messaging idea and a flag for Product.",
    ],
    note: "From one real test run: 45 reviews (15 per market), 23 churn-risk reviews grouped into one alert, pricing the top churn theme (10 of 23), and 10 testimonial candidates.",
    img: "/marketing-automation-02-reviews.jpg",
    caption: "n8n canvas · live public reviews",
  },
  {
    num: "03",
    title: "Competitor pricing watch",
    sub: "Weekly pricing-page check → AI explains only what changed",
    points: [
      "Fetches competitor pricing pages, strips them to text, fingerprints them and extracts every price.",
      "The AI runs only when a page changed, which keeps cost down by design.",
      "Output: what changed, why it matters, a suggested action, the owner team and a confidence level → #marketing-intel.",
    ],
    img: "/marketing-automation-03-competitors.jpg",
    caption: "n8n canvas",
    extra: {
      img: "/marketing-automation-slack-competitor-alert.jpg",
      caption: "Slack alert from a simulated competitor change (demo data)",
    },
  },
  {
    num: "04",
    title: "AI agent: insights and root cause",
    sub: "KPI snapshot → code sets severity → an agent investigates critical moves",
    points: [
      "Code computes week-over-week change and z-scores, and assigns normal, warning or critical.",
      "Critical: an AI agent with three tools (metric breakdown, change log, running experiments) tests hypotheses and rules them in or out.",
      "Normal: a cheaper single-pass weekly summary.",
      "Demo story (sample data): trials −28% traced to an iOS release breaking the purchase step, with ad spend ruled out.",
    ],
    img: "/marketing-automation-04-insights.jpg",
    caption: "n8n canvas · tools return sample data",
  },
  {
    num: "05",
    title: "AI agent: content creation",
    sub: "Brief form → Strategist → Writer → Critic → Gate → human review",
    points: [
      "Marketers fill in a form, not a prompt: content type, keyword, audience, market and language.",
      "The Critic (temperature 0) scores 6 criteria and quotes any claim not on the approved list.",
      "A code gate: pass only if every score is 8 or more and there are no unsupported claims. Otherwise a Reviser fixes it (2 rounds at most).",
      "Nothing publishes on its own: drafts land in #content-review and a content queue.",
    ],
    img: "/marketing-automation-05-content.jpg",
    caption: "n8n canvas · plan, write, critique, revise loop",
  },
  {
    num: "06",
    title: "AI agent: experimentation readout",
    sub: "A/B results → stats in code → Stop / Wait / Decide",
    points: [
      "Code runs the stats: a two-proportion z-test, 95% CI, required sample size, a sample-ratio-mismatch check and a guardrail metric.",
      "Stop (broken split) and Wait (underpowered, with an ETA) use no AI at all.",
      "Decide: the AI writes a memo and 3 next hypotheses, and code overwrites the decision label so the AI can't change it.",
    ],
    img: "/marketing-automation-06-experiments.jpg",
    caption: "n8n canvas · three routed outcomes",
  },
  {
    num: "07",
    title: "Daily funnel and revenue report",
    sub: "Warehouse → KPIs in code → AI summary behind a number guard",
    points: [
      "8am Sydney: 28 days of signups, activation, trials, paid, MRR and churn.",
      "Code computes day-over-week and 7-day comparisons, funnel rates and net new MRR.",
      "Number guard: if the AI writes a figure that isn't in the data, the summary is withheld and the table goes out alone.",
      "Hands a weekly snapshot to the insights agent (04).",
    ],
    img: "/marketing-automation-07-funnel.jpg",
    caption: "n8n canvas · synthetic 28-day demo data",
  },
  {
    num: "08",
    title: "Cross-channel marketing aggregator",
    sub: "Google Ads · Meta · GA4 · Apple Search Ads + warehouse → one table",
    points: [
      "Each API pull continues on fail, so a broken source is flagged, not fatal.",
      "Normalises everything to one schema, then code computes CPC, cost per trial, CAC, first-month ROAS, and blended and paid-only CAC.",
      "The AI gives each paid channel a verdict: scale, hold, fix or cut. A number guard flags any invented figure.",
      "Writes a daily data mart and posts to #performance. It replaces the Monday spreadsheet.",
    ],
    img: "/marketing-automation-08-channels.jpg",
    caption: "n8n canvas · sample responses in each API's real format",
  },
];

const SUPPORT_WORKFLOWS = [
  {
    num: "00",
    title: "Error handler",
    desc: "Set as the Error Workflow on every marketing workflow. Any failed production run posts the workflow name, the failing node, the error and a link to the execution in #automation-alerts, so the team never finds out from a missing report.",
  },
  {
    num: "09",
    title: "n8n → GitHub backup",
    desc: "Nightly version control. It reads every workflow through the n8n API, strips runtime-only data so files change only when the design changes, and commits only new or changed workflows. Rolling back means importing the last good version.",
  },
];

const SLACK_CHANNELS = [
  ["#marketing", "Weekly voice-of-customer digest (02)"],
  ["#cx-escalations", "Grouped churn-risk reviews (02)"],
  ["#growth-high-intent", "High-intent users from lifecycle events (01)"],
  ["#marketing-intel", "Competitor pricing changes (03)"],
  ["#growth-alerts", "Critical KPI investigations (04)"],
  ["#marketing-weekly", "Weekly performance summary (04)"],
  ["#content-review", "Drafts waiting for a human, with scores (05)"],
  ["#experiments", "A/B readouts and decision memos (06)"],
  ["#marketing-reports", "Daily funnel and revenue report (07)"],
  ["#performance", "Daily channel report with verdicts (08)"],
  ["#automation-alerts", "Workflow failures (00) and backup summaries (09)"],
];

const SHEET_TABS = [
  ["lifecycle_log", "01", "Every email: segment, offer, language, QA status and issues"],
  ["app_reviews", "02", "Every review with its AI labels; the weekly digest reads from here"],
  ["testimonial_bank", "02", "Quotable 5-star reviews, with permission and usage columns"],
  ["competitor_changes", "03", "History of competitor pricing and messaging changes"],
  ["insight_log", "04", "Every insight, with a 👍/👎 feedback column to improve prompts"],
  ["content_queue", "05", "Full drafts, scores, attempts and review status"],
  ["experiment_log", "06", "Decisions, stats, learnings and next hypotheses"],
  ["kpi_history", "07", "Daily KPI history, including whether the number guard passed"],
  ["channel_daily", "08", "Campaign-level marketing data mart"],
];

const MAINTAINED = [
  { title: "Alerts on any failure", desc: "through the shared error workflow." },
  { title: "Idempotent:", desc: "no duplicate emails; reviews and pages are only processed once." },
  { title: "Retries", desc: "on every AI step, and continue-on-fail on external data sources." },
  { title: "Versioned in Git", desc: "through the nightly backup workflow." },
  { title: "Documented:", desc: "a sticky note in every workflow explains the problem, the flow and the demo." },
  { title: "Privacy-minded:", desc: "credentials stay in n8n's store, and minimal personal data is sent to the AI." },
];

const LEARNINGS = [
  "The hard part of AI automation is consistency on run 500, not the first demo. Deterministic gates, enums and number guards matter more than prompt wording.",
  "Testing on real data finds real problems. The live review run showed one market crowding out the others and too many separate Slack alerts. Both are now fixed: an even split and one grouped message.",
  "Not every branch needs an LLM. Using templates where the answer is already known is cheaper and always right.",
  "Next steps: cohort-based trial-to-paid, feeding the experiment log into hypothesis generation, and Google Play reviews.",
];

const STACK = [
  "n8n",
  "OpenAI (gpt-4o-mini)",
  "AI Agents + tools",
  "Slack",
  "Google Sheets",
  "PostgreSQL",
  "GitHub API",
  "Google Ads API",
  "Meta API",
  "GA4 API",
  "Apple Search Ads API",
  "JavaScript",
];

const cardClass =
  "rounded-3xl border border-gray-200 dark:border-white/10 bg-white/80 dark:bg-white/5 p-6 shadow-soft dark:shadow-none backdrop-blur-lg";
const sectionHeadingClass =
  "text-sm font-semibold uppercase tracking-[0.12em] text-light-text-secondary dark:text-dark-text-secondary mb-5 pb-3 border-b border-gray-200 dark:border-white/10";
const innerCardClass =
  "rounded-2xl border border-gray-200 dark:border-white/10 bg-light-bg-secondary/70 dark:bg-black/20";
const codeClass = "font-mono text-xs px-1.5 py-0.5 rounded bg-white/60 dark:bg-black/30";

function Screenshot({ src, caption, onOpen }) {
  return (
    <figure className={`overflow-hidden ${innerCardClass}`}>
      <button
        type="button"
        onClick={() => onOpen(src)}
        className="block w-full text-left cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-light-accent/40 dark:focus:ring-dark-accent/40"
        aria-label={`View ${caption} fullscreen`}
      >
        <img
          src={src}
          alt={caption}
          loading="lazy"
          className="w-full h-auto bg-white hover:opacity-90 transition-opacity"
        />
      </button>
      <figcaption className="px-3 py-2 text-xs text-light-text-secondary dark:text-dark-text-secondary">
        {caption}
      </figcaption>
    </figure>
  );
}

export default function ProjectMarketingAutomation() {
  const [previewSrc, setPreviewSrc] = useState(null);

  return (
    <ProjectPageShell
      breadcrumbTitle="AI Marketing Automation System"
      eyebrow="n8n · AI Agents · Marketing Ops"
      title="AI Marketing Automation System"
      titleHighlight="for a freemium SaaS"
      description="Ten n8n workflows that take the repetitive work off a SaaS marketing team: lifecycle emails, App Store review analysis, competitor watch, three AI agents and two automated reports. Each one is built on one rule: code decides and calculates, AI writes, and every AI output is checked before it leaves n8n."
      badges={BADGES}
    >
      {/* Context */}
      <div
        className="mt-10 rounded-3xl border border-purple-200 dark:border-purple-500/30 bg-purple-50/70 dark:bg-purple-500/10 p-6"
        data-aos="fade-up"
      >
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-purple-600 dark:text-purple-300 shrink-0 mt-0.5" />
          <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
            <strong className="text-purple-700 dark:text-purple-300">Context:</strong> an independent project I
            built to prepare for an AI Automation Specialist interview with a SaaS invoicing company&apos;s
            marketing team (October 2026). It uses public information and sample data. The only real data is
            public App Store reviews. It isn&apos;t affiliated with or endorsed by that company, and no customer
            data was used.
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" data-aos="fade-up">
        {METRICS.map((metric, idx) => (
          <div
            key={metric.label}
            data-aos="fade-up"
            data-aos-delay={idx * 80}
            className="relative overflow-hidden rounded-2xl border border-gray-200 dark:border-white/10 bg-white/80 dark:bg-white/5 backdrop-blur-lg px-5 py-4 shadow-soft dark:shadow-none"
          >
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${metricAccentClasses[metric.accent]}`} />
            <div className="text-3xl font-bold text-light-text dark:text-dark-text font-poppins">
              {metric.value}
            </div>
            <div className="mt-2 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-snug">
              {metric.label}
            </div>
          </div>
        ))}
      </div>

      {/* Problem */}
      <div
        className="mt-10 rounded-3xl border border-red-200 dark:border-red-500/30 bg-red-50/70 dark:bg-red-500/10 p-6"
        data-aos="fade-up"
      >
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-red-700 dark:text-red-300 mb-3">
          Problem
        </h2>
        <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed mb-4">
          A freemium SaaS marketing team carries a lot of manual, repeated work. I started from the work, not
          the tool, and listed the tasks first:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">
                <th className="py-2 pr-3 font-semibold">Manual task today</th>
                <th className="py-2 pr-3 font-semibold">How often</th>
                <th className="py-2 pr-3 font-semibold">What it costs</th>
                <th className="py-2 font-semibold">Workflow that replaces it</th>
              </tr>
            </thead>
            <tbody>
              {PROBLEMS.map((row) => (
                <tr key={row.task} className="border-t border-red-200/70 dark:border-red-500/20 align-top">
                  <td className="py-2 pr-3 text-light-text dark:text-dark-text">{row.task}</td>
                  <td className="py-2 pr-3 text-light-text-secondary dark:text-dark-text-secondary whitespace-nowrap">{row.freq}</td>
                  <td className="py-2 pr-3 text-light-text-secondary dark:text-dark-text-secondary">{row.cost}</td>
                  <td className="py-2 font-medium text-light-text dark:text-dark-text">{row.fix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Architecture */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <h2 className={sectionHeadingClass}>Architecture: one system, three layers</h2>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] gap-3 items-stretch">
          {LAYERS.map((layer, index) => (
            <div key={layer.label} className="contents">
              <div
                className={`${innerCardClass} p-4 ${
                  index === 1 ? "border-2 !border-light-accent dark:!border-dark-accent" : ""
                }`}
              >
                <div className="text-xl">{layer.icon}</div>
                <div className="mt-1 text-sm font-semibold text-light-text dark:text-dark-text">{layer.label}</div>
                <p className="mt-1 text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                  {layer.desc}
                </p>
              </div>
              {index < LAYERS.length - 1 && (
                <span className="self-center justify-self-center text-light-accent dark:text-dark-accent text-2xl rotate-90 md:rotate-0">
                  →
                </span>
              )}
            </div>
          ))}
        </div>

        <h3 className="mt-6 mb-3 text-sm font-semibold text-light-text dark:text-dark-text">
          Five rules every AI step follows
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {RULES.map((rule) => (
            <div key={rule.title} className={`${innerCardClass} p-4 text-sm`}>
              <strong className="text-light-text dark:text-dark-text">{rule.title}</strong>{" "}
              <span className="text-light-text-secondary dark:text-dark-text-secondary">{rule.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Workflows */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <div className="mb-5 flex items-center gap-2 text-light-text dark:text-dark-text">
          <Star className="h-5 w-5 text-yellow-500 dark:text-yellow-300" />
          <span className="font-semibold">The Workflows</span>
          <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
            (click a screenshot to enlarge)
          </span>
        </div>
        <div className="space-y-4">
          {WORKFLOWS.map((wf) => (
            <div
              key={wf.num}
              data-aos="fade-up"
              className={`${innerCardClass} p-4 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5 items-start`}
            >
              <div>
                <h3 className="font-semibold text-light-text dark:text-dark-text">
                  <span className="inline-block mr-2 rounded-lg px-2 py-0.5 text-xs font-semibold text-white bg-gradient-to-r from-light-accent to-pink-500 dark:from-dark-accent dark:to-pink-400">
                    {wf.num}
                  </span>
                  {wf.title}
                  {wf.realData && (
                    <span className="ml-2 align-middle rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white">
                      REAL DATA
                    </span>
                  )}
                </h3>
                <p className="mt-1 text-xs text-light-text-secondary dark:text-dark-text-secondary">{wf.sub}</p>
                <ul className="mt-3 list-disc pl-5 space-y-1 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                  {wf.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {wf.note && (
                  <p className="mt-3 text-sm text-light-text dark:text-dark-text leading-relaxed">{wf.note}</p>
                )}
                {wf.extra && (
                  <div className="mt-3">
                    <Screenshot src={wf.extra.img} caption={wf.extra.caption} onOpen={setPreviewSrc} />
                  </div>
                )}
              </div>
              <Screenshot src={wf.img} caption={wf.caption} onOpen={setPreviewSrc} />
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {SUPPORT_WORKFLOWS.map((wf) => (
            <div key={wf.num} className={`${innerCardClass} p-4`}>
              <h3 className="font-semibold text-light-text dark:text-dark-text">
                <span className="inline-block mr-2 rounded-lg px-2 py-0.5 text-xs font-semibold text-white bg-gradient-to-r from-light-accent to-pink-500 dark:from-dark-accent dark:to-pink-400">
                  {wf.num}
                </span>
                {wf.title}
              </h3>
              <p className="mt-2 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                {wf.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Slack workspace */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <h2 className={sectionHeadingClass}>The Slack Workspace</h2>
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5 items-start">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">
                  <th className="py-2 pr-3 font-semibold">Channel</th>
                  <th className="py-2 font-semibold">What lands there</th>
                </tr>
              </thead>
              <tbody>
                {SLACK_CHANNELS.map(([channel, desc]) => (
                  <tr key={channel} className="border-t border-gray-200 dark:border-white/10 align-top">
                    <td className="py-2 pr-3 whitespace-nowrap">
                      <code className={codeClass}>{channel}</code>
                    </td>
                    <td className="py-2 text-light-text-secondary dark:text-dark-text-secondary">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Screenshot
            src="/marketing-automation-slack-channels.jpg"
            caption="Test Slack workspace"
            onOpen={setPreviewSrc}
          />
        </div>
      </div>

      {/* Google Sheet */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <h2 className={sectionHeadingClass}>The Google Sheet</h2>
        <p className="mb-4 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
          One shared spreadsheet acts as the log, queue and lightweight data mart, so marketers can see and rate
          every output.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary">
                <th className="py-2 pr-3 font-semibold">Tab</th>
                <th className="py-2 pr-3 font-semibold">Written by</th>
                <th className="py-2 font-semibold">Used for</th>
              </tr>
            </thead>
            <tbody>
              {SHEET_TABS.map(([tab, by, use]) => (
                <tr key={tab} className="border-t border-gray-200 dark:border-white/10 align-top">
                  <td className="py-2 pr-3 whitespace-nowrap">
                    <code className={codeClass}>{tab}</code>
                  </td>
                  <td className="py-2 pr-3 text-light-text-secondary dark:text-dark-text-secondary">{by}</td>
                  <td className="py-2 text-light-text-secondary dark:text-dark-text-secondary">{use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Built to be maintained */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <div className="mb-5 flex items-center gap-2 text-light-text dark:text-dark-text">
          <Wrench className="h-5 w-5 text-light-accent dark:text-dark-accent" />
          <span className="font-semibold">Built to Be Maintained</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {MAINTAINED.map((item, idx) => (
            <div
              key={item.title}
              data-aos="fade-up"
              data-aos-delay={idx * 60}
              className={`${innerCardClass} p-4 text-sm`}
            >
              <strong className="text-light-text dark:text-dark-text">{item.title}</strong>{" "}
              <span className="text-light-text-secondary dark:text-dark-text-secondary">{item.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* What I learned */}
      <div
        className="mt-10 rounded-3xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/70 dark:bg-blue-500/10 p-6"
        data-aos="fade-up"
      >
        <div className="mb-4 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-blue-700 dark:text-blue-300" />
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300">
            What I Learned
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {LEARNINGS.map((item) => (
            <p
              key={item}
              className="rounded-2xl bg-white/60 dark:bg-black/20 p-4 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed"
            >
              {item}
            </p>
          ))}
        </div>
      </div>

      {/* Tech Stack */}
      <div className="mt-10" data-aos="fade-up">
        <div className="flex items-center gap-2 text-sm font-semibold text-light-text dark:text-dark-text mb-4">
          <Code2 className="h-5 w-5" /> Tech Stack
        </div>
        <div className="flex flex-wrap gap-2">
          {STACK.map((item) => (
            <span
              key={item}
              className="inline-flex items-center rounded-xl bg-white/80 dark:bg-white/5 px-3 py-2 text-sm border border-gray-200 dark:border-white/10 text-light-text dark:text-dark-text-secondary shadow-soft dark:shadow-none"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      <Modal
        open={Boolean(previewSrc)}
        onClose={() => setPreviewSrc(null)}
        aria-labelledby="evidence-preview-title"
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 300,
          sx: {
            backgroundColor: "rgba(0, 0, 0, 0.9)",
            backdropFilter: "blur(5px)",
          },
        }}
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: 0,
          padding: 0,
        }}
      >
        <div className="relative m-0 p-0 outline-none max-w-[90vw] max-h-[90vh]">
          <IconButton
            onClick={() => setPreviewSrc(null)}
            size="large"
            aria-label="Close preview"
            sx={{
              position: "absolute",
              right: 16,
              top: 16,
              color: "white",
              bgcolor: "rgba(0,0,0,0.6)",
              zIndex: 1,
              "&:hover": {
                bgcolor: "rgba(0,0,0,0.8)",
                transform: "scale(1.1)",
              },
            }}
          >
            <CloseIcon sx={{ fontSize: 24 }} />
          </IconButton>
          {previewSrc ? (
            <img
              id="evidence-preview-title"
              src={previewSrc}
              alt="Workflow screenshot full view"
              className="block max-w-full max-h-[90vh] mx-auto object-contain"
            />
          ) : null}
        </div>
      </Modal>
    </ProjectPageShell>
  );
}
