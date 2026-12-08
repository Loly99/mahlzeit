# mahlzeit with GitHub + Supabase

This guide sets up mahlzeit as your own installed app on both phones. Set it up once (about 45 minutes) and every change shows up on the other phone within a second or two. A new plan for the coming week appears automatically every Friday. It also works without signal; changes sync once you're back online.

## Who does what

Only **one** of you does the setup. Your partner never creates a GitHub or Supabase account and never chooses a password.

| | You (the owner) | Your partner |
|---|---|---|
| GitHub account | creates it (Step 1) | not needed |
| Supabase account | creates it (Step 2) | not needed |
| Household list | puts **both** emails into `supabase-setup.sql` (Step 2) | just needs their email on the list |
| Signing in | email + 6-digit code | email + 6-digit code, on their own phone |
| Light / dark mode | your own choice in Settings | their own choice |

The household list is the lock: only the two emails on it can read or change anything. Anyone else who opens the app address sees the sign-in page but can't get in.

What you need before you start: about 45 minutes, a computer (the steps are easier on a computer than on a phone), your email and your partner's email.

- **Step 1:** your own website, free on GitHub Pages
- **Step 2:** live sync between your phones, free with Supabase
- **Step 3:** automatic weekly plan. This also keeps Supabase from pausing.
- **Step 4 (optional):** Microsoft To Do sync

---

## Step 1: Put the app online (GitHub Pages)

1. Create a free account at **github.com**.
2. Click **+** at the top right, then **New repository**. Name it `mahlzeit`, choose **Public**, and click **Create repository**.
3. On the next page, click **uploading an existing file**. Drag in **everything in this folder**, including the `tools` and `logo-options` folders. Then click **Commit changes**.
   (The hidden `.github` folder usually doesn't upload this way. That's fine: Step 3 adds it by hand.)
4. Go to **Settings → Pages**. Set **Source: Deploy from a branch** and **Branch: main / (root)**, then click **Save**.
5. After a minute or two, your app is live at **`https://YOUR-USERNAME.github.io/mahlzeit/`**. Write this address down. This is the address you'll send your partner.

---

## Step 2: Live sync between your phones (Supabase)

1. Create a free account at **supabase.com** and click **New project**. Pick any name and password, and choose the **Frankfurt (eu-central-1)** region.
2. Open **SQL Editor → New query**. Paste in the contents of `supabase-setup.sql`. Near the top, **replace `you@example.com` with your email and `partner@example.com` with your partner's email**. These two addresses are the household list: only they can sign in. Click **Run**. You should see "Success".
3. Go to **Authentication → URL Configuration**:
   - **Site URL:** your app address from Step 1
   - **Redirect URLs:** add the same address
4. Go to **Authentication → Emails → Magic Link** (it may be called *Email Templates*). Add this line to the email text, then save:
   `Your code: {{ .Token }}`
   The emails then contain a 6-digit code, which works inside an app installed on your home screen.
