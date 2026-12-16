# Paytm PulsePOS: AI-Powered Checkout Routing & Payment-Mix Optimizer

**Live Prototype:** https://paytmpulse.vercel.app  
**Team PayPro:** Mohsin Shabbir Jawadwala (Lead), Atharva Sunil Gurav, Prit Jain  
**Theme:** Win the Merchant's Payment Mix — capturing and holding high-margin acceptance flows as MDR returns to payments.

---

## 1. Customer & Problem
* **Target Segment:** High-ticket mid-sized offline merchants on carts `> ₹3,000`, with a beachhead in **Consumer Electronics** and **Dental/Healthcare Clinics**, expanding into **Multi-brand Retail**, **Eyewear**, and **Fine Dining**.
* **What Is Broken Today:** Existing Paytm POS terminals act as passive calculators. Busy cashiers rarely surface bank/brand EMI or RuPay Credit offers, defaulting to static QR. Roughly **15–25%** of high-ticket counter sales drop off due to daily UPI bank limits, low balances, or lump-sum hesitation—and when standard bank UPI succeeds, Paytm earns near-zero MDR.

---

## 2. The Idea
**PulsePOS** is a cloud-backed AI Checkout Routing & Payment-Mix layer deployed via an Over-The-Air (OTA) update onto existing Paytm Android POS machines and the *Paytm for Business* app. It intercepts high-value and failing UPI carts, converting them into MDR-generating **RuPay Credit-on-UPI**, **Zero-Cost EMI**, or **Split-Pay** transactions.

* **Dynamic Nudge Engine:** Predicts cart-abandonment risk by ticket size and merchant category, surfacing offers (such as `₹250` off on RuPay Credit or 3-month Zero-Cost EMI) before the customer defaults to standard UPI.
* **Failure-Rescue Router:** Intercepts UPI decline codes and automatically launches a one-tap **Split-Pay** recovery flow.
* **AI Revenue Advisor:** Recommends automated subvention rules from store transaction logs to help maximize merchant margin and conversion.

---

## 3. Market & Capture
* **Addressable Market:** India's `4.5M+` high-AOV offline outlets process `₹18L Cr+` in annual GTV (typical ticket sizes `₹3,000–₹50,000`).
* **12–24 Month Capture:** Rolling out via OTA update to just `5%` of Paytm's `10M+` active POS/Soundbox merchant base (`~500,000` merchants) and shifting `15%` of high-ticket GMV to Credit, EMI, or chargeable-MDR rails unlocks `₹35,000+ Cr` in high-margin GTV and `₹140–₹250 Cr` in incremental annualized net revenue.

---

## 4. Why Paytm
* **Zero CapEx, Instant Scale:** A `45M+` merchant network and `10M+` deployed devices allow overnight cloud OTA rollout with no new hardware manufacturing.
* **Data & Subvention Moats:** Proprietary SKU/ticket insights, Soundbox voice hooks, and existing partnerships with issuing banks (`HDFC`, `SBI`, `Axis`), `NPCI` (`RuPay`), and OEM brands (`Samsung`, `Apple`) that co-fund customer offers.

---

## 5. Regulatory & Partners
* **Compliance:** Operates within Paytm's RBI Payment Aggregator licence, NPCI UPI/RuPay zero-surcharge rules, and RBI Digital Lending/EMI disclosure norms (explicit customer consent and upfront APR transparency).
* **Key Partners:** Issuing banks, NPCI, OEM brands, and clinic/retail ECR SDKs.
* **Open Question:** Determining optimal co-funded subvention thresholds on `₹2,000–₹5,000` bills so MDR stays invisible to merchants.

---

## 6. First Pilot — 45 Days
* **Scope:** `200` mid-sized merchants across **Mumbai & Bengaluru** (`100` Electronics/Mobile + `100` Dental/Diagnostic; `100` test vs. `100` control).
* **Target Outcomes:**
  * `≥18%` Credit/EMI payment-mix uplift on bills `> ₹3,000`
  * `≥25%` recovery of UPI-failed checkouts
  * `<2%` merchant opt-out rate

---

## 7. What We Need
* **People:** `2` Backend/Payments Engineers, `1` ML Engineer, `1` Android POS Engineer, `1` Merchant Growth Lead.
* **Budget:** `₹8–12 Lakhs` for the 45-day pilot (cloud inference and co-funded RuPay cashback pool).
* **Data & Partners:** Anonymized transaction and decline logs for the `200` pilot merchants, sandbox access to Paytm POS/ECR SDK and EMI APIs, and `1` issuing bank or NPCI co-marketing partner.

---

## 8. React Prototype (Frontend-Only Simulation)
This prototype runs completely client-side in React with seeded merchant data and `localStorage` persistence (no backend required):

1. **Baseline vs. PulsePOS Toggle:** Switch between current passive POS behavior and PulsePOS OTA-enabled routing on the same high-ticket carts.
2. **Dynamic Checkout Nudge Engine:** Evaluates carts `> ₹3,000` by category (**Consumer Electronics** vs. **Dental / Healthcare Clinic**) and surfaces RuPay Credit offers or 3-month Zero-Cost EMI options.
3. **Failure-Rescue Router (Split-Pay):** Simulates UPI decline states and lets operators recover stalled bills via a split payment leg instead of dropping the sale.
4. **Live Payment-Mix & AI Revenue Advisor:** Updates payment mix shares, recovered GMV, estimated acquiring margin impact, rule toggles, and one-click AI subvention recommendations.

### Local Setup
```bash
npm create vite@latest pulsepos-prototype -- --template react
cd pulsepos-prototype
npm install
# Replace src/App.jsx with the prototype code below
npm run dev
