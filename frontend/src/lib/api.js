//// Neoffice — rewritten. Upstream talked to its own Node server (openGym's
//// api/server.js): a home-grown user directory in db.json, passkeys, and a
//// signed cookie of its own. On Neoffice the journal is served from the same
//// origin as Frappe, so the Frappe session cookie IS the authentication —
//// there is nothing to sign in to here, and /gym already bounced anonymous
//// visitors to /login before this code ever runs.
////
//// What that removes: passkeyRegister / passkeyLogin and the whole WebAuthn
//// dance (kept in git history, not in the bundle). What it adds: the CSRF
//// header Frappe requires on writes, and the {message: …} unwrapping every
//// Frappe endpoint applies to its return value.

// Boot data injected by neoffice_gym/www/gym.py — the page hands us who we are
// and the CSRF token, so the app never has to ask for either.
//// Neoffice — for the one message api() writes itself (an answer that is not the server's).
import { t } from './i18n-core.js'

export const BOOT = (typeof window !== 'undefined' && window.gym_boot) || {}

export const IS_APPLE = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)
export const IS_ANDROID = /Android/.test(navigator.userAgent)

//// Neoffice — the endpoints. Everything the journal needs is behind
//// neoffice_gym.api.*, and every one of them resolves the member from the
//// session: no call carries a user id, on purpose.
const M = {
  stateGet: '/api/method/neoffice_gym.api.state.get',
  statePut: '/api/method/neoffice_gym.api.state.put',
  //// Neoffice — the revision alone, one small GET the store makes on every
  //// resume and every half minute (upstream v1.3.6: GET /api/data/rev).
  stateRev: '/api/method/neoffice_gym.api.state.rev',
  logout: '/api/method/logout',
  //// Neoffice — programs written by a coach. The journal asks what's
  //// waiting for it, merges it ITSELF (mergePlan is upstream and tested
  //// upstream, and it's the phone that owns the offline state), then replies.
  programInbox: '/api/method/neoffice_gym.api.program.inbox',
  programAccept: '/api/method/neoffice_gym.api.program.accept',
  programDecline: '/api/method/neoffice_gym.api.program.decline',
  //// Neoffice — group classes. A facade over Booking, not a second
  //// module: capacity, waitlist and cancellation fees remain Booking's own.
  classesWeek: '/api/method/neoffice_gym.api.classes.week',
  classesMine: '/api/method/neoffice_gym.api.classes.mine',
  classBook: '/api/method/neoffice_gym.api.classes.book',
  classCancel: '/api/method/neoffice_gym.api.classes.cancel',
  payStart: '/api/method/neoffice_gym.api.wallet.start',
  payWith: '/api/method/neoffice_gym.api.wallet.pay_with',
  payState: '/api/method/neoffice_gym.api.wallet.state',
  //// Neoffice — signing in. `login` is FRAPPE's own endpoint: lockout
  //// after failures, IP restriction, expired password and two-factor live
  //// there, and apply no matter who calls it. The other two are ours and
  //// never touch a password.
  login: '/api/method/login',
  //// Neoffice — the front door (views/MembershipGate.jsx): the offer to sign, and the signature.
  renewalOffer: '/api/method/neoffice_gym.api.membership.renewal_offer',
  acceptRenewal: '/api/method/neoffice_gym.api.membership.accept_renewal',
  rememberMe: '/api/method/neoffice_gym.api.session.remember_me',
  forgotPassword: '/api/method/neoffice_gym.api.session.forgot_password',
  //// Neoffice — physical assessments. Read-only on the member's side: it's
  //// the coach who measures, the journal only displays.
  assessmentsMine: '/api/method/neoffice_gym.api.assessment.mine',
  assessmentTrend: '/api/method/neoffice_gym.api.assessment.trend',
  //// Neoffice — goals. Read-only: it's the coach who sets them, and a
  //// member who could move their own target would no longer have a goal.
  goalsMine: '/api/method/neoffice_gym.neoffice_gym.doctype.gym_goal.gym_goal.mine',
  //// Neoffice — the club's challenges. The leaderboard is requested
  //// separately and NEVER comes with the list: it shows how often other
  //// people train, which counts as health data under Swiss data
  //// protection law (LPD). It's only loaded for a challenge you've joined.
  challengesMine: '/api/method/neoffice_gym.api.challenges.mine',
  challengeJoin: '/api/method/neoffice_gym.api.challenges.join',
  challengeLeave: '/api/method/neoffice_gym.api.challenges.leave',
  challengeBoard: '/api/method/neoffice_gym.api.challenges.leaderboard',
  //// Neoffice — the club's noticeboard. Nothing is pushed: the member
  //// reads it when they open their journal.
  announcements: '/api/method/neoffice_gym.api.challenges.announcements',
  //// Neoffice — the routines the club has explicitly opened up. Its
  //// library stays closed: it opens what it decides to open.
  openRoutines: '/api/method/neoffice_gym.api.challenges.open_routines',
  //// Neoffice — reaching your coach. The messaging is Raven; these three
  //// endpoints only route to the right conversation. None of them takes a
  //// recipient: who receives is derived from who is asking.
  myCoach: '/api/method/neoffice_gym.api.contact.my_coach',
  //// Neoffice — the conversation with the coach, ours: no recipient is ever
  //// named, the thread is resolved from the session. See api/chat.py.
  coachThread: '/api/method/neoffice_gym.api.chat.my_thread',
  coachThreadPost: '/api/method/neoffice_gym.api.chat.post',
  //// Neoffice — the member's session pack. Returns an empty response as
  //// long as the club doesn't sell any: the journal shows "no pack"
  //// without having to handle a special case.
  wallet: '/api/method/neoffice_gym.api.wallet.balance',
  //// Neoffice — « mon abonnement » : what the member pays and what is owed,
  //// resolved from their session. `shown: false` is the club saying it does
  //// not put money in the app, and the screen then draws nothing.
  myMembership: '/api/method/neoffice_gym.api.membership.mine',
  invoicePdf: '/api/method/neoffice_gym.api.membership.invoice_pdf',
  invoiceMethods: '/api/method/neoffice_gym.api.membership.payment_methods',
  stopRenewal: '/api/method/neoffice_gym.api.membership.stop_renewal',
  resumeRenewal: '/api/method/neoffice_gym.api.membership.resume_renewal',
  payInvoice: '/api/method/neoffice_gym.api.membership.pay_invoice',
  invoicePayState: '/api/method/neoffice_gym.api.membership.payment_state',
  //// Neoffice — the club's floor plan. `floorWhereIs` answers "where do I do
  //// this exercise": the club maps its machines once, and a member stops
  //// wandering the room looking for one. Both return an empty answer when the
  //// club has drawn nothing, so the journal simply shows no plan.
  floorPlan: '/api/method/neoffice_gym.api.floor.for_member',
  floorWhereIs: '/api/method/neoffice_gym.api.floor.where_is',
  //// Neoffice — badges, points and what they buy. Answers
  //// `{enabled: false}` for a club that has not turned them on, so the
  //// journal shows nothing rather than an empty trophy case.
  badges: '/api/method/neoffice_gym.api.badges.mine',
  //// Neoffice — the check that AWARDS badges and raises their level (POST, the member's own). Nothing else calls it: without it a member
  //// never earns a badge by training, so the journal asks for it just before it reads the badges.
  badgesRecheck: '/api/method/neoffice_gym.api.badges.recheck',
}