5. Go to **Project Settings → API** (or **API Keys**) and copy three things:
   - the **Project URL**
   - the **anon public** key
   - the **service_role** key (keep this one secret; it's only needed in Step 3)
6. In GitHub, open `config.js`, click the ✏️ pencil, and fill in only the first two:
   ```js
   supabaseUrl: 'https://xxxx.supabase.co',
   supabaseAnonKey: 'eyJhbGciOi…',
   ```
   Click **Commit changes**. Wait a minute, then reload the app.
7. Sign in on your phone with your email and the 6-digit code. Your partner does the same on theirs (see *Your partner's first sign-in* below).

After this, every swap, new recipe and tick shows up on the other phone within a second or two.

**Security:** the anon key is meant to be public, because only the emails on your household list can read or change anything. **Never put the service_role key into `config.js`.**

---

## Step 3: Automatic weekly plan (keeps Supabase awake)

A small free GitHub job runs twice a day and does three things:
- It touches your Supabase project, so it never counts as "inactive" and doesn't pause.
- Every **Friday**, it creates **next week's plan** if you haven't made one yet. It uses your settings, favourites and your own recipes, skips recipes you removed, and never overwrites a plan you already started. When you open the app you'll see "🤖 This plan was made automatically". Swap anything you like, or tap **👍 Looks good**.
- Once a week it saves a tiny "heartbeat" file, because GitHub switches off scheduled jobs in repositories that have been quiet for 60 days.

To set it up:

1. In your GitHub repository, go to **Settings → Secrets and variables → Actions → New repository secret** and add two secrets:
   - Name `SUPABASE_URL`, value your Project URL
   - Name `SUPABASE_SERVICE_KEY`, value the **service_role** key

   GitHub keeps secrets hidden, even in a public repository.
2. Go back to the repository's **Code** tab and click **Add file → Create new file**. For the name, type exactly:
   `.github/workflows/mahlzeit.yml`
   Open `tools/mahlzeit-workflow.yml` from this folder, copy everything, and paste it in. Click **Commit changes**.
3. Go to the **Actions** tab. If GitHub asks, click **I understand… enable them**. Then open **mahlzeit weekly plan**, click **Run workflow**, and click the green button. After about 30 seconds you should see a ✅. Click it to read which week was planned.

The plan appears on **Friday** (`PLAN_DAY: fri` in that file). To get it on a different day, change it to `thu`, `sat`, `sun` and so on (the plan then appears from that day on).

---

## Step 4: Microsoft To Do sync (optional)

mahlzeit keeps a To Do list called **"mahlzeit 🛒"** in step with the app:

- It's automatic, with no button to press. Whenever the shopping list changes (on either phone, or through the automatic Friday plan) and whenever you open the app, the To Do list updates within a few seconds.
- Ticks go both ways, and anything you type into that list in To Do (like *toilet paper*) is added to mahlzeit's list.
- The one limit: mahlzeit can only talk to To Do while the app is open on a phone. The Friday plan reaches To Do the first time either of you opens mahlzeit after it's made.
- Your other To Do lists are never touched.

1. Go to **entra.microsoft.com** (or portal.azure.com) and open **App registrations → New registration**.
   - **Name:** mahlzeit
   - **Supported account types:** *Accounts in any organizational directory and personal Microsoft accounts*
   - **Redirect URI:** platform **Single-page application (SPA)**, with your app address from Step 1, ending in `/`
   - Click **Register**.
2. Copy the **Application (client) ID** and paste it into `config.js` as `msClientId: '…'`. Commit.
3. In the app, open the shopping list and tap **Connect Microsoft To Do**. Sign in and accept "Read and write your tasks".
4. Each of you can connect your own Microsoft account. Because the shopping list itself is shared through Supabase, each person's "mahlzeit 🛒" list follows the same list.

If your work account isn't allowed to register apps, ask IT, or register with a personal Microsoft account. To create the registration with a personal account you may need a free Azure account.

---

---

## Your partner's first sign-in

1. Send them the app address from Step 1 (`https://YOUR-USERNAME.github.io/mahlzeit/`).
2. On their phone they open it, enter **their own email** (the one you put on the household list) and tap **Send code**.
3. They type the 6-digit code from the email. They're in, and they see the same plans and shopping list as you.
4. To install: **iPhone** → open in Safari → Share → **Add to Home Screen**. **Android** → open in Chrome → ⋮ → **Install app**.

They stay signed in on that phone. If they ever get signed out, they ask for a new code the same way.

**If you add a person or change an email later:** open Supabase → **SQL Editor → New query**, and run
`insert into public.household (email) values ('new@example.com');`

## Install it on your phones

- **iPhone:** open the address in **Safari**, tap **Share**, then **Add to Home Screen**.
- **Android:** open it in **Chrome**, tap **⋮**, then **Install app** (or **Add to Home screen**).

## If something doesn't work

| What you see | What to do |
|---|---|
| "Couldn't load from the cloud — check that your email is on the household list" | The email you signed in with isn't on the list. Add it (see above) and sign in again. Check for typos. |
| The code email doesn't arrive | Look in spam. Ask for only one code and wait a few minutes. The free built-in email sender in Supabase is limited, so repeated requests can be held back. |
| The code doesn't work | Make sure you added `Your code: {{ .Token }}` to the Magic Link email in Step 2.4, and use the newest email. |
| "This device only" instead of "Synced" | `config.js` is empty or has a typo. Re-copy the Project URL and the anon key (Step 2.6) and commit. |
| The app looks old after an update | Close the app completely and reopen it, or reload twice. |
| A Friday plan didn't appear | Open the **Actions** tab on GitHub and read the last run. The most common cause is a missing secret (Step 3.1). |
| Supabase says the project is paused | Free projects pause after a week of inactivity. Open the project in Supabase and click **Restore project**. Your data is kept. The Step 3 job normally prevents this. |

## Backups

The free Supabase plan has no automatic backups. Once a month, open **⚙️ Settings → 💾 Backup** and save the file somewhere safe. **Restore from file** brings everything back.

## Security in one paragraph

The `anon` key in `config.js` is meant to be public: on its own it can't read anything, because the household list decides who gets in. The `service_role` key is different: it can do anything. It lives only in GitHub Secrets and must never go into `config.js`, a chat, or an email.

## Updating the app

When Claude sends you a new version, upload the new `index.html`, `mahlzeit-engine.js` and anything else that changed to the same repository. Keep your `config.js`.

1. Open your repository on github.com and click **Add file → Upload files**.
2. Drag in the changed files (same names as before; GitHub replaces them) and click **Commit changes**.
3. Wait about a minute for GitHub Pages to publish, then close and reopen the app on your phones (once or twice, because the phone keeps a saved copy).

Your plans, ratings, notes and your own recipes are stored in Supabase, so an update never touches them.

### Adding or changing recipes

You have two ways, and you can mix them:

- **In the app, no update needed.** Recipes → ✨ New recipe → ✍️ Type it. The recipe is saved in Supabase and appears on both phones straight away. Built-in recipes you don't want can be taken out for both of you: open the recipe and tap **🗑 Remove** (you can bring it back under More → 🗑 Removed).
- **Ask Claude (this project's chat).** Send the recipe links or tell Claude what to remove or change. Claude adds the recipes to the built-in list in metric units, and sends you a new `mahlzeit-engine.js` (and `index.html` if the app itself changed). Upload them as above. If Claude also updated the Claude-hosted version, that one changes instantly with no upload.

Tip: keep the zip Claude last sent you. If a future chat starts without the files, upload that zip there and Claude can carry on from it.
