# BankNova Transfer Limits & Rules

**Document ID:** transfer-limits  
**Visibility:** PUBLIC

## Domestic transfers (BankNova → BankNova)

- Minimum amount: ₹1
- Maximum per transfer (demo): ₹1,00,000
- Daily cumulative limit per customer (demo): ₹5,00,000
- Currency: INR (`INR`)

## Processing

Transfers run through a Kafka-based saga in `transaction-service`:

1. Debit source account (account-service)
2. Credit destination account
3. Emit notification / audit events

Status values you may see: `PENDING`, `COMPLETED`, `FAILED`, `COMPENSATED`.

## Failure & safety rules

- Cannot transfer from a `FROZEN` or `CLOSED` account
- Insufficient balance causes `FAILED` with a clear failure reason
- Compensating transactions reverse a partial saga when a later step fails
- OTP / password must never be shared with anyone claiming to be BankNova support

## Statements

Customers can fetch transfer history and statements from transaction APIs after login. The AI Concierge explains rules; live balances come from the Dashboard.
