# Mail Relay

Mail Relay is a Falak.me project that gives applications one API for sending transactional email. It tries Brevo first and falls back to NotificationAPI when the first send fails.

## Sending and tracking mail

The Next.js endpoint checks the calling application’s API key, then passes the message to the email service. The service returns the provider’s outcome to the caller and attempts to write a log in Convex. It can report which provider accepted the message. That response leaves actual inbox delivery unknown.

The admin dashboard shows recorded send outcomes and when a provider is in rate-limit backoff. It also gives the operator a place to manage API keys for applications that use the relay.
