# Mongoose Fundamentals

## 1. Introduction
Mongoose is an Object Data Modeling (ODM) library for MongoDB and Node.js. It provides a schema-based solution to model application data, enforcing strict validation, type casting, business logic hooks (middleware), and intuitive relationship management.

## 2. Purpose
Although MongoDB is inherently schema-less, production software requires data integrity and business rules. Without an ODM:
- Typographical errors in field names go undetected.
- Required fields can be omitted silently.
- Type inconsistencies (e.g. storing a string where a number was expected) corrupt business calculations.
Mongoose solves this by introducing a strongly typed schema layer directly within JavaScript.

## 3. Working: Schemas, Models, and Middleware
- **Schema:** The blueprint defining document properties, validation rules, default values, and indexes.
- **Model:** A compiled constructor compiled from a Schema that provides methods to create, read, update, and delete documents (`find()`, `create()`, `updateOne()`).
- **Middleware (Hooks):** Functions executed during the lifecycle of a Mongoose document:
  - *Pre-hooks:* Run before an event (e.g., hashing a password before `save`).
  - *Post-hooks:* Run after an event (e.g., logging an action after `save`).

```
Schema (Blueprint) ──► Model (Constructor) ──► Document (Instance) ──► MongoDB Document
```

## 4. Project Usage
In **Lingotran**:
- Password hashing is enforced via `userSchema.pre('save', ...)` in `server/models/User.js`.
- Progress uniqueness is enforced via a compound unique index `progressSchema.index({ userId: 1, unitId: 1 }, { unique: true })`.

## 5. Implementation
From `server/models/User.js`:
```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
}, { timestamps: true });

// Pre-save hook: Hash password before saving to database
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

module.exports = mongoose.model('User', userSchema);
```

## 6. Execution
1. A controller calls `User.create({ name, email, password })`.
2. Mongoose checks validation rules (presence, email regex, string length).
3. The `pre('save')` hook fires: `bcrypt.hash()` encrypts the plaintext password into a cryptographic salt hash.
4. Mongoose translates the object to BSON and issues an `insert` command to MongoDB.

## 7. Data Flow
$$\text{Plaintext Password} \xrightarrow{\text{Mongoose Pre-Save Hook}} \text{bcrypt Salt & Hash} \xrightarrow{\text{Validated Document}} \text{MongoDB Persistence}$$

## 8. Practical Example: Schema Validation Error Handling
```javascript
try {
  await User.create({ email: 'invalid-email' }); // Missing required name and invalid email format
} catch (error) {
  console.log(error.name); // "ValidationError"
  console.log(error.errors.name.message); // "Please provide your full name"
}
```

## 9. Common Mistakes to Avoid
- **Using Arrow Functions for Middleware:** Writing `userSchema.pre('save', async () => {})`. Arrow functions bind lexical `this`, losing access to the Mongoose document instance. Always use standard `function (next) {}`.
- **Forgetting `select: false` on Sensitive Fields:** Without `select: false`, queries like `User.find()` accidentally return password hashes in API JSON responses.

## 10. Mentor Interview Questions & Answers
**Q1: What is the difference between a Schema and a Model in Mongoose?**  
*Answer:* A **Schema** is a blueprint that defines the structure, data types, validators, and hooks for documents. A **Model** is a compiled JavaScript class generated from the Schema that provides the programming interface to query and manipulate documents in the corresponding MongoDB collection.

**Q2: What is the purpose of Mongoose middleware (hooks)?**  
*Answer:* Middleware functions execute at specific stages of document lifecycles (such as `validate`, `save`, `remove`, `updateOne`). They enable automated business logic, such as hashing passwords before saving, cascading deletes when an entity is removed, or updating timestamps.

## 11. Key Takeaways
- Mongoose enforces schema validation and data integrity on top of schema-less MongoDB.
- Pre-save hooks automate critical security tasks like password hashing.
- `select: false` protects sensitive fields from accidental exposure.

