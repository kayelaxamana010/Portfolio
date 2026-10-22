import { useState } from "react";
import { Modal, IconButton, Backdrop } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Code2, Info, Star, ShieldCheck, Lightbulb } from "lucide-react";
import ProjectPageShell, { metricAccentClasses } from "../components/ProjectPageShell";

const METRICS = [
  { value: "2", label: "n8n workflows: the main pipeline and a failure-alert handler", accent: "purple" },
  { value: "4", label: "AI steps, each on the model sized for its job", accent: "blue" },
  { value: "6", label: "Risks, each with an automatic safeguard", accent: "amber" },
  { value: "3 / 3", label: "Live dictations drafted, approved in Slack and saved to Gmail", accent: "green" },
  { value: "0", label: "Emails sent without a human click", accent: "pink" },
];

const BADGES = [
  { label: "n8n", tone: "pink" },
  { label: "Claude Sonnet 5.5", tone: "amber" },
  { label: "Claude Haiku 5.5", tone: "amber" },
  { label: "OpenAI Whisper", tone: "green" },
  { label: "Slack (human-in-the-loop)", tone: "purple" },
  { label: "Gmail API", tone: "blue" },
];

const PROBLEMS = [
  { task: "Listens to the dictation and writes the email", risk: "Takes 10–15 minutes per note", fix: "Whisper + Claude produce a draft in about a minute" },
  { task: "Matches the executive's tone", risk: "Drafts sound generic, so they get rewritten", fix: "A written style profile plus his three real emails as examples" },
  { task: "Gets names, dates and numbers right", risk: "A misspelled name or a wrong day in an email with the exec's name on it", fix: "Code checks every name, number and day against the transcript" },
  { task: "Doesn't fill gaps with guesses", risk: "An invented link or a promise he never made", fix: "Visible [CONFIRM: …] placeholders and a separate fact-check pass" },
  { task: "Gets sign-off before sending", risk: "An email goes out that he never saw", fix: "Slack Approve / Discard. Approved drafts land in Gmail Drafts, never sent" },
];

const FLOW = [
  { n: "1", title: "Receive", desc: "An upload form or a phone shortcut (webhook) accepts the recording." },
  { n: "2", title: "Transcribe & dedupe", desc: "Whisper turns speech into text. A fingerprint check skips notes already handled." },
  { n: "3", title: "Draft & check", desc: "Haiku extracts facts, Sonnet writes, Haiku fact-checks, then code runs safety checks." },
  { n: "4", title: "Human review ✋", desc: "A Slack DM shows the full draft and any warnings. Approve or Discard.", human: true },
  { n: "5", title: "Save & log", desc: "Approved drafts go to Gmail Drafts. Every run is logged in a data table." },
];

const MODELS = [
  { step: "Transcribe", model: "OpenAI Whisper", why: "Purpose-built for speech-to-text and inexpensive." },
  { step: "1 · Extract details", model: "Claude Haiku 5.5", why: "Pulling names, dates and exact promises into fixed JSON is a filing job. A small, fast, cheap model does it well." },
  { step: "2 · Draft email", model: "Claude Sonnet 5.5", why: "This is the part with the executive's name on it, so quality matters most. It runs once per email." },
  { step: "3 · Fact-check", model: "Claude Haiku 5.5", why: "A narrow comparison of draft against transcript. A separate step from the writer, so the model isn't grading its own homework." },
];

