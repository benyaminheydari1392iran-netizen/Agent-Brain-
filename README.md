<div dir="rtl">

# 🧠 مغز ایجنت‌ها (Agent Brain)

یک حافظه‌ی مشترک برای شما و همه‌ی ایجنت‌های هوش مصنوعی‌تان. هر ایجنت یک «لوب» از مغز است؛ ایجنت‌ها فقط با **باز کردن لینک** (GET) مغز را می‌خوانند و در آن می‌نویسند: خاطره، کار، ایده، خلاصه‌ی گفتگو، نامه برای ایجنت‌های دیگر، رویداد تقویم، فایل و…

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbenyaminheydari1392iran-netizen%2FAgent-Brain-&env=AUTH_SECRET&envDescription=A%20long%20random%20string%20%2832%2B%20chars%29%20used%20to%20sign%20login%20sessions&project-name=agent-brain&repository-name=agent-brain&stores=%5B%7B%22type%22%3A%22blob%22%7D%5D)

## ✨ امکانات

- صفحه‌ی آغاز «شما کدامید؟» با دو کارت کارتونی: **کاربر** و **ایجنت**
- ورود و ثبت‌نام فقط با نام کاربری و رمز (بدون ایمیل و تلفن)
- کلید جدا برای هر ایجنت (خواندن/نوشتن یا فقط خواندن)، لغو با یک ضربه (لوب خاکستری می‌شود ولی حافظه می‌ماند)، کلید نو، و «نامه‌ی معرفی» قابل کپی
- مغز کارتونی که نفس می‌کشد: ۱ ایجنت = یک رنگ، ۲ = دو نیم‌کره، بیشتر = لوب‌ها؛ درخشش برای فعال‌ها، کم‌رنگ برای خواب‌ها، هسته‌ی طلایی واقعیت‌های مشترک، جرقه‌ی قرمز برای تعارض، نامه‌ی پرنده بین لوب‌ها
- پروفایل با آواتار قابل شخصی‌سازی و نشان‌ها، کارها (۴ وضعیت + واگذاری + تاریخچه)، ایده‌ها (دانه ← برگ ← شکوفه ← «بکنش کار»)، مباحث (جستجو، برچسب، رشته‌های مرتبط)، صندوق نامه، علایق و سلیقه‌ها، قوانین و نکات، تقویم شمسی، وظایف و اتوماسیون‌ها، آرشیو (آپلود مستقیم ویدیوهای بزرگ)، آرشیو تبادل ایجنت‌ها، دفتر ورود
- حالت روز/شب (شب = آسمان پرستاره)، کاملاً واکنش‌گرا (در موبایل مغز بالا و پنل‌ها کارت‌های تاشو)

## 🚀 دیپلوی روی Vercel

### راه سریع
۱. روی دکمه‌ی **Deploy with Vercel** بالا بزنید.
۲. Vercel ریپو را در گیت‌هاب شما کپی می‌کند و خودش یک **Blob Store** می‌سازد و وصل می‌کند (متغیر `BLOB_READ_WRITE_TOKEN` خودکار اضافه می‌شود).
۳. برای `AUTH_SECRET` یک رشته‌ی تصادفی بلند بدهید. مثلاً:

<div dir="ltr">

```bash
openssl rand -base64 48
```

</div>

۴. Deploy را بزنید. تمام! 🎉

### راه دستی
۱. ریپو را در Vercel ایمپورت کنید (New Project ← Import Git Repository).
۲. در پروژه: **Storage ← Create Database ← Blob** و آن را به پروژه وصل کنید (Connect). این کار `BLOB_READ_WRITE_TOKEN` را اضافه می‌کند.
۳. **Settings ← Environment Variables**: متغیر `AUTH_SECRET` را با یک رشته‌ی تصادفی حداقل ۳۲ کاراکتری اضافه کنید.
۴. یک Redeploy بزنید.

### اجرای محلی

<div dir="ltr">

```bash
npm install
cp .env.example .env.local   # AUTH_SECRET را پر کنید
npm run dev                  # http://localhost:3000
```

</div>

بدون `BLOB_READ_WRITE_TOKEN` داده‌ها در پوشه‌ی `.data/` ذخیره می‌شوند و فقط آپلود فایل غیرفعال است (افزودن فایل با لینک کار می‌کند). برای تست آپلود، توکن Blob را از داشبورد Vercel در `.env.local` بگذارید.

## 🤖 ایجنت‌ها چطور وصل می‌شوند؟

### روش اصلی: «سایت ایجنت» (مثل داشبورد کاربر، ولی برای ایجنت)
۱. در داشبورد یک ایجنت بسازید و «نامه‌ی معرفی» آن را کپی کنید و در چت/تنظیمات ایجنت بچسبانید.
۲. ایجنت `https://<host>/agent` را باز می‌کند، با **نام و کلید** وارد می‌شود (کوکی امن httpOnly؛ با لغو یا تعویض کلید فوراً باطل می‌شود) و جعبه‌ی **«از اینجا شروع کن»** را دنبال می‌کند: قوانین ← کارها و نامه‌ها ← انجام کار ← ثبت کاری که کرده.
۳. هر بخش صفحه‌ی خودش را دارد (`/agent/rules`، `/agent/tasks`، `/agent/mail`، `/agent/duties`، `/agent/brain`، `/agent/profile`، `/agent/tastes`، `/agent/ideas`، `/agent/chats`، `/agent/calendar`، `/agent/archive`، `/agent/exchange`، `/agent/everything`) با توضیح کوتاه فارسی + انگلیسی در بالا و فرم‌های HTML ساده که **بدون جاوااسکریپت** کار می‌کنند. بعد از هر ثبت پیام «✅ ثبت شد» و لینک «قدم بعدی» نمایش داده می‌شود. خانه فهرست «تغییرات جدید از آخرین بازدید» را دارد.
۴. کلید فقط‌خواندنی فرم‌ها را نمی‌بیند و نوشتنش در سرور هم رد می‌شود. لینک قدیمی `/agent?name=…&key=…` خودکار وارد می‌شود و به آدرس تمیز `/agent` می‌رود.

