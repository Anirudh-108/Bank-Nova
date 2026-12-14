# Stage 7 — Statement, Fraud, Loan

## Statement (transaction-service)

`GET /api/v1/transactions/statements?accountNumber=BN...&from=&to=`

Returns debit/credit entries and totals for the date range (default last 30 days).

## Fraud (transaction-service)

`FraudCheckService` runs before a transfer starts:

- Rejects amounts above ₹100,000
- Rejects same-account transfers (also validated in TransferService)

## Loan service (port 8085)

DB: `banknova_loan`

| Method | Path | Who |
|--------|------|-----|
| POST | `/api/v1/loans` | Customer apply |
| GET | `/api/v1/loans` | My loans |
| GET | `/api/v1/loans/{loanId}` | Owner / Admin |
| POST | `/api/v1/loans/{loanId}/approve` | Admin |
| POST | `/api/v1/loans/{loanId}/reject` | Admin |

```sql
CREATE DATABASE banknova_loan;
```