/**
 * Call a Frappe endpoint.
 *
 * Frappe wraps every whitelisted return value in {message: …} and answers
 * errors with a JSON body carrying `exception` / `_server_messages`. Both are
 * unwrapped here so the rest of the app keeps seeing plain values and plain
 * Errors, exactly as it did against the old Node API.
 */
//// Neoffice — upstream v1.3.9's limits, kept on Frappe. How long one request may take before it
//// counts as no answer at all: a black-holed connection (a captive portal, a half-open socket, a
//// phone between two networks) never settles on its own, and the store runs one push and one pull
//// at a time, so a single hung request held every later sync behind it, silently. A GET is small;
//// a write carries the whole profile over what may be a slow uplink. A caller that knows its
//// request is slow on purpose passes its own `timeout` (0: none).
const TIMEOUT_GET_MS = 20000
const TIMEOUT_MS = 60000

export async function api(path, options = {}) {
  const { timeout, ...opts } = options || {}
  //// Neoffice — a FormData body sets its OWN content type, boundary included.
  //// Declaring application/json over it makes the browser send the multipart
  //// bytes under the wrong header, and the server then finds no file at all.
  const multipart = typeof FormData !== 'undefined' && opts.body instanceof FormData
  const headers = Object.assign(multipart ? {} : { 'Content-Type': 'application/json' }, opts.headers)
  const method = (opts.method || 'GET').toUpperCase()
  //// Neoffice — Frappe rejects any write without this header. The token comes
  //// from the page boot; a session that outlived its token gets a 403 here,
  //// which the store already treats as "offline" and retries later.
  if (method !== 'GET' && BOOT.csrf_token) headers['X-Frappe-CSRF-Token'] = BOOT.csrf_token

  const ms = timeout != null ? timeout : method === 'GET' ? TIMEOUT_GET_MS : TIMEOUT_MS
  const r = await bounded(path, Object.assign({ credentials: 'same-origin' }, opts, { headers }), ms)
  //// Neoffice — upstream v1.3.9's rule, kept on Frappe: every whitelisted method answers a JSON
  //// object, so a 2xx that is not one is somebody else answering (a captive portal on the club's
  //// Wi-Fi, a proxy's sign-in page). Read as {}, as it was here, a push looked taken by the server:
  //// the change was marked synced and the revision it stood on was lost.
  let data = null
  try { data = await r.json() } catch { data = null }
  if (!data || typeof data !== 'object') data = null
  //// Neoffice — unwrapped here, ONCE, for the error path too: a whitelisted
  //// method that answers 409 (state.put on a stale revision) still comes back
  //// as {message: {…}}, and the store reads e.data.state whichever server
  //// sent it (upstream's Node server sends the bare object).
  const payload = data && 'message' in data ? data.message : data
  if (!r.ok) {
    const e = new Error(serverMessage(data) || (payload && payload.error) || ('HTTP ' + r.status))
    e.status = r.status
    // The body rides along on the error: a 409 from the state endpoint carries the server's document.
    e.data = payload || {}
    throw e
  }
  if (!data) throw Object.assign(new Error(t('The server answered with something other than openGym data.')), { status: r.status, code: 'bad-response', data: {} })
  return payload
}

