# Premium Organic Motion — The Farmhill v4

## Implemented

- Hero image/copy entrance animations on the company website.
- IntersectionObserver-based scroll reveals for company sections, cards, Store sections, checkout panels, and admin content.
- Compact sticky headers for the company site and Store.
- Scroll progress line.
- Company profile video section with poster, modal player, and lazy video loading on click.
- Store product card interaction, add-to-cart confirmation, and cart count pop animation.
- Checkout panel and line-item interaction transitions without changing the existing checkout flow.
- Admin add-product form and product photo upload feedback transitions.
- Gallery image hover polish and marquee pause on hover.

## Performance/accessibility

- CSS transforms and opacity are used for most motion.
- No animation library was added.
- No parallax effect is included.
- `prefers-reduced-motion` disables non-essential animation.
- Reveal effects remain visible when JavaScript/IntersectionObserver is unavailable.
- Company profile video is not fetched until the user presses Play.

## Company profile video setup

Set `NEXT_PUBLIC_COMPANY_PROFILE_VIDEO_URL` to a hosted MP4 (H.264) or WebM URL in `.env.local` and in the deployment environment. The video section is already placed on the company homepage.
