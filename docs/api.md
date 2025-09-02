# Gene Genie API Documentation

This document provides comprehensive documentation for the Gene Genie application's API services, including authentication, genetic analysis, payment processing, and data storage.

## Table of Contents

1. [Authentication API](#authentication-api)
2. [Genetic Analysis API](#genetic-analysis-api)
3. [Payment API](#payment-api)
4. [Storage API](#storage-api)
5. [Credits API](#credits-api)
6. [Error Handling](#error-handling)

## Authentication API

The Authentication API handles user registration, login, and session management using Supabase Auth.

### Sign Up

Creates a new user account.

**Endpoint:** Supabase Auth signUp

**Method:** POST

**Request:**
```javascript
{
  "email": "user@example.com",
  "password": "securepassword123",
  "metadata": {
    "name": "John Doe"
  }
}
```

**Response:**
```javascript
{
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "created_at": "2023-01-01T00:00:00.000Z"
  },
  "session": {
    "access_token": "jwt-token",
    "refresh_token": "refresh-token",
    "expires_at": 1672531200
  }
}
```

### Sign In

Authenticates a user and creates a new session.

**Endpoint:** Supabase Auth signInWithPassword

**Method:** POST

**Request:**
```javascript
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:**
```javascript
{
  "user": {
    "id": "user-uuid",
    "email": "user@example.com"
  },
  "session": {
    "access_token": "jwt-token",
    "refresh_token": "refresh-token",
    "expires_at": 1672531200
  }
}
```

### Sign Out

Ends the current user session.

**Endpoint:** Supabase Auth signOut

**Method:** POST

**Response:**
```javascript
{
  "success": true
}
```

### Reset Password

Sends a password reset email to the user.

**Endpoint:** Supabase Auth resetPasswordForEmail

**Method:** POST

**Request:**
```javascript
{
  "email": "user@example.com",
  "redirectTo": "https://genegenie.app/reset-password"
}
```

**Response:**
```javascript
{
  "success": true
}
```

## Genetic Analysis API

The Genetic Analysis API handles the processing and analysis of genetic data files.

### Analyze Genetic Data

Analyzes a FASTA file to identify genetic markers and predict traits.

**Endpoint:** Client-side function with OpenAI integration

**Method:** N/A (Client-side function)

**Parameters:**
- `file`: FASTA file to analyze
- `userId`: (Optional) User ID for saving results

**Response:**
```javascript
{
  "filename": "sample.fasta",
  "analysisDate": "2023-01-01T00:00:00.000Z",
  "processingTime": "2.3 seconds",
  "snpsFound": 25,
  "traits": [
    {
      "name": "Eye Color",
      "prediction": "Brown Eyes",
      "description": "You likely have brown eyes, the most common eye color worldwide.",
      "confidence": 85,
      "marker": "rs12913832",
      "genotype": "CC"
    },
    // Additional traits...
  ],
  "patterns": [
    {
      "sequence": "ATCGATCG",
      "description": "Common polymorphism associated with eye pigmentation",
      "position": 12345
    },
    // Additional patterns...
  ],
  "aiInsights": "Based on the genetic markers identified, you may have..."
}
```

### Get User Analysis History

Retrieves a user's previous genetic analyses.

**Endpoint:** Supabase query to analysis_results table

**Method:** GET

**Parameters:**
- `userId`: User ID

**Response:**
```javascript
[
  {
    "id": "analysis-uuid",
    "user_id": "user-uuid",
    "filename": "sample.fasta",
    "analysis_date": "2023-01-01T00:00:00.000Z",
    "snps_found": 25,
    "traits": [...],
    "patterns": [...],
    "ai_insights": "..."
  },
  // Additional analyses...
]
```

### Get Analysis by ID

Retrieves a specific analysis by its ID.

**Endpoint:** Supabase query to analysis_results table

**Method:** GET

**Parameters:**
- `analysisId`: Analysis ID

**Response:**
```javascript
{
  "id": "analysis-uuid",
  "user_id": "user-uuid",
  "filename": "sample.fasta",
  "analysis_date": "2023-01-01T00:00:00.000Z",
  "snps_found": 25,
  "traits": [...],
  "patterns": [...],
  "ai_insights": "..."
}
```

## Payment API

The Payment API handles credit purchases and payment processing.

### Create Payment Session

Creates a payment session for purchasing credits.

**Endpoint:** https://payments.vistara.dev/api/payment

**Method:** POST

**Request:**
```javascript
{
  "amount": "$0.001"
}
```

**Response:**
```javascript
{
  "id": "payment-uuid",
  "status": "completed",
  "amount": "$0.001",
  "created_at": "2023-01-01T00:00:00.000Z"
}
```

## Storage API

The Storage API handles file uploads, downloads, and management.

### Upload Genetic File

Uploads a genetic data file to Supabase Storage.

**Endpoint:** Supabase Storage upload

**Method:** POST

**Parameters:**
- `userId`: User ID
- `file`: File to upload

**Response:**
```javascript
{
  "path": "user-uuid/1672531200.fasta",
  "url": "https://storage.url/genetic-data/user-uuid/1672531200.fasta"
}
```

### Get User Genetic Files

Retrieves a list of a user's genetic data files.

**Endpoint:** Supabase Storage list

**Method:** GET

**Parameters:**
- `userId`: User ID

**Response:**
```javascript
[
  {
    "name": "1672531200.fasta",
    "size": 1024,
    "created_at": "2023-01-01T00:00:00.000Z",
    "url": "https://storage.url/genetic-data/user-uuid/1672531200.fasta"
  },
  // Additional files...
]
```

## Credits API

The Credits API handles credit management for the micro-transaction system.

### Get User Credits

Retrieves a user's current credit balance.

**Endpoint:** Supabase query to credits table

**Method:** GET

**Parameters:**
- `userId`: User ID

**Response:**
```javascript
{
  "amount": 5
}
```

### Add Credits

Adds credits to a user's account after a successful payment.

**Endpoint:** Supabase update to credits table

**Method:** POST

**Parameters:**
- `userId`: User ID
- `amount`: Amount of credits to add

**Response:**
```javascript
{
  "newAmount": 8
}
```

### Use Credits

Deducts credits from a user's account when performing an analysis.

**Endpoint:** Supabase update to credits table

**Method:** POST

**Parameters:**
- `userId`: User ID
- `amount`: Amount of credits to use (default: 1)

**Response:**
```javascript
{
  "newAmount": 7
}
```

### Get Credit Transaction History

Retrieves a user's credit transaction history.

**Endpoint:** Supabase query to credit_transactions table

**Method:** GET

**Parameters:**
- `userId`: User ID
- `limit`: Maximum number of transactions to return (default: 10)
- `page`: Page number for pagination (default: 1)
- `type`: (Optional) Transaction type filter ('purchase' or 'usage')

**Response:**
```javascript
[
  {
    "id": "transaction-uuid",
    "user_id": "user-uuid",
    "type": "purchase",
    "amount": 5,
    "balance": 8,
    "created_at": "2023-01-01T00:00:00.000Z"
  },
  {
    "id": "transaction-uuid",
    "user_id": "user-uuid",
    "type": "usage",
    "amount": -1,
    "balance": 7,
    "created_at": "2023-01-02T00:00:00.000Z"
  },
  // Additional transactions...
]
```

## Error Handling

All API endpoints return standardized error responses in the following format:

```javascript
{
  "error": {
    "message": "Error message",
    "code": "ERROR_CODE",
    "details": {} // Optional additional error details
  }
}
```

### Common Error Codes

- `VALIDATION_ERROR`: Invalid input data
- `AUTH_ERROR`: Authentication or authorization error
- `PAYMENT_ERROR`: Payment processing error
- `API_ERROR`: General API error
- `DATABASE_ERROR`: Database operation error
- `STORAGE_ERROR`: File storage error
- `RATE_LIMIT_ERROR`: Rate limit exceeded
- `NOT_FOUND`: Resource not found
- `INSUFFICIENT_CREDITS`: Not enough credits for the requested operation

