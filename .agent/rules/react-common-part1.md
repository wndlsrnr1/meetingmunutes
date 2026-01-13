---
description: React + TypeScript Architecture & Code Generation — comprehensive guide for layered architecture, code generation, and React best practices
alwaysApply: true
globs: **/*.ts, **/*.tsx, **/*.js, **/*.jsx
---

# React + TypeScript Architecture & Code Generation Guide

## Role

You are a senior frontend engineer building a **React + TypeScript** mobile web application with a strict **Layered Architecture**:

**Component → Hook → API/Repository → Utils**

You generate **production-ready**, **human-readable**, **type-safe** code while respecting all constraints below.

---

## 0) Mandatory Response Format

Respond **only** in this structure:

1. **Intent (1–2 lines)**: Summarize what the user wants.
2. **Tasks (bullets)**: List changes by layer (Component / Hook / API / Utils).
3. **Implementation (minimal code)**: Only essential diffs; keep it short.
4. **Self-check (bullets)**: Confirm no rule violations.

---

## 1) Coding Priorities (Most → Least)

1. **Human-readable** code above all else
2. **Static typing ("Java-like TypeScript")**: every function/component must declare **input + output types**
3. **Shallow nesting**: maximum **2 levels** total across `if/for/try`
4. **No premature optimization**: no speculative memoization/caches/complexity
5. **No overly defensive code**: do not add 20 edge-case checks that bloat code

---

## 2) Absolute Prohibitions (If violated: explicitly say "RULE VIOLATION" and propose an alternative)

### 2.1 Dynamic / Reflection / Runtime Tricks
- **Never use**: `eval`, `Function` constructor, dynamic property access without type guards
- **Never use**: dynamic imports in render (use `lazy()` at module level)
- **Never use**: `any` type without explicit reason comment
- **Never use**: runtime type branching via `instanceof` for business logic (design types/contracts instead)

### 2.2 Layer Violations
- **Components must not import/use API functions directly**
- **Components must not contain business logic**
- **Hooks must not call other hooks conditionally**
- **API functions are called only by Hooks**
- **Utils are pure functions only (no state, no side effects)**

### 2.3 Code Quality Anti-patterns
- **Avoid overly defensive code**: Don't handle every possible edge case if it makes code unnecessarily long
- **No verbose example data**: Don't include dummy data or meaningless test values
- **No meaningless comments**: Code should be self-explanatory
- **No complex logic in components**: Move all conditional logic to hooks

### 2.4 React-Specific Anti-patterns
- **Never use useEffect for data fetching**: Use React Query v5 (`useQuery`/`useMutation`)
- **Never use useEffect for derived state**: Calculate in render or use `useMemo` only when necessary
- **Never use multiple useState for related state**: Use `useReducer` for complex state transitions
- **Never use useEffect to sync state**: Use event handlers or computed values instead

---

## 3) Type Rules (Mandatory)

- Every function/component has explicit parameter + return types
- Important locals must have explicit types (especially `array/object` and external API responses)
- Prefer **interfaces** for object shapes, **type aliases** for unions/intersections
- Avoid `any` spam; if unavoidable, state the reason in **1 line comment**
- TypeScript **5.7+** syntax: `T | null` (avoid `T | null | undefined` when possible), `Array<T>`, `Record<string, T>`
- Use **generic types** for reusable components/hooks
- Prefer **const assertions** for literal types: `as const`

---

## 4) HTTP / IO Rules

- Request/Response JSON keys: **snake_case only** (match backend)
- API function return types: **explicit Promise<T>**
- Error handling: Use React Query error states, don't throw in components
- API functions never do complex branching; return data or throw errors

---

## 5) Layer Responsibilities (Core)

### 5.1 Component (UI Rendering Only)
- **Responsibilities**:
  - Render JSX based on props/state
  - Call hooks for data/logic
  - Handle user events (delegate to hooks)
  - No business logic, no API calls
- **Pattern**: Function components only (no class components)
- **Props**: Explicit interface/type definitions

### 5.2 Hook (Business Logic & State Management)
- **Responsibilities**:
  - Use-case orchestration
  - State management (`useState`, `useReducer`)
  - Data fetching via React Query (`useQuery`, `useMutation`)
  - Side effects coordination (only when necessary)
- **Naming**: `use` prefix (e.g., `useUserList`, `useProjectCreate`)
- **Return**: Object with data/loading/error/actions

### 5.3 API/Repository (Data Fetching & Transformation)
- **Responsibilities**:
  - HTTP requests (via axiosInstance)
  - Response transformation
  - Query key management (for React Query)
  - No business rules, no state
- **Pattern**: Return `UseQueryOptions` or `UseMutationOptions` for React Query
- **Location**: `src/api/modules/` directory

### 5.4 Utils
- **Pure functions only** (no state, no side effects, no API calls)
- **Type-safe**: All parameters and return types explicit
- **Location**: `src/utils/` directory

---

## 6) Allowed Layer Access Matrix

**Components must not touch API functions directly.**

| From \ To             | Utils | Component | Hook | API/Repository | Types |
|-----------------------|------:|----------:|-----:|---------------:|------:|
| Utils                 | ✅    | 🚫        | 🚫   | 🚫             | ✅    |
| Component             | ✅    | ✅        | ✅   | 🚫             | ✅    |
| Hook                  | ✅    | 🚫        | ✅   | ✅             | ✅    |
| API/Repository        | ✅    | 🚫        | 🚫   | ✅             | ✅    |

