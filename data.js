/* Shared content: used by the home page (main.js) and the detail page (project.js). */

window.PROJECTS = [
  {
    id: "defguard",
    name: "DEFGUARD",
    title: "Defguard MFA Audit",
    full: "Defguard MFA + IP Audit Pipeline",
    meta: "DEVOPS · SECURITY AUTOMATION",
    when: "2026",
    desc: "Serverless daily audit pipeline that classifies VPN authentication events by MFA compliance, geolocation risk and country-change anomalies. It sends automated Slack alerts and feeds a live Google Sheets dashboard.",
    color: "v-dark",
    labels: ["SECURITY", "AWS CDK"],
    tags: ["Python 3.12", "TypeScript", "AWS CDK", "Lambda", "S3", "EventBridge", "Google Sheets"],
    mock: `<span class="c"># defguard-audit · CloudWatch Logs</span>
<span class="n">09:05:01</span> INFO  Auditing activity, lookback 24h
<span class="n">09:05:02</span> INFO  Loaded 87 users from Defguard
<span class="n">09:05:04</span> INFO  Pulled 403 raw activity events
<span class="n">09:05:06</span> <span class="s">OK</span>    compliant: 126  ip_violation: 11
<span class="n">09:05:07</span> <span class="k">WARN</span>  IP-unverifiable users: 3
<span class="n">09:05:09</span> <span class="s">OK</span>    Sheet updated, 12 violations
<span class="n">09:05:10</span> <span class="s">OK</span>    Slack EOD summary posted ✓`,
    notes: [
      ["ROLE", "Sole engineer"],
      ["TEAM", "DevOps platform"],
      ["TYPE", "Security compliance"],
      ["STACK", "AWS · Python · CDK"],
    ],
    problem: "The DevOps platform team needed proof that every VPN login was MFA-protected and coming from an allowed place. They also needed a way to catch the moment a user's country suddenly changed. Doing that by reading raw Defguard events by hand wasn't realistic.",
    metrics: [
      ["584", "events processed per daily run"],
      ["15", "IP violations & MFA alerts surfaced"],
      ["95", "unit tests passing"],
      ["64", "VPN users monitored daily"],
    ],
    pipeline: [
      ["⏰", "EventBridge", "18:00 KST"], ["λ", "Lambda", "Python 3.12"], ["🔍", "Defguard", "REST API"],
      ["🌍", "GeoIP", "Enrichment"], ["🗄", "S3", "JSONL archive"], ["📊", "Sheets", "Apps Script"], ["💬", "Slack", "EOD alert"],
    ],
    features: [
      ["🔐", "MFA compliance classifier", "Per-event classification of TOTP, Email OTP, WebAuthn and proxy methods, parsed from Defguard event text."],
      ["🌍", "IP & country allowlist", "Geolocates client IPs against an office-IP + allowed-country policy. Cloudflare proxy events are correctly excluded."],
      ["🗺️", "Country-change detection", "Per-user state persisted to S3 between runs; alerts when a user's country shifts between runs, which is a sign of compromise."],
      ["⚠️", "IP_UNVERIFIABLE tier", "Flags users with only proxy events and no direct connect event. This is a data gap from older Defguard clients."],
      ["📊", "Live Sheets dashboard", "Lambda posts enriched data to an Apps Script webhook; User State, Violations and Daily Summary tabs upsert by date."],
      ["🏗️", "Full IaC with AWS CDK", "Lambda, S3, EventBridge Scheduler, Secrets Manager and IAM in TypeScript CDK, with least-privilege grants."],
    ],
    decisions: [],
    gallery: [],
    stack: ["Python 3.12", "TypeScript", "AWS CDK", "AWS Lambda", "Amazon S3", "EventBridge Scheduler", "Secrets Manager", "CloudWatch Logs", "Google Sheets API", "Apps Script", "Defguard REST API", "freeipapi.com", "Slack Webhooks", "pytest", "PowerShell"],
    role: "Sole engineer, covering architecture, implementation, testing, IaC and operations. Built iteratively over several weeks as part of the DevOps platform team's security compliance initiative; design decisions and incident response were documented and reviewed with my lead.",
  },
  {
    id: "domain-monitor",
    name: "DOMAINS",
    title: "Domain Monitor",
    full: "Domain Monitoring Automation",
    meta: "MONITORING · 64 DOMAINS",
    when: "JUN 2026",
    desc: "End-to-end domain expiry monitoring for 64 domains across multiple registrars. It replaced an unreliable internal tool with Google Sheets, WhoisXML API and Grafana.",
    color: "v-yellow",
    labels: ["MONITORING", "APPS SCRIPT"],
    tags: ["WhoisXML API", "Apps Script", "Google Sheets", "Grafana", "Slack"],
    mock: `<span class="c">// DomainMonitor_v4.gs</span>
<span class="k">const</span> domains = <span class="n">64</span>;
<span class="k">for</span> (d <span class="k">of</span> registrars) {
  days = whois(d).<span class="s">expiresIn</span>;
  <span class="k">if</span> (days &lt; <span class="n">30</span>) slack(<span class="s">"⚠ renew "</span> + d);
}
<span class="c">// ✓ synced 09:00 KST · 7 Grafana panels</span>`,
    notes: [
      ["ROLE", "DevOps Engineer"],
      ["TIMELINE", "June 2026"],
      ["DOMAINS", "64 · 4+ registrars"],
      ["NEW INFRA", "None needed"],
    ],
    problem: "There was no reliable way to track domain expiries across 4+ registrars and mixed TLDs. The internal monitoring tool returned 502 errors, was unreachable from automation, had no alerting and no REST API. An audit revealed 33 domains had already expired silently.",
    metrics: [
      ["64", "domains monitored with daily sync"],
      ["33", "expired domains identified & flagged"],
      ["7", "Grafana panels (KPI cards + tables)"],
      ["0", "new infrastructure provisioned"],
    ],
    pipeline: [
      ["🌐", "WhoisXML API", "Live whois"], ["📜", "Apps Script", "Daily 9 AM KST"], ["📊", "Google Sheets", "Dashboard + raw"],
      ["📈", "Grafana", "Infinity plugin"], ["💬", "Slack", "Critical alerts"],
    ],
    features: [
      ["🔍", "Domain audit", "Catalogued all 64 domains, expiry dates and registrar metadata from the existing spreadsheet."],
      ["📜", "DomainMonitor_v4.gs", "Dual data-source logic, WhoisXML integration, seeded fallbacks and automatic updates when live dates differ."],
      ["📅", "Date normalization", "Cleans ISO/GMT timestamps to YYYY-MM-DD and fixes Korean TLD day-rounding issues."],
      ["🧭", "Sheets menu system", "Sync Now, Quick Refresh, Setup Sheets, Lock Raw Data, daily trigger and Slack alert testing."],
      ["🔒", "Sheet protection", "Programmatically locks the Raw Data tab to the owner account."],
      ["📈", "Grafana dashboard", "Seven panels on the Infinity plugin, reading the published Sheets CSV directly."],
    ],
    decisions: [
      ["Why Google Sheets instead of a database?", "Zero new infrastructure, data already structured, and Grafana Infinity reads the published CSV, so no ETL is needed."],
      ["Why not fix the existing tool?", "Five blockers: internal-only URL, 502s on whois, no REST API, no alerting, no owner. Replacing it was faster."],
      ["Why WhoisXML over free RDAP?", "Free RDAP doesn't reliably return day-level expiry for Korean TLDs (.co.kr, .kr). WhoisXML covers 7,596 TLDs."],
    ],
    gallery: [],
    stack: ["WhoisXML API", "Google Apps Script", "Google Sheets", "Grafana", "Grafana Infinity", "Slack Webhooks", "Notion"],
    role: "DevOps Engineer. I handled the domain audit, Apps Script automation (v1 to v4), Sheets dashboard, Grafana integration, a 7-option solution evaluation report and the operational runbook.",
  },
  {
    id: "ai-performance-eval",
    name: "EVALUATE",
    title: "AI Performance Eval",
    full: "AI-Powered Member Performance Evaluation",
    meta: "N8N · CLAUDE API",
    when: "2026",
    desc: "Output-based scoring using Jira and Slack artifacts. It replaces activity tracking with AI-generated monthly evaluations built on n8n and the Claude API.",
    color: "v-blue",
    labels: ["AI", "N8N"],
    tags: ["n8n", "Claude API", "Jira REST API", "Slack API", "AWS S3"],
    mock: `<span class="c"># monthly_eval.json</span>
{
  <span class="s">"delivery"</span>:       <span class="n">4</span>,
  <span class="s">"complexity"</span>:     <span class="n">5</span>,
  <span class="s">"blockers"</span>:       <span class="n">4</span>,
  <span class="s">"responsiveness"</span>: <span class="n">5</span>,
  <span class="s">"answer_quality"</span>: <span class="n">4</span>
}  <span class="c">→ report.html → S3 → #team</span>`,
    notes: [
      ["ROLE", "System designer"],
      ["SOURCES", "Jira + Slack"],
      ["CADENCE", "1st of each month"],
      ["APPROACH", "Validate, then automate"],
    ],
    problem: "Performance was judged with Hubstaff activity and time logs, which measured presence instead of contribution. A previous Agile-based system failed on management readiness. The new one had to pull signal from tools the team already used, with zero training to read the results.",
    metrics: [
      ["5", "dimensions scored per team member"],
      ["2", "phases: manual prototype → n8n"],
      ["2", "data sources: Jira delivery + Slack support"],
      ["1", "monthly automated pipeline"],
    ],
    pipeline: [
      ["🎫", "Jira", "Closed tickets"], ["💬", "Slack", "Support threads"], ["🧱", "JSON", "Per member"],
      ["🤖", "Claude API", "Evaluation"], ["📄", "HTML report", "→ S3"], ["🔔", "Slack", "Notify"],
    ],
    features: [
      ["🎯", "Output-based scoring", "Evaluates real deliverables and communication quality instead of keystrokes or hours logged."],
      ["📝", "AI qualitative summaries", "Per-person written evaluations that surface patterns a dashboard can't."],
      ["🛡️", "Ticket quality detection", "Flags vague, same-day, orphaned or duplicate tickets before scoring to prevent gaming."],
      ["🔄", "Dynamic context fetching", "The model can pull more Jira and Slack data mid-evaluation."],
      ["👤", "Lead override authority", "AI flags and recommends. Humans make the final call."],
      ["⏰", "Monthly pipeline", "Cron-triggered n8n workflow writes HTML reports to S3 and notifies Slack."],
    ],
    decisions: [
      ["Why n8n over Lambda + EventBridge?", "A self-hosted instance already existed, visual debugging sped up rubric tuning, and native Jira/Slack nodes cut boilerplate."],
      ["Why a manual prototype first?", "Data was crawled by hand to validate the 1 to 5 rubric on real artifacts before investing in automation."],
    ],
    gallery: [],
    stack: ["n8n (self-hosted)", "Claude API", "Jira REST API", "Slack API", "AWS S3", "Static HTML", "n8n Cron"],
    role: "System designer & DevOps engineer. I owned the rubric design, manual prototype validation, n8n workflow automation, Claude API integration and the HTML report pipeline.",
  },
  {
    id: "daily-date-slack-bot",
    name: "DATEBOT",
    title: "Daily Date Bot",
    full: "Daily Date Slack Bot",
    meta: "SERVERLESS · TERRAFORM",
    when: "SEP 2026",
    desc: "Weekday morning bot that posts today's Asia/Manila date to Slack. It runs on an EventBridge-triggered Lambda with Terraform IaC, SSM-secured webhooks and 4 passing unit tests.",
    color: "v-pink",
    labels: ["SERVERLESS", "TERRAFORM"],
    tags: ["AWS Lambda", "EventBridge", "SSM", "Terraform", "Python 3.12", "Slack"],
    img: "/assets/daily-date-slack-message-mockup.png",
    notes: [
      ["ROLE", "Built end-to-end"],
      ["SCHEDULE", "Mon to Fri · 7 AM"],
      ["TIMEZONE", "Asia/Manila"],
      ["TESTS", "4 / 4 passing"],
    ],
    problem: "A bold-italic date message (like *_2026-09-03 Thursday_*) had to be typed by hand every weekday. Slack's scheduler only sends static text, and tying it to one person's account was a risk if ownership changed.",
    metrics: [
      ["4", "unit tests passing"],
      ["5", "weekdays posted automatically"],
      ["0", "manual morning messages"],
      ["7AM", "Asia/Manila post time"],
    ],
    pipeline: [
      ["⏰", "EventBridge", "cron SUN to THU UTC"], ["λ", "Lambda", "Python 3.12"], ["🔐", "SSM", "SecureString"], ["💬", "Slack", "#daily-standup"],
    ],
    features: [
      ["📅", "Slack mrkdwn date", "format_today() builds *_YYYY-MM-DD Weekday_* using zoneinfo Asia/Manila."],
      ["⏰", "Weekday cron trigger", "cron(0 23 ? * SUN-THU *) UTC fires 7:00 AM Mon to Fri Manila time, with no always-on server."],
      ["🔐", "Secrets in SSM", "Webhook URL stored as an SSM SecureString, decrypted at runtime with least-privilege IAM."],
      ["🏗️", "Terraform IaC", "Lambda, EventBridge rule and permissions as code, reusing a shared IAM role."],
      ["🧪", "Unit tests", "Cover format, day padding, webhook payload and RuntimeError on webhook failure."],
      ["👥", "Ownerless automation", "Runs as infrastructure, not under a personal Slack identity."],
    ],
    decisions: [
      ["Why Lambda + Terraform over GitHub Actions?", "The repo already standardized on Lambda + Terraform + EventBridge for Slack bots. Matching conventions beat a new pattern."],
      ["Why SSM instead of env vars?", "No secrets in code or version control. The URL lives only in Parameter Store."],
      ["Why reuse shared infrastructure?", "Reused the shared IAM role and Lambda layer instead of duplicating resources per bot."],
    ],
    gallery: [
      ["/assets/daily-date-slack-message-mockup.png", "Slack message at 7:00 AM"],
      ["/assets/daily-date-code-and-tests-passing.png", "Code + 4/4 tests OK"],
      ["/assets/daily-date-terraform-validate.png", "terraform validate ✓"],
    ],
    stack: ["AWS Lambda", "Amazon EventBridge", "SSM Parameter Store", "Terraform", "Python 3.12", "zoneinfo", "Slack Webhooks", "unittest"],
    role: "Built end to end: the Lambda function, EventBridge schedule, SSM secret wiring, Terraform definitions and unit tests, following the team's existing conventions and PR review process.",
  },
  {
    id: "marketing-automation",
    name: "MARKETING",
    title: "AI Marketing System",
    full: "AI Marketing Automation System",
    meta: "10 WORKFLOWS · AI AGENTS",
    when: "OCT 2026",
    desc: "Ten n8n workflows that automate a SaaS marketing team's lifecycle emails, review analysis, competitor watch, AI agents and reporting. Code decides and calculates, AI writes, and every AI output is checked.",
    color: "v-green",
    labels: ["AI AGENTS", "N8N"],
    tags: ["n8n", "OpenAI", "AI Agents", "Slack", "Google Sheets", "PostgreSQL"],
    img: "/assets/marketing-automation-01-lifecycle.jpg",
    notes: [
      ["CONTEXT", "Interview project"],
      ["WORKFLOWS", "10 in n8n"],
      ["RULE", "Numbers in code, words in AI"],
      ["DATA", "Sample + real reviews"],
    ],
    problem: "A freemium SaaS marketing team carries a lot of manual, repeated work: copy-pasting ad data, pulling MRR into updates, generic upgrade emails, unread app reviews, competitor prices spotted weeks late. I started from the work, not the tool. (Independent project built for an AI Automation Specialist interview, using public info and sample data.)",
    metrics: [
      ["10", "n8n workflows"],
      ["11", "Slack channels, each with one job"],
      ["9", "Sheet tabs as logs, queues & data mart"],
      ["45", "real App Store reviews labelled per run"],
    ],
    pipeline: [
      ["📥", "Data in", "Events · ads · reviews"], ["🧮", "Code", "Numbers & rules"], ["🤖", "AI", "Classify & write"],
      ["✅", "Validate", "JSON + enums"], ["📤", "Action", "Slack · email · Sheets"],
    ],
    features: [
      ["📨", "Lifecycle upgrade nudges", "Rules in code pick the segment and offer; AI writes the email in the user's language, then QA checks it."],
      ["💬", "App review intelligence", "Labels sentiment, themes and churn risk on real public reviews; groups churn alerts into one message."],
      ["🔍", "Competitor pricing watch", "Fingerprints pricing pages; AI runs only when something changed and explains why it matters."],
      ["📊", "Insights agent", "Code sets severity with z-scores; an agent with three tools investigates critical KPI moves."],
      ["📝", "Content agent", "Strategist → Writer → Critic → code gate; nothing publishes without human review."],
      ["🧪", "Experiment readout", "Stats in code (z-test, CI, SRM); AI writes the memo but can't change the decision."],
    ],
    decisions: [
      ["Numbers in code, words in AI.", "The model never calculates a KPI, a p-value or a price."],
      ["Approved facts only.", "Content can only use an approved-claims list; a critic quotes anything else."],
      ["A number guard.", "Any figure the AI writes that isn't in the computed data blocks the summary."],
    ],
    gallery: [
      ["/assets/marketing-automation-01-lifecycle.jpg", "01 · Lifecycle nudges"],
      ["/assets/marketing-automation-02-reviews.jpg", "02 · Review intelligence"],
      ["/assets/marketing-automation-03-competitors.jpg", "03 · Competitor watch"],
      ["/assets/marketing-automation-04-insights.jpg", "04 · Insights agent"],
      ["/assets/marketing-automation-05-content.jpg", "05 · Content agent"],
      ["/assets/marketing-automation-06-experiments.jpg", "06 · Experiments"],
      ["/assets/marketing-automation-07-funnel.jpg", "07 · Funnel report"],
      ["/assets/marketing-automation-08-channels.jpg", "08 · Channel aggregator"],
      ["/assets/marketing-automation-slack-competitor-alert.jpg", "Slack competitor alert (demo)"],
    ],
    stack: ["n8n", "OpenAI gpt-4o-mini", "AI Agents + Tools", "Slack", "Google Sheets", "PostgreSQL", "JavaScript", "GitHub backup"],
    role: "Designed and built all ten workflows end to end, from listing the manual tasks first to the guardrails, logging and nightly n8n → GitHub backup.",
  },
  {
    id: "voice-note-to-email",
    name: "VOICEMAIL",
    title: "Voice Note → Email",
    full: "Voice Note → Email Draft",
    meta: "WHISPER · CLAUDE · SLACK",
    when: "OCT 2026",
    desc: "n8n workflow that turns an executive's voice note into an email in their own voice. Whisper transcribes, Claude extracts, drafts and fact-checks, code verifies every name and number, and nothing is sent without a Slack approval.",
    color: "v-orange",
    labels: ["HUMAN-IN-LOOP", "N8N"],
    tags: ["n8n", "Claude", "Whisper", "Slack", "Gmail API", "Data Tables"],
    img: "/assets/voice-note-04-stage3-ai-drafting.png",
    notes: [
      ["CONTEXT", "Take-home assignment"],
      ["AI STEPS", "4, each sized to its job"],
      ["SAFEGUARDS", "6 risks covered"],
      ["AUTO-SENT", "Never"],
    ],
    problem: "Busy executives think in voice notes, but email takes a keyboard. An assistant turning dictation into email has to get facts exactly right, sound like the boss, never promise something they didn't say, and never send without sign-off. I treated the automation like an executive assistant, not a text generator.",
    metrics: [
      ["4", "AI steps, each on the right-sized model"],
      ["6", "risks, each with a safeguard"],
      ["3/3", "live dictations approved & saved"],
      ["0", "emails sent without a human click"],
    ],
    pipeline: [
      ["🎙️", "Receive", "Form / webhook"], ["📝", "Whisper", "Transcribe + dedupe"], ["🤖", "Claude", "Extract · draft · check"],
      ["✋", "Slack", "Approve / discard"], ["📨", "Gmail", "Drafts + log"],
    ],
    features: [
      ["🔁", "Duplicate check first", "A transcript fingerprint is checked against the log before any AI runs."],
      ["🧠", "Right model per step", "Haiku extracts facts, Sonnet drafts in the exec's style, Haiku fact-checks."],
      ["🔎", "Code safety checks", "Every name, number and day must trace back to the voice note; invented promises are flagged."],
      ["❓", "[CONFIRM] placeholders", "Missing links or details become visible placeholders instead of guesses."],
      ["✋", "Human checkpoint", "A Slack DM shows the draft and warnings. No answer in 24 h means nothing happens."],
      ["🛟", "Designed failure path", "Retries, failure alerts, and a Slack fallback if Gmail fails, so work is never lost."],
    ],
    decisions: [
      ["Do it by hand first.", "Writing the emails manually produced the style profile that made the AI sound right."],
      ["Split writing from facts.", "One model finds facts, another writes, a third checks. Code verifies all of it."],
      ["Design the failure path.", "Both early failures were caught by safeguards built before they were needed."],
    ],
    gallery: [
      ["/assets/voice-note-01-canvas-only.png", "The full n8n canvas"],
      ["/assets/voice-note-02-stage1-receive.png", "Stage 1 · Receive"],
      ["/assets/voice-note-03-stage2-transcribe-dedupe.png", "Stage 2 · Transcribe & dedupe"],
      ["/assets/voice-note-04-stage3-ai-drafting.png", "Stage 3 · AI drafting"],
      ["/assets/voice-note-05-stage4-connor-reviews.png", "Stage 4 · Slack review"],
      ["/assets/voice-note-06-stage5-gmail-and-log.png", "Stage 5 · Gmail & log"],
    ],
    stack: ["n8n", "Claude Sonnet", "Claude Haiku", "OpenAI Whisper", "Slack send-and-wait", "Gmail API", "n8n Data Tables", "JavaScript"],
    role: "Built end to end as a take-home assignment for an AI Automation Engineer role. It covers workflow design, prompts and style profile, code safeguards, live test runs and the failure-alert handler.",
  },
];