const STAGES = [
  {
    num: "01",
    title: "Receive the voice note",
    points: [
      "Two entry points: an n8n Form Trigger for uploads, and a Webhook for a phone shortcut.",
      "A code step normalizes both into one shape (file, filename, source), so everything downstream is shared.",
    ],
    img: "/voice-note-02-stage1-receive.png",
    caption: "Stage 1: form trigger, webhook and Prepare Voice Note",
  },
  {
    num: "02",
    title: "Transcribe & skip duplicates",
    points: [
      "Whisper transcribes the recording.",
      "A code step hashes the normalized transcript into a fingerprint, and the log table is checked before any AI runs.",
      "If the note was already handled, the workflow stops and DMs: \"I skipped it so you don't get a second draft.\"",
    ],
    img: "/voice-note-03-stage2-transcribe-dedupe.png",
    caption: "Stage 2: Whisper, fingerprint, lookup and duplicate branch",
  },
  {
    num: "03",
    title: "AI drafting with safety checks",
    points: [
      "Extract (Haiku): facts only, as JSON: recipients, exact names, dates, and his commitments in his own words.",
      "Validate: malformed or cut-off JSON stops the run before any drafting.",
      "Draft (Sonnet): hard rules, then the style profile, then his three real emails as examples. It may only use the extracted facts.",
      "Fact-check (Haiku): lists any claim the transcript doesn't support.",
      "Safety checks (code): every capitalized word in the draft must trace back to the voice note; any number, day or month not in the transcript is flagged; promise phrases he never said (\"I'll send…\", \"attached\") are flagged.",
    ],
    img: "/voice-note-04-stage3-ai-drafting.png",
    caption: "Stage 3: extract, validate, draft, fact-check, safety checks, log",
  },
  {
    num: "04",
    title: "The executive reviews in Slack",
    human: true,
    points: [
      "A Slack send-and-wait DM shows the full draft plus a short \"needs your input\" list built from every safeguard.",
      "Approve saves it to Gmail Drafts. Discard logs it and does nothing else.",
      "No answer in 24 hours means nothing happens. The default is always \"don't send.\"",
    ],
    img: "/voice-note-05-stage4-connor-reviews.png",
    caption: "Stage 4: Slack review node and Approved? branch",
  },
  {
    num: "05",
    title: "Save to Gmail & log",
    points: [
      "Approved drafts are created in Gmail Drafts, where the executive can tweak them and press Send.",
      "If Gmail fails, the approved text is sent to Slack instead, so the work is never lost.",
      "Every status change is written to the log table.",
    ],
    img: "/voice-note-06-stage5-gmail-and-log.png",
    caption: "Stage 5: Gmail draft node with success and failure logging",
  },
];

const LOG_COLUMNS = [
  ["fingerprint", "Hash of the transcript, used for the duplicate check"],
  ["source_file", "The uploaded recording's name"],
  ["status", "drafting → awaiting_review → saved_to_gmail_drafts, or discarded_by_connor / approved_but_gmail_failed / failed"],
  ["recipient_names · subject · draft_body", "What the AI produced"],
  ["flags · flag_count", "Warnings shown in the Slack review"],
  ["transcript · execution_id", "The source of truth, plus a link back to the n8n run"],
];

const RISKS = [
  { risk: "Wrong or misspelled name", check: "Every name the AI found must appear in the transcript word for word, and every capitalized word in the draft must trace back to it", where: "Warning list in Slack" },
  { risk: "A promise he never made", check: "Exact commitments are extracted; code flags promise phrases he didn't say; the fact-checker lists unsupported claims", where: "Warning list in Slack" },
  { risk: "Invented links, dates or numbers", check: "The writer must leave a [CONFIRM: …] placeholder; code flags any number or day not in the note", where: "Inline in the draft" },
  { risk: "Duplicate email", check: "Transcript fingerprint checked against the log before any AI runs", where: "Slack notice, no second draft" },
  { risk: "Broken AI output", check: "Extraction JSON is validated; malformed or cut-off output stops the run", where: "Failure alert, nothing drafted" },
  { risk: "Service outage", check: "Retries on every AI and Gmail call, then a failure alert; Gmail failure falls back to Slack", where: "#automation-alerts-mv + DM" },
];

const RESULTS = [
  { run: "#42", dictation: "1", result: "Failed safely", ok: false, proved: "The model rejected a temperature setting. The alert fired, the log row was marked failed, nothing was drafted." },
  { run: "#44", dictation: "1", result: "Failed safely", ok: false, proved: "Thinking tokens cut the JSON short. Validate Extraction caught it. Token limits were raised." },
  { run: "#46", dictation: "1", result: "Draft → Slack", ok: true, proved: "Missing link became a [CONFIRM] placeholder. Low-value flags led to a warning-noise fix." },
  { run: "#47", dictation: "2", result: "Draft → Slack", ok: true, proved: "0 flags. Approved and saved to Gmail Drafts." },
  { run: "#48", dictation: "3", result: "Draft → Slack", ok: true, proved: "A real catch: the writer turned \"maybe mention custom automations\" into \"he's mentioned…\". The fact-checker flagged it before review." },
  { run: "#49", dictation: "1 again", result: "Skipped", ok: true, proved: "The duplicate check found the earlier draft. No second email." },
];

