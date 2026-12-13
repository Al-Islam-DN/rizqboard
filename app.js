import { FIREBASE_CONFIG, isFirebaseConfigured } from "./firebase-config.js?v=2026.12.12.11";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

const safeUrl = u => {
  const s = String(u || "").trim();
  return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : "";
};
const extLink = (url, label, cls = "btn btn-gold btn-small") => {
  const u = safeUrl(url);
  return u ? `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : "";
};
function setFormMsg(el, text, kind = "") {
  if (!el) return;
  el.textContent = text || "";
  el.classList.toggle("error", kind === "error");
  el.classList.toggle("success", kind === "success");
}
const BENEFITS = ["Jumu'ah time", "Prayer breaks", "Eid off", "Halal workplace"];
const FIREBASE_VERSION = "10.14.1";
const configured = isFirebaseConfigured(FIREBASE_CONFIG);

const defaultOffers = [
  ["Professional Business Website (Subdomain)", "$100", "Fast setup corporate or business website on a subdomain."],
  ["Professional Business Website (Real Domain)", "$125", "Full custom domain business website."],
  ["Developing Webskill Course", "$50", "Al-Islam D Webskill Academy digital development training."],
  ["Hifz Website & Portal", "$50–$100+", "Quran memorization tracking and student portal. Prices vary by scope."],
  ["Madrasah Website", "$50–$100+", "Islamic studies and madrasah community website. Prices vary by scope."],
  ["School & Academy Website", "$50–$100+", "Educational institution portal with student admissions. Prices vary by scope."],
  ["Nonprofit Organization Website", "$100–$125", "Charity, donation, and community outreach platform."],
  ["Custom LMS & Portal", "Custom price", "Advanced learning management systems and custom portals."],
  ["Google Play Store App Publishing", "+$25 add-on", "Publish your Android or web app directly onto the Google Play Store."],
  ["Website Update & Upgrade", "$25–$100+", "Feature additions, redesigns, and content updates depending on scope."]
];

const defaultListing = {
  id: "al-islam-md", real: true, status: "approved", name: "Al-Islam MD",
  category: "Web Development", location: "Remote / New York",
  website: "https://al-islam-md.netlify.app", contactEmail: "al-islam-md@agentmail.to",
  ownerName: "Dawud Ehtasham", phone: "",
  story: "Al-Islam MD started to help the Ummah online: free Quran tools like Al-Quran Al Ghani, RizqBoard for halal jobs and Muslim businesses, and affordable websites for masjids, madrasahs, schools, and businesses.",
  about: "Muslim-led web development company led by Dawud Ehtasham, Owner & Lead Developer. Builders of Al-Quran Al Ghani, Hifz portals, madrasah and school websites, business websites, and Google Play apps.",
  benefits: BENEFITS,
  directoryDescription: "Websites and portals for masjids, madrasahs, schools, nonprofits, and Muslim businesses.",
  directoryLink: "https://al-islam-md.netlify.app",
  offers: defaultOffers.map(([title, price, description]) => ({ title, price, description, link: "https://al-islam-md.netlify.app" }))
};
let alIslamListing = structuredClone(defaultListing);

// Real, approved Al-Islam MD entries. Everything else must come from
// Firestore with status "approved" after employee/admin review.
const realCompaniesBase = [{
  id: "al-islam-md", real: true, status: "approved", name: "Al-Islam MD",
  category: "Web Development", location: "Remote / New York",
  website: "https://al-islam-md.netlify.app",
  about: "Muslim-led web development company led by Dawud Ehtasham, Owner & Lead Developer. Builders of Al-Quran Al Ghani, Hifz portals, madrasah and school websites, business websites, and Google Play apps.",
  benefits: BENEFITS
}];
const realDirectoryBase = [
  { id: "al-islam-md", real: true, status: "approved", name: "Al-Islam MD", category: "Web Development", location: "Remote / New York", description: "Websites and portals for masjids, madrasahs, schools, nonprofits, and Muslim businesses.", link: "https://al-islam-md.netlify.app" },
  { id: "al-quran-al-ghani", real: true, status: "approved", name: "Al-Quran Al Ghani", category: "Quran Website", location: "Online", description: "Free Quran website with recitation, Hifz tools, exact 15-line pages, and a Muslim AI popup.", link: "https://al-quran-al-ghani.vercel.app" }
];
const realEvents = [{
  id: "developing-webskill-course", real: true, status: "approved",
  title: "Developing Webskill Course", when: "Enroll anytime",
  where: "Online · Al-Islam D Webskill Academy", price: "$50",
  description: "Learn digital development skills and start building real websites.",
  link: "https://al-islam-md.netlify.app"
}];

const realCompanies = () => [{ ...alIslamListing, about: alIslamListing.about }];
const realDirectory = () => [
  { id: "al-islam-md", real: true, status: "approved", name: alIslamListing.name, category: alIslamListing.category, location: alIslamListing.location, description: alIslamListing.directoryDescription || alIslamListing.about, link: alIslamListing.directoryLink || alIslamListing.website, ownerName: alIslamListing.ownerName, contactEmail: alIslamListing.contactEmail, phone: alIslamListing.phone, story: alIslamListing.story },
  realDirectoryBase[1]
];
let fb = null;              // Firebase modules + app/auth/db once loaded
let currentUser = null;     // Firebase Auth user
let authResolved = false;   // hide auth CTAs until Firebase tells us signed-in state (no Create-account flash)
let profile = null;         // users/{uid} document
let approvedJobs = [];
let approvedCompanies = [];
let approvedDirectory = [];
let approvedEvents = [];
let mySubmissions = [];
let myApplications = [];
let myJobAlerts = [];
let conversations = [];
let activeConversationId = null;
let unsubConversations = null;
let unsubThread = null;
let saved = new Set();
const savedKey = () => currentUser ? `uw_saved_${currentUser.uid}` : "uw_saved_guest";
function clearSavedStorage() {
  try { Object.keys(localStorage).filter(k => k.startsWith("uw_saved")).forEach(k => localStorage.removeItem(k)); } catch {}
}

const ACCOUNT_TYPES = ["Job seeker", "Founder", "Employer", "Business", "Student"];
const PUBLIC_ACCOUNT_TYPES = ["Job seeker", "Employer", "Business", "Student"];
// Founder is locked to the owner Gmail only for now. Add al-islam-md@agentmail.to later, after Dawud creates that account himself.
const FOUNDER_OWNER_EMAILS = ["dawude627@gmail.com"];
const FOUNDER_OWNER_UID = "xs8uSBVKwKVrlALHPouJOaHKi2h2";
const canBeFounder = (email, uid) => FOUNDER_OWNER_EMAILS.includes(String(email || "").trim().toLowerCase())
  && (!uid || uid === FOUNDER_OWNER_UID);
const selectableAccountTypes = (email, uid) => canBeFounder(email, uid) ? ACCOUNT_TYPES : PUBLIC_ACCOUNT_TYPES;
const isStaff = () => Boolean(profile && ["employee", "admin"].includes(profile.role) && profile.status === "approved");
const isAdmin = () => Boolean(profile && profile.role === "admin" && profile.status === "approved");
function renderEditButtons() { $$("[data-edit-alislam]").forEach(b => { b.hidden = !isAdmin(); }); }
const chips = arr => `<div class="chips">${(arr || []).map(b => `<span class="chip">${esc(b)}</span>`).join("")}</div>`;
const badge = item => item.status === "pending" ? `<span class="badge pending">Pending review</span>`
  : item.status === "rejected" ? `<span class="badge rejected">Rejected</span>`
  : item.real ? `<span class="badge real">Al-Islam MD</span>`
  : `<span class="badge approved">Approved</span>`;
const companyBadges = c => {
  const out = [];
  if (c.hiringStatus === "hiring") out.push(`<span class="badge hiring">● Hiring</span>`);
  else if (c.hiringStatus === "not_hiring") out.push(`<span class="badge not-hiring">○ Not hiring</span>`);
  if (c.paysEmployees === true) out.push(`<span class="badge pays">✓ Pays employees</span>`);
  else if (c.paysEmployees === false) out.push(`<span class="badge volunteer">! Does not pay employees</span>`);
  return out.length ? `<div class="company-badges">${out.join("")}</div>` : "";
};
const isOwnCompany = c => Boolean(currentUser && c.ownerUid === currentUser.uid && c.id !== "al-islam-md");
const validEmail = e => !e || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e).trim());
const clampStr = (v, n) => String(v ?? "").trim().slice(0, n);
const contactLine = c => [c.ownerName ? `Owner: ${c.ownerName}` : "", c.contactEmail || "", c.phone || ""].filter(Boolean).join(" · ");
const recipientFor = item => (item && item.ownerUid) || FOUNDER_OWNER_UID;
const messageBtn = (item, label = "Message owner") => {
  const to = recipientFor(item);
  if (currentUser && to === currentUser.uid) return `<span class="badge approved">Your listing</span>`;
  return `<button class="btn btn-emerald btn-small" type="button" data-message data-to="${esc(to)}" data-context-type="${esc(item._ctxType || "company")}" data-context-id="${esc(item.id || "")}" data-context-title="${esc(item._ctxTitle || item.name || item.title || "")}" data-recipient-name="${esc(item.ownerName || item.name || item.company || "Business owner")}">${esc(label)}</button>`;
};
const ownerProfileBtn = item => item && item.ownerUid ? `<button class="btn btn-gold btn-small" type="button" data-owner-profile="${esc(item.ownerUid)}" data-owner-name="${esc(item.ownerName || item.name || item.company || "Owner")}">Owner profile</button>` : "";
const initials = name => String(name || "RizqBoard user").trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()||"").join("") || "RB";
const tsValue = v => v?.toMillis ? v.toMillis() : (v?.seconds ? v.seconds * 1000 : Date.parse(v || 0) || 0);

function setAuthMessage(msg) { $("#authMsg").textContent = msg || ""; }
function requireConfigured(msgEl) {
  if (configured) return true;
  const msg = "Accounts are being set up. Firebase is not connected yet, so this is paused.";
  if (msgEl) msgEl.textContent = msg;
  $("#setupBanner").hidden = false;
  return false;
}
function requireSignedIn(msgEl) {
  if (!requireConfigured(msgEl)) return false;
  if (currentUser) return true;
  if (msgEl) msgEl.textContent = "Please sign in first. Business listings are reviewed before going public.";
  openAuth("regular");
  return false;
}

/* ---------------- Rendering ---------------- */
function updateStats() {
  $("#statJobs").textContent = approvedJobs.length;
  $("#statCompanies").textContent = realCompanies().length + approvedCompanies.filter(c => c.id !== "al-islam-md").length;
  $("#statDirectory").textContent = realDirectory().length + approvedDirectory.length;
  $("#savedCount").textContent = saved.size;
  renderEditButtons();
}

function renderJobs() {
  const kw = $("#filterKeyword").value.trim().toLowerCase();
  const cat = $("#filterCategory").value;
  const type = $("#filterType").value;
  const sort = $("#filterSort").value;
  const benefits = $$('input[name="benefit"]:checked', $("#jobFilters")).map(i => i.value);
  const savedOnly = $("#savedOnly").checked;
  let jobs = approvedJobs.filter(j => {
    const hay = `${j.title} ${j.company} ${j.location} ${j.category} ${j.description}`.toLowerCase();
    return (!kw || hay.includes(kw)) && (!cat || j.category === cat) && (!type || j.type === type)
      && benefits.every(b => (j.benefits || []).includes(b)) && (!savedOnly || saved.has(j.id));
  });
  jobs.sort((a, b) => sort === "title" ? a.title.localeCompare(b.title)
    : sort === "company" ? a.company.localeCompare(b.company)
    : tsValue(b.createdAt) - tsValue(a.createdAt));
  $("#jobResultCount").textContent = approvedJobs.length === 0
    ? "No approved jobs yet."
    : `${jobs.length} approved job${jobs.length === 1 ? "" : "s"} found`;
  $("#noJobs").hidden = jobs.length > 0;
  $("#noJobs").textContent = approvedJobs.length === 0
    ? "No approved jobs yet. Employers can post a job for review."
    : "No approved jobs match those filters yet. Try clearing a filter.";
  $("#jobList").innerHTML = jobs.map(j => `
    <article class="card">
      ${badge(j)}
      <h3>${esc(j.title)}</h3>
      <p class="meta"><strong>${esc(j.company)}</strong> · ${esc(j.location)}</p>
      <p class="meta">${esc(j.category)} · ${esc(j.type)}${j.salary ? " · " + esc(j.salary) : ""}</p>
      ${chips(j.benefits)}
      <p>${esc(String(j.description || "").slice(0, 150))}${String(j.description || "").length > 150 ? "…" : ""}</p>
      <div class="actions">
        <button class="btn btn-gold btn-small" data-apply="${esc(j.id)}">View &amp; Apply</button>
        <button class="btn btn-emerald btn-small" data-save="${esc(j.id)}" aria-pressed="${saved.has(j.id)}">${saved.has(j.id) ? "Saved" : "Save"}</button>
        ${messageBtn({ ...j, _ctxType: "job", _ctxTitle: j.title })} ${ownerProfileBtn(j)}
      </div>
    </article>`).join("");
  updateStats();
}

function openJob(id) {
  const j = approvedJobs.find(x => x.id === id);
  if (!j) return;
  $("#modalBody").innerHTML = `
    ${badge(j)}
    <h3 id="modalTitle">${esc(j.title)}</h3>
    <p class="meta"><strong>${esc(j.company)}</strong> · ${esc(j.location)} · ${esc(j.category)} · ${esc(j.type)}${j.salary ? " · " + esc(j.salary) : ""}</p>
    ${chips(j.benefits)}
    <p>${esc(j.description)}</p>
    <div class="actions">${messageBtn({ ...j, _ctxType: "job", _ctxTitle: j.title }, "Message employer")}</div>
    <form id="applyForm" class="panel-form" style="box-shadow:none">
      <h4 style="margin:0">Apply for this job</h4>
      <p class="section-copy">You must be signed in to apply. Your application is visible to you and Al-Islam MD reviewers.</p>
      <label>Your name <input name="name" required value="${esc(profile?.name || "")}"></label>
      <label>Email <input name="email" type="email" required value="${esc(currentUser?.email || "")}"></label>
      <label>Message <textarea name="message" rows="4" placeholder="Assalamu alaikum, I am interested because…"></textarea></label>
      <button class="btn btn-gold" type="submit">Submit application</button>
      <p class="form-msg" id="applyMsg" aria-live="polite"></p>
    </form>`;
  $("#jobModal").hidden = false;
  $("#modalClose").focus();
  $("#applyForm").addEventListener("submit", async e => {
    e.preventDefault();
    const msg = $("#applyMsg");
    if (!requireSignedIn(msg)) return;
    const fd = new FormData(e.target);
    try {
      await fb.fs.addDoc(fb.fs.collection(fb.db, "applications"), {
        jobId: clampStr(j.id,200), jobTitle: clampStr(j.title,200), applicantUid: currentUser.uid,
        name: clampStr(fd.get("name"),120), email: clampStr(fd.get("email"),200), message: clampStr(fd.get("message"),5000),
        status: "pending", createdAt: fb.fs.serverTimestamp()
      });
      setFormMsg(msg, "Application submitted. Jazakumullah khayran!", "success");
      e.target.reset();
    } catch (err) { msg.textContent = friendlyError(err); }
  });
}
function closeModal() { $("#jobModal").hidden = true; }

function renderCompanies() {
  const hiringOnly = $("#hiringOnly")?.checked;
  const paysOnly = $("#paysOnly")?.checked;
  const all = [ ...realCompanies(), ...approvedCompanies.filter(c => c.id !== 'al-islam-md')];
  const list = all.filter(c => (!hiringOnly || c.hiringStatus === "hiring") && (!paysOnly || c.paysEmployees === true));
  $("#companyResultCount").textContent = (hiringOnly || paysOnly)
    ? `${list.length} matching compan${list.length === 1 ? "y" : "ies"} found`
    : `${all.length} approved compan${all.length === 1 ? "y" : "ies"}`;
  $("#noCompanies").hidden = list.length > 0;
  $("#noCompanies").textContent = (hiringOnly || paysOnly)
    ? "No approved companies match those filters yet."
    : "No approved companies yet. Add your company for review below.";
  $("#companyList").innerHTML = list.map(c => `
    <article class="card">
      ${badge(c)}
      <h3>${esc(c.name)}</h3>
      <p class="meta">${esc(c.category)} · ${esc(c.location || "")}</p>
      ${contactLine(c) ? `<p class="meta">${esc(contactLine(c))}</p>` : ""}
      <p>${esc(c.about || c.description || "")}</p>
      ${c.story ? `<p><strong>Our story:</strong> ${esc(String(c.story).slice(0, 220))}${String(c.story).length > 220 ? "…" : ""}</p>` : ""}
      ${companyBadges(c)}
      ${chips(c.benefits)}
      <div class="actions">
        ${extLink(c.website, "Visit website")}
        ${c.id === "al-islam-md" ? `<a class="btn btn-emerald btn-small" href="https://business-1-phi.vercel.app" target="_blank" rel="noopener noreferrer">Main site</a>` : ""}
        <button class="btn btn-gold btn-small" type="button" data-view-company="${esc(c.id)}">View profile</button>
        ${messageBtn({ ...c, _ctxType: "company", _ctxTitle: c.name })} ${ownerProfileBtn(c)}
        ${isOwnCompany(c) ? `<button class="btn btn-emerald btn-small" type="button" data-edit-company="${esc(c.id)}">Edit my company</button>` : ""}
      </div>
    </article>`).join("");
  updateStats();
}

function renderDeals() {
  const list = (alIslamListing.offers && alIslamListing.offers.length) ? alIslamListing.offers : defaultListing.offers;
  $("#dealList").innerHTML = list.map((o, i) => `
    <article class="card"><span class="badge real">Al-Islam MD</span><h3>${esc(o.title)}</h3><p class="price">${esc(o.price)}</p><p>${esc(o.description)}</p>
    <div class="actions">${extLink(o.link || alIslamListing.website, "Order / learn more", "btn btn-emerald btn-small")}
    ${messageBtn({ id: "offer-" + i, ownerUid: FOUNDER_OWNER_UID, ownerName: alIslamListing.ownerName || "Dawud Ehtasham", name: "Al-Islam MD", _ctxType: "website-order", _ctxTitle: o.title + " (" + o.price + ")" }, "Message about website order")}</div></article>`).join("");
  renderEditButtons();
}
function renderFeatured() {
  $("#featuredName").textContent = alIslamListing.name || "Al-Islam MD";
  $("#featuredAbout").textContent = alIslamListing.about || defaultListing.about;
  const w = $("#featuredWebsite"); w.href = safeUrl(alIslamListing.website) || defaultListing.website; w.rel = "noopener noreferrer";
  $("#featuredCompanyBadges").innerHTML = companyBadges(alIslamListing);
  const fo = $("#featuredOwner"); if (fo) fo.textContent = contactLine(alIslamListing);
  renderEditButtons();
}
function renderListing() { renderFeatured(); renderCompanies(); renderDirectory(); renderDeals(); }

function renderDirectory() {
  const q = $("#dirSearch").value.trim().toLowerCase();
  const cat = $("#dirCategory").value;
  const list = [ ...realDirectory(), ...approvedDirectory.filter(d => d.id !== 'al-islam-md')].filter(d => {
    const hay = `${d.name} ${d.category} ${d.location} ${d.description}`.toLowerCase();
    return (!q || hay.includes(q)) && (!cat || d.category === cat);
  });
  $("#noDirectory").hidden = list.length > 0;
  $("#directoryList").innerHTML = list.map(d => `
    <article class="card">${badge(d)}<h3>${esc(d.name)}</h3><p class="meta">${esc(d.category)} · ${esc(d.location || "")}</p>
    ${contactLine(d) ? `<p class="meta">${esc(contactLine(d))}</p>` : ""}
    <p>${esc(d.description)}</p>
    ${d.story ? `<p><strong>Our story:</strong> ${esc(String(d.story).slice(0, 220))}${String(d.story).length > 220 ? "…" : ""}</p>` : ""}
    <div class="actions">${extLink(d.link, "Visit")}${messageBtn({ ...d, _ctxType: "directory", _ctxTitle: d.name })} ${ownerProfileBtn(d)}</div></article>`).join("");
  updateStats();
}

function renderEvents() {
  const list = [...realEvents, ...approvedEvents];
  $("#noEvents").hidden = list.length > 0;
  $("#eventList").innerHTML = list.map(e => `
    <article class="card">${badge(e)}<h3>${esc(e.title)}</h3><p class="meta">${esc(e.when)} · ${esc(e.where)}</p>${e.price ? `<p class="price">${esc(e.price)}</p>` : ""}<p>${esc(e.description)}</p>
    ${e.link ? `<div class="actions">${extLink(e.link, e.real ? "Enroll" : "Learn more")}</div>` : ""}</article>`).join("");
}

function renderMySubmissions() {
  const wrap = $("#mySubmissions");
  wrap.hidden = !currentUser;
  if (!currentUser) return;
  $("#mySubmissionList").innerHTML = mySubmissions.length ? mySubmissions.map(s => `
    <article class="card">${badge(s)}<h3>${esc(s.title || s.name)}</h3>
    <p class="meta">${esc(s.kind)} · ${esc(s.status === "pending" ? "Waiting for review" : s.status)}</p>
    <p>${esc(s.description || s.about || "")}</p>
    ${s.collection === "companies" ? companyBadges(s) : ""}
    ${s.collection === "companies" ? `<div class="actions"><button class="btn btn-emerald btn-small" type="button" data-edit-company="${esc(s.id)}">Edit my company</button></div>` : ""}
    </article>`).join("")
    : `<p class="empty">You have not submitted anything yet. Jobs, companies, listings, and events you submit will show here while they wait for review.</p>`;
}

function renderAccount() {
  const mg = $("#messagesGuard"), ml = $("#messagesLayout");
  if (mg) mg.hidden = Boolean(currentUser);
  if (ml) ml.hidden = !currentUser;
  const banner = $("#accountBanner");
  // V14: once an account exists / user is signed in, never show
  // Create account / Sign in prompts anywhere. Signed-in users get
  // Profile / Messages / Post a Job instead.
  const signedIn = Boolean(currentUser);
  if (authResolved) {
    $$("[data-auth-only]").forEach(el => { el.hidden = signedIn; });
    $$("[data-signed-in-only]").forEach(el => { el.hidden = !signedIn; });
  }
  if (signedIn) closeAuth();
  const heroCopy = $("#heroCopy");
  if (heroCopy) heroCopy.textContent = signedIn
    ? "Welcome back. Manage your profile, check your messages, post a job, or browse prayer-friendly work and Muslim businesses."
    : "Find prayer-friendly work, discover Muslim companies, list your masjid, madrasah, school, shop, or service — all in one place. Accounts are instant. Business listings are reviewed before they go public.";
  const postIntro = $("#postJobIntro");
  if (postIntro) postIntro.textContent = signedIn
    ? "Submit below. Business listings are reviewed before going public, so nothing appears publicly until an Al-Islam MD employee or admin approves it."
    : "Sign in first, then submit. Business listings are reviewed before going public, so nothing appears publicly until an Al-Islam MD employee or admin approves it.";
  const alertIntro = $("#alertIntro");
  if (alertIntro) alertIntro.textContent = signedIn
    ? "Save alerts to your account, or manage your existing alerts in your Profile. Email sending will be added after launch."
    : "Sign in to save alerts to your account. Email sending will be added after launch.";
  const alertEmail = $("#alertForm [name=email]");
  if (alertEmail && signedIn && currentUser.email && !alertEmail.value) alertEmail.value = currentUser.email;
  $("#signInBtn").hidden = !authResolved || signedIn;
  $("#signOutBtn").hidden = !currentUser;
  $("#reviewNav").hidden = !isStaff();
  const pn=$("#profileNav"); if(pn) pn.hidden = !currentUser;
  $("#reviewGuard").hidden = isStaff();
  $("#refreshReview").hidden = !isStaff();
  renderEditButtons();
  if (!currentUser) { banner.hidden = true; banner.textContent = ""; renderProfile(); return; }
  const label = !profile ? "Account loading…"
    : profile.role === "admin" && profile.status === "approved" ? "Admin"
    : profile.role === "employee" && profile.status === "approved" ? "Employee"
    : "Approved account";
  banner.hidden = false;
  const accountType = ACCOUNT_TYPES.includes(profile?.accountType) ? profile.accountType : "Job seeker";
  banner.innerHTML = `<strong>Assalamu alaikum${profile?.name ? ", " + esc(profile.name) : ""}.</strong>
    Account status: <span class="badge approved">${esc(label)}</span>
    Account type: <span class="badge account-type${accountType === "Founder" ? " founder" : ""}">${accountType === "Founder" ? "♛ " : ""}${esc(accountType)}</span>
    <label class="account-type-label">Change account type
      <select id="accountTypeSelect" aria-label="Change account type">
        ${selectableAccountTypes(currentUser?.email || profile?.email, currentUser?.uid).map(t => `<option ${t === accountType ? "selected" : ""}>${esc(t)}</option>`).join("")}
      </select>
    </label>
    <span class="form-msg" id="accountTypeMsg" aria-live="polite"></span>
    ${currentUser && !currentUser.emailVerified ? `<button class="btn btn-emerald btn-small" type="button" data-send-verification>Send verification email</button>` : ""}
    <span class="account-note">Business listings you submit are reviewed before going public.</span>
    ${isStaff() ? `<a href="#/review">Open review queue</a>` : ""} <a href="#/profile">Manage profile</a>`;
  renderProfile();
}

/* ---------------- Firebase ---------------- */
function friendlyError(err) {
  const code = err?.code || "";
  const map = {
    "auth/invalid-email": "That email does not look right. Please check it.",
    "auth/user-not-found": "No account found with that email. Create an account first.",
    "auth/wrong-password": "Incorrect password. Please try again.",
    "auth/invalid-credential": "Email or password is incorrect. Please try again.",
    "auth/email-already-in-use": "That email already has an account. Sign in instead.",
    "auth/weak-password": "Password is too weak. Use at least 6 characters.",
    "auth/operation-not-allowed": "That sign-in method is not enabled yet in Firebase. Please tell Al-Islam MD admin.",
    "auth/popup-closed-by-user": "Google sign-in was closed before finishing.",
    "auth/unauthorized-domain": "This website domain is not authorized in Firebase yet. Admin: add al-islam-dn.github.io in Authentication settings.",
    "permission-denied": "Permission denied by Firestore rules. If you are the Founder/admin, the latest rules may still need publishing in Firebase Console.",
    "unavailable": "Firebase is temporarily unavailable. Please try again in a moment."
  };
  return map[code] || err?.message || "Something went wrong. Please try again.";
}

async function initFirebase() {
  if (!configured) {
    authResolved = true; renderAccount();
    $("#setupBanner").hidden = false;
    $$("#authModal .auth-panel button, #authModal .auth-panel input, #authModal .auth-panel select").forEach(el => { el.disabled = true; });
    setAuthMessage("Accounts are being set up. Firebase is not connected yet.");
    return;
  }
  const base = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-firestore.js`)
  ]);
  const app = appMod.initializeApp(FIREBASE_CONFIG);
  fb = { app, auth: authMod.getAuth(app), db: fsMod.getFirestore(app), authMod, fs: fsMod };
  await loadPublicData();
  authMod.onAuthStateChanged(fb.auth, async user => {
    authResolved = true;
    currentUser = user;
    profile = null;
    if (user) {
      await ensureProfile(user);
      await loadProfile(user.uid);
      saved = new Set(profile?.savedJobIds || store.get(savedKey(), []));
      store.set(savedKey(), [...saved]);
      await loadMySubmissions(); await loadMyApplicationsAlerts();
      subscribeConversations();
      if (isStaff()) await loadReviewQueue();
    } else {
      stopMessaging();
      mySubmissions = []; myApplications=[]; myJobAlerts=[];
      saved = new Set();
      clearSavedStorage();
    }
    renderAccount(); renderJobs(); renderMySubmissions(); renderListing(); renderConversations();
  });
}

