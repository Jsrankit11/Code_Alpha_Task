# E-Commerce Database Collections Design

This document details the MongoDB collection structures, validation schemas, and relationships implemented in the E-Commerce Store application.

---

## 1. Users Collection

Manages customer profiles, credentials, address configurations, and authorization roles.

```json
{
  "name": "String (Required)",
  "email": "String (Required, Unique, Lowercase)",
  "password": "String (Required, Bcrypt-Hashed)",
  "isAdmin": "Boolean (Default: false)",
  "address": {
    "street": "String (Default: '')",
    "city": "String (Default: '')",
    "postalCode": "String (Default: '')",
    "country": "String (Default: '')"
  },
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

*   **Indexes**: Unique index on `email` field for quick lookups and integrity constraints.
*   **Hooks**: `pre('save')` mongoose hook to automatically hash password using `bcryptjs` on modification.

---

## 2. Products Collection

Holds details regarding inventory items, categories, pricing, stock levels, and user reviews.

```json
{
  "user": "ObjectId (Ref: User, Required)",
  "name": "String (Required, Trimmed)",
  "image": "String (Required, Base64 or URL)",
  "brand": "String (Required)",
  "category": "String (Required)",
  "description": "String (Required)",
  "price": "Number (Required, Default: 0)",
  "countInStock": "Number (Required, Default: 0)",
  "rating": "Number (Required, Default: 0)",
  "numReviews": "Number (Required, Default: 0)",
  "reviews": [
    {
      "user": "ObjectId (Ref: User, Required)",
      "name": "String (Required)",
      "rating": "Number (Required)",
      "comment": "String (Required)",
      "createdAt": "Date"
    }
  ],
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

*   **Review Calculations**: Product `rating` and `numReviews` fields are updated dynamically on subdocument review submissions.

---

## 3. Orders Collection

Stores purchase logs, shipping address history, transaction details, and statuses.

```json
{
  "user": "ObjectId (Ref: User, Required)",
  "orderItems": [
    {
      "name": "String (Required)",
      "qty": "Number (Required)",
      "image": "String (Required)",
      "price": "Number (Required)",
      "product": "ObjectId (Ref: Product, Required)"
    }
  ],
  "shippingAddress": {
    "address": "String (Required)",
    "city": "String (Required)",
    "postalCode": "String (Required)",
    "country": "String (Required)"
  },
  "paymentMethod": "String (Required, Default: 'PayPal')",
  "paymentResult": {
    "id": "String",
    "status": "String",
    "update_time": "String",
    "email_address": "String"
  },
  "itemsPrice": "Number (Required, Default: 0.0)",
  "taxPrice": "Number (Required, Default: 0.0)",
  "shippingPrice": "Number (Required, Default: 0.0)",
  "totalPrice": "Number (Required, Default: 0.0)",
  "isPaid": "Boolean (Required, Default: false)",
  "paidAt": "Date",
  "isDelivered": "Boolean (Required, Default: false)",
  "deliveredAt": "Date",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```
