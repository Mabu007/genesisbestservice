# Genesis Best Service

A photo-led, responsive plumbing website with a free AI-assisted plumbing triage experience.

## Run locally

This is a static site with a Vercel serverless API route. Use the Vercel CLI to run both the page and the API locally:

```bash
npx vercel dev
```

The website uses vanilla HTML, CSS and JavaScript. There is no frontend framework or WebGL scene. The logo and genuine project photographs are delivered from Cloudinary.

## Main files

- `index.html` — editorial homepage, photo-led hero, diagnostic form, services, project gallery and contact sections
- `styles.css` — responsive forest-green, cream and citrus visual system
- `main.js` — lightweight mobile navigation and scroll-reveal transitions
- `diagnostics.js` — photo selection, browser-side compression, AI assessment UI and WhatsApp sharing
- `api/diagnose.js` — private OpenRouter vision request and structured result validation
- `vercel.json` — Vercel serverless function configuration

## OpenRouter configuration

Set the following Vercel Environment Variables for Preview and Production:

- `OPENROUTER_API_KEY` — secret OpenRouter API key
- `OPENROUTER_MODEL` — full OpenRouter model slug. The selected model must support image input (vision) and JSON mode.

The model is selected entirely through `OPENROUTER_MODEL`; it can be changed in Vercel without editing the code. Keep the API key server-side only.

A matching `.env.example` is included.

## Diagnostics experience

1. A visitor takes or chooses a plumbing photo.
2. The browser resizes it before sending it to the private Vercel API endpoint.
3. OpenRouter analyses the image and returns a preliminary structured triage report.
4. The visitor sees observations, possible causes, urgency and safe next steps.
5. The visitor shares the photo and full report using the device share sheet where supported. Otherwise WhatsApp opens with the report pre-filled and the visitor attaches the photo manually.

Photos are not uploaded to Cloudinary or saved in a database by this site. The API asks OpenRouter to route requests only to providers that deny data collection for training. Visitors should avoid including faces, documents or other personal information in photos.

The AI assessment is not a confirmed diagnosis and is not a substitute for a qualified plumber's inspection. The in-memory rate limiter is a best-effort guard across serverless instances; add Vercel Firewall/Bot protection or a shared rate-limit store before running large campaigns.

## Deployment checklist

- [ ] Set `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` in Vercel Preview and Production.
- [ ] Confirm the selected OpenRouter model supports image input and JSON mode.
- [ ] Verify OpenRouter account credits, model access and spend limits.
- [ ] Test normal plumbing, unrelated and unclear photos.
- [ ] Test the native photo share sheet on mobile and WhatsApp fallback on desktop.
- [ ] Confirm any call-out or repair pricing with Genesis before quoting customers.