//// Neoffice — upstream's request(): one exchange, bounded by `ms`, and aborted when it is up. No
//// status on the timeout, like a fetch that failed outright: to the store both mean the server
//// could not be reached, and the device says it is offline instead of waiting for ever.
async function bounded(url, init, ms) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null
  let timer = null
  const expired = new Promise((_, reject) => {
    if (ms > 0) timer = setTimeout(() => { if (ctl) ctl.abort(); reject(Object.assign(new Error(t('The server did not answer in time.')), { code: 'timeout', status: undefined })) }, ms)   //// Neoffice — upstream's request(), on our fetch
  })
  const answer = fetch(url, ctl ? Object.assign({}, init, { signal: ctl.signal }) : init)   //// Neoffice — upstream's request(), on our fetch
  answer.catch(() => {})   // it may still settle after the timeout has answered; nobody is listening then
  try { return await Promise.race([answer, expired]) }
  finally { clearTimeout(timer) }
}

/** Pull the human-readable half out of a Frappe error payload. */   //// Neoffice — upstream's request(), on our fetch
function serverMessage(data) {
  if (!data) return ''
  if (data._server_messages) {
    try {
      const first = JSON.parse(data._server_messages)[0]
      const parsed = typeof first === 'string' ? JSON.parse(first) : first
      return (parsed && parsed.message) || ''
    } catch (e) { /* fall through to exc_type below */ }
  }
  return data.exc_type || data.exception || ''
}

//// Neoffice — the four calls the store makes. Named after what they do rather
//// than after a URL, so moving an endpoint never reaches into the store.
//// Upstream v1.3.6's protocol, on Frappe: getState answers {state, rev},
//// getRev answers {rev}, and putState sends the revision this device last saw
//// as `base_rev` — the server refuses (409, with its current document in the
//// body) a write over a document the device never read. No baseRev means a
//// deliberate replace (a backup import, a reset).
export const getState = () => api(M.stateGet)
export const getRev = () => api(M.stateRev)
export const putState = (state, baseRev) =>
  api(M.statePut, { method: 'POST', body: JSON.stringify(baseRev == null ? { state } : { state, base_rev: baseRev }) })
export const logout = () => api(M.logout, { method: 'POST', body: '{}' })

