# Password Hashing & bcrypt

## 1. Introduction
Password hashing is the cryptographic practice of converting a plaintext password into an irreversible, fixed-length alphanumeric string prior to storage. `bcrypt` is an adaptive, one-way cryptographic hash function based on the Blowfish cipher.

## 2. Purpose
Storing plaintext passwords in a database is a critical security vulnerability. If a database is compromised, every user's credentials are leaked, leading to credential stuffing attacks across other services. Hashing ensures that even developers and database administrators cannot see or reverse users' actual passwords.

## 3. Working: Salting and Work Factor
bcrypt incorporates two defensive mechanisms:
1. **Cryptographic Salt:** A randomly generated string prepended to the password before hashing. This ensures two identical passwords (e.g. `password123`) produce completely different hashes, neutralizing pre-computed lookup attacks (Rainbow Tables).
2. **Work Factor (Rounds):** An exponential cost parameter ($2^{\text{rounds}}$ iterations) that makes brute-force attacks computationally expensive, resisting specialized GPU/ASIC cracking hardware.

$$\text{Password} + \text{Random Salt} \xrightarrow{\text{bcrypt algorithm (10 rounds)}} \text{\$2a\$10\$... (60-character hash)}$$

```
$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
├──┘└──┘└──────────────────────┘└───────────────────────────┘
│   │   │                      └── Hash Value (31 chars)
│   │   └── Salt (22 chars)
│   └── Cost Factor (10 rounds = 2^10 = 1024 iterations)
└── Algorithm Identifier (bcrypt 2a)
```

## 4. Project Usage
In **Lingotran**:
- The `User` Mongoose schema defines a `pre('save')` hook that automatically checks if `this.isModified('password')`, generates a 10-round salt, and hashes the password before persistence.
- The `user.comparePassword(candidatePassword)` method uses `bcrypt.compare()` to verify credentials securely without decrypting.

## 5. Implementation
From `server/models/User.js`:
```javascript
const bcrypt = require('bcryptjs');

// Pre-save hook: Hash password automatically
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
```

## 6. Execution Flow
1. User submits `password: 'password123'` to `POST /api/auth/register`.
2. Mongoose pre-save hook generates unique salt: e.g., `$2a$10$e79...`.
3. bcrypt hashes the combined string $\rightarrow$ `$2a$10$e79...ZKdJ.u...`.
4. Plaintext password is discarded; only the 60-character hash is saved to MongoDB.

## 7. Common Mistakes to Avoid
- **Fast Hashes (MD5, SHA-1, SHA-256):** Using standard general-purpose hash algorithms for passwords. Modern GPUs can compute billions of SHA-256 hashes per second. Always use slow, adaptive functions designed specifically for passwords like `bcrypt` or `argon2`.
- **Re-hashing on User Update:** Forgetting the `isModified('password')` check. If a user updates their name or email, an unconditioned pre-save hook will hash the existing hash, locking the user out permanently.

## 8. Mentor Interview Questions & Answers
**Q1: Can bcrypt hashes be decrypted?**  
*Answer:* No. bcrypt is a strictly one-way cryptographic hash function, not an encryption algorithm. To verify a user during login, `bcrypt.compare()` extracts the salt from the stored hash, hashes the incoming candidate password with that exact salt, and checks if the resulting output matches the stored hash.

**Q2: What is the purpose of the salt in bcrypt?**  
*Answer:* The salt prevents Rainbow Table attacks and duplicate hash identification. If two learners use the same password `secret2026`, their unique random salts guarantee their resulting database hashes are completely different.

## 9. Key Takeaways
- Never store plaintext passwords in a database.
- bcrypt provides automated salt generation and adjustable work factor.
- Mongoose `pre('save')` hooks automate hashing cleanly before persistence.

