# Digital Marketing — A Complete Project in 3D

An interactive, scroll-driven 3D website that explains digital marketing from start to finish: the customer funnel, nine marketing channels, a 90-day strategy, the KPIs that matter (with a live ROI calculator), budget planning, and a complete sample campaign.

**Live demo:** https://rahul09com.github.io/digital-marketing-3d/

**Project by:** Rahul Singh Rajput · [LinkedIn](https://www.linkedin.com/in/rahul-singh-rajput-digital-marketing/) · [GitHub](https://github.com/Rahul09com)

## What's inside

| # | Section | 3D scene | What it explains |
|---|---|---|---|
| 0 | Hero | Connected globe with orbiting channel "planets" | What the project covers |
| 1 | Foundations | Owned · Earned · Paid media rings | What digital marketing is and why it works |
| 2 | Marketing funnel | Glass funnel with thousands of "people" flowing through and dropping off | Awareness → Interest → Consideration → Conversion → Loyalty, with KPIs per stage |
| 3 | Channels | Ring of 9 channel objects around "your business" (hover to highlight) | SEO, Search Ads, Social, Content, Email, Video, Influencers, Affiliates, WhatsApp |
| 4 | 90-day strategy | Rocket travelling up five glowing steps | Research → Build → Launch → Optimise → Scale |
| 5 | KPIs | Animated 3D revenue-growth bar chart | CTR, CPC, CPM, CVR, CPA, ROAS, ROI, CAC, LTV, engagement, plus an **ROI calculator** |
| 6 | Budget | Extruded 3D donut chart (hover a line to pull out its slice) | A sample ₹1,00,000 monthly budget split |
| 7 | Sample campaign | Phone showing a live ad with floating notifications | A complete fictional campaign: goal, persona, funnel plan, content calendar, results |
| 8 | Summary | Spinning flywheel | Attract → Engage → Convert → Delight → Measure |

Supporting documents:
- [`docs/strategy.md`](docs/strategy.md): a full digital marketing strategy template you can fill in for any business
- [`docs/glossary.md`](docs/glossary.md): 40+ digital marketing terms in plain English

## Tech

- Plain HTML, CSS and JavaScript (ES modules). There is no build step.
- [Three.js](https://threejs.org) r187 for 3D, bundled in `vendor/three`, so the site works offline and on GitHub Pages.
- Post-processing bloom (UnrealBloomPass) for the glow effect.
- Responsive layout. On phones the 3D scene shows above each text card. The site also respects "reduce motion".

```
index.html        page content and sections
css/style.css     layout, glass panels, responsive rules
js/main.js        3D scene: one group per section; the camera flies between them as you scroll
js/ui.js          data (funnel, channels, budget), navigation, ROI calculator
vendor/three/     Three.js library and the post-processing add-ons used
docs/             strategy template and glossary
```

## Run locally

ES modules need a web server (opening the file directly will not work):

```bash
python -m http.server 8000
# then open http://localhost:8000
```

## Customise

- **Text:** edit the sections in `index.html`.
- **Budget split:** edit `BUDGET` in `js/ui.js`. The 3D donut and the list both update.
- **Funnel stages and channels:** edit `FUNNEL` and `CHANNELS` in `js/ui.js`.
- **Colours:** edit the CSS variables at the top of `css/style.css` and `C` in `js/main.js`.

## Notes

The "GlowLeaf Organics" campaign is fictional and its figures are illustrative. Benchmarks and rates vary by industry and country, so always test with your own data.

Three.js is MIT-licensed (see `vendor/three/LICENSE`).
