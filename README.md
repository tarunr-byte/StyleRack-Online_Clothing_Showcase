# STYLERACK — South Indian & Modern Couture Showcase

An interactive runway lookbook and 3D multi-plane studio detail showcase built with **HTML, CSS, and vanilla JavaScript** (no React.js build step required).

## Project Structure

```text
stylerack-github/
├── index.html             # Semantic markup for Runway, 3D Studio, Drawers & Search
├── css/
│   └── styles.css         # Custom cyclorama backgrounds, 3D planes, masks & responsive rules
├── js/
│   ├── tailwind-config.js # Tailwind CSS theme extension
│   ├── data.js            # 14 curated South Indian Traditional & Modern looks + fallback handler
│   └── app.js             # Runway physics loop, pointer/touch drag, Studio transitions & cart/wishlist
├── package.json           # Local static server script
└── .gitignore
```

## Collections & Categories

- **Traditional (7):** `Saree`, `Half Saree`, `Choli`, `Lehenga`, `Salwar`, `Kurti`, `Sharara`
- **Modern (7):** `Jumpsuit`, `T-Shirt`, `Crop Top`, `Bodycon`, `Peplum`, `Halter Neck`, `Indo-Western Gown`

## Running Locally

```bash
npm start
```

Or open `index.html` using any static file server / GitHub Pages.