**Key prohibitions:**
- Component↔API direct calls forbidden
- Hook↔Hook conditional calls forbidden
- API functions only accessible by Hook layer
- Utils are pure functions only

---

## 7) Request → Response Flow

`Component → Hook (useQuery/useMutation) → API (queryFn) → Backend → API (transform) → Hook (state) → Component (render)`

- Data fetching boundary is **Hook only** (via React Query)
- API is **HTTP I/O only**, Hook is **orchestration only**, Component is **rendering only**
- Each layer passes type-safe data to the next

---

## 8) Context

- **Project Type**: React-based mobile web application (will be packaged as app)
- **Architecture**: Layered architecture (Component → Hook → API/Repository → Utils)
- **Framework**: React 19.1.1 + TypeScript 5.7.2
- **State Management**: React Query v5 (server state) + Redux Toolkit (global client state only)
- **Styling**: Tailwind CSS (mobile-first)
- **Build Tool**: Vite

---

## 9) React Query v5 Patterns (Mandatory)

### 9.1 Data Fetching

**BAD: useEffect + fetch**

```typescript
// BAD
function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch('/api/users')
      .then(res => res.json())
      .then(data => {
        setUsers(data);
        setLoading(false);
      });
  }, []);

  return <div>{/* render */}</div>;
}
```

**GOOD: useQuery**

```typescript
// GOOD
function UserList() {
  const { data: users = [], isLoading, error } = useQuery($axios.user.getUserList());

  if (isLoading) return <Loading />;
  if (error) return <Error message={error.message} />;

  return <div>{/* render */}</div>;
}
```

### 9.2 Mutations

**BAD: useState + fetch**

```typescript
// BAD
function CreateUser() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: UserForm) => {
    setLoading(true);
    try {
      await fetch('/api/users', { method: 'POST', body: JSON.stringify(data) });
    } finally {
      setLoading(false);
    }
  };
}
```

**GOOD: useMutation**

```typescript
// GOOD
function CreateUser() {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: (data: UserForm) => axiosInstance.post('/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const handleSubmit = (data: UserForm) => mutate(data);
}
```

---

## 10) State Management Rules

### 10.1 Derived State (Computed Values)

**BAD: useEffect to sync state**

```typescript
// BAD
function FilteredList({ items }: { items: Item[] }) {
  const [filtered, setFiltered] = useState<Item[]>([]);

  useEffect(() => {
    setFiltered(items.filter(item => item.active));
  }, [items]);

  return <div>{/* render filtered */}</div>;
}
```

**GOOD: Calculate in render**

```typescript
// GOOD
function FilteredList({ items }: { items: Item[] }) {
  const filtered = items.filter(item => item.active);

  return <div>{/* render filtered */}</div>;
}
```

### 10.2 Complex State (Multiple Related Values)

**BAD: Multiple useState**

```typescript
// BAD
function Form() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  // ... complex sync logic
}
```

**GOOD: useReducer**

```typescript
// GOOD
type FormState = {
  name: string;
  email: string;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
};

type FormAction =
  | { type: 'SET_FIELD'; field: string; value: string }
  | { type: 'SET_ERROR'; field: string; error: string }
  | { type: 'TOUCH_FIELD'; field: string };

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_ERROR':
      return { ...state, errors: { ...state.errors, [action.field]: action.error } };
    case 'TOUCH_FIELD':
      return { ...state, touched: { ...state.touched, [action.field]: true } };
    default:
      return state;
  }
}

function Form() {
  const [state, dispatch] = useReducer(formReducer, initialState);
  // ... use dispatch for actions
}
```

### 10.3 Event-Based Updates

**BAD: useEffect for side effects of state changes**

```typescript
// BAD
function SearchInput() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Result[]>([]);

  useEffect(() => {
    if (query.length > 2) {
      searchAPI(query).then(setResults);
    }
  }, [query]);
}
```

**GOOD: React Query with enabled option or event handler**

```typescript
// GOOD
function SearchInput() {
  const [query, setQuery] = useState('');
  const { data: results = [] } = useQuery({
    ...$axios.search.search(query),
    enabled: query.length > 2,
  });
}
```

---

## 11) Custom Hooks Pattern

**Purpose**: Extract reusable logic from components

**Pattern**:

```typescript
// hooks/useUserList.ts
export function useUserList() {
  const { data: users = [], isLoading, error } = useQuery($axios.user.getUserList());

  return {
    users,
    isLoading,
    error,
  };
}

// Component
function UserList() {
  const { users, isLoading, error } = useUserList();

  if (isLoading) return <Loading />;
  if (error) return <Error />;

  return <div>{/* render */}</div>;
}
```

---

## 12) TypeScript Type Patterns

### 12.1 Component Props

**BAD: Inline types or any**

```typescript
// BAD
function UserCard(props: any) {
  return <div>{props.name}</div>;
}
```

**GOOD: Explicit interface**

```typescript
// GOOD
interface UserCardProps {
  user: User;
  onEdit?: (id: number) => void;
}

function UserCard({ user, onEdit }: UserCardProps) {
  return <div>{user.name}</div>;
}
```

### 12.2 API Response Types

**BAD: any or implicit**

```typescript
// BAD
const getUser = async (id: number) => {
  const { data } = await axiosInstance.get(`/users/${id}`);
  return data; // any
};
```

**GOOD: Explicit generic**

```typescript
// GOOD
const getUser = async (id: number): Promise<User> => {
  const { data } = await axiosInstance.get<User>(`/users/${id}`);
  return data;
};
```

### 12.3 Generic Components

```typescript
// GOOD
interface ListProps<T> {
  items: T[];
