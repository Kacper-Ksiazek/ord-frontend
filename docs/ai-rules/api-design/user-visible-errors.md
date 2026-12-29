# User-visible errors for failed requests

Canonical patterns: **[`design/patterns/states/loading-empty-error-states.md`](../design/patterns/states/loading-empty-error-states.md)** (StatusPanel, skeletons) and **[`toast-notifications-and-ai-progress.md`](../design/patterns/states/toast-notifications-and-ai-progress.md)** (mutation / AI feedback).

API callers should still surface failures to the UI layer; do not swallow errors in `http*` or query wrappers.

## Text

`getApiErrorMessage(error, fallback)` returns our own translated text: the fallback, a message about the
connection, or a translation of an API error listed in `KNOWN_ERRORS`. Add an entry there when the learner
can do something about an error. `readApiErrorText` is only for telling errors apart, never for display.

## Sentry

- Failed requests are reported once, in the axios interceptor and in `createSSEStream`: only status 500,
  one issue per endpoint, without the query string. The API reports 502 itself.
- Errors thrown by our own code in queries and mutations are reported by the caches in `+layout.svelte`.
  Do not call `Sentry.captureException` in features.
- Nothing is sent from the dev server, E2E, the `development` environment or any page open on localhost.

## Good

```ts
onError: (error) => toast.error(getApiErrorMessage(error, m['…delete_error']()));
```

## Bad

```ts
error = err.response?.data?.message || m['…error']();
description={query.error?.message}
```