const ensureProfileInFlight = new Map();
async function ensureProfile(user, extra = {}) {
  const key = user.uid;
  if (ensureProfileInFlight.has(key)) {
    await ensureProfileInFlight.get(key);
    if (extra.accountType && PUBLIC_ACCOUNT_TYPES.includes(extra.accountType)) {
      const snap = await fb.fs.getDoc(fb.fs.doc(fb.db, "users", user.uid));
      if (snap.exists() && snap.data().accountType !== extra.accountType) {
        await fb.fs.updateDoc(fb.fs.doc(fb.db, "users", user.uid), {
          accountType: extra.accountType, ...(extra.name ? { name: extra.name } : {}),
          updatedAt: fb.fs.serverTimestamp()
        }).catch(() => {});
      }
    }
    return;
  }
  const promise = ensureProfileInner(user, extra);
  ensureProfileInFlight.set(key, promise);
  try { await promise; } finally { ensureProfileInFlight.delete(key); }
}
async function ensureProfileInner(user, extra = {}) {
  const ref = fb.fs.doc(fb.db, "users", user.uid);
  const snap = await fb.fs.getDoc(ref);
  if (!snap.exists()) {
    await fb.fs.setDoc(ref, {
      name: extra.name || user.displayName || "",
      email: user.email || "",
      accountType: (ACCOUNT_TYPES.includes(extra.accountType) && (extra.accountType !== "Founder" || canBeFounder(user.email, user.uid))) ? extra.accountType : "Job seeker",
      role: "regular",
      status: "approved",
      savedJobIds: [],
      createdAt: fb.fs.serverTimestamp(),
      updatedAt: fb.fs.serverTimestamp()
    });
  } else if (snap.data().role === "regular" && snap.data().status === "pending_review") {
    // Legacy migration: accounts created under the old model were marked
    // pending_review. Accounts need no approval, so approve our own
    // regular account. Rules allow only this narrow transition.
    try {
      await fb.fs.updateDoc(ref, {
        status: "approved",
        updatedAt: fb.fs.serverTimestamp()
      });
    } catch (err) {
      console.warn("Legacy account approval migration will retry after rules publish", err);
    }
  }
}
async function loadProfile(uid) {
  const snap = await fb.fs.getDoc(fb.fs.doc(fb.db, "users", uid));
  profile = snap.exists() ? { id: uid, ...snap.data() } : null;
}