/** The signed-in member, straight from the page boot. */
export function currentUser() {
  const u = BOOT.user
  if (!u || !u.name || u.name === 'Guest') return null
  return { id: u.name, name: u.full_name || u.name, lang: u.language || null }
}

//// Neoffice — which session this page was rendered for: a one-way fingerprint of it, written
//// by neoffice_gym's www/gym.py (never the session id, which stays in its HttpOnly cookie).
//// A sign-out that could not reach the server is owed for that session only
//// (store/useStore.js, logoutOwed): a page rendered for another one, after a sign-in, voids it.
export const sessionMark = () => (typeof BOOT.session === 'string' && BOOT.session) || null
//// Neoffice — whether the server rendered this page for a session at all.
export const pageSignedIn = () => BOOT.signed_in !== false
//// Neoffice — have the server render the page again: once an owed sign-out lands, this page's
//// boot still names the member it was rendered for, and only a new render says who is here.
export const reloadJournal = () => { if (typeof window !== 'undefined') window.location.reload() }

//// Neoffice — the three coaching calls. `accept` fires AFTER the merge:
//// if the merge fails on the phone, the offer must still be there on the
//// next launch. Accepting first would lose a program on a crash.
export const programInbox = () => api(M.programInbox)
export const programAccept = (assignment) =>
  api(M.programAccept, { method: 'POST', body: JSON.stringify({ assignment }) })
export const programDecline = (assignment, reason) =>
  api(M.programDecline, { method: 'POST', body: JSON.stringify({ assignment, reason }) })

//// Neoffice — classes. `book` handles the "full" case itself by signing
//// up to the waitlist: the journal doesn't need to know the rule, it just
//// displays what the server answers.
export const classesWeek = () => api(M.classesWeek)
export const classesMine = () => api(M.classesMine)
export const classBook = (session) =>
  api(M.classBook, { method: 'POST', body: JSON.stringify({ session }) })
export const classCancel = (booking, reason) =>
  api(M.classCancel, { method: 'POST', body: JSON.stringify({ booking, reason }) })

//// Neoffice — assessments. No write endpoint: a member doesn't measure
//// themselves in this module, and giving them the means to would create
//// two truths about the same body composition.
export const assessmentsMine = () => api(M.assessmentsMine)
export const assessmentTrend = (test) =>
  api(M.assessmentTrend + '?test=' + encodeURIComponent(test))

//// Neoffice — what the member is aiming for, and where they stand.
export const goalsMine = () => api(M.goalsMine)

//// Neoffice — challenges. `join` IS the member's consent to be ranked:
//// there is no endpoint that signs up someone else.
export const challengesMine = () => api(M.challengesMine)
export const challengeJoin = (challenge) =>
  api(M.challengeJoin, { method: 'POST', body: JSON.stringify({ challenge }) })
export const challengeLeave = (challenge) =>
  api(M.challengeLeave, { method: 'POST', body: JSON.stringify({ challenge }) })
export const challengeBoard = (challenge) =>
  api(M.challengeBoard + '?challenge=' + encodeURIComponent(challenge))
export const announcements = () => api(M.announcements)
export const openRoutines = () => api(M.openRoutines)
export const myCoach = () => api(M.myCoach)
//// Neoffice — the member's own thread. No parameter names anybody.
export const coachThread = () => api(M.coachThread)
//// Neoffice — a photo travels as a FILE, never as a path. The endpoint reads
//// `photo` out of the request and nothing else: there is no argument that
//// names a file on the server, so a member cannot point their own thread at
//// one (neoffice_gym/api/chat.py, `_photo_in_the_request`).
export const coachThreadPost = (text, photo) => {
  if (!photo) return api(M.coachThreadPost, { method: 'POST', body: JSON.stringify({ text }) })
  const form = new FormData()
  form.append('text', text || '')
  form.append('photo', photo, photo.name || 'photo.jpg')
  return api(M.coachThreadPost, { method: 'POST', body: form })
}
export const wallet = () => api(M.wallet)
export const myMembership = () => api(M.myMembership)
//// A URL rather than a call: the PDF is opened by the browser, which does the
//// download itself — fetching it here would mean holding a file in memory to
//// hand it straight back to the same browser.
export const invoicePdfUrl = (invoice) => M.invoicePdf + '?invoice=' + encodeURIComponent(invoice)
export const floorPlan = () => api(M.floorPlan)
export const floorWhereIs = exercise => api(M.floorWhereIs + '?exercise=' + encodeURIComponent(exercise))
//// Neoffice — the check first (a failure of it, or an older server without it, must not hide the badges), then the badges as they stand.
export const myBadges = () => api(M.badgesRecheck, { method: 'POST', body: '{}' }).catch(() => null).then(() => api(M.badges))

