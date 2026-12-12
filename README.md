# Genesis Best Service

A responsive, single-page plumbing company website with an animated Three.js water sculpture.

## Run locally

This is a static site. Serve the repository root with any static development server, for example:

```bash
npx serve .
```

Open the local URL in a modern browser. The 3D hero uses Three.js from jsDelivr and the photography/logo are delivered from Cloudinary.

## Main files

- `index.html` — page structure, service content, gallery and contact links
- `styles.css` — responsive visual system and layouts
- `main.js` — lightweight Three.js hero scene and mobile navigation
- `favicon.svg` — standalone water-drop symbol favicon

## Deployment

Import this repository into Vercel or deploy it as a static site. No build command is required; set the output directory to the repository root.

## Business details to confirm before launch

The current contact number is 062 022 3129. Please confirm the service area, exact service list, operating hours, emergency availability and any plumbing credentials before publishing claims about them.


## Genesis AI Diagnostics

The homepage includes a photo-led plumbing triage flow:

1. A visitor takes or selects one plumbing photo.
2. The browser resizes it to a JPEG (maximum 1,440 px on the longest side) before sending it.
3. The Vercel function at `/api/diagnose` sends the image and issue context to OpenRouter's OpenAI-compatible Chat Completions API.
4. The model returns a structured first-look report with visible observations, possible causes, urgency, urgency reasoning and safe next steps.
5. The visitor can share the compressed photo and complete report through the device share sheet, or open WhatsApp with the report pre-filled and attach the photo manually.

### Required Vercel environment variables

Add these to the Vercel project's **Environment Variables** for Preview and Production, then redeploy:

- `OPENROUTER_API_KEY` — your secret OpenRouter API key.
- `OPENROUTER_MODEL` — the full model slug from OpenRouter, in `provider/model` format.

Choose a model that supports **image input (vision)** and **JSON mode**. The application does not hard-code a model, so you can change `OPENROUTER_MODEL` in Vercel to switch models without editing the website.

Optional:

- `ALLOWED_ORIGINS` — comma-separated extra hostnames if the site must call the function from a separate approved origin.

Keep the API key server-side only. Never put it in browser JavaScript or commit it to GitHub. A matching `.env.example` is included. For local development, use `vercel dev` after setting the same variables in a local, untracked `.env.local`.

### Privacy, cost and abuse controls

- Photos are processed in the visitor's browser and sent directly to the private serverless endpoint. This site does not upload photos to Cloudinary or retain them in a database.
- Visitors are shown a consent checkbox before sending an image to the AI provider. They should avoid including faces, documents or other personal information in photos.
- Each image is compressed to JPEG in the browser; the API accepts JPEG, PNG and WEBP data URLs and enforces a 2.5 MB image limit.
- The OpenRouter request sets `provider.data_collection = "deny"` to avoid routing to model endpoints that store inputs for training. This may limit provider availability for some model selections. Review OpenRouter's and the selected model provider's current data practices before using real customer photos.
- The API uses a small in-memory rate limit (five requests per IP per 15 minutes) and a honeypot field. Serverless memory is not shared across all function instances, so this is a best-effort guard, not a durable global limit. Before promoting the tool widely, add Vercel Firewall/Bot protection or a shared rate-limit store such as Redis.
- Every AI assessment is preliminary. It must not be presented as a confirmed diagnosis or a substitute for a qualified plumber's inspection.
- The free WhatsApp follow-up is separate from site visits and repair work; the company should confirm and agree any call-out or repair quote before work begins.

### WhatsApp photo handoff

On supported mobile browsers, the device share sheet can send the image and report together; the visitor chooses WhatsApp in that share sheet. Browsers that cannot share files open a WhatsApp chat with the report pre-filled and ask the visitor to attach the photo manually. A `wa.me` link alone cannot attach an image automatically.

### Deploy checklist

- [ ] Add `OPENROUTER_API_KEY` to Vercel Preview and Production.
- [ ] Add `OPENROUTER_MODEL` to Vercel Preview and Production.
- [ ] Confirm the selected model accepts image input and JSON mode.
- [ ] Verify OpenRouter account credits, model access and spend limits.
- [ ] Test one normal leak photo, one unrelated photo, and one low-light/unclear photo.
- [ ] Test WhatsApp photo sharing on Android/iOS and the text-only fallback on desktop.
- [ ] Add a persistent rate limiter or Vercel Firewall protection before running large campaigns.
- [ ] Confirm the business's free WhatsApp guidance and any call-out/repair pricing with Genesis.