async function queryApproved(collectionName) {
  const q = fb.fs.query(fb.fs.collection(fb.db, collectionName), fb.fs.where("status", "==", "approved"));
  const snap = await fb.fs.getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
async function loadPublicData() {
  try {
    [approvedJobs, approvedCompanies, approvedDirectory, approvedEvents] = await Promise.all([
      queryApproved("jobs"), queryApproved("companies"), queryApproved("directory"), queryApproved("events")
    ]);
    const listingSnap = await fb.fs.getDoc(fb.fs.doc(fb.db, "siteListings", "al-islam-md"));
    if (listingSnap.exists() && listingSnap.data().status === "approved") {
      alIslamListing = { ...structuredClone(defaultListing), ...listingSnap.data(), id: "al-islam-md", real: true };
    }
  } catch (err) {
    console.warn("RizqBoard public data load failed", err);
  }
  renderJobs(); renderListing(); renderEvents();
}

async function loadMySubmissions() {
  if (!currentUser || !fb) { mySubmissions = []; return; }
  const kinds = [["jobs", "Job"], ["companies", "Company"], ["directory", "Directory listing"], ["events", "Event / course"]];
  const results = [];
  for (const [col, kind] of kinds) {
    try {
      const q = fb.fs.query(fb.fs.collection(fb.db, col), fb.fs.where("ownerUid", "==", currentUser.uid));
      const snap = await fb.fs.getDocs(q);
      snap.docs.forEach(d => results.push({ id: d.id, collection: col, kind, ...d.data() }));
    } catch (err) { console.warn("My submissions load failed", col, err); }
  }
  mySubmissions = results.sort((a, b) => tsValue(b.createdAt) - tsValue(a.createdAt));
}

/* ---------------- Auth UI ---------------- */
function openAuth(tab = "regular") {
  if (currentUser) { closeAuth(); return; } // already signed in: no sign-in/create prompts
  if (!$("#tourLayer").hidden) endTour();
  $("#authModal").hidden = false;
  switchAuthTab(tab);
  if (!configured) setAuthMessage("Accounts are being set up. Firebase is not connected yet.");
  $(`#panel-${tab} input`)?.focus();
}
function closeAuth() { $("#authModal").hidden = true; }
function switchAuthTab(tab) {
  $$("[data-auth-tab]").forEach(btn => {
    const active = btn.dataset.authTab === tab;
    btn.setAttribute("aria-selected", String(active));
    btn.classList.toggle("active", active);
  });
  ["regular", "employee", "create"].forEach(name => { $(`#panel-${name}`).hidden = name !== tab; });
  setAuthMessage(configured ? "" : "Accounts are being set up. Firebase is not connected yet.");
}

async function finishSignIn(mode, extra = {}) {
  authResolved = true;
  await ensureProfile(currentUser, extra);
  await loadProfile(currentUser.uid);
  if (mode === "employee" && !isStaff()) {
    await fb.authMod.signOut(fb.auth);
    currentUser = null; profile = null;
    renderAccount();
    throw new Error("Employee access is approved by Al-Islam MD admin only. Regular users should use Regular sign in.");
  }
  renderAccount();
  closeAuth();
  if (isStaff()) { await loadReviewQueue(); location.hash = "#/review"; }
}

async function emailSignIn(form, mode) {
  if (!requireConfigured($("#authMsg"))) return;
  const fd = new FormData(form);
  setAuthMessage("Signing in…");
  try {
    const cred = await fb.authMod.signInWithEmailAndPassword(fb.auth, fd.get("email"), fd.get("password"));
    currentUser = cred.user;
    await finishSignIn(mode);
  } catch (err) { setAuthMessage(friendlyError(err)); }
}
async function googleSignIn(mode, extra = {}) {
  if (!requireConfigured($("#authMsg"))) return;
  setAuthMessage("Opening Google sign-in…");
  try {
    try { sessionStorage.setItem("rizqboard_google_extra", JSON.stringify(extra)); } catch {}
    const provider = new fb.authMod.GoogleAuthProvider();
    const cred = await fb.authMod.signInWithPopup(fb.auth, provider);
    currentUser = cred.user;
    let stored = {};
    try { stored = JSON.parse(sessionStorage.getItem("rizqboard_google_extra") || "{}"); sessionStorage.removeItem("rizqboard_google_extra"); } catch {}
    await finishSignIn(mode, { ...stored, ...extra });
  } catch (err) { setAuthMessage(friendlyError(err)); }
}
async function createAccount(form) {
  if (!requireConfigured($("#authMsg"))) return;
  const fd = new FormData(form);
  setAuthMessage("Creating your account…");
  try {
    const cred = await fb.authMod.createUserWithEmailAndPassword(fb.auth, fd.get("email"), fd.get("password"));
    authResolved = true; currentUser = cred.user;
    if (fd.get("name")) await fb.authMod.updateProfile(cred.user, { displayName: fd.get("name") }).catch(() => {});
    await ensureProfile(cred.user, { name: fd.get("name"), accountType: fd.get("accountType") });
    await fb.authMod.sendEmailVerification(cred.user).catch(() => {});
    await loadProfile(cred.user.uid);
    renderAccount();
    setAuthMessage("Account created. Verification email sent — your account works right away. You can use RizqBoard right away. Business listings you submit are reviewed before going public.");
    form.reset();
    setTimeout(closeAuth, 1400);
  } catch (err) { setAuthMessage(friendlyError(err)); }
}

/* ---------------- Review queue ---------------- */
async function loadReviewQueue() {
  if (!isStaff() || !fb) return;
  const msg = $("#reviewMsg");
  msg.textContent = "Loading review queue…";
  const groups = [
    ["jobs", "Job", "pending"],
    ["companies", "Company", "pending"],
    ["directory", "Directory listing", "pending"],
    ["events", "Event / course", "pending"]
  ];
  const items = [];
  try {
    for (const [col, kind, status] of groups) {
      const q = fb.fs.query(fb.fs.collection(fb.db, col), fb.fs.where("status", "==", status));
      const snap = await fb.fs.getDocs(q);
      snap.docs.forEach(d => items.push({ id: d.id, collection: col, kind, ...d.data() }));
    }
  } catch (err) { msg.textContent = friendlyError(err); return; }
  items.sort((a, b) => tsValue(a.createdAt) - tsValue(b.createdAt));
  $("#noReview").hidden = items.length > 0;
  msg.textContent = items.length ? `${items.length} item${items.length === 1 ? "" : "s"} waiting for review.` : "";
  $("#reviewList").innerHTML = items.map(item => `
    <article class="card review-card">
      <span class="badge pending">Pending review</span>
      <h3>${esc(item.title || item.name || item.email || item.id)}</h3>
      <p class="meta">${esc(item.kind)}${item.email ? " · " + esc(item.email) : ""}${item.company ? " · " + esc(item.company) : ""}${item.category ? " · " + esc(item.category) : ""}${item.location ? " · " + esc(item.location) : ""}</p>
      ${contactLine(item) ? `<p class="meta">${esc(contactLine(item))}</p>` : ""}
      <p>${esc(item.description || item.about || "")}</p>
      ${item.story ? `<p><strong>Story:</strong> ${esc(item.story)}</p>` : ""}
      ${(item.website || item.link) ? `<p class="meta">Link (check before opening): ${safeUrl(item.website || item.link) ? `<a href="${esc(safeUrl(item.website || item.link))}" target="_blank" rel="noopener noreferrer">${esc(item.website || item.link)}</a>` : esc(item.website || item.link) + " (blocked: not https)"}</p>` : ""}
      ${item.collection === "companies" ? companyBadges(item) : ""}
      ${chips(item.benefits)}
      <div class="actions">
        <button class="btn btn-gold btn-small" data-review="approved" data-collection="${esc(item.collection)}" data-id="${esc(item.id)}">Approve</button>
        <button class="btn btn-emerald btn-small" data-review="rejected" data-collection="${esc(item.collection)}" data-id="${esc(item.id)}">Reject</button>
      </div>
    </article>`).join("");
}

async function reviewItem(collectionName, id, decision) {
  const msg = $("#reviewMsg");
  try {
    await fb.fs.updateDoc(fb.fs.doc(fb.db, collectionName, id), {
      status: decision,
      reviewedBy: currentUser.uid,
      reviewedAt: fb.fs.serverTimestamp(),
      updatedAt: fb.fs.serverTimestamp()
    });
    setFormMsg(msg, decision === "approved" ? "Approved. This business listing is now public." : "Rejected. This business listing stays hidden.", "success");
    await loadReviewQueue();
    await loadPublicData();
  } catch (err) { msg.textContent = friendlyError(err); }
}


/* ---------------- Edit Al-Islam MD listing (admin only) ---------------- */
function offerRow(o = {}) {
  return `<div class="offer-row">
    <label>Offer title <input name="offerTitle" value="${esc(o.title || "")}" required></label>
    <label>Price <input name="offerPrice" value="${esc(o.price || "")}" required></label>
    <label>Description <input name="offerDescription" value="${esc(o.description || "")}"></label>
    <label>Link <input name="offerLink" type="url" value="${esc(o.link || "")}" placeholder="https://…"></label>
    <button class="btn btn-emerald btn-small" type="button" data-remove-offer>Remove</button>
  </div>`;
}
function openEditListing() {
  if (!isAdmin()) { openAuth("employee"); setAuthMessage("Only the Al-Islam MD admin can edit this listing. Employee sign in as admin."); return; }
  const f = $("#editListingForm");
  const setVal = (name, value) => { f.querySelector(`[name="${name}"]`).value = value || ""; };
  setVal("name", alIslamListing.name);
  setVal("category", alIslamListing.category);
  setVal("location", alIslamListing.location);
  setVal("website", alIslamListing.website);
  setVal("contactEmail", alIslamListing.contactEmail);
  setVal("ownerName", alIslamListing.ownerName); setVal("phone", alIslamListing.phone);
  setVal("about", alIslamListing.about); setVal("story", alIslamListing.story);
  setVal("benefits", (alIslamListing.benefits || []).join(", "));
  $$('input[name="hiringStatus"]', f).forEach(r => { r.checked = r.value === alIslamListing.hiringStatus; });
  $$('input[name="paysEmployees"]', f).forEach(r => { r.checked = typeof alIslamListing.paysEmployees === "boolean" && r.value === String(alIslamListing.paysEmployees); });
  setVal("directoryDescription", alIslamListing.directoryDescription);
  setVal("directoryLink", alIslamListing.directoryLink);
  $("#offerEditor").innerHTML = (alIslamListing.offers || []).map(offerRow).join("");
  $("#editListingMsg").textContent = "";
  $("#editListingModal").hidden = false;
  f.querySelector('[name="name"]').focus();
}
function closeEditListing() { $("#editListingModal").hidden = true; }
async function saveEditListing(form) {
  const msg = $("#editListingMsg");
  if (!isAdmin()) { msg.textContent = "Admin only. Sign in as the Al-Islam MD admin to edit this listing."; return; }
  const fd = new FormData(form);
  const titles = fd.getAll("offerTitle"), prices = fd.getAll("offerPrice"),
        descs = fd.getAll("offerDescription"), links = fd.getAll("offerLink");
  const offers = titles.map((title, i) => ({
    title: String(title).trim(), price: String(prices[i] || "").trim(),
    description: String(descs[i] || "").trim(), link: safeUrl(links[i])
  })).filter(o => o.title && o.price);
  const data = {
    name: fd.get("name"), category: fd.get("category"), location: fd.get("location"),
    website: safeUrl(fd.get("website")), contactEmail: fd.get("contactEmail"), ownerName: fd.get("ownerName"), phone: fd.get("phone"), about: fd.get("about"), story: fd.get("story"),
    benefits: String(fd.get("benefits") || "").split(",").map(x => x.trim()).filter(x => BENEFITS.includes(x)).slice(0, 4),
    hiringStatus: fd.get("hiringStatus"), paysEmployees: fd.get("paysEmployees") === "true",
    directoryDescription: fd.get("directoryDescription"), directoryLink: safeUrl(fd.get("directoryLink")),
    offers, status: "approved", ownerUid: currentUser.uid,
    updatedBy: currentUser.uid, updatedAt: fb.fs.serverTimestamp()
  };
  msg.textContent = "Saving…";
  try {
    await fb.fs.setDoc(fb.fs.doc(fb.db, "siteListings", "al-islam-md"), data, { merge: true });
    alIslamListing = { ...alIslamListing, ...data, id: "al-islam-md", real: true };
    renderListing();
    msg.textContent = "Saved. Your Al-Islam MD listing is updated publicly.";
    setTimeout(closeEditListing, 900);
  } catch (err) { msg.textContent = friendlyError(err); }
}

/* ---------------- Edit own company ---------------- */
let editingCompany = null;
function openEditCompany(id) {
  const company = approvedCompanies.find(c => c.id === id)
    || mySubmissions.find(s => s.collection === "companies" && s.id === id);
  if (!company || !isOwnCompany(company)) return;
  editingCompany = company;
  const f = $("#editCompanyForm");
  const setVal = (name, value) => { f.querySelector(`[name="${name}"]`).value = value || ""; };
  setVal("name", company.name); setVal("category", company.category);
  setVal("location", company.location); setVal("website", company.website);
  setVal("ownerName", company.ownerName); setVal("contactEmail", company.contactEmail); setVal("phone", company.phone);
  setVal("about", company.about || company.description); setVal("story", company.story);
  $$('input[name="hiringStatus"]', f).forEach(r => { r.checked = r.value === company.hiringStatus; });
  $$('input[name="paysEmployees"]', f).forEach(r => { r.checked = typeof company.paysEmployees === "boolean" && r.value === String(company.paysEmployees); });
  $$('input[name="benefit"]', f).forEach(i => { i.checked = (company.benefits || []).includes(i.value); });
  setFormMsg($("#editCompanyMsg"), company.status === "approved"
    ? "Approved company: minor edits stay public. Changing name, website, about, hiring, or pay sends it back to review and hides it until approved again."
    : "Saving keeps its current review status (rejected companies go back to pending).");
  $("#editCompanyModal").hidden = false;
  f.querySelector('[name="name"]').focus();
}
function closeEditCompany() { $("#editCompanyModal").hidden = true; editingCompany = null; }
async function saveEditCompany(form) {
  const msg = $("#editCompanyMsg");
  if (!editingCompany || !isOwnCompany(editingCompany)) { msg.textContent = "Only the company owner can edit this listing."; return; }
  const fd = new FormData(form);
  const data = {
    name: fd.get("name"), category: fd.get("category"), location: fd.get("location"),
    website: safeUrl(fd.get("website")), ownerName: fd.get("ownerName"), contactEmail: fd.get("contactEmail"), phone: fd.get("phone"), about: fd.get("about"), story: fd.get("story"), benefits: fd.getAll("benefit"),
    hiringStatus: fd.get("hiringStatus"), paysEmployees: fd.get("paysEmployees") === "true",
    updatedAt: fb.fs.serverTimestamp()
  };
  const sensitiveChanged = ["name", "website", "about", "story", "ownerName", "contactEmail", "phone", "hiringStatus", "paysEmployees"]
    .some(k => String(editingCompany[k] ?? "") !== String(data[k] ?? ""));
  const goesToReview = editingCompany.status === "approved" && sensitiveChanged;
  if (goesToReview || editingCompany.status === "rejected") data.status = "pending";
  msg.textContent = "Saving…";
  try {
    // OwnerUid is never sent. Status is only sent as approved/rejected -> pending for re-review.
    await fb.fs.updateDoc(fb.fs.doc(fb.db, "companies", editingCompany.id), data);
    const local = { ...data, status: data.status || editingCompany.status, updatedAt: new Date() };
    approvedCompanies = goesToReview
      ? approvedCompanies.filter(c => c.id !== editingCompany.id)
      : approvedCompanies.map(c => c.id === editingCompany.id ? { ...c, ...local } : c);
    mySubmissions = mySubmissions.map(s => s.collection === "companies" && s.id === editingCompany.id ? { ...s, ...local } : s);
    renderCompanies(); renderMySubmissions();
    setFormMsg(msg, goesToReview
      ? "Saved and sent back to review. It is hidden until an employee/admin approves it again."
      : editingCompany.status === "approved"
        ? "Saved. Your company stays approved and public."
        : "Saved. It is waiting for review.", "success");
    setTimeout(closeEditCompany, 900);
  } catch (err) { msg.textContent = friendlyError(err); }
}

/* ---------------- Submissions ---------------- */
async function submitPending(collectionName, data, msgEl, successText) {
  if (!requireSignedIn(msgEl)) return false;
  try {
    const limits = { title:160, company:160, name:160, location:160, category:80, type:40, salary:80, price:80, when:160, where:160, description:5000, about:5000, story:5000, ownerName:120, contactEmail:200, phone:40, website:500, link:500 };
    const clean = { ...data };
    for (const [k, n] of Object.entries(limits)) if (typeof clean[k] === "string") clean[k] = clean[k].trim().slice(0, n);
    await fb.fs.addDoc(fb.fs.collection(fb.db, collectionName), {
      ...clean,
      ownerUid: currentUser.uid,
      status: "pending",
      createdAt: fb.fs.serverTimestamp(),
      updatedAt: fb.fs.serverTimestamp()
    });
    setFormMsg(msgEl, successText, "success");
    await loadMySubmissions();
    renderMySubmissions();
    return true;
  } catch (err) { setFormMsg(msgEl, friendlyError(err), "error"); return false; }
}

async function toggleSaved(id) {
  saved.has(id) ? saved.delete(id) : saved.add(id);
  store.set(savedKey(), [...saved]);
  renderJobs();
  if (configured && currentUser && fb) {
    try {
      await fb.fs.updateDoc(fb.fs.doc(fb.db, "users", currentUser.uid), {
        savedJobIds: [...saved], updatedAt: fb.fs.serverTimestamp()
      });
      if (profile) profile.savedJobIds = [...saved];
    } catch (err) { console.warn("Saved jobs sync failed", err); }
  }
}


/* ---------------- Separate pages (hash routes) ---------------- */
const ROUTES = {
  "home": "Home", "jobs": "Jobs", "companies": "Companies", "directory": "Directory",
  "events": "Events & Courses", "products": "Products & Deals", "post-job": "Post a Job", "review": "Review Queue", "messages": "Messages", "profile": "Profile"
};
function currentRoute() {
  const h = location.hash.replace(/^#\/?/, "").split("?")[0];
  if (!h || h === "top" || h === "main") return "home";
  const legacy = { deals: "products" };
  return ROUTES[h] ? h : (legacy[h] || "home");
}
function showPage() {
  const route = currentRoute();
  $$("[data-page]").forEach(sec => { sec.hidden = sec.dataset.page !== route; });
  $$("[data-route-link]").forEach(a => {
    const active = a.dataset.routeLink === route;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.title = route === "home"
    ? "RizqBoard — Halal jobs, Muslim businesses, and barakah"
    : `${ROUTES[route]} · RizqBoard`;
  $("#mainNav").classList.remove("open");
  $("#navToggle").setAttribute("aria-expanded", "false");
  $("#navToggle").textContent = "Menu";
  window.scrollTo({ top: 0 });
  if (route === "review" && isStaff()) loadReviewQueue();
  if (route === "messages") { renderAccount(); renderConversations(); }
  if (route === "profile") { renderProfile(); if(currentUser&&fb){ loadMyApplicationsAlerts().then(renderProfile); loadMySubmissions().then(()=>{renderMySubmissions();renderProfile();}); } }
}
window.addEventListener("hashchange", showPage);

/* ---------------- Events ---------------- */
$("#navToggle").addEventListener("click", () => {
  const nav = $("#mainNav"); const open = nav.classList.toggle("open");
  $("#navToggle").setAttribute("aria-expanded", String(open));
  $("#navToggle").textContent = open ? "Close" : "Menu";
  $("#navToggle").setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
$$("#mainNav a").forEach(a => a.addEventListener("click", () => $("#mainNav").classList.remove("open")));

$("#signInBtn").addEventListener("click", () => openAuth("regular"));
$("#heroSignInBtn")?.addEventListener("click", () => openAuth("create"));
$("#signOutBtn").addEventListener("click", async () => {
  authResolved = true;
  if (fb) await fb.authMod.signOut(fb.auth).catch(() => {});
  stopMessaging(); currentUser = null; profile = null; mySubmissions = []; myApplications=[]; myJobAlerts=[]; saved = new Set(); clearSavedStorage(); renderConversations();
  renderAccount(); renderMySubmissions(); renderJobs(); renderListing();
});
$$("[data-auth-tab]").forEach(btn => btn.addEventListener("click", () => switchAuthTab(btn.dataset.authTab)));
$("#authClose").addEventListener("click", closeAuth);
$("#authModal").addEventListener("click", e => { if (e.target.id === "authModal") closeAuth(); });
$("#panel-regular").addEventListener("submit", e => { e.preventDefault(); emailSignIn(e.target, "regular"); });
$("#panel-employee").addEventListener("submit", e => { e.preventDefault(); emailSignIn(e.target, "employee"); });
$("#panel-create").addEventListener("submit", e => { e.preventDefault(); createAccount(e.target); });
$$("[data-google]").forEach(btn => btn.addEventListener("click", () => {
  const extra = btn.dataset.google === "create"
    ? { name: $("#panel-create [name=name]")?.value || "", accountType: $("#panel-create [name=accountType]")?.value || "Job seeker" }
    : {};
  googleSignIn(btn.dataset.google === "employee" ? "employee" : "regular", extra);
}));
$$("[data-reset-password]").forEach(btn => btn.addEventListener("click", async () => {
  if (!requireConfigured($("#authMsg"))) return;
  const email = document.querySelector(`#${btn.dataset.resetPassword} [name=email]`)?.value.trim();
  if (!email) { setAuthMessage("Type your email first, then tap Forgot password."); return; }
  try {
    await fb.authMod.sendPasswordResetEmail(fb.auth, email);
    setAuthMessage("Password reset email sent. Check your inbox and spam folder.");
  } catch (err) { setAuthMessage(friendlyError(err)); }
}));
document.addEventListener("click", async e => {
  if (!e.target.closest("[data-send-verification]") || !currentUser || !fb) return;
  try {
    await fb.authMod.sendEmailVerification(currentUser);
    e.target.textContent = "Verification email sent ✓";
  } catch (err) { e.target.textContent = friendlyError(err); }
});

$("#heroSearch").addEventListener("submit", e => {
  e.preventDefault();
  $("#filterKeyword").value = $("#heroKeyword").value.trim() || $("#heroLocation").value.trim();
  renderJobs();
  location.hash = "#/jobs";
});
["filterKeyword", "filterCategory", "filterType", "filterSort", "savedOnly"].forEach(id => {
  $("#" + id).addEventListener("input", renderJobs);
  $("#" + id).addEventListener("change", renderJobs);
});
$$('input[name="benefit"]', $("#jobFilters")).forEach(i => i.addEventListener("change", renderJobs));
$("#clearFilters").addEventListener("click", () => {
  $("#filterKeyword").value = ""; $("#filterCategory").value = ""; $("#filterType").value = "";
  $("#filterSort").value = "newest"; $("#savedOnly").checked = false;
  $$('input[name="benefit"]', $("#jobFilters")).forEach(i => i.checked = false);
  renderJobs();
});
$("#jobList").addEventListener("click", e => {
  const saveBtn = e.target.closest("[data-save]");
  const applyBtn = e.target.closest("[data-apply]");
  if (saveBtn) toggleSaved(saveBtn.dataset.save);
  if (applyBtn) openJob(applyBtn.dataset.apply);
});
$("#modalClose").addEventListener("click", closeModal);
$("#jobModal").addEventListener("click", e => { if (e.target.id === "jobModal") closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeModal(); closeAuth(); closeEditListing(); closeEditCompany(); if (!$("#tourLayer").hidden) endTour(); } });

["dirSearch", "dirCategory"].forEach(id => {
  $("#" + id).addEventListener("input", renderDirectory);
  $("#" + id).addEventListener("change", renderDirectory);
});

$("#postJobForm").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const ok = await submitPending("jobs", {
    title: fd.get("title"), company: fd.get("company"), location: fd.get("location"),
    category: fd.get("category"), type: fd.get("type"), salary: fd.get("salary"),
    benefits: fd.getAll("benefit"), description: fd.get("description")
  }, $("#postJobMsg"), "Job submitted for review. It will appear publicly only after approval.");
  if (ok) e.target.reset();
});
$("#addCompanyForm").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  if (!validEmail(fd.get("contactEmail"))) { setFormMsg($("#addCompanyMsg"), "Contact email does not look right.", "error"); return; }
  const ok = await submitPending("companies", {
    name: fd.get("name"), category: fd.get("category"), location: fd.get("location"),
    website: safeUrl(fd.get("website")), ownerName: fd.get("ownerName"), contactEmail: fd.get("contactEmail"), phone: fd.get("phone"), about: fd.get("about"), story: fd.get("story"), benefits: fd.getAll("benefit"),
    hiringStatus: fd.get("hiringStatus"), paysEmployees: fd.get("paysEmployees") === "true"
  }, $("#addCompanyMsg"), "Company submitted for review. It will appear publicly only after approval.");
  if (ok) e.target.reset();
});
$("#addDirectoryForm").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  if (!validEmail(fd.get("contactEmail"))) { setFormMsg($("#addDirectoryMsg"), "Contact email does not look right.", "error"); return; }
  const ok = await submitPending("directory", {
    name: fd.get("name"), category: fd.get("category"), location: fd.get("location"),
    link: safeUrl(fd.get("link")), ownerName: fd.get("ownerName"), contactEmail: fd.get("contactEmail"), phone: fd.get("phone"), description: fd.get("description"), story: fd.get("story")
  }, $("#addDirectoryMsg"), "Directory listing submitted for review. It will appear publicly only after approval.");
  if (ok) e.target.reset();
});
$("#addEventForm").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const ok = await submitPending("events", {
    title: fd.get("title"), when: fd.get("when"), where: fd.get("where"),
    price: fd.get("price"), link: safeUrl(fd.get("link")), description: fd.get("description")
  }, $("#addEventMsg"), "Event submitted for review. It will appear publicly only after approval.");
  if (ok) e.target.reset();
});