const LIMITS = [
  { title: "Drafts, not auto-send.", desc: "One extra click buys a final human look." },
  { title: "Names are only as good as the transcript.", desc: "Two transcribers heard \"Matic\" and \"Maddick\" for the same surname. Checks confirm the draft matches the transcript, not that the transcript is right." },
  { title: "Some warnings are false alarms", desc: "(\"connect you two\" read as a number). Tuned to stay short, because ignored warnings are worse than none." },
];

const NEXT_STEPS = [
  "Contact / CRM lookup to confirm spellings and fill in addresses.",
  "Reply inside the original Gmail thread.",
  "A \"Request changes\" button that regenerates the draft.",
  "Learn from edits: compare approved drafts to what was actually sent.",
  "Cost and accuracy dashboard from the log table.",
];

const LESSONS = [
  { title: "Do it by hand first", desc: "Writing the emails manually produced the style profile that made the AI sound right." },
  { title: "Split writing from facts", desc: "One model finds facts, another writes, a third checks. Code verifies all of it." },
  { title: "Design the failure path", desc: "Both early failures were caught by safeguards I built before I needed them." },
];

const STACK = [
  "n8n",
  "Claude Sonnet 5.5",
  "Claude Haiku 5.5",
  "OpenAI Whisper",
  "Slack (send-and-wait)",
  "Gmail API",
  "n8n Data Tables",
  "n8n Workflow SDK",
  "JavaScript",
];

const cardClass =
  "rounded-3xl border border-gray-200 dark:border-white/10 bg-white/80 dark:bg-white/5 p-6 shadow-soft dark:shadow-none backdrop-blur-lg";
const sectionHeadingClass =
  "text-sm font-semibold uppercase tracking-[0.12em] text-light-text-secondary dark:text-dark-text-secondary mb-5 pb-3 border-b border-gray-200 dark:border-white/10";
const innerCardClass =
  "rounded-2xl border border-gray-200 dark:border-white/10 bg-light-bg-secondary/70 dark:bg-black/20";
const codeClass = "font-mono text-xs px-1.5 py-0.5 rounded bg-white/60 dark:bg-black/30";
const confirmClass = "font-mono text-xs px-1 rounded bg-pink-500/20 text-pink-700 dark:text-pink-300";
const thClass = "py-2 pr-3 font-semibold";
const theadRowClass = "text-xs uppercase tracking-wider text-light-text-secondary dark:text-dark-text-secondary";
const rowClass = "border-t border-gray-200 dark:border-white/10 align-top";
const mutedCell = "py-2 pr-3 text-light-text-secondary dark:text-dark-text-secondary";
const numBadgeClass =
  "inline-block mr-2 rounded-lg px-2 py-0.5 text-xs font-semibold text-white bg-gradient-to-r from-light-accent to-pink-500 dark:from-dark-accent dark:to-pink-400";

// Wraps any [CONFIRM: …] placeholder in a highlight so it reads like the real draft.
function withConfirm(text) {
  return text.split(/(\[CONFIRM[^\]]*\])/g).map((part, i) =>
    part.startsWith("[CONFIRM") ? (
      <span key={i} className={confirmClass}>
        {part}
      </span>
    ) : (
      part
    )
  );
}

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
          className="w-full h-auto bg-[#1a1a1a] hover:opacity-90 transition-opacity"
        />
      </button>
      <figcaption className="px-3 py-2 text-xs text-light-text-secondary dark:text-dark-text-secondary">
        {caption}
      </figcaption>
    </figure>
  );
}

function SlackMessage({ avatar, avatarClass, name, children }) {
  return (
    <div className="flex gap-3 py-3 border-b last:border-b-0 border-gray-200 dark:border-white/10">
      <div
        className={`h-9 w-9 shrink-0 rounded-lg grid place-items-center text-xs font-bold text-white ${avatarClass}`}
      >
        {avatar}
      </div>
      <div className="text-sm">
        <div className="font-semibold text-light-text dark:text-dark-text">
          {name}{" "}
          <span className="ml-1 text-[10px] font-normal text-light-text-secondary dark:text-dark-text-secondary">
            APP
          </span>
        </div>
        <div className="text-light-text-secondary dark:text-dark-text-secondary">{children}</div>
      </div>
    </div>
  );
}

