# React Fundamentals

## 1. Introduction
React is a declarative, component-based JavaScript library developed by Meta for building interactive user interfaces. Rather than manipulating the browser's Document Object Model (DOM) directly, React allows developers to build modular components that automatically render when underlying data changes.

## 2. Purpose
Traditional vanilla JavaScript requires imperative DOM manipulation (e.g., `document.getElementById('progress-bar').style.width = '60%'`). As applications scale, keeping UI elements synchronized with changing data creates fragile, bug-prone code. React solves this by treating the UI as a pure mathematical function of state:
$$\text{UI} = f(\text{State})$$

## 3. Working: Virtual DOM & Reconciliation
React maintains a lightweight in-memory representation of the actual DOM called the **Virtual DOM**:
1. When state changes, React creates a new Virtual DOM tree.
2. The **Diffing Algorithm** compares the new Virtual DOM with the previous snapshot to identify exact differences.
3. The **Reconciliation** phase batches and applies only the necessary mutations to the real browser DOM, ensuring high performance.

```
 State Change ──► Virtual DOM Re-render ──► Diffing Engine ──► Minimal Patch to Real DOM
```

## 4. Project Usage
In the **Lingotran Learner Progress Dashboard**:
- When the backend returns new completion metrics (e.g. 15 completed units out of 25), React receives the updated state and smoothly re-renders the progress bar from 56% to 60% without reloading the page.

## 5. Implementation
In `client/src/components/common/ProgressBar.jsx`:
```jsx
import React from 'react';

export const ProgressBar = ({ value = 0, max = 100, color = '#4f46e5' }) => {
  const percentage = Math.min(Math.max(Math.round((value / max) * 100), 0), 100);

  return (
    <div style={{ background: '#e2e8f0', borderRadius: '8px', height: '10px', width: '100%', overflow: 'hidden' }}>
      <div
        style={{
          width: `${percentage}%`,
          background: color,
          height: '100%',
          transition: 'width 0.4s ease-in-out'
        }}
      />
    </div>
  );
};
```

## 6. Execution
1. React mounts `<ProgressBar value={15} max={25} />`.
2. Component computes `percentage = 60`.
3. Renders the JSX into virtual nodes.
4. Browser renders the styled inner `<div>` with `width: 60%`.

## 7. Data Flow
$$\text{Parent Props} \longrightarrow \text{Child Component Input} \longrightarrow \text{JSX Transformation} \longrightarrow \text{DOM Rendering}$$

## 8. Practical Example
```jsx
function LearnerGreeting({ name, streakDays }) {
  return (
    <header className="greeting">
      <h1>Welcome back, {name}! 👋</h1>
      <p>You have studied for {streakDays} consecutive days. Keep it up!</p>
    </header>
  );
}
```

## 9. Common Mistakes to Avoid
- **Direct State Mutation:** Modifying state directly (e.g. `state.count = 5`) instead of using setter functions (`setCount(5)`). Direct mutation bypasses React's diffing engine and prevents re-rendering.
- **Missing `key` in Lists:** Rendering mapped arrays without a unique, persistent `key` prop, causing rendering glitches and performance degradation.

## 10. Mentor Interview Questions & Answers
**Q1: What is the Virtual DOM and why is it faster than direct DOM manipulation?**  
*Answer:* The Virtual DOM is a lightweight JavaScript object tree mirroring the actual DOM. Direct DOM manipulation is slow because browsers must trigger recalculations of layout and CSS repainting on every change. React computes changes in memory first, diffs the changes, and applies the minimum batch of updates to the actual DOM in a single pass.

**Q2: What is JSX?**  
*Answer:* JSX is a syntax extension for JavaScript that looks similar to HTML. It allows developers to write UI markup directly within JavaScript. During build time (via Vite/Babel), JSX is transpiled into standard `React.createElement()` function calls.

## 11. Key Takeaways
- React treats UI as a function of state: $\text{UI} = f(\text{State})$.
- Component-based architecture encourages reusability and separation of concerns.
- Virtual DOM diffing minimizes expensive browser re-paints.

