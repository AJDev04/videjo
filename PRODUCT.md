# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary (confirmed): local Belgian businesses — horeca, retail, SMEs — that want brand films, social content, drone shots or photography and are deciding whether to hire VIDEJO. They arrive on a phone or laptop, usually after seeing the homepage reel or a project, and want to know who they'd be dealing with and how to start a conversation.

## Product Purpose

VIDEJO is a commercial video production studio in Dilbeek, Belgium (BTW BE1037894456), run by founders Joren Frederickx and Alexandre Rutkowski. The site exists to show the work and turn interested businesses into conversations. Success = a qualified enquiry (form, mail or phone call).

## Positioning

Four disciplines under one roof — Film, Drones, Editing, Photo — all done in-house, so the client keeps the same point of contact (the two founders) from first conversation to final cut, and the look stays consistent across a campaign. (Derived from existing site copy: "Alles onder één dak", "Van eerste gesprek tot finale cut".)

## Operating Context

- Contact channels: contact form (EmailJS → info@videjo.be, `src/lib/contact.ts`), mail info@videjo.be, phones +32 494 27 62 76 and +32 475 83 13 51, LinkedIn / Instagram / TikTok.
- Process shown on /expertise: kennismaking → draaidag → montage → oplevering.
- Languages: NL is the source; FR and EN mirror it through `src/lib/i18n.ts`. Brand names and English style CTAs ("Let's talk", "Let's work together") stay untranslated on purpose.
- Deploy: static Vite SSG build uploaded via FTP to an Apache host.

## Capabilities and Constraints

- Contact form asks name, company (optional), email, message, plus (confirmed 2026-11-11) a service pick: Film / Drones / Editing / Photo.
- No reply-time promise may be stated on the site (confirmed 2026-11-11).
- Media slots on the Contact page are planned for a photo or loop of the two founders at work; that asset does not exist yet.
- Projects/clients are managed via /admin + a Cloudflare Worker; video on Cloudflare Stream, photos on Cloudflare Images.

## Brand Commitments

- Name and wordmark "VIDEJO" (play-button O), never translated.
- Existing visual identity in code is binding (see css/master.css tokens and shared components BrandHero, TabSection, Footer).
- Discipline colour coding: Film, Drones, Editing, Photo each own a colour.

## Evidence on Hand

- Founder portraits: `public/images/founders/joren.jpg`, `alexandre.jpg`.
- Client logos: `public/images/clients/` ('t Misverstand, Appelmans, Mossmasters, Primero, De Kluizen, JRL).
- Homepage hero loop on Cloudflare Stream.
- No testimonials, reply-time stats, pricing or awards exist — do not fabricate them.

## Product Principles

1. The people are the product: a visitor should feel they're talking to Joren & Alexandre, not a faceless agency.
2. One roof, one contact: every surface reinforces that all four disciplines come from the same two people.
3. Make the first step easy: contact options are always one tap away; nothing gates a conversation.
4. Show, don't claim: real work and real faces over adjectives.
