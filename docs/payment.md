# Payment System Documentation

This document provides detailed information about the payment system in Gene Genie, including the micro-transaction model, credit system, payment processing, and transaction management.

## Table of Contents

1. [Micro-Transaction Model](#micro-transaction-model)
2. [Credit System](#credit-system)
3. [Payment Processing](#payment-processing)
4. [Transaction Management](#transaction-management)
5. [Security Considerations](#security-considerations)
6. [Error Handling](#error-handling)
7. [Testing](#testing)

## Micro-Transaction Model

Gene Genie uses a micro-transaction business model that allows users to pay small amounts for genetic analysis services.

### Business Model Overview

- **Free Tier**: Users receive 3 free analysis credits upon registration
- **Paid Credits**: Users can purchase additional credits for a small fee
- **Credit Usage**: Each genetic analysis consumes 1 credit
- **No Subscription**: Pay only for what you use, no recurring fees

### Credit Packages

The application offers three credit packages:

1. **Basic**: 5 credits for $0.001
2. **Standard**: 15 credits for $0.003
3. **Premium**: 50 credits for $0.009

These prices are designed to be affordable while supporting the service's operation.

## Credit System

The credit system manages user credits for performing genetic analyses.

### Credit Management

Credits are managed through several key functions:

- **getUserCredits**: Retrieves a user's current credit balance
- **addCredits**: Adds credits to a user's account after purchase
- **useCredits**: Deducts credits when a user performs an analysis
- **recordCreditTransaction**: Records all credit transactions for auditing

### Credit Data Structure

Credits are stored in the database with the following structure:

```javascript
{
  "user_id": "user-uuid",
  "amount": 5,
  "last_updated": "2023-01-01T00:00:00.000Z"
}
```

### Transaction Records

All credit transactions are recorded with the following structure:

```javascript
{
  "user_id": "user-uuid",
  "type": "purchase", // or "usage"
  "amount": 5, // positive for purchase, negative for usage
  "balance": 8, // balance after transaction
  "created_at": "2023-01-01T00:00:00.000Z"
}
```

## Payment Processing

Gene Genie uses a blockchain-based payment system for processing micro-transactions.

### Payment Flow

1. **Initiate Payment**: User selects a credit package and initiates payment
2. **Create Session**: System creates a payment session with the payment provider
3. **User Authentication**: User authenticates with their wallet
4. **Payment Processing**: Payment is processed through the blockchain
5. **Verification**: System verifies the payment was successful
6. **Credit Addition**: Credits are added to the user's account
7. **Transaction Recording**: Transaction is recorded in the database

### Integration with Vistara Payments

The application integrates with the Vistara Payments API:

- **Base URL**: https://payments.vistara.dev
- **Endpoint**: /api/payment
- **Method**: POST
- **Authentication**: Wallet-based authentication
- **Request Format**:
  ```javascript
  {
    "amount": "$0.001"
  }
  ```
- **Response Format**:
  ```javascript
  {
    "id": "payment-uuid",
    "status": "completed",
    "amount": "$0.001",
    "created_at": "2023-01-01T00:00:00.000Z"
  }
  ```

### Payment Context

The application uses a React context (`PaymentContext`) to manage payment state and functions:

- **createSession**: Creates a payment session with the payment provider
- **getTransactionHistory**: Retrieves the user's transaction history
- **isProcessing**: Indicates whether a payment is currently being processed
- **error**: Contains any payment-related errors
- **clearError**: Clears payment errors
- **transactions**: Contains the user's transaction history

## Transaction Management

Gene Genie maintains a comprehensive record of all credit transactions.

### Transaction Types

The system records two types of transactions:

1. **Purchase**: Adding credits to a user's account (positive amount)
2. **Usage**: Using credits for genetic analysis (negative amount)

### Transaction History

Users can view their transaction history, which includes:

- Date and time of each transaction
- Transaction type (purchase or usage)
- Amount of credits added or used
- Resulting credit balance

### Reporting and Analytics

The transaction data enables:

- User spending patterns analysis
- Usage metrics tracking
- Revenue reporting
- Fraud detection

## Security Considerations

The payment system incorporates several security measures:

### Wallet Authentication

- Users authenticate with their blockchain wallet
- Transactions are signed with the user's private key
- System verifies the signature before processing

### Data Protection

- Payment data is encrypted in transit using HTTPS
- Sensitive payment information is not stored in the application
- Transaction records contain only necessary information

### Fraud Prevention

- Rate limiting prevents excessive payment attempts
- Transaction validation ensures proper credit allocation
- Audit logs track all payment activities

## Error Handling

The payment system includes comprehensive error handling:

### Common Error Scenarios

1. **Wallet Connection Errors**:
   - User's wallet is not connected
   - Wallet is on the wrong network
   - Wallet has insufficient funds

2. **Payment Processing Errors**:
   - Payment provider is unavailable
   - Transaction is rejected
   - Network congestion causes delays

3. **Credit Management Errors**:
   - Database errors when updating credits
   - Concurrent transaction conflicts
   - Insufficient credits for analysis

### Error Responses

All payment errors are standardized with:

- Clear error message
- Error code for programmatic handling
- Suggested resolution steps

Example error response:
```javascript
{
  "error": {
    "message": "Insufficient funds in wallet",
    "code": "PAYMENT_INSUFFICIENT_FUNDS",
    "details": {
      "required": "$0.001",
      "available": "$0.0005"
    }
  }
}
```

## Testing

The payment system includes comprehensive testing:

### Test Environment

- Separate test environment with mock payment provider
- Test wallets with pre-loaded funds
- Isolated database for test transactions

### Test Scenarios

1. **Successful Payment Flow**:
   - User selects a credit package
   - Payment is processed successfully
   - Credits are added to the user's account
   - Transaction is recorded correctly

2. **Error Handling**:
   - Wallet connection failures
   - Payment processing failures
   - Database errors
   - Network interruptions

3. **Edge Cases**:
   - Concurrent payments
   - Very large credit purchases
   - Account with maximum credits
   - Payment timeout scenarios

### Test Wallets

For development and testing, the system supports:

- MetaMask
- WalletConnect
- Coinbase Wallet
- Other Ethereum-compatible wallets

