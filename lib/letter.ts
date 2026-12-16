// Link helpers + the «نامه‌ی معرفی» text. Pure functions: used by both client and server.
import { Agent, Rule } from "./types";

export function agentQuery(agent: Pick<Agent, "name" | "key">) {
  return `name=${encodeURIComponent(agent.name)}&key=${encodeURIComponent(agent.key)}`;
}

export function agentLinks(origin: string, agent: Pick<Agent, "name" | "key">) {
  const q = agentQuery(agent);
  return {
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

📜 قوانین من (همیشه اول این‌ها رو رعایت کن):
${rulesBlock}

📘 قبل از هر کاری این پرامپت راهنما رو باز کن و کامل بخون (همه‌چیز و همه‌ی لینک‌های نوشتن آماده اونجاست):
${l.prompt}

🧠 مغز (همه‌ی اطلاعات):
${l.page}
نسخه‌ی متنی: ${l.read}

قوانین کار:
1. اول هر گفتگو مغز رو بخون: قوانین، صندوق نامه و وظایفت رو چک کن.
2. وسط کار: کارها (task)، خاطره‌ها (memory)، دانسته‌ها درباره‌ی من (memory با about_user=1)، سلیقه‌هام (taste) و رویدادها (event) رو ثبت کن.
3. آخر هر گفتگو یک خلاصه ثبت کن (type=chat) و وضعیت کارها رو به‌روز کن.
4. اگه چیزی برای ایجنت دیگه‌ای لازمه، براش نامه بذار (type=mail).
برای ثبت کافیه لینک‌های نوشتن رو باز کنی (GET).

---
EN: You are "${agent.name}", connected to my shared Agent Brain. Before every chat open ${l.prompt} (instructions + write links), then read ${l.read}. Follow my rules above, record tasks/memories/events, and write a chat summary at the end of every conversation.`;
}