$("#alertForm").addEventListener("submit", async e => {
  e.preventDefault();
  const msg = $("#alertMsg");
  if (!requireSignedIn(msg)) return;
  const fd = new FormData(e.target);
  try {
    await fb.fs.addDoc(fb.fs.collection(fb.db, "jobAlerts"), {
      ownerUid: currentUser.uid, email: clampStr(fd.get("email"),200), keywords: clampStr(fd.get("keywords"),500),
      status: "active", createdAt: fb.fs.serverTimestamp()
    });
    setFormMsg(msg, "Job alert saved to your account.", "success");
    e.target.reset();
  } catch (err) { msg.textContent = friendlyError(err); }
});

$("#hiringOnly").addEventListener("change", renderCompanies);
$("#paysOnly")?.addEventListener("change", renderCompanies);
$("#refreshReview").addEventListener("click", loadReviewQueue);
$("#reviewList").addEventListener("click", e => {
  const btn = e.target.closest("[data-review]");
  if (btn) reviewItem(btn.dataset.collection, btn.dataset.id, btn.dataset.review);
});

document.addEventListener("click", e => {
  if (e.target.closest("[data-edit-alislam]")) openEditListing();
  const editCompanyBtn = e.target.closest("[data-edit-company]");
  if (editCompanyBtn) openEditCompany(editCompanyBtn.dataset.editCompany);
  const rm = e.target.closest("[data-remove-offer]");
  if (rm) rm.closest(".offer-row")?.remove();
});
$("#editListingClose").addEventListener("click", closeEditListing);
$("#editListingModal").addEventListener("click", e => { if (e.target.id === "editListingModal") closeEditListing(); });
$("#addOfferBtn").addEventListener("click", () => { $("#offerEditor").insertAdjacentHTML("beforeend", offerRow()); });
$("#editListingForm").addEventListener("submit", e => { e.preventDefault(); saveEditListing(e.target); });
$("#editCompanyClose").addEventListener("click", closeEditCompany);
$("#editCompanyModal").addEventListener("click", e => { if (e.target.id === "editCompanyModal") closeEditCompany(); });
$("#editCompanyForm").addEventListener("submit", e => { e.preventDefault(); saveEditCompany(e.target); });


