# [09-02-2026] 0.1.0:
- Added support for STL file uploads on the quote page.
- Added tracking of file uploads on the quote page.
- Fixed a bug where the quote page would not display the uploaded file.
- GA4 Tracking (G-0C2J1H0N91) - Complete Integration
  ┌──────────────┬────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
  │     Area     │                                                   Events Tracked                                                   │
  ├──────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Base setup   │ src/lib/analytics.ts - all tracking utilities; GoogleAnalytics component in layout with SPA page view tracking     │
  ├──────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Homepage     │ CTA clicks on hero ("Get Quote", "Learn More") and bottom CTA section                                              │
  ├──────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Quote page   │ File upload (drag & drop + file picker), material/color/infill/layer/support changes, quote generated, quote saved │
  ├──────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Auth         │ Sign up (email), login (email, Google, GitHub), OAuth sign-in on both forms                                        │
  ├──────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Cart         │ Add to cart, remove from cart, view cart (on page load), begin checkout                                            │
  ├──────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Files portal │ File upload, file download, file delete                                                                            │
  ├──────────────┼────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
  │ Sidebar      │ Logout tracking                                                                                                    │
  └──────────────┴────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
  - GA4 recommended events used: page_view, sign_up, login, add_to_cart, remove_from_cart, view_cart, begin_checkout, purchase (ready for checkout flow)
  - Custom events: quote_generated, quote_saved, file_upload, file_download, file_delete, cta_click, material_select, color_select, settings_change