//// Neoffice — signing in WITHOUT leaving the journal. `signIn` posts the
//// credentials to Frappe, as-is: none of them are checked here.
//// ⚠️ `usr`/`pwd` are the names `LoginManager` expects — not `email`.
//// Neoffice — the journal tells Frappe what opened the session. `device` is
//// read by our frappe fork (frappe.sessions.session_device): a session marked
//// mobile is never evicted by a desk login of the same account, and a staff
//// account may keep the 30-day memory on it. A phone or a tablet says
//// "mobile"; a desktop browser says "desktop" and keeps upstream's behaviour.
//// iPadOS calls itself a Mac — the touch points tell it apart. Found
//// 2026-09-09: a coach's phone and desk signed each other out every morning.
export const deviceOf = (nav = typeof navigator !== 'undefined' ? navigator : null) => {
  if (!nav) return 'desktop'
  const ua = nav.userAgent || ''
  if (/iPhone|iPad|iPod|Android/i.test(ua)) return 'mobile'
  if (/Macintosh/i.test(ua) && (nav.maxTouchPoints || 0) > 1) return 'mobile'
  return 'desktop'
}
export const signIn = (usr, pwd, device = deviceOf()) =>   //// Neoffice — Frappe's login, posted from the journal's own screen
  api(M.login, { method: 'POST', body: JSON.stringify({ usr, pwd, device }) })
export const rememberMe = () => api(M.rememberMe, { method: 'POST', body: '{}' })
export const renewalOffer = () => api(M.renewalOffer)
export const acceptRenewal = (payload) => api(M.acceptRenewal, { method: 'POST', body: JSON.stringify(payload) })
export const forgotPassword = (email) =>
  api(M.forgotPassword, { method: 'POST', body: JSON.stringify({ email }) })

//// Neoffice — paying for a class WITHOUT leaving the journal.
//// `payStart` holds the slot and raises the invoice in one go: the member
//// sees the amount and the methods on the SAME screen as the class.
//// `payWith` opens payment, `payState` says where it stands.
export const payStart = (session) =>
  api(M.payStart, { method: 'POST', body: JSON.stringify({ session }) })
//// `payWith` takes the BOOKING, not an invoice: none exists yet. It's
//// choosing the method that raises it — see `wallet.pay_with`.
//// Neoffice — `lang`: the language the member reads the journal in, so the provider's page opens in it (the desk account's own is often unset).
export const payWith = (booking, method, lang) =>
  api(M.payWith, { method: 'POST', body: JSON.stringify({ booking, method, lang }) })
export const payState = ({ intent, invoice }) =>
  api(M.payState + '?' + new URLSearchParams(intent ? { intent } : { invoice }))

//// Neoffice — settling a MEMBERSHIP invoice, which hangs off no booking and
//// therefore cannot travel the three calls above: the club's own endpoints
//// prove the invoice belongs to the member before saying a word about it.
//// Same three stages, same `{action}` shape, so one payment screen serves both.
//// `allowDeferred` is the difference between the two moments money is asked
//// for: settling an invoice you already owe (pay now, so "Invoice" is not an
//// answer) and signing a renewal (where « je signe, vous me facturez » is one,
//// if the club allows it).
export const invoiceMethods = (invoice, allowDeferred) =>
  api(M.invoiceMethods + '?' + new URLSearchParams({ invoice, allow_deferred: allowDeferred ? 1 : 0 }))
export const payInvoice = (invoice, method, lang) =>
  api(M.payInvoice, { method: 'POST', body: JSON.stringify({ invoice, method, lang }) })
export const invoicePayState = ({ intent, invoice }) =>
  api(M.invoicePayState + '?' + new URLSearchParams(intent ? { intent } : { invoice }))

//// Neoffice — « je ne veux pas qu'il se reconduise », and the way back. The
//// membership runs to the end of the period already paid for either way: the
//// member is saying what happens NEXT, not walking out today.
export const stopRenewal = () => api(M.stopRenewal, { method: 'POST', body: '{}' })
export const resumeRenewal = () => api(M.resumeRenewal, { method: 'POST', body: '{}' })