/* ---------------- Account type ---------------- */
document.addEventListener("change", async e => {
  if (e.target.id !== "accountTypeSelect" || !currentUser || !fb) return;
  const nextType = e.target.value;
  const msg = $("#accountTypeMsg");
  if (!selectableAccountTypes(currentUser.email, currentUser.uid).includes(nextType)) return;
  e.target.disabled = true;
  if (msg) msg.textContent = "Saving…";
  try {
    await fb.fs.updateDoc(fb.fs.doc(fb.db, "users", currentUser.uid), {
      accountType: nextType, savedJobIds: Array.isArray(profile?.savedJobIds) ? profile.savedJobIds.slice(0,200) : [...saved].slice(0,200), updatedAt: fb.fs.serverTimestamp()
    });
    if (profile) profile.accountType = nextType;
    renderAccount();
    const done = $("#accountTypeMsg");
    if (done) done.textContent = `Account type saved: ${nextType}.`;
  } catch (err) {
    if (msg) msg.textContent = friendlyError(err);
    renderAccount();
  }
});


/* ---------------- Company profile + Messaging (V11) ---------------- */
function openCompanyProfile(id) {
  const c = id === "al-islam-md" ? { ...alIslamListing }
    : approvedCompanies.find(x => x.id === id) || mySubmissions.find(s => s.collection === "companies" && s.id === id);
  if (!c) return;
  const offers = c.id === "al-islam-md" ? (alIslamListing.offers || []) : (c.offers || []);
  $("#modalBody").innerHTML = `
    ${badge(c)}
    <h3 id="modalTitle">${esc(c.name)}</h3>
    <p class="meta">${esc(c.category || "")} · ${esc(c.location || "")}</p>
    ${companyBadges(c)}
    ${c.ownerName ? `<p><strong>Owner:</strong> ${esc(c.ownerName)}</p>` : ""}
    ${c.contactEmail ? `<p><strong>Contact email:</strong> ${esc(c.contactEmail)}</p>` : ""}
    ${c.phone ? `<p><strong>Phone:</strong> ${esc(c.phone)}</p>` : ""}
    ${safeUrl(c.website) ? `<p><strong>Website:</strong> <a href="${esc(safeUrl(c.website))}" target="_blank" rel="noopener noreferrer">${esc(c.website)}</a></p>` : ""}
    <h4>About</h4><p>${esc(c.about || c.description || "")}</p>
    ${c.story ? `<h4>Our story</h4><p>${esc(c.story)}</p>` : ""}
    ${chips(c.benefits)}
    ${offers.length ? `<h4>Offers</h4>` + offers.map(o => `<p><strong>${esc(o.title)}</strong> — ${esc(o.price)}<br>${esc(o.description || "")}</p>`).join("") : ""}
    <div class="actions">
      ${extLink(c.website, "Visit website")}
      ${messageBtn({ ...c, _ctxType: "company", _ctxTitle: c.name })}
      ${c.id === "al-islam-md" ? messageBtn({ id: "website-order", ownerUid: FOUNDER_OWNER_UID, ownerName: alIslamListing.ownerName || "Dawud Ehtasham", name: "Al-Islam MD", _ctxType: "website-order", _ctxTitle: "Website order" }, "Message about website order") : ""}
    </div>`;
  $("#jobModal").hidden = false;
  $("#modalClose").focus();
}

