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

The homepage now includes a photo-led plumbing triage flow:

1. A visitor takes or selects one plumbing photo.
2. The browser resizes it to a JPEG (maximum 1,440 px on the longest side) before sending it.
3. The Vercel function at `/api/diagnose` sends the image and issue context to the OpenAI Responses API using a vision-capable model and a strict JSON Schema response.
4. The visitor sees visible observations, possible causes, urgency guidance, and low-risk next steps.
5. The visitor can share the compressed image and complete report through the device share sheet, or open WhatsApp with the report pre-filled and attach the photo manually.

### Required Vercel environment variable

Add `OPENAI_API_KEY` to the Vercel project's **Environment Variables** for Preview and Production, then redeploy. The key must never be placed in browser JavaScript.

Optional variables:

- `OPENAI_MODEL` — defaults to `gpt-6-luna`; use this to change the vision model without editing code.
- `ALLOWED_ORIGINS` — comma-separated additional hostnames if the site must call the function from a separate approved origin.

A matching `.env.example` is included. For local development, use `vercel dev` after installing the Vercel CLI and setting the same environment variables.

### Privacy, cost and abuse controls

- Photos are processed in the visitor's browser and sent directly to the private serverless endpoint. This site does not upload photos to Cloudinary or retain them in a database.
- Visitors are shown a consent checkbox before sending an image to the AI provider. They should avoid including faces, documents or other personal information in photos.
- Each image is compressed to JPEG in the browser; the API accepts JPEG, PNG and WEBP data URLs and enforces a 2.5 MB image limit.
- The API uses a small in-memory rate limit (five requests per IP per 15 minutes) and a honeypot field. Serverless memory is not shared across all function instances, so this is a best-effort guard, not a durable global limit. Before promoting the tool widely, add Vercel Firewall/Bot protection or a shared rate-limit store such as Redis.
- Every AI assessment is preliminary. It must not be presented as a confirmed diagnosis or a substitute for a qualified plumber's inspection.
- The free WhatsApp follow-up is separate from site visits and repair work; the company should confirm and agree any call-out or repair quote before work begins.

### WhatsApp photo handoff

On supported mobile browsers, the device share sheet can send the image and report together; the visitor chooses WhatsApp in that share sheet. Browsers that cannot share files open a WhatsApp chat with the report pre-filled and ask the visitor to attach the photo manually. A `wa.me` link alone cannot attach an image automatically.

### Deploy checklist

- [ ] Set `OPENAI_API_KEY` in Vercel Preview and Production.
- [ ] Verify the OpenAI project has API billing/limits configured.
- [ ] Test one normal leak photo, one unrelated photo, and one low-light/unclear photo.
- [ ] Test WhatsApp photo sharing on Android/iOS and the text-only fallback on desktop.
- [ ] Add a persistent rate limiter or Vercel Firewall protection before running large campaigns.
- [ ] Confirm the business's free WhatsApp guidance and any call-out/repair pricing with Genesis.
