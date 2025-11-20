# Application Visualization

This document describes the major screens and interaction patterns exposed by the AS International business transaction management frontend so you can visualize the experience without running the app locally.

## High-level flow

```mermaid
graph TD
  A[Login] --> B[Dashboard Shell]
  B --> C[Sidebar Navigation]
  C --> D[Role-Specific Dashboards]
  C --> E[Management Tables]
  C --> F[Analytics Views]
```

## Login experience

* A full-height gradient backdrop centers a glassmorphism-style authentication card that brands the product as **AS International** and explains it is a business transaction management system. The card contains labeled inputs for `User ID` and `Password`, inline error feedback with an alert icon, and a prominent blue “Sign In” button that switches to a loading label while a request is in flight.【F:frontend/src/components/Login.jsx†L45-L104】
* A demo credentials panel sits beneath the form, framed by a pale slate panel with a border so evaluators can log in as admin, seller, buyer, or lender without provisioning real accounts.【F:frontend/src/components/Login.jsx†L107-L115】

## Dashboard shell

* After authentication the app wraps content in a fixed navy header that repeats the AS International name and greets the signed-in user by first name, last name, and role.【F:frontend/src/components/Dashboard/DashboardLayout.jsx†L153-L180】
* A collapsible, dark sidebar provides the primary navigation. It supports nested menu groups (dashboard, seller management, buyer management, lender management, borrower management, tanning, expenses, analytics) and highlights the active destination. The menu auto-closes on small screens to keep the layout responsive.【F:frontend/src/components/Dashboard/DashboardLayout.jsx†L182-L208】【F:frontend/src/components/Dashboard/Sidebar.jsx†L26-L239】
* The main content region offsets the fixed header, shows breadcrumb-style context (`Dashboard / …`), and renders whichever page component matches the active tab key so each domain view can plug into the same shell.【F:frontend/src/components/Dashboard/DashboardLayout.jsx†L195-L208】

## Example dashboard: sellers

* Each domain dashboard starts with a trio of summary “value boxes” that pair an icon with headline metrics (total transactions, payments collected, remaining balance). The cards are white with a colored accent bar and numeric emphasis to surface key KPIs at a glance.【F:frontend/src/components/Dashboard/pages/SellerDashboard.jsx†L124-L147】【F:frontend/src/components/Dashboard/ValueBox.jsx†L4-L37】
* Informational tips appear in softly tinted banners—on the seller page the banner nudges operators to double-click rows for a detailed statement modal.【F:frontend/src/components/Dashboard/pages/SellerDashboard.jsx†L149-L157】
* Data-heavy sections render as bordered tables with zebra dividers, status-aware coloring (red for outstanding balances, green for cleared), and an interaction affordance that opens drill-down modals when you double-click a row.【F:frontend/src/components/Dashboard/pages/SellerDashboard.jsx†L159-L225】

## Other views

* Buyer dashboards mirror the seller layout with tailored icons, totals, and drill-down statements so operators can compare transactions against payments for each buyer profile.【F:frontend/src/components/Dashboard/pages/BuyerDashboard.jsx†L1-L120】【F:frontend/src/components/Dashboard/pages/BuyerDashboard.jsx†L181-L214】
* Additional tabs cover lender, borrower, tanning, and analytics workflows. Each is registered in the dashboard shell’s switch statement so selecting a menu entry swaps in the relevant page without reloading the app.【F:frontend/src/components/Dashboard/DashboardLayout.jsx†L56-L116】

## Usage notes

1. The UI relies on Tailwind utility classes, lucide-react icons, and modular card/input components for consistent styling across screens.【F:frontend/src/components/Login.jsx†L45-L118】【F:frontend/src/components/Dashboard/ValueBox.jsx†L4-L37】
2. Responsive behavior—like collapsing the sidebar or closing it after a selection on mobile—is handled with media-aware state toggles to keep the experience usable on tablets and phones.【F:frontend/src/components/Dashboard/DashboardLayout.jsx†L36-L210】【F:frontend/src/components/Dashboard/Sidebar.jsx†L97-L139】