let composeTarget = null;
function openCompose(btn) {
  const to = btn.dataset.to;
  if (!requireSignedIn($("#messagesMsg"))) return;
  if (to === currentUser.uid) return;
  composeTarget = {
    to, contextType: btn.dataset.contextType || "company",
    contextId: btn.dataset.contextId || "", contextTitle: btn.dataset.contextTitle || "",
    recipientName: btn.dataset.recipientName || "Business owner"
  };
  $("#composeTitle").textContent = composeTarget.contextType === "website-order"
    ? "Message about website order" : "Message " + composeTarget.recipientName;
  $("#composeContext").textContent = composeTarget.contextTitle
    ? "About: " + composeTarget.contextTitle : "";
  const f = $("#composeForm");
  f.reset();
  f.querySelector('[name="subject"]').value = composeTarget.contextType === "website-order"
    ? "Website order: " + composeTarget.contextTitle
    : "About " + (composeTarget.contextTitle || "your listing");
  f.querySelector('[name="text"]').value = composeTarget.contextType === "website-order"
    ? "Assalamu alaikum, I would like to order / ask about this website offer. Please tell me the next steps."
    : "";
  setFormMsg($("#composeMsg"), "");
  $("#jobModal").hidden = true;
  $("#composeModal").hidden = false;
  f.querySelector('[name="text"]').focus();
}
function closeCompose() { $("#composeModal").hidden = true; composeTarget = null; }

const convoIdFor = (to, contextType, contextId) =>
  [currentUser.uid, to].sort().join("_") + "__" + contextType + "__" + String(contextId || "general").replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 80);

async function sendCompose(form) {
  const msg = $("#composeMsg");
  if (!composeTarget || !requireSignedIn(msg)) return;
  const fd = new FormData(form);
  const subject = String(fd.get("subject") || "").trim().slice(0, 160);
  const text = String(fd.get("text") || "").trim().slice(0, 2000);
  if (!subject || !text) { setFormMsg(msg, "Please write a subject and message.", "error"); return; }
  const id = convoIdFor(composeTarget.to, composeTarget.contextType, composeTarget.contextId);
  const convoRef = fb.fs.doc(fb.db, "conversations", id);
  msg.textContent = "Sending…";
  try {
    const existing = await fb.fs.getDoc(convoRef).catch(() => null);
    // Create conversation first (rules check the parent for messages),
    // then add the message. Sequential, not a batch.
    if (!existing || !existing.exists()) {
      await fb.fs.setDoc(convoRef, {
        participants: [currentUser.uid, composeTarget.to],
        starterUid: currentUser.uid, recipientUid: composeTarget.to,
        starterName: clampStr(profile?.name || currentUser.displayName || "RizqBoard user",120) || "RizqBoard user",
        recipientName: clampStr(composeTarget.recipientName,120) || "Business owner",
        contextType: composeTarget.contextType, contextId: clampStr(composeTarget.contextId,200),
        contextTitle: clampStr(composeTarget.contextTitle,200), subject,
        lastMessage: text.slice(0, 200), lastSenderUid: currentUser.uid,
        readBy: [currentUser.uid],
        createdAt: fb.fs.serverTimestamp(), updatedAt: fb.fs.serverTimestamp()
      });
    } else {
      await fb.fs.updateDoc(convoRef, {
        lastMessage: text.slice(0, 200), lastSenderUid: currentUser.uid,
        readBy: [currentUser.uid], updatedAt: fb.fs.serverTimestamp()
      });
    }
    await fb.fs.addDoc(fb.fs.collection(fb.db, "conversations", id, "messages"), {
      senderUid: currentUser.uid, text, createdAt: fb.fs.serverTimestamp()
    });
    setFormMsg(msg, "Message sent inside RizqBoard. Replies appear in Messages.", "success");
    setTimeout(() => { closeCompose(); location.hash = "#/messages"; openThread(id); }, 700);
  } catch (err) { setFormMsg(msg, friendlyError(err), "error"); }
}

