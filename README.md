# Lumen — React storefront

A responsive storefront built with React: a live product catalog from a REST API, product pages,
a persisted cart, and a small checkout flow. Built as a portfolio piece for front-end work.

**Live:** https://abdo-alhadad.github.io/lumen-store/

## Screenshots

| Home | Product |
| --- | --- |
| ![Home page](screenshots/home-desktop.png) | ![Product page](screenshots/product-desktop.png) |

<p align="center">
  <img src="screenshots/home-mobile.png" width="240" alt="Home page on a phone" />
  <img src="screenshots/mobile-catalog.png" width="240" alt="Catalog on a phone" />
</p>

## What is in here

- **Catalog from a real API.** The product list, search and product details come from the
  [DummyJSON](https://dummyjson.com) REST API (`/products`, `/products/search`, `/products/{id}`,
  `/products/category/{category}`). Responses are cached in memory for five minutes.
- **Routing.** React Router with three routes: the catalog (`/`), a product page (`/product/:id`)
  and the cart (`/cart`). Filters and search live in the URL, so they can be shared.
- **Cart.** A React context with `localStorage` persistence: add, change quantity, remove, totals,
  free shipping threshold and a demo checkout.
- **States.** Loading skeletons, error and empty states, disabled controls for sold-out products.
- **Responsive.** Four columns on desktop, three on tablet, two on phones, with a scrollable
  department row and a collapsible mobile menu.
- **No UI framework.** Plain CSS with design tokens, so the markup stays readable.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 18, React Router 6 |
| Build | Vite 5 |
| Data | DummyJSON REST API (fetch, no client library) |
| Styling | Hand-written CSS with custom properties |
| Hosting | GitHub Pages |

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173/lumen-store/
npm run build    # production build in dist/
```

## Structure

```
src/
  api/catalog.js        API calls, caching, price formatting, sorting
  context/CartContext.jsx
  components/           Header, Footer, ProductCard, ProductGrid, Rating, Skeletons, Toast
  pages/                HomePage, ProductPage, CartPage, NotFound
  styles.css            design tokens and layout
```

The `docs/` folder holds the production build that GitHub Pages serves.
