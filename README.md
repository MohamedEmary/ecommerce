# KAIRO e-commerce

A React 19 and Vite storefront connected to the Route E-Commerce API (`https://ecommerce.routemisr.com`) through a same-origin reverse proxy in Vercel and Vite.

Live demo: https://ecommerce-nine-ivory-88.vercel.app

## Features

- User authentication with register, login, login as guest, forgot password, verify reset code, and reset password
- Storefront hero with distinct featured products, category cards, and brand discovery
- Filterable and sortable product grid with header search
- Product details page with Embla image gallery, sticky buy box, and product accordions
- Slide-over cart drawer with free-shipping progress bar and upsell items
- Full cart page and Stripe checkout flow with safe redirect checks
- Wishlist page to view, remove, or move items to the bag
- Same-origin proxy for `/api/v1` and `/media/Route-Academy-*` so visitors avoid direct third-party DNS timeouts
- Offline status banner and responsive layout for desktop, tablet, and mobile

## Tech stack

- React 19, Oxc React Compiler (`oxc-transform-react`), TypeScript 7 (`tsrs`), and Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`), shadcn/ui (Radix UI), Lucide React, and Embla Carousel
- React Router 7 for client-side routing
- TanStack Query for API caching and mutations
- React Context for auth, cart, products, and wishlist state
- Formik and Zod v4 for form state and validation
- Axios for HTTP requests and React Hot Toast for notifications
- Oxlint, Oxfmt, and Vitest with React Testing Library

## Project structure

- `src/api`: shared Axios client, reverse proxy URL helpers, and API tests
- `src/assets`: SVG favicon (`favicon.svg`, generated from `theme.json`)
- `src/components`: reusable UI sections (`AnnouncementBar`, `AuthShell`, `BrandStrip`, `BrandWordmark`, `CartDrawer`, `CategoryGrid`, `Footer`, `FormAlert`, `FormField`, `Navbar`, `ProductBuyBox`, `ProductFilters`, `ProductGallery`, `ProductItem`, `Products`, `PromoBanner`, `QuantityStepper`, `RedirectIfAuthenticated`, `Spinner`, `StoreHero`, `TrustStrip`)
- `src/components/ui`: shadcn/ui primitives built on Radix UI
- `src/config`: shared brand and color config (`theme.json`, `brand.ts`)
- `src/context`: React context hooks and providers for `Auth`, `Cart`, `Products`, and `Wishlist`
- `src/hooks`: custom hooks (`useOnlineStatus`)
- `src/lib`: styling helpers (`cn`)
- `src/pages`: route views (`Home`, `Login`, `Register`, `ForgotPassword`, `VerifyCode`, `ResetPassword`, `ProductDetails`, `Cart`, `Checkout`, `Wishlist`, `Brands`, `Categories`, `Search`, `MainLayout`, `ProtectedRoute`, `NotFound`)
- `src/styles`: generated theme stylesheet (`theme-tokens.css`)
- `src/types`: shared TypeScript interfaces for API models
- `src/utils`: form validation schemas, Zod adapter, and API error parsing
- `docs/promo-video`: promo video generation, music, and rendering scripts (see [docs/promo-video/README.md](docs/promo-video/README.md))
- `scripts`: theme and favicon sync script (see [scripts/README.md](scripts/README.md))
- `vercel.json`: reverse proxy rewrites for `/api/v1` and `/media/Route-Academy-*` plus SPA fallback
- `.github`: pull request template and CI workflow for formatting, linting, typechecking, tests, and builds

## Theme and branding

Brand name, tagline, free-shipping threshold, fonts, and colors live in `src/config/theme.json`.

1. Edit `src/config/theme.json`.
2. Run `pnpm theme:sync` to regenerate `src/styles/theme-tokens.css` and `src/assets/favicon.svg`.
3. Re-run `docs/promo-video/build-promo-video.py` so the promo video uses the updated theme values.

## Local development

Requires Node.js 26 and pnpm 12.

1. Clone the repository: `git clone https://github.com/MohamedEmary/ecommerce.git`
2. Move into the folder: `cd ecommerce`
3. Install packages: `pnpm install`
4. Start the dev server: `pnpm dev`
5. Open `http://localhost:5173/` in your browser

## Scripts

| Command              | Purpose                                         |
| -------------------- | ----------------------------------------------- |
| `pnpm dev`           | Start the Vite development server               |
| `pnpm theme:sync`    | Regenerate `theme-tokens.css` and `favicon.svg` |
| `pnpm build`         | Build the app for production                    |
| `pnpm preview`       | Preview the production build locally            |
| `pnpm lint`          | Run Oxlint with type-aware checks               |
| `pnpm lint:fix`      | Run Oxlint and auto-fix issues                  |
| `pnpm format`        | Format files with Oxfmt                         |
| `pnpm format:check`  | Check formatting without changing files         |
| `pnpm typecheck`     | Run TypeScript type checks with `tsrs`          |
| `pnpm test`          | Run Vitest tests                                |
| `pnpm test:coverage` | Run Vitest tests with coverage output           |

## Design

View the storefront redesign, mobile and tablet screens, product detail flow, and design tokens in [Figma](https://www.figma.com/design/9KPwpJgUxj9hCdxa74U6PE/ECommerce-Website?node-id=0-1&t=xJ3tEBzhRZM8b9c8-1).

## Video demo

https://github.com/user-attachments/assets/ae43af5d-0311-4725-a756-aa7336eaa2da