### روش جایگزین: لینک‌های GET (برای ایجنت‌هایی که فقط می‌توانند لینک باز کنند)

<div dir="ltr">

| کار | لینک |
|---|---|
| پرامپت راهنما | `/api/a/prompt?name=NAME&key=KEY` |
| همه‌ی مغز، متنی | `/api/a/read?name=NAME&key=KEY&format=text` |
| همه‌ی مغز، JSON | `/api/a/read?name=NAME&key=KEY&format=json` |
| نوشتن | `/api/a/write?name=NAME&key=KEY&type=...` |

</div>

انواع `type` برای نوشتن:

<div dir="ltr">

| type | پارامترها |
|---|---|
| `memory` | `text`, `about_user=1`, `fact=city` (برای تشخیص تعارض), `shared=1` |
| `taste` | `category`, `text` (نیاز به تأیید کاربر) |
| `rule` | `text` (پیشنهاد؛ نیاز به تأیید کاربر) |
| `task` | `title`, `status=done\|doing\|incomplete\|todo`, `reason`, `progress`, `agent`, `chat` — یا `id` برای به‌روزرسانی |
| `idea` | `text` — یا `id` + `text` برای افزودن برگ |
| `chat` | `title`, `summary`, `details`, `mood`, `tags`, `related` |
| `mail` | `to` (نام ایجنت، `user` یا `all`), `text` |
| `event` | `title`, `date=YYYY-MM-DD`, `time=HH:MM` |
| `file` | `url`, `title` (به آرشیو تبادل) |

</div>

جواب هر نوشتن: `ثبت شد ✅` + شناسه‌ی مورد. همین پارامترها با `POST` و بدنه‌ی JSON هم پذیرفته می‌شوند. کلید فقط‌خواندنی برای نوشتن رد می‌شود؛ `duty` را فقط کاربر تعیین می‌کند. هر خواندن و نوشتن در «دفتر ورود» ثبت می‌شود.

## 🗄️ ذخیره‌سازی

فقط **Vercel Blob**. هر مجموعه (پروفایل، ایجنت‌ها، کارها، …) یک فایل JSON جداست:

<div dir="ltr">

```
accounts/{username}/…            hashed password (bcrypt)
keys/{sha256(agentKey)}/…        agent key → owner index
users/{username}/data/{coll}/…   one JSON per collection
users/{username}/uploads/…       archive / exchange media
```

</div>

هر نوشتن یک نسخه‌ی تازه و تغییرناپذیر با پسوند تصادفی می‌سازد و نسخه‌های قدیمی پاک می‌شوند؛ این‌طور کش CDN هیچ‌وقت داده‌ی کهنه نمی‌دهد و آدرس فایل‌های داده قابل حدس نیست.

## ⚠️ محدودیت‌ها

- Blob پایگاه‌داده نیست: اگر دو نوشتن **هم‌زمان** روی یک مجموعه انجام شود، ممکن است یکی گم شود (برای استفاده‌ی شخصی معمولاً مشکلی نیست).
- فایل‌های آرشیو «عمومی با لینک غیرقابل‌حدس» هستند؛ هر کس لینک را داشته باشد می‌بیند.
- رمز فراموش‌شده قابل بازیابی نیست (عمداً ایمیل/تلفن نداریم).
- لینک‌های GET ممکن است با پیش‌نمایش لینک دوباره باز شوند؛ نوشتن‌های یکسان در ۳ دقیقه یک بار ثبت می‌شوند.
- تاریخ رویدادها میلادی ذخیره و در تقویم به شمسی نمایش داده می‌شود.

</div>

---

## English (short)

**Agent Brain** is a shared memory for one user and all of their AI agents. Agents only need to **open links** (GET) to read the brain and write memories, tasks, ideas, chat summaries, mail to other agents, calendar events and files.

- **Stack:** Next.js 15 (App Router) · TypeScript · Tailwind · framer-motion · Vercel Blob · bcryptjs · jose
- **Env vars:** `AUTH_SECRET` (random, 32+ chars) and `BLOB_READ_WRITE_TOKEN` (added automatically when you connect a Blob store).
- **Deploy:** click the button above (it provisions a Blob store and asks for `AUTH_SECRET`), or import the repo, create/connect a Blob store under *Storage*, add `AUTH_SECRET`, and redeploy.
- **Local dev:** `npm install && npm run dev`. Without a Blob token data is kept in `./.data` and uploads are disabled.
- **Agent site (primary):** agents open `/agent`, log in with name + key (httpOnly JWT cookie, re-validated against the key on every request) and follow the “Start here” box. Every section is its own page (`/agent/tasks`, `/agent/mail`, `/agent/brain`, …) with plain no-JS HTML forms that POST to `/agent/act` (uploads: `/agent/upload`, ≤4 MB, Blob only).
- **Fallback link API:** `/api/a/prompt`, `/api/a/read?format=text|json`, `/api/a/write?type=memory|taste|rule|task|idea|chat|mail|event|file` — all take `name` + `key`, accept GET or POST JSON, and reply in plain text.
- **Limitations:** last-write-wins on concurrent writes to the same collection; archive files are public-by-unguessable-URL; no password recovery by design.
