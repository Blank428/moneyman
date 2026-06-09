# MoneyMan — Full Setup Guide
## From zip file to live app with real BMO sync

---

## What you're building

By the end of this guide you'll have:
- MoneyMan running live at a real URL (e.g. `moneyman-koah.vercel.app`)
- Your BMO chequing and credit card accounts connected through Plaid
- Transactions and balances syncing on demand

Estimated time: **45–60 minutes**, most of which is account setup rather than technical work.

---

## What you need before starting

- A computer with a terminal (Terminal on Mac)
- An internet connection
- Your BMO online banking credentials (needed near the end)

---

## Phase 1 — Install Node.js

Node.js runs the build tools. You might already have it.

**Check if you have it:**
```
node --version
```

If you see `v20.x.x` or higher, skip to Phase 2.

If you see "command not found":

1. Go to **https://nodejs.org**
2. Click the **LTS** button (not Current)
3. Download and run the installer
4. Close your terminal, open a new one, run `node --version` again

---

## Phase 2 — Get the app running locally

**Step 1 — Unzip the project**

Unzip `MoneyMan-v0.3.0.zip` somewhere you'll remember. Your Desktop is fine.

**Step 2 — Open a terminal in the project folder**

Open Terminal, type `cd ` (with a space after it), drag the `moneyman` folder into the terminal window, press Enter.

Result: `cd /Users/yourname/Desktop/moneyman`

**Step 3 — Install dependencies**

```
npm install
```

Takes 30–60 seconds. A lot of text scrolls by — normal.

**Step 4 — Run it**

```
npm run dev
```

You'll see:
```
  ➜  Local:   http://localhost:5173/
```

Open `http://localhost:5173`. The app loads clean with no data — exactly how it should look on first launch.

The bank connect button in Settings won't work until Phase 5. Everything else is fully functional — you can log shifts, add transactions manually, set goals, and edit budgets.

**To stop the dev server:** `Ctrl + C`

---

## Phase 3 — Create a Plaid account

Plaid is the service that connects to BMO. You log in to your bank through Plaid's secure UI — this app never sees your BMO credentials.

**Step 1 — Sign up**

Go to **https://dashboard.plaid.com/signup**

Fill in your details. Use a personal/individual account type.

**Step 2 — Verify your email**

Check your inbox and click the verification link.

**Step 3 — Set your use case (required for Canada)**

This step is mandatory before you can connect any real Canadian bank.

1. In the dashboard left sidebar, click **Link** → **Customization**
2. Click **Create a new customization** (or edit the default one)
3. Scroll to the **Data Transparency Messaging** section
4. Enable it and select a use case — choose **"Personal finance management"**
5. Click **Publish**

You only need to do this once.

**Step 4 — Get your API keys**

1. In the left sidebar, click **Team Settings** → **Keys**
2. You'll see:
   - **Client ID** — a long string like `5f3a...`
   - **Sandbox secret** — for testing with fake banks
   - **Production secret** — for real BMO (available immediately on your Trial plan)

Keep this tab open.

---

## Phase 4 — Test locally with Sandbox (fake bank)

Before connecting your real BMO, verify the whole pipeline works using Plaid's test environment. This is worth doing — it means if something's broken, you catch it with fake data, not real credentials.

**Step 1 — Create a .env.local file**

In your `moneyman` folder, create a new file called `.env.local` (note the dot at the start). Open it in any text editor and add:

```
PLAID_CLIENT_ID=paste_your_client_id_here
PLAID_SECRET=paste_your_sandbox_secret_here
PLAID_ENV=sandbox
VITE_API_BASE=http://localhost:3000
```

Replace the values with your actual keys from the Plaid dashboard.

**Step 2 — Install the Vercel CLI to run the API locally**

```
npm install -g vercel
```

**Step 3 — Run the full app locally (frontend + API)**

Instead of `npm run dev`, use:
```
vercel dev
```

The first time it runs, it'll ask you a few questions:
- "Set up and deploy?" → Y
- "Which scope?" → your personal account
- "Link to existing project?" → N
- "Project name?" → moneyman
- "In which directory?" → ./ (just press Enter)

After setup, it'll start at `http://localhost:3000`

**Step 4 — Test the connection**

1. Open `http://localhost:3000`
2. Go to **Settings**
3. Tap **"Connect BMO via Plaid"**
4. In the Plaid window, search for any bank (e.g. "TD Bank")
5. Use these test credentials:
   - Username: `user_good`
   - Password: `pass_good`
6. Complete the flow

You should see "BMO connected via Plaid" and a Sync button appear. Tap **Sync now** — fake transactions will load.

If this works, the integration is solid.

---

## Phase 5 — Push code to GitHub

Vercel deploys from GitHub. This is the simplest way to host everything.

**Step 1 — Create a GitHub account**

If you don't have one: **https://github.com** → Sign up. Free account is fine.

**Step 2 — Create a new repository**

1. Click the **+** icon → **New repository**
2. Name it `moneyman`
3. Set to **Private** (this is your personal finance app)
4. Click **Create repository**

