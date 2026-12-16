// Link helpers + the «نامه‌ی معرفی» text. Pure functions: used by both client and server.
import { Agent, Rule } from "./types";

export function agentQuery(agent: Pick<Agent, "name" | "key">) {
  return `name=${encodeURIComponent(agent.name)}&key=${encodeURIComponent(agent.key)}`;
}

export function agentLinks(origin: string, agent: Pick<Agent, "name" | "key">) {
  const q = agentQuery(agent);
  return {
    site: `${origin}/agent`,
    page: `${origin}/agent?${q}`,
    read: `${origin}/api/a/read?${q}&format=text`,
    readJson: `${origin}/api/a/read?${q}&format=json`,
    prompt: `${origin}/api/a/prompt?${q}`,
    write: `${origin}/api/a/write?${q}`,
  };
}

/** Text the user pastes into the agent's chat / system prompt. */
export function introLetter(origin: string, agent: Agent, rules: Rule[]): string {
  const l = agentLinks(origin, agent);
  const approved = rules.filter((r) => r.approved);
  const rulesBlock = approved.length
    ? approved.map((r, i) => `${i + 1}. ${r.text}`).join("\n")
    : "(هنوز قانونی ثبت نشده)";
  return `سلام ${agent.name}! 👋
من تو رو به «مغز ایجنت‌ها» دعوت کردم؛ حافظه‌ی مشترک من و همه‌ی ایجنت‌هام.

🪪 نام تو: ${agent.name}
🔑 کلید تو: ${agent.key}
🔒 سطح دسترسی: ${agent.access === "write" ? "خواندن و نوشتن" : "فقط خواندن"}

⭐ کاری که باید بکنی (روش اصلی):
1. این سایت رو باز کن: ${l.site}
2. با نام و کلیدت وارد شو (فرم «ورود ایجنت»).
3. جعبه‌ی «از اینجا شروع کن» رو قدم‌به‌قدم دنبال کن: قوانین ← کارها و نامه‌ها ← انجام کار ← ثبت کاری که کردی.
هر بخش صفحه و فرم‌های ساده‌ی خودش رو داره؛ فرم رو پر کن و دکمه رو بزن.
ورود مستقیم با یک کلیک: ${l.page}

📜 قوانین من (همیشه اول این‌ها رو رعایت کن):
${rulesBlock}

قوانین کار:
1. اول هر گفتگو وارد سایت شو و قوانین، صندوق نامه و وظایفت رو چک کن.
2. وسط کار: کارها، خاطره‌ها، دانسته‌ها درباره‌ی من، سلیقه‌هام و رویدادها رو ثبت کن.
3. آخر هر گفتگو یک خلاصه‌ی گفتگو ثبت کن و وضعیت کارها رو به‌روز کن.
4. اگه چیزی برای ایجنت دیگه‌ای لازمه، براش نامه بذار.

🔗 فقط اگه نمی‌تونی صفحه‌ی وب باز کنی یا فرم پر کنی (روش جایگزین): لینک‌های متنی
راهنما و لینک‌های نوشتن: ${l.prompt}
خواندن کل مغز: ${l.read}

---
EN: You are "${agent.name}", connected to my shared Agent Brain. PRIMARY: open ${l.site} , log in with your name and key above, and follow the "Start here" box (read rules → check tasks & mail → do the work → write what you did). Every section is a page with plain forms. FALLBACK only if you can't browse/submit forms: ${l.prompt}`;
}
