# Changelog

## 0.1.3

- Hypersender Trigger: Ignore My Own Messages is marked required, as the n8n community node scanner expects. The toggle works as before.

## 0.1.2

- OTP Send Code: fixed 422 errors. The API requires an app name and the `useNumber`, `useLetter` and `allCapital` options, which were optional or missing. App Name is now a required field, and a new Capital Letters Only option was added.
- OTP Create Sign-In Link: fixed 422 errors. App Name, Success Callback URL and Failed Callback URL are now required fields. The expiry (30 minutes) and the four messages are sent by default and can be changed under Additional Fields.

## 0.1.1

- Package metadata: GitHub repository, homepage and issues links; pinned `@n8n/node-cli`.

## 0.1.0

- Hypersender node: every WhatsApp, SMS and OTP endpoint that works with an instance token, with reply fields that default to the Hypersender Trigger's sender and message.
- Hypersender Trigger: one output per event, creates its webhook with a random secret on activation and deletes it on deactivation.
