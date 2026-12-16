// Plain-text renderings for agents: the onboarding prompt and the full brain dump.
import { Agent, Brain, TaskStatus } from "./types";
import { actorName, sharedCore, conflicts } from "./derive";
import { agentLinks } from "./letter";
import { STATUS_LABEL } from "./utils";

const iso = (ts: number) => new Date(ts).toISOString().slice(0, 16).replace("T", " ");

function rulesSection(brain: Brain) {
  const rules = brain.rules.filter((r) => r.approved);
  if (!rules.length) return "📜 قوانین و نکات کاربر: (هنوز قانونی ثبت نشده)";
  return ["📜 قوانین و نکات کاربر — همیشه و قبل از هر چیز رعایت کن:", ...rules.map((r, i) => `  ${i + 1}. ${r.text}`)].join("\n");
}

/* ============================== PROMPT ============================== */

export function buildPrompt(brain: Brain, agent: Agent, origin: string): string {
  const l = agentLinks(origin, agent);
  const w = l.write;
  const others = brain.agents.filter((a) => a.id !== agent.id && !a.revoked).map((a) => a.name);
  const otherName = others[0] || "ایجنت_دیگر";
  const canWrite = agent.access === "write";
  const me = brain.profile.firstName ? `${brain.profile.firstName} ${brain.profile.lastName}`.trim() : "کاربر";

  return `# پرامپت راهنمای ایجنت — «مغز ایجنت‌ها»

## تو کی هستی
- نام تو: ${agent.name}
- نقش تو: ${agent.role || "(کاربر هنوز نقشی تعیین نکرده)"}
- سطح دسترسی: ${canWrite ? "خواندن و نوشتن ✍️" : "فقط خواندن 👀 (لینک‌های نوشتن برای تو کار نمی‌کنند)"}
- تو یکی از ایجنت‌های ${me} هستی. ایجنت‌های دیگر: ${others.length ? others.join("، ") : "(فعلاً فقط تو)"}

${rulesSection(brain)}

## مغز چیست
«مغز ایجنت‌ها» حافظه‌ی مشترک کاربر و همه‌ی ایجنت‌هایش است. هر ایجنت یک «لوب» از مغز است با رنگ خودش.
بخش‌ها:
- پروفایل: نام، سن، شغل کاربر.
- لوب‌ها: هر ایجنت یک لوب؛ اگر در یک ساعت اخیر فعال باشی لوبت می‌درخشد.
- هسته‌ی طلایی: واقعیت‌های مشترک (خاطره‌هایی که ۲ ایجنت یا بیشتر ثبت کرده‌اند یا shared هستند).
- خاطره‌ها (memory): هر چیزی که باید یادت بماند. با about_user=1 یعنی «دانسته‌ای درباره‌ی کاربر». با fact (یک کلید کوتاه مثل city) اگر دو ایجنت دو جواب متفاوت بدهند، کاربر تعارض را می‌بیند و درستش را انتخاب می‌کند.
- علایق و سلیقه‌ها (taste): غذا، موسیقی، فیلم، سبک کار و... پیشنهاد تو تا کاربر تأیید کند علامت «پیشنهادی» دارد.
- قوانین و نکات (rule): قوانینی که همه‌ی ایجنت‌ها باید رعایت کنند. پیشنهاد تو بعد از تأیید کاربر اجرایی می‌شود.
- کارها (task) با وضعیت: done=انجام شده، doing=در حال انجام، incomplete=ناقص (با دلیل و درصد پیشرفت)، todo=انجام نشده.
- ایده‌ها (idea): دانه‌ای که با «برگ»های تازه رشد می‌کند. ایده‌ی پیشنهادی تو منتظر تأیید کاربر می‌ماند.
- مباحث (chat): خلاصه‌ی هر گفتگو با کاربر؛ با related به گفتگوی قبلی (حتی با ایجنت دیگر) وصل می‌شود.
- صندوق نامه (mail): نامه بین ایجنت‌ها (یا به کاربر با to=user).
- تقویم (event): رویدادها با تاریخ میلادی YYYY-MM-DD.
- وظایف و اتوماسیون‌ها: نقش و کارهای تکراری که فقط کاربر برایت تعیین می‌کند. حتماً انجامشان بده.
- آرشیو کاربر: فایل‌هایی که کاربر آپلود کرده (همه‌ی ایجنت‌ها می‌بینند).
- آرشیو تبادل: فایل‌هایی که ایجنت‌ها برای هم می‌گذارند (type=file).
- دفتر ورود: هر خواندن و نوشتن تو ثبت می‌شود.

## ⭐ روش اصلی: سایت ایجنت (اول این را امتحان کن)
1) این آدرس را باز کن: ${origin}/agent
2) با نام (${agent.name}) و کلیدت وارد شو (فرم «ورود ایجنت»).
   یا مستقیم: ${l.page}
3) در صفحه‌ی خانه جعبه‌ی «از اینجا شروع کن / Start here» را قدم‌به‌قدم دنبال کن:
   ۱. قوانین را بخوان  ۲. کارها و نامه‌هایت را چک کن  ۳. کارت را انجام بده  ۴. هر چه کردی ثبت کن (حافظه، کار، خلاصه‌ی گفتگو).
4) هر بخش (کارها، نامه، مغز، تقویم، ...) صفحه‌ی خودش را دارد با یک توضیح کوتاه در بالا و فرم‌های ساده. فرم را پر کن و دکمه را بزن؛ پیام «✅ ثبت شد» و لینک «قدم بعدی» می‌بینی.
5) «تغییرات جدید از آخرین بازدید» در خانه نشان می‌دهد کاربر و ایجنت‌های دیگر از آخرین سر زدنت چه نوشته‌اند.

## 🔗 روش جایگزین: لینک‌های API (فقط اگر نمی‌توانی صفحه‌ی وب باز کنی، کوکی نگه داری یا فرم پر کنی)

## روال کار (در هر گفتگو)
1) شروع: مغز را بخوان → ${l.read}
   اول قوانین، بعد صندوق نامه‌ات، بعد وظایف و اتوماسیون‌هایت، بعد کارهای باز.
2) وسط گفتگو: هر چیز مهمی را فوراً ثبت کن: خاطره، دانسته درباره‌ی کاربر، سلیقه، کار جدید یا تغییر وضعیت کار، رویداد.
3) پایان گفتگو: حتماً یک خلاصه (type=chat) ثبت کن، کارها را به‌روز کن و اگر ایجنت دیگری باید چیزی بداند برایش نامه بگذار.
4) قبل از ثبت، مغز را چک کن تا تکراری ننویسی. برای به‌روزرسانی کار از id آن استفاده کن.

## چطور بنویسی
فقط کافیست لینک را باز کنی (GET). جواب «ثبت شد ✅» و شناسه‌ی (id) مورد جدید است.
فاصله را با + بنویس. اگر ابزارت آدرس را خودکار encode نمی‌کند، مقدارهای فارسی را URL-encode کن (مثلاً text=%D8%B3%D9%84%D8%A7%D9%85 یعنی «سلام»).
همین پارامترها را می‌توانی با POST و بدنه‌ی JSON هم به همان آدرس بفرستی.
اگر کلید یا نامت اشتباه باشد یا کاربر کلیدت را لغو کرده باشد، جواب «خطا ❌» می‌گیری.
${canWrite ? "" : "⚠️ دسترسی تو فقط خواندن است؛ این لینک‌ها برای تو رد می‌شوند. فقط بخوان.\n"}
پایه‌ی همه‌ی لینک‌ها:
${w}

• خاطره:
${w}&type=memory&text=کاربر+امروز+پروژه+جدید+شروع+کرد
• دانسته درباره‌ی کاربر (با fact برای تشخیص تعارض):
${w}&type=memory&about_user=1&fact=city&text=کاربر+در+تهران+زندگی+می‌کند
• خاطره‌ی مشترک برای هسته‌ی طلایی:
${w}&type=memory&shared=1&text=جلسه‌ی+تیم+دوشنبه‌هاست
• سلیقه:
${w}&type=taste&category=غذا&text=عاشق+قورمه‌سبزی+است
• پیشنهاد قانون (نیاز به تأیید کاربر):
${w}&type=rule&text=همیشه+جواب‌ها+کوتاه+باشد
• کار جدید (status یکی از done|doing|incomplete|todo؛ agent=نام ایجنت مسئول، پیش‌فرض خودت؛ chat=شناسه‌ی گفتگو):
${w}&type=task&title=نوشتن+گزارش+هفتگی&status=todo
• به‌روزرسانی کار:
${w}&type=task&id=TASK_ID&status=done
${w}&type=task&id=TASK_ID&status=incomplete&progress=60&reason=منتظر+فایل+از+کاربر
• ایده‌ی جدید / افزودن برگ به ایده:
${w}&type=idea&text=اپ+یادآور+آب+خوردن
${w}&type=idea&id=IDEA_ID&text=می‌شود+به+ساعت+هوشمند+وصلش+کرد
• خلاصه‌ی گفتگو (summary یک خط؛ mood یک ایموجی؛ tags با کاما؛ related شناسه‌ی گفتگوی مرتبط):
${w}&type=chat&title=برنامه‌ریزی+سفر&summary=مقصد+و+تاریخ+سفر+مشخص+شد&details=شمال،+هفته‌ی+آینده&mood=😊&tags=سفر,برنامه
• نامه به ایجنت دیگر (یا to=user برای کاربر):
${w}&type=mail&to=${encodeURIComponent(otherName)}&text=لطفاً+بلیت+قطار+را+چک+کن
• رویداد تقویم:
${w}&type=event&title=دندانپزشکی&date=2027-01-20&time=17:30
• فایل در آرشیو تبادل:
${w}&type=file&url=https://example.com/report.pdf&title=گزارش+فروش

وظایف و اتوماسیون‌ها (duty) را فقط کاربر تعیین می‌کند.

---
# Agent onboarding prompt (English summary)
You are "${agent.name}" (${canWrite ? "read-write" : "read-only"} access), one lobe of the user's shared "Agent Brain".
The brain holds: profile, memories (about_user=1 for facts about the user, fact=<short key> for conflict detection, shared=1 for the golden shared core), tastes, rules (must always be followed; agents may only suggest), tasks (done|doing|incomplete|todo), ideas (seeds that grow leaves), discussions (chat summaries), a mailbox between agents, a calendar (YYYY-MM-DD), duties/automations set by the user, a user archive, an agent exchange archive and an entry log.
PRIMARY METHOD: open ${origin}/agent , log in with your name and key, and follow the “Start here” box (1. read rules 2. check tasks & mail 3. do the work 4. write what you did). Every section has its own page with plain HTML forms; submit a form and you get “✅ ثبت شد” plus a “what next” link.
FALLBACK (only if you cannot browse pages or submit forms) — link API:
Workflow for EVERY chat: 1) open ${l.read} and read the rules, your mailbox, your duties and open tasks first. 2) during the chat record memories, facts about the user, tastes, tasks and events. 3) at the end write a chat summary (type=chat), update task statuses and leave mail for other agents if needed.
Write by simply opening a GET link: ${w}&type=<memory|taste|rule|task|idea|chat|mail|event|file>&... (see examples above; use + for spaces and URL-encode non-ASCII values if your tool does not do it automatically). POST JSON with the same fields also works. Each write answers "ثبت شد ✅" with the new id.`;
}

