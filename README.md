# FreshCart e-commerce

A React and Vite storefront connected to the Route E-Commerce API (`https://ecommerce.routemisr.com`).

Live demo: https://ecommerce-nine-ivory-88.vercel.app

## Features

- User authentication: register, login, demo login, forgot password, verify reset code, and reset password
- Product catalog with search
- Product details page with image slider, description, rating, and price
- Categories and brands pages
- Shopping cart with add, quantity update, and remove actions
- Checkout page that opens a Stripe checkout session
- Wishlist page to view, remove, or move items to the cart
- Offline status banner and responsive layout

## Tech stack

- React 19, Oxc React Compiler, TypeScript (`tsrs`), and Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`) and Flowbite 5
- React Router for client-side routing
- TanStack Query for API caching
- React Context for auth, cart, products, and wishlist state
- Formik and Yup for form state and validation
- Axios for HTTP requests
- React Hot Toast, React Slick, and Font Awesome

## Project structure

- `src/api`: shared Axios client and environment URL helpers
- `src/assets`: logo, favicon, and home slider images
- `src/components`: shared UI components (`Navbar`, `Footer`, `MainSlider`, `CategorySlider`, `Products`, `ProductItem`, `Spinner`, `RedirectIfAuthenticated`)
- `src/context`: React context hooks and providers for `Auth`, `Cart`, `Products`, and `Wishlist`
- `src/hooks`: custom hooks (`useOnlineStatus`)
- `src/pages`: route views (`Home`, `Login`, `Register`, `ForgotPassword`, `VerifyCode`, `ResetPassword`, `ProductDetails`, `Cart`, `Checkout`, `Wishlist`, `Brands`, `Categories`, `Search`, `MainLayout`, `ProtectedRoute`, `NotFound`)
- `src/types`: shared TypeScript interfaces for API models
- `src/utils`: shared UI helpers (`renderStars`)
- `.github/workflows/ci.yml`: GitHub Actions workflow that checks formatting, linting, typechecking, tests, and the build

## Local development

Requires Node.js 26 and pnpm 12.

1. Clone the repository: `git clone https://github.com/MohamedEmary/ecommerce.git`
2. Move into the folder: `cd ecommerce`
3. Install packages: `pnpm install`
4. Start the dev server: `pnpm dev`
5. Open `http://localhost:5173/` in your browser

## Scripts

| Command             | Purpose                                 |
| ------------------- | --------------------------------------- |
| `pnpm dev`          | Start the Vite development server       |
| `pnpm build`        | Build the app for production            |
| `pnpm preview`      | Preview the production build locally    |
| `pnpm lint`         | Run Oxlint with type-aware checks       |
| `pnpm lint:fix`     | Run Oxlint and auto-fix issues          |
| `pnpm format`       | Format files with Oxfmt                 |
| `pnpm format:check` | Check formatting without changing files |
| `pnpm typecheck`    | Run TypeScript type checks with `tsrs`  |
| `pnpm test`         | Run Vitest tests                        |

## Video demo

https://github.com/user-attachments/assets/8c5d7dd3-3130-482c-a7d7-0d9b690827aa
