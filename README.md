# RizqBoard

**Halal jobs, Muslim businesses, and barakah.**

RizqBoard is an original Muslim careers and business platform by **Al-Islam MD (Muslim Developers)**, with its own name, emerald-and-gold design, and copy. Live at **https://al-islam-dn.github.io/rizqboard/** (GitHub Pages, repo `Al-Islam-DN/rizqboard`).

Renamed to RizqBoard on Dec 11, 2026 because the previous name was already used by other websites. Firebase project, accounts, and listings are unchanged (legacy project ID `ummahworks-al-islam-md`).

Real listings only. Accounts are instant with no approval needed. **Business listings** — jobs, companies, directory listings, and events — are **reviewed before they go public**.

## Run locally

No build step. Serve the folder (ES modules need http, not file://):

```bash
cd ~/workspace/rizqboard
python3 -m http.server 8000
# then open http://localhost:8000
```

## What's inside

- **Auth-state UI (V14, asset v2026.12.12.14)** — when signed in, Create account / Sign in prompts are hidden everywhere (nav, hero, footer, FAQ, guards); hero shows My Profile / Messages / Post a Job, job alerts show Manage my alerts with account email prefilled. Signed-out visitors still see Sign in / Create account. Auth CTAs stay hidden until Firebase resolves sign-in state, so signed-in users never see a Create-account flash.
- **Dark Glassmorphism + profile dashboard (V13, asset v2026.12.12.13)** — dark emerald/black frosted-glass theme site-wide (glass header/cards/modals, gold accents). Signed-in **Profile** page (`#/profile`): avatar initials, completeness, edit name/account type/headline/bio/location/skills/website/contact email/phone with public + contact visibility toggles, public profile preview, saved jobs, my listings, applications, job alerts (delete), messages shortcut/unread, account settings (verification status/send verification, password-reset email, sign out). Public owner profiles (`publicProfiles`, owner-written/public-read) open from listings via “Owner profile” and can be messaged. **V13 Firestore rules must be published** for profile saves/public profiles.

- **Professional layout (V12, asset v2026.12.12.12)** — clean topbar + white header/nav, emerald hero with search and trust row, browse-by-category tiles, how-it-works steps, featured-employers strip, consistent cards/buttons/typography, mobile responsive. Original RizqBoard emerald/gold identity and copy; job-board structure only, no third-party assets/text.

- **Real accounts (Firebase Auth + Firestore)** — Regular sign in, Employee sign in, and Create account (Job seeker / Employer / Business / Student; Founder is owner-only for dawude627@gmail.com only for now — add al-islam-md@agentmail.to later after Dawud creates that account himself — enforced in UI and Firestore rules, and is not a public signup choice; signed-in users can change account type in the account banner without changing role/status), email/password plus Google.
- **Business listings reviewed before public** — account creation, regular sign-in, and Google sign-in need no approval; new accounts start `approved`. Jobs, companies, directory listings, and events start `pending`. Only `approved` business listings are shown publicly. Approved employees/admins get a Review Queue for pending business listings only.
- **Employee sign in** — same Firebase login, but the account must have `role` employee/admin and `status` approved, otherwise it is signed back out with an explanation.
- **Jobs board** — approved jobs only, prayer-friendly benefit filters (Jumu'ah time, Prayer breaks, Eid off, Halal workplace), search, sort, save jobs to your account, apply with profile name/email/message.
- **Companies / Directory / Events** — approved entries only, plus the real Al-Islam MD company, Al-Islam MD + Al-Quran Al Ghani directory entries, and the real Developing Webskill Course ($50).
- **Products & Deals** — Al-Islam MD's real offers and prices ($100 subdomain website, $125 real-domain website, $50 Webskill Course, $50–$100+ Hifz/Madrasah/School websites, $100–$125 nonprofit, +$25 Play Store publishing add-on, $25–$100+ updates).
- **Your submissions** — signed-in users see their own pending/approved/rejected submissions.
- **Rich company profiles (V11)** — website, about, our story, owner name, contact email, optional phone, location, category, hiring/pays badges, benefits, and offers, on cards and a View profile detail. Submission/edit forms include these fields.
- **Messaging (V11)** — signed-in users tap Message owner on companies/jobs/directory listings, or Message about website order on Al-Islam MD products. In-site inbox at `#/messages` with conversations, thread replies, and unread badge. Firestore `conversations` + `messages`, participants only, sender = signed-in uid. No email is sent. Al-Islam MD messages go to the Founder/admin account.
- **Job alerts** — saved to your account (email sending is a later step).
- **Accessibility** — labels, focus states, Esc closes modals, aria-live counts, skip link, responsive mobile nav.

## Firebase setup (one time)

1. Firebase Console → use the existing project `ummahworks-al-islam-md` (legacy project ID, kept so accounts/listings stay intact).
2. Add a **Web app**, copy its config, and paste it into **`firebase-config.js`** — replace the `FIREBASE_CONFIG` placeholder values. That file is the only place config goes. The web `apiKey` is a public project identifier, not a secret; `firestore.rules` controls access.
3. Authentication → Sign-in method → enable **Email/Password** and **Google**.
4. Authentication → Settings → Authorized domains → add **`al-islam-dn.github.io`** (and `localhost` for local testing).
5. Firestore Database → create database (production mode).
6. Firestore → Rules → paste the contents of **`firestore.rules`** → Publish.
7. Push the site files to GitHub `main`; GitHub Pages republishes automatically. Bump the `?v=` asset version in `index.html`/`app.js` on each release so browsers fetch fresh files.

Until step 2 is done, the site stays browsable and sign-in shows an honest "Accounts are being set up" notice.

## First admin (Dawud)

1. Open RizqBoard → Create account with your email, or Continue with Google. Your account is approved immediately; no account review.
2. Firebase Console → Firestore → `users` collection → open your document.
3. Set **`role`** to `admin` and **`status`** to `approved`.
4. Sign in with **Employee sign in**. The Review Queue appears in the nav.

## Employee approval flow

1. Employee creates a regular account first (instant, no approval needed) or signs in with Google.
2. Admin in Firestore Console sets their `role` to `employee` (keep `status` = `approved`). Only admins can grant employee/admin roles; employees cannot promote anyone or change user role/status.
3. Employee uses **Employee sign in** and can approve/reject pending business listings: jobs, companies, directory listings, and events. Accounts are never in the Review Queue.

## Data model

- `users/{uid}` — name, email, accountType, role (`regular`/`employee`/`admin`), status (`approved`; legacy `pending_review` regular accounts auto-migrate to `approved` on sign-in), savedJobIds, createdAt.
- `jobs/{id}` — title, company, location, category, type, salary, benefits[], description, ownerUid, status (`pending`/`approved`/`rejected`), createdAt, reviewedBy/At.
- `companies/{id}` — name, category, location, website, about, benefits[], hiringStatus (`hiring`/`not_hiring`, required), paysEmployees (boolean, required), ownerUid, status, createdAt, reviewedBy/At. Owners can edit their own company; approved stays public, status/owner cannot change. Companies page has a Hiring only filter and hiring/pays badges.
- `directory/{id}` — name, category, location, link, description, ownerUid, status, createdAt, reviewedBy/At.
- `events/{id}` — title, when, where, price, link, description, ownerUid, status, createdAt, reviewedBy/At.
- `applications/{id}` — jobId, jobTitle, applicantUid, name, email, message, status, createdAt.
- `jobAlerts/{id}` — ownerUid, email, keywords, status, createdAt.

Security is enforced in `firestore.rules`: accounts are created regular + `approved` immediately; account profiles are private to owner + admin; nobody can self-promote to employee/admin; employees cannot change user role/status; business listing submissions are created `pending` only; public read is approved business listings only; only staff approve/reject business listings.

## Honest limits

- Email sending (alerts, application notifications, approval notices) is not wired yet; alerts/applications are stored in Firestore.
- No payments yet for featured jobs/sponsorships.
- Al-Islam MD company/directory/course entries are built into the page as approved real entries; every other business listing must be submitted and approved in Firestore.

## Links

- RizqBoard: https://al-islam-dn.github.io/rizqboard/
- Al-Islam MD: https://al-islam-md.netlify.app
- Al-Islam MD main site: https://business-1-phi.vercel.app
- Al-Quran Al Ghani (free): https://al-quran-al-ghani.vercel.app

## Separate pages (v4)

Top navigation is always visible, like a business website. Each option is its own linkable page (hash route, back/forward works):

- `#/home` — hero, featured Al-Islam MD, page previews, job alerts, FAQ
- `#/jobs` — prayer-friendly jobs board
- `#/companies` — approved companies
- `#/directory` — business directory
- `#/events` — events & courses
- `#/products` — Products & Deals (Al-Islam MD offers)
- `#/post-job` — submit job/company/directory/event for review
- `#/review` — Review Queue (approved employees/admins only)

## Editable Al-Islam MD listing (v4)

- When Dawud is signed in as **admin**, an **“Edit Al-Islam MD listing”** button appears on Home (featured card), Companies, Directory, and Products & Deals pages.
- Editable: company name, tagline/category, location, website, contact email, about, benefits chips, hiring status, pays-employees choice, directory description/link, and the full offers list (title, price, description, link; add/remove offers).
- Fixed **Made By Al-Islam MD** badge (bottom-right) expands on hover/focus/tap and links to al-islam-md.netlify.app.
- Data model: one Firestore document **`siteListings/al-islam-md`** with fields `name, category, location, website, contactEmail, about, benefits[], directoryDescription, directoryLink, offers[{title,price,description,link}], status: "approved", ownerUid, updatedBy, updatedAt`.
- Public site loads `siteListings/al-islam-md` when present and approved; otherwise it falls back to the built-in real Al-Islam MD defaults, so the site never breaks if the document is missing/offline.
- Admin edits go public immediately. Regular users and employees cannot edit the Al-Islam MD listing; employees only review other business listings.
- **Rules change to publish:** replace Firestore rules with the updated `firestore.rules` in this folder. It adds `siteListings` (public read approved only, admin-only write of `al-islam-md`) and allows admin create/update of `companies/al-islam-md` and `directory/al-islam-md` as approved. Accounts stay instant; other business listings stay pending until staff approval.

- **Rules change to publish (v6):** updated `firestore.rules` requires valid hiringStatus/paysEmployees on company create and on Al-Islam MD siteListing save, and allows company owners to update only their own company without changing ownerUid/status/createdAt/review fields.

- **Guided Tour (v7):** first visit shows a one-time tour (`rizqboard_tour_seen` in localStorage) with Next/Back/Skip and highlighted targets; replay anytime with the header/footer Tour button.

## V10 (security + bug fixes + UI polish)

- Company submission now sends `hiringStatus`/`paysEmployees` (v9 create-path bug fixed).
- All user links render through `safeUrl()` (https-only, `rel="noopener noreferrer"`); Firestore rules enforce `https://` or empty for website/link fields.
- Founder locked in rules to Dawud's UID + `dawude627@gmail.com` + verified email; profile email must equal Auth email and cannot be changed by owner.
- Staff least-privilege: review updates only status/review fields, no approving own submissions, deletes admin-only, applications/alerts owner + admin only.
- Approved-company sensitive edits (name/website/about/hiring/pays) go back to `pending` review and hide until approved; minor edits stay public.
- Submissions/applications/alerts/company edits require an existing approved profile; field type/length/benefit/timestamp validation added.
- Password reset + verification-email UI (signup stays instant); saved jobs namespaced per user and cleared on sign-out; profile-creation race guard; Google create keeps chosen account type.
- UI: visible hero labels/edit button, gold contrast/focus, header + 1080px mobile menu, dark ♛ FOUNDER chip, bigger hiring/pay badges, Pays-employees-only filter, mobile Tour + dim/dots, form option pills, success/error messages.
- **Rules change to publish (v10):** replace Firestore rules with updated `firestore.rules`, then push site files (cache `?v=2026.12.11.10`).