**Step 3 — Push your code**

In your terminal (inside the moneyman folder):

```
git init
git add .
git commit -m "Initial build"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/moneyman.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

If GitHub asks for a password and rejects it:
1. Go to GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)
2. Generate a new token, check the **repo** scope
3. Use that token as the password

---

## Phase 6 — Deploy to Vercel

**Step 1 — Sign up for Vercel**

Go to **https://vercel.com** → **Sign up** → **Continue with GitHub**

**Step 2 — Import your project**

1. Click **Add New** → **Project**
2. Find `moneyman` in your GitHub repos → click **Import**
3. Vercel auto-detects it's a Vite project

**Step 3 — Add environment variables**

Before clicking Deploy, scroll to **Environment Variables** and add these:

| Name | Value |
|------|-------|
| `PLAID_CLIENT_ID` | Your Client ID from Plaid |
| `PLAID_SECRET` | Your **Production** secret (not sandbox) |
| `PLAID_ENV` | `production` |
| `VITE_API_BASE` | Leave blank for now |

Click **Add** after each one.

**Step 4 — Deploy**

Click **Deploy**. Takes about 60–90 seconds. You'll get a URL like `moneyman-abc123.vercel.app`.

**Step 5 — Update VITE_API_BASE**

Now that you have a URL:
1. Vercel project → **Settings** → **Environment Variables**
2. Edit `VITE_API_BASE` → set it to your full deployment URL with no trailing slash:
   ```
   https://moneyman-abc123.vercel.app
   ```
3. Save

**Step 6 — Redeploy**

Go to **Deployments** tab → three dots on the latest deployment → **Redeploy**

Your app is now live.

---

## Phase 7 — Connect your real BMO

**Important:** You're on a Trial plan, which gives you immediate Production access — no waiting for approval. BMO is fully supported. You can connect right away.

1. Open your live Vercel URL on your phone or computer
2. Go to **Settings**
3. Tap **"Connect BMO via Plaid"**
4. In the Plaid window, search for **"BMO"** or **"Bank of Montreal"**
5. Sign in with your BMO online banking credentials
6. Select which accounts to share — select both your **chequing** and **credit card** accounts so both show up in MoneyMan
7. Confirm

**Step 2 — First sync**

Tap **Sync now**. Plaid pulls up to 24 months of transaction history. For a full account history this may take 15–30 seconds. After that, syncs are incremental and much faster.

Your balance updates automatically from your BMO chequing account.

---

## Phase 8 — Set it up as a PWA on your phone

Since MoneyMan is a Progressive Web App, you can install it on your home screen.

**On iPhone (Safari):**
1. Open your Vercel URL in Safari (not Chrome — must be Safari for iOS PWA install)
2. Tap the Share button (box with arrow pointing up)
3. Scroll down, tap **"Add to Home Screen"**
4. Tap **"Add"**

Opens full-screen with no browser chrome, like a native app.

**On Android (Chrome):**
1. Open your Vercel URL in Chrome
2. Tap the three-dot menu
3. Tap **"Add to Home screen"** or **"Install app"**

---

## You're done

Your app is live, connected to your real accounts, and installable on your phone.

**Day-to-day use:**

- **Shifts:** Log shifts before they happen as "Booked". When the paycheck lands, tap "Mark paid" and enter the actual deposit amount.
- **Spending:** Your transactions auto-populate from BMO. Tap "Sync now" whenever you want fresh data (from Settings or by tapping the BMO badge on the home screen). Add cash transactions manually using the + button.
- **Goals:** Create savings goals with a target amount and deadline. When you transfer money to a savings account, tap "Update balance" on the goal to log the new total.
- **Budgets:** Edit the default budget amounts to match your actual monthly numbers — tap the edit icon on any category.

---

## Troubleshooting

**"Failed to create link token"**
Your `PLAID_CLIENT_ID` or `PLAID_SECRET` is wrong or missing. Go to Vercel → Settings → Environment Variables and double-check them. Make sure there are no extra spaces. Redeploy after changing.

**BMO won't show up in Plaid**
You're either still in sandbox mode (`PLAID_ENV=sandbox`) or the use case wasn't set in Link Customization. Check both.

**"ITEM_LOGIN_REQUIRED" after syncing**
BMO invalidated the session (usually happens after a password change or security update). Go to Settings → Disconnect → reconnect BMO.

**Transactions not appearing after sync**
Check that the sync returned a success message. If it says "Already up to date" but you expect new transactions, try disconnecting and reconnecting your bank to reset the sync cursor.

**App shows blank white screen after deploying**
Check the Vercel deployment logs for build errors. Usually a missing environment variable. Make sure all four vars are set before deploying.

**"command not found: git"**
Download Git from **https://git-scm.com/downloads**, install it, then re-run the git commands.

**Can't install as PWA on iPhone**
Must use Safari, not Chrome or Firefox. Chrome on iOS cannot install PWAs.
