# Creator platform development notes

The January Worker currently renders the offline broadcast desk, archive navigation and educational material. Its Permissions Policy disables capture on portfolio pages. Media hosting, accounts and billing require separate services.

## A first broadcaster

Use a separate HTTPS studio origin. A user gesture starts getDisplayMedia and the browser presents its screen picker each session. Request camera and microphone independently with getUserMedia. System audio depends on the browser, selected surface and OS. Show which tracks are actually available, support camera-free broadcasting and end capture when the source track ends. On native platforms investigate ScreenCaptureKit and Windows Graphics Capture.

Compose overlays and scene transitions into a canvas video track. Mix selected audio tracks through Web Audio, with monitoring muted by default to prevent feedback. Negotiate supported codecs before publishing. A self-hosted media server such as MediaMTX can accept WebRTC/WHIP and offer HLS playback. Test Safari, mobile playback, reconnection, captions and screen-reader controls before enabling a player. WebRTC supports low latency for guests and interactive sessions. HLS segments cache well for larger audiences but introduce delay.

## Capacity and access

At 4 Mbit/s, one viewer-hour requires about 1.8 GB of video egress before overhead. Estimate monthly cost from viewer-hours, bitrate, regional egress tariffs, storage retention and transcoder compute. Benchmark one ingest and rendition before adding adaptive variants. Keep private ingest credentials and signed, short-lived publishing grants off public pages.

A future owner dashboard controls broadcast state after a health check confirms playable media. Separate public playback from authenticated posting. Chat needs verified sessions, per-room roles, rate limits, reporting, timeout and moderator removal. Subscriber events require verified provider webhooks, idempotent event processing and server-side entitlement checks. Keep card handling on hosted payment pages. Email notifications need explicit opt-in and unsubscribe. No accounts, payments or live ingest have been provisioned.

References: [Screen Capture specification](https://www.w3.org/TR/screen-capture/), [WebRTC HTTP Ingestion Protocol](https://www.rfc-editor.org/rfc/rfc9725), [MediaMTX documentation](https://mediamtx.org/docs/).