function stopMessaging() {
  if (unsubConversations) { unsubConversations(); unsubConversations = null; }
  if (unsubThread) { unsubThread(); unsubThread = null; }
  conversations = []; activeConversationId = null;
  const b = $("#unreadBadge"); if (b) b.hidden = true;
}
function subscribeConversations() {
  if (!fb || !currentUser) return;
  if (unsubConversations) unsubConversations();
  const q = fb.fs.query(fb.fs.collection(fb.db, "conversations"),
    fb.fs.where("participants", "array-contains", currentUser.uid));
  unsubConversations = fb.fs.onSnapshot(q, snap => {
    conversations = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => tsValue(b.updatedAt) - tsValue(a.updatedAt));
    renderConversations();
  }, err => { console.warn("Conversations load failed", err); const m = $("#messagesMsg"); if (m) m.textContent = friendlyError(err); });
}
const isUnread = c => currentUser && c.lastSenderUid !== currentUser.uid && !(c.readBy || []).includes(currentUser.uid);
function renderConversations() {
  const unread = conversations.filter(isUnread).length;
  const b = $("#unreadBadge");
  if (b) { b.hidden = unread === 0; b.textContent = unread > 99 ? "99+" : String(unread); }
  const list = $("#conversationList"); if (!list) return;
  $("#noConversations").hidden = conversations.length > 0 || !currentUser;
  list.innerHTML = conversations.map(c => {
    const other = c.starterUid === currentUser?.uid ? c.recipientName : c.starterName;
    return `<button type="button" class="conversation-item${c.id === activeConversationId ? " active" : ""}${isUnread(c) ? " unread" : ""}" data-conversation="${esc(c.id)}">
      <strong>${esc(other || "RizqBoard user")}</strong>${isUnread(c) ? ` <span class="badge hiring">New</span>` : ""}
      <span>${esc(c.subject || c.contextTitle || "")}</span>
      <small>${esc(c.lastMessage || "")}</small>
    </button>`;
  }).join("");
}
async function openThread(id) {
  if (!currentUser || !fb) return;
  activeConversationId = id;
  renderConversations();
  const c = conversations.find(x => x.id === id);
  const other = c ? (c.starterUid === currentUser.uid ? c.recipientName : c.starterName) : "Conversation";
  $("#threadTitle").textContent = other || "Conversation";
  $("#threadContext").textContent = c ? [c.subject, c.contextTitle].filter(Boolean).join(" · ") : "";
  $("#replyForm").hidden = false;
  if (unsubThread) unsubThread();
  const q = fb.fs.query(fb.fs.collection(fb.db, "conversations", id, "messages"),
    fb.fs.orderBy("createdAt", "asc"));
  unsubThread = fb.fs.onSnapshot(q, snap => {
    const box = $("#threadMessages");
    box.innerHTML = snap.docs.map(d => {
      const m = d.data();
      const mine = m.senderUid === currentUser.uid;
      return `<div class="thread-msg ${mine ? "mine" : "theirs"}"><p>${esc(m.text)}</p></div>`;
    }).join("") || `<p class="empty">No messages yet.</p>`;
    box.scrollTop = box.scrollHeight;
  }, err => { $("#threadMessages").textContent = friendlyError(err); });
  if (c && isUnread(c)) {
    try {
      await fb.fs.updateDoc(fb.fs.doc(fb.db, "conversations", id), {
        readBy: fb.fs.arrayUnion(currentUser.uid), updatedAt: fb.fs.serverTimestamp()
      });
    } catch (err) { console.warn("Mark read failed", err); }
  }
}
async function sendReply(form) {
  const msg = $("#replyMsg");
  if (!activeConversationId || !requireSignedIn(msg)) return;
  const fd = new FormData(form);
  const text = String(fd.get("text") || "").trim().slice(0, 2000);
  if (!text) return;
  try {
    const batch = fb.fs.writeBatch(fb.db);
    batch.set(fb.fs.doc(fb.fs.collection(fb.db, "conversations", activeConversationId, "messages")), {
      senderUid: currentUser.uid, text, createdAt: fb.fs.serverTimestamp()
    });
    batch.update(fb.fs.doc(fb.db, "conversations", activeConversationId), {
      lastMessage: text.slice(0, 200), lastSenderUid: currentUser.uid,
      readBy: [currentUser.uid], updatedAt: fb.fs.serverTimestamp()
    });
    await batch.commit();
    form.reset(); setFormMsg(msg, "Reply sent.", "success");
  } catch (err) { setFormMsg(msg, friendlyError(err), "error"); }
}
document.addEventListener("click", e => {
  const mb = e.target.closest("[data-message]");
  if (mb) { openCompose(mb); return; }
  if (e.target.closest("[data-message-alislam]")) {
    openCompose({ dataset: { to: FOUNDER_OWNER_UID, contextType: "company", contextId: "al-islam-md", contextTitle: "Al-Islam MD", recipientName: alIslamListing.ownerName || "Dawud Ehtasham" } });
    return;
  }
  const vc = e.target.closest("[data-view-company]");
  if (vc) { openCompanyProfile(vc.dataset.viewCompany); return; }
  const conv = e.target.closest("[data-conversation]");
  if (conv) { openThread(conv.dataset.conversation); return; }
  const oa=e.target.closest("[data-open-auth]"); if (oa) openAuth(oa.dataset.openAuth === "create" ? "create" : "regular");
});
$("#composeClose")?.addEventListener("click", closeCompose);
$("#composeModal")?.addEventListener("click", e => { if (e.target.id === "composeModal") closeCompose(); });
$("#composeForm")?.addEventListener("submit", e => { e.preventDefault(); sendCompose(e.target); });
$("#replyForm")?.addEventListener("submit", e => { e.preventDefault(); sendReply(e.target); });
$("#refreshMessages")?.addEventListener("click", () => { subscribeConversations(); renderConversations(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCompose(); });



/* ---------------- Profile management (V13) ---------------- */
async function loadMyApplicationsAlerts(){
  if(!currentUser||!fb){myApplications=[];myJobAlerts=[];return;}
  try{const s=await fb.fs.getDocs(fb.fs.query(fb.fs.collection(fb.db,"applications"),fb.fs.where("applicantUid","==",currentUser.uid)));myApplications=s.docs.map(d=>({id:d.id,...d.data()}));}catch(e){console.warn("Applications load failed",e);}
  try{const s=await fb.fs.getDocs(fb.fs.query(fb.fs.collection(fb.db,"jobAlerts"),fb.fs.where("ownerUid","==",currentUser.uid)));myJobAlerts=s.docs.map(d=>({id:d.id,...d.data()}));}catch(e){console.warn("Alerts load failed",e);}
}
function profileCompleteness(){
  if(!profile) return 0;
  const fields=["name","headline","bio","location","skills","website","contactEmail","accountType"];
  return Math.round(fields.filter(f=>String(profile[f]||"").trim()).length/fields.length*100);
}
function publicProfileHtml(p, fallbackName=""){
  if(!p) return `<p class="meta">No public profile yet. Turn on “Show my public profile” and save.</p>`;
  const skills=String(p.skills||"").split(",").map(x=>x.trim()).filter(Boolean);
  return `<div class="public-profile"><div class="avatar-initials small">${esc(initials(p.name||fallbackName))}</div><div>
    <h4>${esc(p.name||fallbackName||"RizqBoard user")}</h4>
    ${p.headline?`<p class="meta">${esc(p.headline)}</p>`:""}
    <p class="meta">${esc(p.accountType||"")}${p.location?" · "+esc(p.location):""}</p>
    ${p.bio?`<p>${esc(p.bio)}</p>`:""}${skills.length?chips(skills):""}
    ${safeUrl(p.website)?`<p><a href="${esc(safeUrl(p.website))}" target="_blank" rel="noopener noreferrer">${esc(p.website)}</a></p>`:""}
    ${p.contactEmail?`<p class="meta">${esc(p.contactEmail)}</p>`:""}${p.phone?`<p class="meta">${esc(p.phone)}</p>`:""}
  </div></div>`;
}
function renderProfile(){
  const guard=$("#profileGuard"), layout=$("#profileLayout"); if(!guard||!layout) return;
  guard.hidden=Boolean(currentUser); layout.hidden=!currentUser;
  const pu=$("#profileUnread"); const unread=conversations.filter(isUnread).length;
  if(pu){pu.hidden=unread===0;pu.textContent=String(unread);}
  if(!currentUser||!profile) return;
  $("#profileAvatar").textContent=initials(profile.name||currentUser.email);
  $("#profileDisplayName").textContent=profile.name||"RizqBoard user";
  $("#profileHeadlineSide").textContent=profile.headline||profile.accountType||"";
  $("#profileBadges").innerHTML=`<span class="badge account-type${profile.accountType==="Founder"?" founder":""}">${profile.accountType==="Founder"?"♛ ":""}${esc(profile.accountType||"Job seeker")}</span><span class="badge approved">${esc(profile.role||"regular")}</span>${currentUser.emailVerified?'<span class="badge pays">✓ Email verified</span>':'<span class="badge volunteer">Email not verified</span>'}`;
  const pct=profileCompleteness();
  $("#profileCompletenessBar").style.width=pct+"%";
  $("#profileCompletenessText").textContent=`Profile ${pct}% complete`;
  const stats=[["Saved jobs",saved.size],["My listings",mySubmissions.length],["Applications",myApplications.length],["Messages",conversations.length],["Job alerts",myJobAlerts.length]];
  $("#profileStats").innerHTML=stats.map(([k,v])=>`<div class="glass-card"><strong>${v}</strong><span>${k}</span></div>`).join("");
  const f=$("#profileForm");
  if(document.activeElement?.closest?.("#profileForm")!==f){
    const set=(n,v)=>{const el=f.querySelector(`[name="${n}"]`); if(el) el.value=v||"";};
    set("name",profile.name); set("headline",profile.headline); set("bio",profile.bio); set("location",profile.location);
    set("skills",profile.skills); set("website",profile.website); set("contactEmail",profile.contactEmail||currentUser.email); set("phone",profile.phone);
    const sel=$("#profileAccountType");
    sel.innerHTML=selectableAccountTypes(currentUser.email,currentUser.uid).map(t=>`<option ${t===profile.accountType?"selected":""}>${esc(t)}</option>`).join("");
    f.querySelector('[name="publicProfile"]').checked=profile.publicProfile!==false;
    f.querySelector('[name="showContactEmail"]').checked=Boolean(profile.showContactEmail);
    f.querySelector('[name="showPhone"]').checked=Boolean(profile.showPhone);
  }
  $("#publicProfilePreview").innerHTML=publicProfileHtml(profile.publicProfile===false?null:{...profile,contactEmail:profile.showContactEmail?profile.contactEmail:"",phone:profile.showPhone?profile.phone:""});
  const savedJobs=approvedJobs.filter(j=>saved.has(j.id));
  $("#profileSavedJobs").innerHTML=savedJobs.length?savedJobs.map(j=>`<p><strong>${esc(j.title)}</strong> · ${esc(j.company)} <a href="#/jobs">Open jobs</a></p>`).join(""):`<p class="meta">No saved jobs yet.</p>`;
  $("#profileListings").innerHTML=mySubmissions.length?mySubmissions.map(s=>`<p>${badge(s)} <strong>${esc(s.title||s.name)}</strong> <span class="meta">${esc(s.kind)} · ${esc(s.status)}</span></p>`).join(""):`<p class="meta">No listings yet. <a href="#/post-job">Submit one for review</a></p>`;
  $("#profileApplications").innerHTML=myApplications.length?myApplications.map(a=>`<p><strong>${esc(a.jobTitle||"Job")}</strong> <span class="meta">${esc(a.status||"pending")}</span></p>`).join(""):`<p class="meta">No applications yet.</p>`;
  $("#profileAlerts").innerHTML=myJobAlerts.length?myJobAlerts.map(a=>`<p><strong>${esc(a.keywords||"All jobs")}</strong> <span class="meta">${esc(a.email||"")} · ${esc(a.status||"active")}</span> <button class="btn btn-emerald btn-small" type="button" data-delete-alert="${esc(a.id)}">Delete</button></p>`).join(""):`<p class="meta">No job alerts yet.</p>`;
  $("#accountSettings").innerHTML=`<p><strong>Email:</strong> ${esc(currentUser.email||"")}</p><p><strong>Verification:</strong> ${currentUser.emailVerified?"✓ Verified":"Not verified yet"}</p><p><strong>Role:</strong> ${esc(profile.role||"regular")} · <strong>Status:</strong> ${esc(profile.status||"approved")}</p>`;
  const vb=$("#profileVerifyBtn"); if(vb) vb.hidden=Boolean(currentUser.emailVerified);
}
async function saveProfile(form){
  const msg=$("#profileMsg"); if(!requireSignedIn(msg)) return;
  const fd=new FormData(form);
  const website=String(fd.get("website")||"").trim();
  if(website&&!safeUrl(website)){setFormMsg(msg,"Website must start with https://","error");return;}
  if(!validEmail(fd.get("contactEmail"))){setFormMsg(msg,"Contact email does not look right.","error");return;}
  const accountType=fd.get("accountType");
  if(!selectableAccountTypes(currentUser.email,currentUser.uid).includes(accountType)){setFormMsg(msg,"That account type is not available for this account.","error");return;}
  const data={
    name:String(fd.get("name")||"").trim().slice(0,120), accountType,
    headline:String(fd.get("headline")||"").trim().slice(0,160), bio:String(fd.get("bio")||"").trim().slice(0,2000),
    location:String(fd.get("location")||"").trim().slice(0,160), skills:String(fd.get("skills")||"").trim().slice(0,500),
    website:safeUrl(website), contactEmail:String(fd.get("contactEmail")||"").trim().slice(0,200),
    phone:String(fd.get("phone")||"").trim().slice(0,40),
    publicProfile:Boolean(fd.get("publicProfile")), showContactEmail:Boolean(fd.get("showContactEmail")), showPhone:Boolean(fd.get("showPhone")),
    savedJobIds:Array.isArray(profile?.savedJobIds)?profile.savedJobIds.slice(0,200):[...saved].slice(0,200),
    updatedAt:fb.fs.serverTimestamp()
  };
  msg.textContent="Saving profile…";
  try{
    await fb.fs.updateDoc(fb.fs.doc(fb.db,"users",currentUser.uid),data);
    profile={...profile,...data};
    const pubRef=fb.fs.doc(fb.db,"publicProfiles",currentUser.uid);
    if(data.publicProfile){
      await fb.fs.setDoc(pubRef,{
        name:data.name,headline:data.headline,bio:data.bio,location:data.location,skills:data.skills,
        website:data.website,accountType:data.accountType,
        contactEmail:data.showContactEmail?data.contactEmail:"",phone:data.showPhone?data.phone:"",
        ownerUid:currentUser.uid,updatedAt:fb.fs.serverTimestamp()
      });
    } else { await fb.fs.deleteDoc(pubRef).catch(()=>{}); }
    renderAccount(); renderProfile();
    setFormMsg(msg,"Profile saved.","success");
  }catch(err){setFormMsg(msg,friendlyError(err),"error");}
}
async function openOwnerProfile(uid,fallbackName){
  $("#modalBody").innerHTML=`<h3 id="modalTitle">${esc(fallbackName||"Owner profile")}</h3><p class="meta">Loading public profile…</p>`;
  $("#jobModal").hidden=false;
  let p=null;
  try{const s=await fb.fs.getDoc(fb.fs.doc(fb.db,"publicProfiles",uid)); if(s.exists()) p=s.data();}catch(e){console.warn(e);}
  $("#modalBody").innerHTML=`<h3 id="modalTitle">Owner profile</h3>${publicProfileHtml(p,fallbackName)}
    <div class="actions">${currentUser&&uid!==currentUser.uid?messageBtn({id:"account-"+uid,ownerUid:uid,ownerName:p?.name||fallbackName,name:p?.name||fallbackName,_ctxType:"account",_ctxTitle:"Profile"},"Message account"):""}</div>`;
}
document.addEventListener("click",async e=>{
  const op=e.target.closest("[data-owner-profile]"); if(op){openOwnerProfile(op.dataset.ownerProfile,op.dataset.ownerName);return;}
  const da=e.target.closest("[data-delete-alert]");
  if(da&&currentUser&&fb){try{await fb.fs.deleteDoc(fb.fs.doc(fb.db,"jobAlerts",da.dataset.deleteAlert));myJobAlerts=myJobAlerts.filter(a=>a.id!==da.dataset.deleteAlert);renderProfile();}catch(err){setFormMsg($("#profileMsg"),friendlyError(err),"error");}}
});
$("#profileForm")?.addEventListener("submit",e=>{e.preventDefault();saveProfile(e.target);});
$("#profileSignOut")?.addEventListener("click",()=>$("#signOutBtn").click());
$("#profileResetPassword")?.addEventListener("click",async()=>{
  const msg=$("#accountSettingsMsg"); if(!currentUser||!fb) return;
  try{await fb.authMod.sendPasswordResetEmail(fb.auth,currentUser.email);setFormMsg(msg,"Password reset email sent. Check inbox/spam.","success");}
  catch(err){setFormMsg(msg,friendlyError(err),"error");}
});

/* ---------------- Guided Tour ---------------- */
const TOUR_STEPS = [
  { route: "home", selector: "#mainNav", mobileSelector: "#navToggle", title: "Assalamu alaikum, welcome to RizqBoard", body: "Every option has its own page on top: Home, Jobs, Companies, Directory, Events & Courses, Products & Deals, and Post a Job." },
  { route: "jobs", selector: "#jobFilters", title: "Find prayer-friendly jobs", body: "Search approved jobs and filter by Jumu'ah time, prayer breaks, Eid off, and halal workplace. Save jobs you like." },
  { route: "companies", selector: "#hiringOnly", title: "Companies: hiring and pay", body: "Company cards show Hiring / Not hiring and Pays employees / Does not pay employees badges. Tick Hiring only to see companies that are hiring." },
  { route: "directory", selector: "#directoryList", title: "Business directory", body: "Find approved masjids, madrasahs, schools, shops, developers, and services for the Ummah." },
  { route: "products", selector: "#dealList", title: "Products & Deals", body: "Real offers from Al-Islam MD. Tap Message about website order to ask about a website inside RizqBoard." },
  { route: "messages", selector: "#messagesNav", mobileSelector: "#navToggle", title: "Messages inbox", body: "Message business owners about jobs, listings, and website orders. Replies stay inside RizqBoard — no email is sent." },
  { route: "post-job", selector: "#postJobForm", title: "Post a job or listing", body: "Submit a job, company, directory listing, or event. Business listings are reviewed by Al-Islam MD before they go public." },
  { route: "home", authStep: true, selector: "#signInBtn", fallback: "#signOutBtn", mobileSelector: "#heroSignInBtn", title: "Accounts are instant", body: "Use Regular sign in or Create account — no approval needed. Employee sign in is only for approved Al-Islam MD employees and admins." },
  { route: "profile", selector: "#profileNav", fallback: "#signInBtn", mobileSelector: "#navToggle", title: "Your profile dashboard", body: "When signed in, open Profile to edit your headline, bio, skills, contact visibility, saved jobs, listings, applications, alerts, and account settings." },
  { route: "review", selector: "#reviewNav", staffOnly: true, title: "Review Queue", body: "Employees and admins approve or reject pending business listings here. Approved listings become public." },
  { route: "home", selector: "#madeByBadge", title: "Made By Al-Islam MD", body: "Hover or tap this small badge and it opens to say Made By Al-Islam MD. Jazakumullah khair for visiting RizqBoard!" }
];
let tourIndex = -1;
let tourHighlighted = null;
function tourTarget(step) {
  if (step.staffOnly && !isStaff()) return null;
  const mobile = window.matchMedia("(max-width: 1080px)").matches;
  const el = (mobile && step.mobileSelector ? document.querySelector(step.mobileSelector) : null)
    || document.querySelector(step.selector) || (step.fallback ? document.querySelector(step.fallback) : null);
  if (!el || el.hidden) return null;
  const style = getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return null;
  return el;
}
function clearTourHighlight() {
  tourHighlighted?.classList.remove("tour-highlight");
  tourHighlighted = null;
}
function endTour() {
  document.body.classList.remove("tour-open", "tour-final");
  clearTourHighlight();
  $("#tourLayer").hidden = true;
  tourIndex = -1;
  try { localStorage.setItem("rizqboard_tour_seen", "1"); } catch {}
}
function showTourStep(index, direction = 1) {
  let i = index;
  while (i >= 0 && i < TOUR_STEPS.length) {
    const step = TOUR_STEPS[i];
    if (step.staffOnly && !isStaff()) { i += direction; continue; }
    tourIndex = i;
    const needsNav = currentRoute() !== step.route;
    if (needsNav) location.hash = `#/${step.route}`;
    setTimeout(() => {
      if (tourIndex !== i) return;
      const el = tourTarget(step);
      if (!el) { showTourStep(i + direction, direction); return; }
      clearTourHighlight();
      tourHighlighted = el;
      el.classList.add("tour-highlight");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      document.body.classList.add("tour-open");
      document.body.classList.toggle("tour-final", i === TOUR_STEPS.length - 1);
      const visibleSteps = TOUR_STEPS.filter(s => !s.staffOnly || isStaff());
      const visibleIndex = visibleSteps.indexOf(step);
      $("#tourProgress").textContent = `Step ${visibleIndex + 1} of ${visibleSteps.length}`;
      $("#tourDots").innerHTML = visibleSteps.map((_, d) => `<span class="tour-dot${d <= visibleIndex ? " done" : ""}"></span>`).join("");
      $("#tourTitle").textContent = step.authStep && currentUser ? "You are signed in" : step.title;
      $("#tourBody").textContent = step.authStep && currentUser
        ? "Your account is ready. Use Profile to manage everything, Messages for your inbox, and Post a Job to list work. Sign out is in the top menu."
        : step.body;
      $("#tourBack").disabled = i === 0;
      $("#tourNext").textContent = i === TOUR_STEPS.length - 1 ? "Finish" : "Next";
      $("#tourLayer").hidden = false;
      $("#tourNext").focus({ preventScroll: true });
    }, needsNav ? 300 : 60);
    return;
  }
  endTour();
}
function startTour() {
  if (!$("#authModal").hidden) closeAuth();
  $("#mainNav").classList.remove("open");
  showTourStep(0, 1);
}
$("#tourBtn")?.addEventListener("click", startTour);
$("#footerTourBtn")?.addEventListener("click", startTour);
$("#tourNext").addEventListener("click", () => showTourStep(tourIndex + 1, 1));
$("#tourBack").addEventListener("click", () => showTourStep(tourIndex - 1, -1));
$("#tourSkip").addEventListener("click", endTour);
function maybeFirstTour() {
  let seen = false;
  try { seen = localStorage.getItem("rizqboard_tour_seen") === "1"; } catch {}
  if (seen) return;
  setTimeout(() => { if ($("#authModal").hidden) startTour(); }, 900);
}

/* ---------------- Init ---------------- */
renderJobs(); renderListing(); renderEvents();
renderAccount(); updateStats(); showPage(); maybeFirstTour();
setTimeout(() => { if (!authResolved) { authResolved = true; renderAccount(); } }, 5000);
initFirebase().catch(err => {
  authResolved = true; renderAccount();
  console.warn("RizqBoard Firebase init failed", err);
  $("#setupBanner").hidden = false;
  $("#setupBanner").innerHTML = "<strong>Accounts could not load.</strong> You can still browse RizqBoard.";
});
