# MongoDB Fundamentals

## 1. Introduction
MongoDB is a leading open-source, document-oriented NoSQL database. Rather than storing records in rigid rows and columns like relational SQL databases, MongoDB stores data in flexible, JSON-like structures called **BSON** (Binary JSON).

## 2. Purpose
Modern applications handle diverse, evolving data structures. Language learning platforms deal with nested exercises, variable prompts, and changing learner states. MongoDB provides:
- **Schema Flexibility:** Document fields can vary across versions without complex SQL migrations.
- **Natural Data Representation:** Complex entities like options arrays or metadata embed directly within documents.
- **Horizontal Scalability:** Native sharding and replica set architecture support enterprise-scale throughput.

## 3. Working: Documents, Collections, and BSON
- **Document:** The basic unit of data in MongoDB (equivalent to a row in SQL). Stored internally as BSON, supporting integers, dates, arrays, and sub-documents.
- **Collection:** A grouping of MongoDB documents (equivalent to a table in SQL).
- **ObjectId:** A 12-byte binary identifier automatically assigned as the `_id` primary key:
  - 4-byte timestamp (creation time)
  - 5-byte random value (machine and process unique)
  - 3-byte incrementing counter

```
SQL Database                    MongoDB
────────────────────            ─────────────────────
Database                        Database
Table                           Collection
Row                             Document
Column                          Field
Foreign Key (JOIN)              ObjectId Reference ($lookup / populate)
```

## 4. Project Usage
In the **Lingotran Learner Progress Dashboard**, MongoDB stores:
- `users`: Learner identity and credentials.
- `courses`, `chapters`, `units`, `prompts`: The curriculum hierarchy.
- `progresses`: Individual unit completion records.
- `activities`: Audit log of learner exercises.

## 5. Implementation
Connecting Express to MongoDB in `server/config/db.js`:
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[MongoDB] Database connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[MongoDB Error] ${error.message}`);
    process.exit(1);
  }
};
```

## 6. Execution
1. Node process boots and executes `connectDB()`.
2. Mongoose establishes a TCP connection pool with the MongoDB daemon on port 27017.
3. Express handlers issue queries through Mongoose models.
4. MongoDB executes queries in memory and writes changes to disk journal.

## 7. Data Flow
$$\text{Controller/Service} \xrightarrow{\text{Query API}} \text{Mongoose Model} \xrightarrow{\text{BSON Serialization}} \text{MongoDB WiredTiger Engine} \xrightarrow{\text{Disk/RAM}}$$

## 8. Practical Example
Inserting a unit document into the `units` collection:
```javascript
{
  "_id": ObjectId("65f1234567890abcdef12345"),
  "title": "Unit 1.1: Saying Hello & Goodbye",
  "chapterId": ObjectId("65f1234567890abcdef12300"),
  "sequenceOrder": 1,
  "focusSkill": "speaking",
  "durationMinutes": 15,
  "createdAt": ISODate("2026-11-02T11:50:00Z")
}
```

## 9. Common Mistakes to Avoid
- **Unbounded Arrays:** Storing an ever-growing array of activity logs directly inside the User document. MongoDB documents have a hard **16MB limit**. Always separate unbounded logs into dedicated collections (`activities`).
- **Missing Indexes:** Querying by unindexed fields (`status`, `courseId`), which forces MongoDB to perform an expensive collection scan (`COLLSCAN`) instead of an index scan (`IXSCAN`).

## 10. Mentor Interview Questions & Answers
**Q1: What is BSON and why does MongoDB use it instead of pure JSON?**  
*Answer:* BSON stands for Binary JSON. While JSON is human-readable text supporting limited types (string, number, boolean, array, object, null), BSON is a binary serialization format that adds fast traversability and additional data types like `Date`, `ObjectId`, and `Binary Data`.

**Q2: What is the 16MB document limit and how do you design around it?**  
*Answer:* A single MongoDB BSON document cannot exceed 16MB to prevent excessive RAM usage and slow I/O. For 1-to-many relationships that can grow indefinitely (such as user practice logs), we avoid embedding and instead use **referencing** with separate collections and foreign `ObjectId` pointers.

## 11. Key Takeaways
- MongoDB stores data as flexible BSON documents inside collections.
- Primary keys are 12-byte `ObjectId`s with embedded creation timestamps.
- Use referencing for unbounded one-to-many relationships to avoid the 16MB limit.