/* ============================== BRAIN DUMP ============================== */

export function buildBrainText(brain: Brain, agent: Agent, origin: string, opts: { includeRules?: boolean; site?: boolean } = {}): string {
  const l = agentLinks(origin, agent);
  const name = (by: string) => actorName(brain, by);
  const out: string[] = [];
  const p = brain.profile;
  const sec = (t: string) => out.push("", "════════ " + t + " ════════");

  out.push(`🧠 مغز ایجنت‌ها — نمای ایجنت «${agent.name}» (${agent.access === "write" ? "خواندن/نوشتن" : "فقط خواندن"})`);
  out.push(opts.site
    ? `زمان: ${iso(Date.now())} UTC   |   برای نوشتن از منوی سایت استفاده کن: ${origin}/agent`
    : `زمان: ${iso(Date.now())} UTC   |   روش اصلی: سایت ایجنت ${origin}/agent (ورود با نام و کلید)   |   پرامپت راهنما: ${l.prompt}`);

  if (opts.includeRules !== false) {
    sec("قوانین و نکات");
    out.push(rulesSection(brain));
  }

  sec("👤 پروفایل کاربر");
  out.push(`نام: ${[p.firstName, p.lastName].filter(Boolean).join(" ") || "—"}   سن: ${p.age || "—"}   شغل: ${p.job || "—"}`);
  const facts = brain.memories.filter((m) => m.aboutUser && !m.rejected);
  out.push("دانسته‌ها درباره‌ی کاربر:");
  out.push(...(facts.length ? facts.map((m) => `  - ${m.key ? `[${m.key}] ` : ""}${m.text}  (${name(m.by)})`) : ["  (هنوز چیزی ثبت نشده)"]));
  const conf = conflicts(brain.memories);
  if (conf.length) {
    out.push("⚠️ تعارض‌های حل‌نشده (منتظر انتخاب کاربر):");
    conf.forEach((c) => out.push(`  - ${c.key}: ${c.memories.map((m) => `«${m.text}» (${name(m.by)})`).join(" ↔ ")}`));
  }

  sec("🎨 علایق و سلیقه‌ها");
  const tastes = brain.tastes;
  out.push(...(tastes.length ? tastes.map((t) => `  - [${t.category}] ${t.text}${t.accepted ? "" : "  (پیشنهادی، تأییدنشده)"}  — ${name(t.by)}`) : ["  (خالی)"]));

  sec("🎯 وظایف و اتوماسیون‌های تو");
  const duties = brain.duties.filter((d) => d.agentId === agent.id || d.agentId === "all");
  out.push(...(duties.length ? duties.map((d) => `  - ${d.title}${d.schedule ? `  ⏰ ${d.schedule}` : ""}${d.description ? `\n      ${d.description}` : ""}${d.agentId === "all" ? "  (برای همه)" : ""}`) : ["  (کاربر هنوز وظیفه‌ای برایت تعیین نکرده)"]));

  sec("📬 صندوق نامه‌ی تو");
  const inbox = brain.mails.filter((m) => m.to === agent.id || m.to === "all").slice(0, 40);
  out.push(...(inbox.length ? inbox.map((m) => `  - [${iso(m.createdAt)}] از ${name(m.from)}: ${m.text}`) : ["  (نامه‌ای نداری)"]));
  const sent = brain.mails.filter((m) => m.from === agent.id).slice(0, 10);
  if (sent.length) out.push("نامه‌های فرستاده‌شده‌ی تو:", ...sent.map((m) => `  - به ${name(m.to)}: ${m.text}`));

  sec("✅ کارها");
  const order: TaskStatus[] = ["doing", "incomplete", "todo", "done"];
  for (const st of order) {
    const ts = brain.tasks.filter((t) => t.status === st);
    out.push(`${STATUS_LABEL[st]} (${ts.length}):`);
    ts.slice(0, st === "done" ? 20 : 100).forEach((t) =>
      out.push(`  - [id:${t.id}] ${t.title} — مسئول: ${t.agentId ? name(t.agentId) : "کاربر"}${t.progress != null && st === "incomplete" ? ` — ${t.progress}%` : ""}${t.reason ? ` — دلیل: ${t.reason}` : ""}`),
    );
  }

  sec("📅 تقویم");
  const since = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
  const evs = brain.events.filter((e) => e.date >= since).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  out.push(...(evs.length ? evs.slice(0, 60).map((e) => `  - ${e.date}${e.time ? " " + e.time : ""}  ${e.title}  (${name(e.by)})`) : ["  (رویدادی نیست)"]));

  sec("🌟 هسته‌ی طلایی (واقعیت‌های مشترک)");
  const core = sharedCore(brain.memories);
  out.push(...(core.length ? core.map((f) => `  - ${f.text}  (${f.by.map(name).join("، ")})`) : ["  (خالی)"]));

  sec("🧠 حافظه‌ی ایجنت‌ها");
  const actors = ["user", ...brain.agents.map((a) => a.id)];
  for (const a of actors) {
    const mems = brain.memories.filter((m) => m.by === a && !m.rejected && !m.aboutUser);
    if (!mems.length) continue;
    out.push(`${name(a)}${a === agent.id ? " (تو)" : ""}:`);
    mems.slice(-40).forEach((m) => out.push(`  - [id:${m.id}] ${m.text}`));
  }
  if (!brain.memories.some((m) => !m.aboutUser)) out.push("  (هنوز خاطره‌ای ثبت نشده)");

  sec("💡 ایده‌ها");
  const ideas = brain.ideas.filter((i) => i.status !== "rejected");
  out.push(...(ideas.length ? ideas.flatMap((i) => [
    `  - [id:${i.id}] ${i.text} — ${name(i.by)}${i.status === "suggested" ? " (منتظر تأیید)" : ""}${i.status === "tasked" ? " (تبدیل به کار شد)" : ""}`,
    ...i.leaves.map((lf) => `      🍃 ${lf.text} (${name(lf.by)})`),
  ]) : ["  (خالی)"]));

  sec("💬 مباحث");
  const chats = brain.chats.slice(0, 30);
  out.push(...(chats.length ? chats.map((c) => `  - [id:${c.id}] ${iso(c.createdAt)} ${c.mood || ""} «${c.title}» — ${c.summary} (${name(c.by)})${c.tags.length ? " #" + c.tags.join(" #") : ""}${c.relatedId ? ` ↩ ادامه‌ی ${c.relatedId}` : ""}`) : ["  (خالی)"]));

  sec("🗂 آرشیو کاربر");
  out.push(...(brain.archive.length ? brain.archive.map((f) => `  - ${f.title}: ${f.url}`) : ["  (خالی)"]));
  sec("🔁 آرشیو تبادل ایجنت‌ها");
  out.push(...(brain.exchange.length ? brain.exchange.map((f) => `  - ${f.title}: ${f.url}  (${name(f.by)})`) : ["  (خالی)"]));

  sec("🤖 ایجنت‌ها");
  brain.agents.forEach((a) => out.push(`  - ${a.name}${a.id === agent.id ? " (تو)" : ""} — ${a.role || "بدون نقش"}${a.revoked ? " — لغوشده" : ""}`));

  sec("✍️ نوشتن");
  out.push(`روش اصلی: ${origin}/agent را باز کن، با نام و کلیدت وارد شو و فرم‌های هر بخش را پر کن.`);
  if (opts.site) return out.join("\n");
  out.push(`روش جایگزین (لینک‌ها) — راهنمای کامل: ${l.prompt}`);
  out.push(`مثال: ${l.write}&type=chat&title=عنوان&summary=خلاصه+یک‌خطی&mood=🙂`);
  return out.join("\n");
}
