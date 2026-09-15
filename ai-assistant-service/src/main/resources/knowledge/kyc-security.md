# BankNova KYC, Security & Support

**Document ID:** kyc-security  
**Visibility:** PUBLIC

## Sign-in options

- Email + password registration / login
- Google Sign-In (OAuth 2.0) when enabled in auth-service
- Access tokens are JWTs; refresh tokens rotate session access

## Security best practices

- Never share OTP, password, or debit card CVV with anyone
- BankNova staff will not ask for passwords over chat or phone
- Freeze your account from support channels if you suspect fraud
- Use HTTPS only; local demo runs through API Gateway on port 8080

## KYC (demo scope)

Full Aadhaar / PAN KYC workflows are **out of scope** for this demo platform. Conceptually, production banking would:

1. Collect identity documents
2. Verify against approved KYC providers
3. Mark the customer as KYC-complete before high-value products

## Support

- In-app notifications for transfer outcomes
- Audit log available to admins
- For AI Concierge: ask about fees, accounts, transfers, and loans using published knowledge docs
- If the assistant says it lacks information, contact human support rather than guessing