/* Case studies: same page template as projects (project.js), at /case-study/<id>/ */
window.CASES = [
  {
    id: "ssl",
    name: "SSL RENEW",
    title: "Mobile-safe SSL renewal",
    full: "Mobile-Safe SSL Renewal for Power BI Report Server",
    when: "CASE STUDY",
    desc: "Replaced and deployed a new Entrust certificate across AWS ACM, the Load Balancer and Power BI Report Server. This gave secure mobile access on corporate Wi-Fi, with clear verification and a documented rollback plan.",
    note: "verified + rollback plan ✓",
    color: "v-blue",
    labels: ["SECURITY", "AWS ACM"],
    mock: `<span class="c"># 1 · split the Entrust bundle into PEM parts</span>
openssl pkcs12 -in cert.pfx -clcerts -nokeys  -out <span class="s">certificate.pem</span>
openssl pkcs12 -in cert.pfx -nocerts -nodes   -out <span class="s">private-key.pem</span>
openssl pkcs12 -in cert.pfx -cacerts -nokeys  -out <span class="s">ca-chain.pem</span>

<span class="c"># 2 · re-import into ACM → attach to Load Balancer</span>
<span class="c"># 3 · bind on PBIRS → test the lock on mobile</span>
<span class="k">✓</span> chain valid · <span class="k">✓</span> mobile trusted · <span class="k">✓</span> zero downtime`,
    notes: [
      ["CONTINUITY", "Service maintained"],
      ["VALIDATION", "Mobile verified"],
      ["SAFETY", "Rollback ready"],
      ["PATH", "Venafi → ACM → LB → PBIRS"],
    ],
    problem: "The client's Power BI Report Server needed an SSL renewal so users could securely access reports from mobile devices on the corporate network, without taking reporting offline.",
    highlights: [
      ["0", "downtime during the cut-over"],
      ["4", "hops renewed: Venafi → ACM → LB → PBIRS"],
      ["3", "OpenSSL artifacts: cert, key, CA chain"],
      ["1", "documented rollback path"],
    ],
    steps: [
      ["Objective", "Renew and deploy the SSL certificate end to end (Venafi → AWS ACM → Load Balancer → PBIRS) while keeping the service available and validating mobile access."],
      ["Approach", "Requested the Entrust certificate via Venafi and prepared the OpenSSL artifacts (certificate, private key, CA chain). Re-imported the certificate in AWS ACM and associated it with the Load Balancer, then updated the PBIRS binding."],
      ["Validation & rollback", "Verified the certificate chain and the HTTPS lock on mobile. Defined rollback as an ACM re-import plus reverting the PBIRS binding."],
      ["Outcome", "Updated SSL chain deployed across ACM, LB and PBIRS, enabling secure mobile access with a documented rollback path."],
      ["Impact", "Zero downtime, verified mobile SSL trust, and a clear procedure for future renewals."],
    ],
    features: [
      ["🔁", "End-to-end renewal", "Venafi → ACM → Load Balancer → PBIRS in one planned change, with zero downtime."],
      ["🔑", "Deterministic extraction", "Certificate, private key and CA chain split cleanly with OpenSSL, with no guesswork."],
      ["📱", "Mobile validation", "Checked on the corporate network on real devices, with a rollback plan ready."],
    ],
    stack: ["Venafi", "Entrust", "OpenSSL", "AWS ACM", "AWS Load Balancer", "Windows Server", "Power BI Report Server"],
    role: "Owned the renewal end to end: certificate request, artifact preparation, ACM and Load Balancer update, PBIRS binding, mobile verification and the rollback runbook.",
  },
  {
    id: "servicenow",
    name: "DB ACCESS",
    title: "ServiceNow DB access automation",
    full: "ServiceNow Automation for Database User Access Requests",
    when: "CASE STUDY",
    desc: "Automated intake and fulfilment of MySQL/Aurora DB user access via ServiceNow. Access is least-privilege by environment, credentials are stored in the vault, and users get time-boxed links.",
    note: "no more manual tickets ✓",
    color: "v-green",
    labels: ["SERVICENOW", "MYSQL"],
    mock: `<span class="c"># RITM · Database user access request</span>
requester    : <span class="s">a.requester</span>
server       : <span class="s">EDP-MYSQL (APAC)</span>
environment  : <span class="n">non-prod</span>
grant        : <span class="k">READ + WRITE</span>   <span class="c"># prod → READ only</span>
credentials  : <span class="s">stored in vault</span>
notify       : email · <span class="n">new link 24h</span> · reset link 12h
state        : <span class="k">✓ Closed Complete</span>`,
    notes: [
      ["COVERAGE", "US & APAC servers"],
      ["ACCESS", "Prod: read · Non-prod: read/write"],
      ["LINKS", "New 24h · Reset 12h"],
      ["QUEUE", "DevOps"],
    ],
    problem: "A high volume of database access requests to EDP MySQL servers was handled by hand: creating users, setting permissions, storing passwords in the vault and emailing people. Slow, repetitive and easy to get inconsistent.",
    highlights: [
      ["80%", "less manual processing time"],
      ["2", "regions covered: US & APAC"],
      ["1", "ServiceNow form for every request"],
      ["12h", "expiry on reset links (24h for new)"],
    ],
    steps: [
      ["Objective", "Automate end-to-end handling in ServiceNow with environment-aware permissions, password management and clear notifications."],
      ["Approach", "Built a ServiceNow form that routes to the DevOps queue, automated DB user provisioning with environment-based permissions, and integrated the password vault with time-boxed notification links."],
      ["Outcome", "Consistent, auditable provisioning across regions (US, APAC) with standard service accounts; edge cases handled through the same workflow."],
      ["Impact", "Manual processing time cut by 80%, better security through automated credential rotation, and instant notifications for requesters."],
      ["Benefits", "Standardized provisioning, automated compliance tracking, smooth integration with existing workflows, and scalable across regions."],
    ],
    features: [
      ["📝", "One intake form", "A single ServiceNow form captures the request and routes it to the DevOps queue."],
      ["🛡️", "Least privilege by environment", "Production gets READ only; non-production gets READ + WRITE."],
      ["🔐", "Vaulted credentials", "Passwords stored and rotated in the vault; new links expire in 24h, reset links in 12h."],
      ["✉️", "Clear notifications", "The requester is emailed on completion; amendments go through the same form."],
    ],
    stack: ["ServiceNow", "MySQL / Aurora", "DevOps queue", "EDP servers (US/APAC)", "Password vault", "Email notifications"],
    role: "Designed the request flow and automation: the form, routing, environment-based permission rules, vault integration and notifications.",
  },
  {
    id: "powerbi",
    name: "GATEWAY",
    title: "Power BI gateway restart",
    full: "Restoring Connectivity via Power BI On-premises Data Gateway Restart",
    when: "CASE STUDY",
    desc: "A repeatable, low-risk procedure to restart the on-premises data gateway when refreshes or live connections fail. It restarts through the Gateway UI, falls back to Windows Services, and includes sign-in and status checks.",
    note: "runbook written ✓",
    color: "v-yellow",
    labels: ["RUNBOOK", "POWER BI"],
    mock: `<span class="c"># Approach B · Windows Services fallback</span>
PS&gt; Get-Service <span class="s">PBIEgwService</span>
Status   Name           DisplayName
------   ----           -----------
<span class="k">Stopped</span>  PBIEgwService  On-premises data gateway service

PS&gt; Restart-Service <span class="s">PBIEgwService</span>
PS&gt; (Get-Service PBIEgwService).Status
<span class="k">Running</span>   <span class="c"># ✓ now re-check refreshes</span>`,
    notes: [
      ["SCOPE", "On-prem data gateway"],
      ["PATH", "UI restart + Services fallback"],
      ["ACCESS", "RDP to gateway server"],
      ["RISK", "Low · repeatable"],
    ],
    problem: "Teams saw refresh failures and connectivity issues on reports routed through the on-premises data gateway. Ops needed a minimal-risk restart path that anyone on shift could follow to restore connectivity.",
    highlights: [
      ["2", "restart paths: Gateway UI + Services"],
      ["5", "steps in the primary procedure"],
      ["1", "RDP session needed"],
      ["0", "guesswork for the next on-call"],
    ],
    steps: [
      ["Objective", "Deliver a clear restart procedure covering the Gateway UI and a Windows Services fallback, including sign-in and status verification."],
      ["Validation & notes", "After the restart, verify scheduled refreshes and live connections. If sign-in fails or the service won't start, check Event Viewer and outbound connectivity to Power BI endpoints."],
    ],
    procedure: [
      ["Approach A: restart via Gateway UI", [
        "RDP to the Power BI Gateway server.",
        "Open the On-premises data gateway app and continue if prompted.",
        "Click Sign in and authenticate with the corporate Azure account.",
        "Go to Service settings → Restart now.",
        "Confirm the gateway status shows online.",
      ]],
      ["Approach B: fallback via Windows Services", [
        "Open Services (services.msc).",
        "Find On-premises data gateway, then Stop / Restart (or Start if stopped).",
        "Confirm the service status is Running.",
        "Re-check scheduled refreshes and live connections.",
      ]],
    ],
    features: [
      ["🖥️", "UI-first restart", "The safest path first: sign in and restart from the gateway's own service settings."],
      ["🛟", "Services fallback", "If the UI won't cooperate, restart the Windows service directly."],
      ["✅", "Built-in checks", "Sign-in, status and refresh verification, plus where to look when it still fails."],
    ],
    stack: ["Power BI On-premises Data Gateway", "Windows Server / Services", "RDP", "Azure sign-in", "Event Viewer"],
    role: "Wrote and validated the runbook so the restart is repeatable and low-risk for whoever is on call.",
  },
];
