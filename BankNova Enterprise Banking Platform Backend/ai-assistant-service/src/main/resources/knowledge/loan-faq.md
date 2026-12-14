# BankNova Loan FAQ

**Document ID:** loan-faq  
**Visibility:** PUBLIC

## Personal loan (demo product)

- Customers apply via `POST /api/v1/loans`
- Demo interest rate: **12.5% p.a.** (fixed in loan-service)
- Tenure: customer-selected months (typical demo range 6–60 months)
- Initial status: `PENDING`
- Admin approves (`APPROVED`) or rejects (`REJECTED`)

## Eligibility (illustrative policy)

Applicants should:

- Hold an active BankNova customer account
- Provide a clear purpose (education, medical, personal, business working capital)
- Not have another pending application for the same purpose in the last 7 days (policy guidance)

## What happens after apply

1. Application stored with amount, tenure, purpose, rate
2. Customer tracks status under Loans in the Dashboard
3. Admin reviews in Admin Dashboard
4. Approval does **not** automatically disburse cash in this demo — it updates status only

## Disclaimers

Loan rates and eligibility in production banks require credit checks and regulatory disclosures. This FAQ describes the **BankNova demo platform** behaviour for learning and interviews.
