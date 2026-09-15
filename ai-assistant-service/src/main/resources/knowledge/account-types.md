# BankNova Account Types

**Document ID:** account-types  
**Visibility:** PUBLIC

## Savings account

- Designed for personal banking and everyday UPI / debit card use
- Interest credited quarterly (illustrative demo rate: 3.5% p.a.)
- Minimum opening balance: ₹1,000
- Status values in the platform: `ACTIVE`, `FROZEN`, `CLOSED`
- Customers can open accounts via `POST /api/v1/accounts` with type `SAVINGS`

## Current account

- Designed for freelancers and small business cash flow
- No interest credit in the demo platform
- Minimum opening balance: ₹10,000
- Higher free transfer allowance than savings for business use
- Open with account type `CURRENT`

## Account lifecycle

1. Customer registers and logs in (JWT)
2. Opens Savings or Current account
3. Deposits funds (demo deposit API)
4. Transfers between BankNova accounts via transaction-service saga
5. Admin may freeze accounts for suspected fraud

## What this assistant cannot do

This knowledge assistant explains products and policies. It does **not** open accounts, move money, or reveal another customer’s balances. Use the Dashboard for live account actions.
