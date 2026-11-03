# Course Navigation, Search & Filtering

## 1. Introduction
The curriculum explorer provides instant keyword search and multi-state status filtering across course chapters and units, ensuring learners can easily navigate large learning curricula.

---

## 2. Real-Time Filtering Architecture

### 2.1 Status Filtering Pills
Learners can filter units across four discrete modes:
1. **All Units:** Shows all lessons in the course.
2. **Completed:** Shows only finished units with green badges.
3. **In Progress:** Shows lessons currently underway.
4. **Yet to Start:** Shows upcoming lessons.

### 2.2 Live Text Search
Matches substrings case-insensitively across:
- Unit titles (e.g., "Ordering Food")
- Unit descriptions (e.g., "cafes and restaurants")

```javascript
const filterUnits = (units = []) => {
  return units.filter((unit) => {
    const titleMatch = unit.title.toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = (unit.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSearch = titleMatch || descMatch;

    const currentStatus = progressMap[unit._id]?.status || 'yet_to_start';
    const matchesStatus = statusFilter === 'all' || currentStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });
};
```

---

## 3. Chapter Visibility Optimization
If a chapter contains zero matching units under the active filter or search query, the entire chapter accordion is collapsed or hidden cleanly, avoiding visual clutter.

