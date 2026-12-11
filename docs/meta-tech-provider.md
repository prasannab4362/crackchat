# Meta Tech Provider setup for CrackChat

CrackChat is operated by **Green Automation Solution**. This is the checklist for
running it as a WhatsApp **Tech Provider**: a software company that connects
*other businesses'* WhatsApp numbers to its product.

Meta changes these screens and requirements often. Treat the steps as a map and
confirm each one against Meta's current documentation
(developers.facebook.com → Docs → WhatsApp → Tech Provider / Embedded Signup).

## Where things stand

| Item | Value | Status |
|---|---|---|
| Product | CrackChat | |
| Meta app name | `crackchat` (type: Business) | Created |
| Business verification | Green Automation Solution | Completed |
| Tech Provider status | | **Pending Meta approval** |
| Embedded Signup in the product | Built, needs Meta configuration (section 4) | Ready |
| Tech Provider choice | Cannot be reversed once identified | Accepted |

## Public pages Meta asks for

| Purpose | URL | Status |
|---|---|---|
| Website | https://crackchat.in | Live |
| Privacy policy | https://crackchat.in/privacy-policy/ | Live |
| Terms of service | https://crackchat.in/terms/ | Live |
| Data deletion instructions | https://crackchat.in/data-deletion/ | Live |
| Customer support | https://crackchat.in/contact/ | Live |
| App (login, dashboard, API, webhook) | https://app.crackchat.in | Needs deploy |

Before submitting anything to Meta:

- Create the mailbox **support@crackchat.in**. The legal and contact pages
  publish it, and Meta reviewers do check that it exists.
- Read the privacy policy and terms once. They are sensible starting texts, not
  legal advice. Have them reviewed if you will take paying customers.
- The API lives at `https://app.crackchat.in/api/...`. A separate
  `api.crackchat.in` is not needed; use the app address everywhere.

## 1. App settings (Meta for Developers → crackchat → App settings → Basic)

Meta's "Currently ineligible for submission" banner lists what is missing. Fill in:

| Field | Value |
|---|---|
| App icon (1024 x 1024) | Upload `public/crackchat-app-icon-1024.png` from this repo |
| Privacy Policy URL | `https://crackchat.in/privacy-policy/` |
| Terms of Service URL | `https://crackchat.in/terms/` |
| User data deletion | choose "Data deletion instructions URL" → `https://crackchat.in/data-deletion/` |
| App domains | `crackchat.in` and `app.crackchat.in` |
| Category | **Business and pages** (or "Messaging") |
| Contact email | a mailbox you read; `support@crackchat.in` once it exists |

Then copy **App ID** and **App secret** from the top of the same page into the
deployment as `META_APP_ID` and `META_APP_SECRET`. The secret must belong to
*this* app, otherwise incoming webhooks fail their signature check.

## 2. Webhook (WhatsApp → Configuration)

- Callback URL: `https://app.crackchat.in/api/whatsapp/webhook`
- Verify token: the value saved in CrackChat → Settings → WhatsApp.
- Subscribe to: `messages` (required), `message_template_status_update`,
  `message_template_quality_update`.

## 3. Permissions and App Review

Request **Advanced access** for:

- `whatsapp_business_messaging`: send and receive messages.
- `whatsapp_business_management`: manage templates, numbers and WABAs.
- `business_management`: only if your onboarding flow needs it.

For each permission Meta wants a screencast of the feature working end to end
and a test login. Prepare:

1. A demo workspace at app.crackchat.in with a test user (email + password)
   that the reviewer can sign in with.
2. A WhatsApp test number connected to that workspace.
3. A recording per permission showing: connect a number, receive a message in
   the inbox, reply, create a template and see its approval status.
4. Plain explanations of why each permission is needed (the app sends customer
   replies and campaigns on the customer's behalf, and manages their templates).

## 4. Customer onboarding: Embedded Signup (built in)

Customers connect their own number with Meta's **Embedded Signup (v4)** popup:
Settings → WhatsApp → **Connect WhatsApp**. The manual form (paste IDs and a
token) is still there for your own numbers.

How it works in CrackChat:

1. The button loads Meta's JS SDK and opens the popup.
2. The popup reports the customer's `waba_id` and `phone_number_id` (a browser
   message from facebook.com, origin-checked) and a one-time token code.
3. The server (`POST /api/whatsapp/embedded-signup`, admin only) exchanges the
   code for the customer's business token using the app secret, then runs the
   normal save path: verify the number, subscribe the app to the account's
   webhooks, register the number with a generated two-step PIN, and store the
   token encrypted.

To switch it on:

1. In the Meta App Dashboard add the **Facebook Login for Business** product.
   Under Settings → Client OAuth settings turn **Yes**: Client OAuth login,
   Web OAuth login, Enforce HTTPS, Embedded Browser OAuth Login, Use Strict
   Mode for redirect URIs, Login with the JavaScript SDK.
2. Add `https://app.crackchat.in` to **Allowed domains** and **Valid OAuth
   redirect URIs**.
3. Under Configurations → Create from template, pick **WhatsApp Embedded Signup
   Configuration**. Meta offers a "60 Expiration Token" variant; it gives
   customer tokens that stop working after 60 days, so prefer the variant
   without expiry if it is offered. Copy the **Configuration ID**.
4. Set `NEXT_PUBLIC_META_APP_ID` (the App ID) and `NEXT_PUBLIC_META_CONFIG_ID`
   in the deployment **before building**: they are baked into the browser code.
   The button stays hidden until both are set.
5. Subscribe the app webhook to `account_update` as well as the fields in
   section 2.

Limits to know about:

- Numbers already used in the WhatsApp Business **app** (coexistence) are not
  supported yet. The popup reports it and the customer is told to use another
  number or the manual form.
- Until your app has Advanced access, only people with a role on the app
  (admin, developer, tester) can complete the popup.
- Without a Solution Partner credit line, each customer must add a payment
  method in WhatsApp Manager before they can send messages.
- New Tech Providers can onboard 10 customer accounts per rolling week;
  completing Business Verification, App Review and Access Verification lifts
  this to 200.

## 5. Go live

1. Deploy app.crackchat.in and confirm https://app.crackchat.in/login loads.
2. Set the webhook (section 2) and switch the Meta app to **Live**.
3. Submit App Review (section 3).
4. After approval, finish Tech Provider onboarding in Meta Business Settings
   and set up billing (credit line) if Meta asks for it.
5. Keep customer access tokens in **System User** tokens where possible, as
   they do not expire.

## What the app already handles

- Webhook signature checks against `META_APP_SECRET` (several secrets can be
  listed for several apps).
- Encrypted storage of access tokens (`ENCRYPTION_KEY`).
- Template creation, submission and approval-status updates.
- One WhatsApp number per workspace, multiple numbers per WABA
  (see [multi-waba.md](./multi-waba.md)).
