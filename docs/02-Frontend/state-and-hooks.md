# React State & Custom Hooks

## 1. Introduction
In React, **State** represents dynamic data that changes over time and drives component rendering. **Hooks** are special functions introduced in React 16.8 that let developers hook into React state and lifecycle features from functional components without writing class components.

---

## 2. Core Hooks Used in Lingotran

### 2.1 `useState`
Manages local component state:
```javascript
const [selectedUnit, setSelectedUnit] = useState(null);
const [searchQuery, setSearchQuery] = useState('');
const [statusFilter, setStatusFilter] = useState('all');
```

### 2.2 `useEffect`
Executes side effects (such as fetching data from our Express API) after the DOM has been updated:
```javascript
useEffect(() => {
  fetchDashboardData();
}, []); // Empty dependency array ensures it runs once on mount
```

### 2.3 `useContext` & Custom Hook `useAuth`
Eliminates "prop drilling" by sharing authentication state (`user`, `token`, `login`, `logout`) globally across any component in the tree:
```javascript
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const { user, logout } = useAuth();
  // ...
};
```

---

## 3. Data Flow in Lingotran State Architecture

```mermaid
flowchart TD
    AuthProvider["AuthProvider (Context Container)"]
    AppState["State: { user, token, isAuthenticated }"]
    AuthProvider --> AppState

    AppState --> Nav["Navbar (User profile & Logout)"]
    AppState --> Dash["DashboardPage (Summary & Progress)"]

    Dash --> Search["Search & Status Filter State"]
    Dash --> Modal["Selected Unit Modal State"]
    
    Modal --> API["progressService.updateUnitProgress()"]
    API --> Recalc["Refetch Dashboard Data"]
    Recalc --> Dash
```

---

## 4. Key Takeaways
- State changes trigger Virtual DOM re-rendering.
- Custom hooks like `useAuth()` encapsulate business logic and prevent duplicate code.
- Context is ideal for low-frequency global updates like authentication.