//// Neoffice — kept from upstream because other files import them, but INERT here.
//// Upstream's mobile shell can pair with a Node server by code; our journal is
//// served by the very instance it talks to (same origin, Frappe session), so
//// there is no second server to point at. Exporting no-ops rather than deleting
//// keeps `lib/remote.js` and `store/useStore.js` mergeable at the next upstream
//// merge — the same choice already made for push (`pushSupported()` is false).
export function setRemoteAuth() { /* no remote server here */ }
export function setAccessHeaders() { /* no Cloudflare Access token here: lib/cf-access.js sets it for a paired phone only */ }
//// Neoffice — v1.4.6's lib/cf-access.js asks whether a token is active; none ever is here (see above).
export const accessHeadersActive = () => false
//// Neoffice — upstream v1.4.2 adds `remoteAuth` (the paired server and what a request to it carries, handed to the phone's background
//// check, lib/nudge-check.js). The journal is a page of the club instance and is never paired: no remote auth, so null.
export const remoteAuth = () => null
//// Neoffice — upstream's subpath helper (#238), exported because its test and the store import it. Our calls go to Frappe's /api/method at
//// the site root, which the journal served under /gym reaches as it is: nothing in this file uses it. Since v1.4.2 it lives in lib/app-base.js,
//// where the base can no longer leave the page's origin (a crafted link whose path started with « // » made the app talk to the host named in it).
export { appBase } from './app-base.js'
export async function pairRedeem() {   //// Neoffice — no pairing: the journal is a page of the club instance
  throw new Error('Pairing is not available: this journal is served by your club instance.')
}

//// Neoffice — kept REAL: these only report what the browser supports, and
//// Settings hides the whole passkey section anyway (the session is Frappe's).
//// Upstream fixed a false negative on Chrome for iOS here; no reason to lose it.
export const BIO = IS_APPLE ? 'Face ID / Touch ID' : IS_ANDROID ? 'fingerprint or face unlock' : 'your fingerprint, face or PIN'
export const VAULT = IS_APPLE ? 'iCloud Keychain' : IS_ANDROID ? 'Google Password Manager' : 'your password manager'
//// Neoffice — upstream v1.4's same phrases in the UI language (they go into translated sentences); kept real, like the two above.
// The same phrase in the UI language. It goes into translated sentences ("confirm with {0}"),
// so the English constant above left an English phrase in the middle of every other language.
// Functions, not constants: the pack is loaded after this module is.
export const bio = () => (IS_APPLE ? t('Face ID / Touch ID') : IS_ANDROID ? t('fingerprint or face unlock') : t('your fingerprint, face or PIN'))
// PublicKeyCredential is the WebAuthn-specific capability signal. Do not also gate the UI on
// navigator.credentials: some browsers expose WebAuthn while that generic Credential Management
// API check produces a false negative (notably Chrome on iOS). The real create/get calls still run
// only after the user chooses a passkey action and surface any genuine browser error there.
export const webauthnOK = () => typeof window.PublicKeyCredential !== 'undefined'

//// Neoffice — the two media transports upstream v1.3.9 imports from here
//// (lib/media-sync.js). Photos and videos of members stay on their phone and
//// never reach the club's server (Jérémy, 06.10: « ça doit rester en local »):
//// the server's config carries no `media` block, so the app never offers to add
//// one, and these refuse plainly instead of reaching a route that does not exist.
const mediaDisabled = () => Object.assign(new Error('media-disabled'), { code: 'media-disabled', status: 0 })
export const apiBlob = async () => { throw mediaDisabled() }
export const apiUpload = () => Promise.reject(mediaDisabled())

//// Neoffice — two of upstream v1.4.5's phone sign-in calls, imported by views/MobileOnboarding.jsx and lib/oidc-app.js. Both talk
//// to upstream's Node server (its /api/config, its OIDC redemption); a club's journal is a page of the club instance, signed in
//// by Frappe, and is never pointed at another server. `serverConfig` answers « no config », as upstream's does when the server
//// cannot be read (the onboarding then offers no provider); `oidcRedeem` refuses plainly, like pairRedeem above.
export async function serverConfig() { return null }
export async function oidcRedeem() {
  throw new Error('Signing in through another server is not available: this journal is served by your club instance.')
}