export default function ProjectVoiceNoteEmail() {
  const [previewSrc, setPreviewSrc] = useState(null);

  return (
    <ProjectPageShell
      breadcrumbTitle="Voice Note → Email Draft"
      eyebrow="n8n · Claude · Executive Assistant Automation"
      title="Voice Note → Email Draft,"
      titleHighlight="in the executive's own voice"
      description="An executive records a quick voice note. About a minute later, a ready-to-send email written in their personal style is waiting in a Slack DM. One click on Approve saves it to Gmail Drafts. Three AI steps write and check the email, code verifies every name, number and promise against what was said, and nothing is ever sent without the executive."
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
            <strong className="text-purple-700 dark:text-purple-300">Context:</strong> built as a take-home
            assignment for an AI Automation Engineer role with a client (October 2026). The brief: turn an
            executive&apos;s (&quot;Connor&quot;) voice dictations into emails that sound like him, using three
            sample dictations and three reference emails. All data comes from the assignment materials. It
            isn&apos;t affiliated with or endorsed by the client.
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4" data-aos="fade-up">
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
          Busy executives think in voice notes, but email takes a keyboard. An assistant who turns dictation
          into polished email has to do four things at once: get the facts exactly right, sound like the boss,
          never promise something the boss didn&apos;t say, and never send without sign-off. I treated the
          automation like an executive assistant, not a text generator.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className={theadRowClass}>
                <th className={thClass}>What an EA does by hand</th>
                <th className={thClass}>What goes wrong when it&apos;s rushed</th>
                <th className="py-2 font-semibold">How the workflow handles it</th>
              </tr>
            </thead>
            <tbody>
              {PROBLEMS.map((row) => (
                <tr key={row.task} className="border-t border-red-200/70 dark:border-red-500/20 align-top">
                  <td className="py-2 pr-3 text-light-text dark:text-dark-text">{row.task}</td>
                  <td className={mutedCell}>{row.risk}</td>
                  <td className="py-2 font-medium text-light-text dark:text-dark-text">{withConfirm(row.fix)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* How it works */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <h2 className={sectionHeadingClass}>How It Works: Five Stages</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {FLOW.map((step, idx) => (
            <div
              key={step.n}
              data-aos="fade-up"
              data-aos-delay={idx * 60}
              className={`${innerCardClass} p-4 ${step.human ? "border-2 !border-pink-400 dark:!border-pink-400/70" : ""}`}
            >
              <span className="inline-grid place-items-center h-7 w-7 rounded-full text-xs font-semibold text-white bg-gradient-to-br from-light-accent to-pink-500 dark:from-dark-accent dark:to-pink-400">
                {step.n}
              </span>
              <h3 className="mt-2 text-sm font-semibold text-light-text dark:text-dark-text">{step.title}</h3>
              <p className="mt-1 text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-5">
          <Screenshot
            src="/voice-note-01-canvas-only.png"
            caption="The main workflow on the n8n canvas. Each stage is a labelled group, with a sticky note explaining it for non-technical readers."
            onOpen={setPreviewSrc}
          />
        </div>
      </div>

      {/* Models */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <h2 className={sectionHeadingClass}>The Right Model for Each AI Step</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className={theadRowClass}>
                <th className={thClass}>Step</th>
                <th className={thClass}>Model</th>
                <th className="py-2 font-semibold">Why this one</th>
              </tr>
            </thead>
            <tbody>
              {MODELS.map((row) => (
                <tr key={row.step} className={rowClass}>
                  <td className="py-2 pr-3 text-light-text dark:text-dark-text whitespace-nowrap">{row.step}</td>
                  <td className="py-2 pr-3 font-semibold text-light-text dark:text-dark-text whitespace-nowrap">{row.model}</td>
                  <td className="py-2 text-light-text-secondary dark:text-dark-text-secondary">{row.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stages */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <div className="mb-5 flex items-center gap-2 text-light-text dark:text-dark-text">
          <Star className="h-5 w-5 text-yellow-500 dark:text-yellow-300" />
          <span className="font-semibold">The Build, Stage by Stage</span>
          <span className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
            (click a screenshot to enlarge)
          </span>
        </div>
        <div className="space-y-4">
          {STAGES.map((stage) => (
            <div
              key={stage.num}
              data-aos="fade-up"
              className={`${innerCardClass} p-4 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5 items-start`}
            >
              <div>
                <h3 className="font-semibold text-light-text dark:text-dark-text">
                  <span className={numBadgeClass}>{stage.num}</span>
                  {stage.title}
                  {stage.human && (
                    <span className="ml-2 align-middle rounded-full bg-pink-500 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white">
                      HUMAN CHECKPOINT
                    </span>
                  )}
                </h3>
                <ul className="mt-3 list-disc pl-5 space-y-1 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                  {stage.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              <Screenshot src={stage.img} caption={stage.caption} onOpen={setPreviewSrc} />
            </div>
          ))}
        </div>
      </div>

      {/* Log table */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <h2 className={sectionHeadingClass}>The Log Table: One Row per Voice Note</h2>
        <p className="mb-4 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
          An n8n Data Table, <strong className="text-light-text dark:text-dark-text">Voice Note Email Log</strong>,
          works as the system&apos;s spreadsheet. It powers the duplicate check, holds an audit trail of every
          draft, and lets a failed run be found and retried. Six nodes read from or write to it.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className={theadRowClass}>
                <th className={thClass}>Column</th>
                <th className="py-2 font-semibold">What it holds</th>
              </tr>
            </thead>
            <tbody>
              {LOG_COLUMNS.map(([column, desc]) => (
                <tr key={column} className={rowClass}>
                  <td className="py-2 pr-3">
                    <code className={codeClass}>{column}</code>
                  </td>
                  <td className="py-2 text-light-text-secondary dark:text-dark-text-secondary">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slack */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <h2 className={sectionHeadingClass}>Slack: Where the Human Stays in Control</h2>
        <p className="mb-4 text-xs text-light-text-secondary dark:text-dark-text-secondary">
          Simplified illustration of the messages the workflows post.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={`${innerCardClass} p-4`}>
            <h3 className="text-sm font-semibold text-light-text dark:text-dark-text">Review DM</h3>
            <SlackMessage avatar="n8n" avatarClass="bg-indigo-500" name="Voice Note Assistant">
              New draft from your voice note → <strong>Rachel</strong>
              <br />
              Subject: Re: workflow doc
              <br />
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                All automatic checks passed.
              </span>
              <div className="mt-2 flex gap-2">
                <span className="rounded-md bg-[#007a5a] px-3 py-1 text-xs text-white">Approve</span>
                <span className="rounded-md border border-gray-300 dark:border-white/20 px-3 py-1 text-xs">
                  Discard
                </span>
              </div>
            </SlackMessage>
            <SlackMessage avatar="n8n" avatarClass="bg-indigo-500" name="Voice Note Assistant">
              This voice note was already handled. I skipped it so you don&apos;t get a second draft.
            </SlackMessage>
          </div>
          <div className={`${innerCardClass} p-4`}>
            <h3 className="text-sm font-semibold text-light-text dark:text-dark-text">#automation-alerts-mv</h3>
            <p className="mt-1 text-xs text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
              A separate <strong>Failure Alert</strong> workflow (n8n Error Trigger) runs whenever the main
              workflow fails after its retries:
            </p>
            <SlackMessage avatar="!" avatarClass="bg-rose-600" name="Failure Alert">
              Voice note run failed at <strong>Validate Extraction</strong>. Nothing was drafted or sent. The log
              row is marked <code className={codeClass}>failed</code>; re-upload the note to retry.
            </SlackMessage>
            <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
              It posts to the channel, DMs the executive that nothing went out, and marks the log row as failed.
            </p>
          </div>
        </div>
        <div className="mt-5">
          <Screenshot
            src="/voice-note-08-live-run-rachel-awaiting-review.png"
            caption="A live run paused at the human checkpoint, waiting for Approve or Discard in Slack."
            onOpen={setPreviewSrc}
          />
        </div>
      </div>

      {/* Risks */}
      <div
        className="mt-10 rounded-3xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-500/10 p-6"
        data-aos="fade-up"
      >
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-300">
            Risks and the Automatic Safeguard for Each
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className={theadRowClass}>
                <th className={thClass}>Risk</th>
                <th className={thClass}>Automatic check</th>
                <th className="py-2 font-semibold">Where it shows up</th>
              </tr>
            </thead>
            <tbody>
              {RISKS.map((row) => (
                <tr key={row.risk} className="border-t border-emerald-200/70 dark:border-emerald-500/20 align-top">
                  <td className="py-2 pr-3 font-semibold text-light-text dark:text-dark-text">{row.risk}</td>
                  <td className={mutedCell}>{withConfirm(row.check)}</td>
                  <td className="py-2 text-light-text-secondary dark:text-dark-text-secondary">{row.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Voice matching */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4" data-aos="fade-up">
        <div className={cardClass}>
          <h3 className="text-sm font-semibold text-light-accent dark:text-dark-accent mb-2">
            Style profile first, automation second
          </h3>
          <p className="text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
            Before building anything, I drafted the three emails <strong>by hand</strong> and wrote down the
            patterns I was following: &quot;Hey [Name],&quot; greetings, warm first lines, em dashes, &quot;That
            said,&quot; transitions, 1–3 exclamation points, and always the same sign-off. That profile became
            the drafting prompt, with his three real emails as examples.
          </p>
          <p className="mt-3 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
            <strong className="text-light-text dark:text-dark-text">Key prompt decision:</strong> the AI is
            given a legal way to say &quot;I don&apos;t know.&quot; When he said &quot;you can find it here&quot;
            with no link, the draft said <span className={confirmClass}>[CONFIRM: paste Notion link]</span>{" "}
            instead of inventing a URL.
          </p>
        </div>
        <div className={cardClass}>
          <h3 className="text-sm font-semibold text-light-accent dark:text-dark-accent mb-2">
            A live draft (run #47)
          </h3>
          <pre className="whitespace-pre-wrap rounded-xl border border-gray-200 dark:border-white/10 bg-light-bg-secondary/70 dark:bg-black/30 p-4 font-mono text-xs text-light-text dark:text-dark-text leading-relaxed">
            {withConfirm(`Hey Rachel,

Thanks so much for shooting this my way! You're way ahead of schedule, and that makes my life much easier — so thank you for getting this sent over.

…That said, a few areas stood out where I think we could streamline things quite a bit, especially the handoff between SDRs and AEs.

…are you available any time Thursday or Friday of this week for a quick 30-minute call? [CONFIRM: add time zone if you want to specify one]

Thanks,

Connor`)}
          </pre>
          <p className="mt-2 text-xs text-light-text-secondary dark:text-dark-text-secondary">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">0 flags.</span> Approved in
            Slack and saved to Gmail Drafts.
          </p>
        </div>
      </div>

      {/* Results */}
      <div className={`mt-10 ${cardClass}`} data-aos="fade-up">
        <h2 className={sectionHeadingClass}>Results from Live Testing</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className={theadRowClass}>
                <th className={thClass}>Run</th>
                <th className={thClass}>Dictation</th>
                <th className={thClass}>Result</th>
                <th className="py-2 font-semibold">What it proved</th>
              </tr>
            </thead>
            <tbody>
              {RESULTS.map((row) => (
                <tr key={row.run} className={rowClass}>
                  <td className="py-2 pr-3 font-mono text-light-text dark:text-dark-text">{row.run}</td>
                  <td className={`${mutedCell} whitespace-nowrap`}>{row.dictation}</td>
                  <td
                    className={`py-2 pr-3 font-semibold whitespace-nowrap ${
                      row.ok ? "text-emerald-600 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {row.result}
                  </td>
                  <td className="py-2 text-light-text-secondary dark:text-dark-text-secondary">{row.proved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tradeoffs */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4" data-aos="fade-up">
        <div className={cardClass}>
          <h3 className="text-sm font-semibold text-light-accent dark:text-dark-accent mb-2">Honest limits</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
            {LIMITS.map((item) => (
              <li key={item.title}>
                <strong className="text-light-text dark:text-dark-text">{item.title}</strong> {item.desc}
              </li>
            ))}
          </ul>
        </div>
        <div className={cardClass}>
          <h3 className="text-sm font-semibold text-light-accent dark:text-dark-accent mb-2">For production</h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
            {NEXT_STEPS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Lessons */}
      <div
        className="mt-10 rounded-3xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/70 dark:bg-blue-500/10 p-6"
        data-aos="fade-up"
      >
        <div className="mb-4 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-blue-700 dark:text-blue-300" />
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300">
            What I&apos;d Tell Another Builder
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {LESSONS.map((item) => (
            <div key={item.title} className="rounded-2xl bg-white/60 dark:bg-black/20 p-4">
              <h3 className="text-sm font-semibold text-light-text dark:text-dark-text">{item.title}</h3>
              <p className="mt-1 text-sm text-light-text-secondary dark:text-dark-text-secondary leading-relaxed">
                {item.desc}
              </p>
            </div>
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
