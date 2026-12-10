# Dashboard 024 — Orbit Web3 Intelligence V1

Native HTML/CSS/JavaScript translation of the user-provided `Web3Bento` React
component (dashboard/Web3 extension). All nine modules are preserved: greeting
and net worth with the 30-day PnL strip, the fanned holographic card stack, the
gas semicircle gauge, the portfolio-versus-ETH chart, the allocation segmented
bar, the solid staking tile with accruing rewards, the liquidity range track,
the live block stream and the onchain activity feed.

All values are local simulated data generated in the browser. There is no
network request, no wallet connection, no RPC endpoint, no order placement and
no third-party library. The React/Tailwind/shadcn structure of the source
component was not carried over; the dashboard uses the VECTRIX native
`index.html` + `styles.css` + `script.js` contract instead.

States covered: dark and light themes (persisted in `localStorage` with a
`try/catch` fallback), reduced motion, hover and focus-visible states on bars,
pills, range controls, card stack, activity rows and the claim button, plus
desktop, tablet and mobile layouts.

Publication is conditional on visual approval and confirmation of the original
component's license. Until both are recorded, the dashboard remains a local
demonstration and is not added to the Registry or the distribution package.
