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

- App icon: 1024 x 1024 PNG of the CrackChat logo (`public/crackchat-logo.svg`).
- Privacy policy URL, Terms of service URL and **User data deletion** →
  "Data deletion instructions URL" from the table above.
- Category: Business and pages. Contact email: support@crackchat.in.
- Copy **App ID** and **App secret** into the deployment as `META_APP_ID` and
  `META_APP_SECRET`. The secret must belong to *this* app, otherwise incoming
  webhooks fail their signature check.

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

## 4. Customer onboarding: Embedded Signup (code work still needed)

A Tech Provider normally lets customers connect their own WhatsApp number with
Meta's **Embedded Signup**: a Facebook popup where the customer logs in, picks
or creates their WhatsApp Business account and approves access, with no copying
of IDs and tokens.

**CrackChat does not have this yet.** Today a customer connects by pasting a
phone number ID, WABA ID and access token in Settings → WhatsApp. That works
for your own numbers and for customers you set up by hand, but a Tech Provider
review expects the popup flow. Building it means:

1. A Facebook Login for Business configuration with the WhatsApp permissions
   (gives a `config_id`).
2. A "Connect WhatsApp" button in Settings that loads the Facebook JS SDK and
   starts Embedded Signup.
3. A server route that exchanges the returned code for a business token,
   stores it encrypted, subscribes the app to the customer's WABA and registers
   the number.
4. The new `META_CONFIG_ID` setting and the app ID in the page.

This is a self-contained feature. Say the word and I will build and test it.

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
