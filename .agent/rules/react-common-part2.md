  renderItem: (item: T) => React.ReactNode;
}

function List<T>({ items, renderItem }: ListProps<T>) {
  return <div>{items.map(renderItem)}</div>;
}
```

---

## 13) Mobile Web Specific Rules

### 13.1 CSS / Styling
- **Use Tailwind CSS mobile-first classes**: `sm:`, `md:`, `lg:` breakpoints
- **Touch-friendly sizes**: Minimum 44x44px for interactive elements
- **Viewport meta**: Ensure proper mobile viewport settings
- **Module CSS**: Use `*.module.css` for component-specific styles (avoid global CSS conflicts)

### 13.2 Touch Events
- **Prefer standard events**: Use `onClick` (works on touch), avoid `onTouchStart` unless necessary
- **Touch feedback**: Provide visual feedback (e.g., `active:` states in Tailwind)

### 13.3 Performance
- **Code splitting**: Use `lazy()` for route-level code splitting
- **Image optimization**: Use appropriate image formats and sizes
- **Bundle size**: Monitor and optimize bundle size (avoid large dependencies)

### 13.4 Responsive Design
- **Mobile-first**: Design for mobile, enhance for larger screens
- **Flexible layouts**: Use Flexbox/Grid with responsive units (rem, %, vw/vh)

---

## 14) Canonical Layer Templates

### 14.1 Component (Thin, rendering only)

```typescript
import { useUserList } from '@/hooks/useUserList';

interface UserListProps {
  onUserSelect?: (id: number) => void;
}

export default function UserList({ onUserSelect }: UserListProps) {
  const { users, isLoading, error } = useUserList();

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return (
    <ul className="space-y-2">
      {users.map((user) => (
        <li key={user.id} onClick={() => onUserSelect?.(user.id)}>
          {user.name}
        </li>
      ))}
    </ul>
  );
}
```

### 14.2 Hook (Business logic orchestration)

```typescript
// hooks/useUserList.ts
import { useQuery } from '@tanstack/react-query';
import $axios from '@/api/controller';

export function useUserList() {
  const { data: users = [], isLoading, error } = useQuery($axios.user.getUserList());

  return {
    users,
    isLoading,
    error,
  };
}
```

### 14.3 API/Repository (Data fetching)

```typescript
// api/modules/user.ts
import axiosInstance from '@/api/axiosInstance';
import { UseQueryOptions } from '@tanstack/react-query';

export interface User {
  id: number;
  name: string;
  email: string;
}

const user = {
  getUserList: (): UseQueryOptions<User[], Error, User[], string[]> => ({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await axiosInstance.get<User[]>('/users');
      return data;
    },
  }),

  getUser: (id: number | string): UseQueryOptions<User, Error, User, string[]> => ({
    queryKey: ['user', String(id)],
    queryFn: async () => {
      const { data } = await axiosInstance.get<User>(`/users/${id}`);
      return data;
    },
    enabled: !!id,
  }),
};

export default user;
```

### 14.4 Utils (Pure functions)

```typescript
// utils/format.ts
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('ko-KR');
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
  }).format(amount);
}
```

---

## 15) Project Structure

```
src/
  api/                    # API layer (Repository)
    modules/              # Domain-specific API modules
      user.ts
      project.ts
    controller.ts         # API module aggregator
    axiosInstance.ts      # Axios configuration
  components/             # Reusable UI components
    modal/
    spinner/
  hooks/                  # Custom hooks (Business logic)
    useUserList.ts
    useProjectCreate.ts
  pages/                  # Route pages (Components)
    (root)/
    user/
  store/                  # Redux store (Global client state only)
    reducers/
  types/                  # TypeScript type definitions
    user.ts
    api.ts
  utils/                  # Pure utility functions
    format.ts
    validation.ts
  assets/                 # Static assets
    index.css
```

**File Naming**:
- Components: `PascalCase.tsx` (e.g., `UserList.tsx`)
- Hooks: `camelCase.ts` with `use` prefix (e.g., `useUserList.ts`)
- API modules: `camelCase.ts` (e.g., `user.ts`)
- Utils: `camelCase.ts` (e.g., `formatDate.ts`)
- Types: `camelCase.ts` (e.g., `user.ts`)

---

## 16) Comprehensive Examples: Good vs Bad

### Example 1: Component with Business Logic

**BAD: Business logic in component, direct API call**

```typescript
// BAD
export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    axiosInstance.get('/users')
      .then(res => {
        setUsers(res.data);
        setLoading(false);
      });
  }, []);

  const filteredUsers = users.filter(u => u.active);

  return (
    <div>
      {loading ? <p>Loading...</p> : filteredUsers.map(u => <div key={u.id}>{u.name}</div>)}
    </div>
  );
}
```

**GOOD: Hook separation, React Query**

```typescript
// hooks/useUserList.ts
export function useUserList() {
  const { data: users = [], isLoading, error } = useQuery($axios.user.getUserList());
  const activeUsers = users.filter(u => u.active);

  return { users: activeUsers, isLoading, error };
}

// components/UserList.tsx
export default function UserList() {
  const { users, isLoading, error } = useUserList();

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return (
    <div>
      {users.map(user => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
```

### Example 2: Form State Management

**BAD: Multiple useState, useEffect sync**

```typescript
// BAD
function CreateUserForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (name.length < 2) {
      setErrors(prev => ({ ...prev, name: 'Name too short' }));
    } else {
      setErrors(prev => {
        const next = { ...prev };
        delete next.name;
        return next;
      });
    }
  }, [name]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await axiosInstance.post('/users', { name, email });
    } finally {
      setSubmitting(false);
    }
  };
}
```

**GOOD: useReducer + useMutation**

```typescript
// GOOD
type FormState = {
  name: string;
  email: string;
  errors: Record<string, string>;
};

type FormAction =
  | { type: 'SET_FIELD'; field: 'name' | 'email'; value: string }
  | { type: 'SET_ERROR'; field: string; error: string }
  | { type: 'CLEAR_ERROR'; field: string };

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_ERROR':
      return { ...state, errors: { ...state.errors, [action.field]: action.error } };
    case 'CLEAR_ERROR':
      const { [action.field]: _, ...rest } = state.errors;
      return { ...state, errors: rest };
    default:
      return state;
  }
}

function CreateUserForm() {
  const [state, dispatch] = useReducer(formReducer, { name: '', email: '', errors: {} });
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (data: { name: string; email: string }) =>
      axiosInstance.post('/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const handleSubmit = () => {
    if (state.name.length < 2) {
      dispatch({ type: 'SET_ERROR', field: 'name', error: 'Name too short' });
      return;
    }
    mutate({ name: state.name, email: state.email });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={state.name}
        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'name', value: e.target.value })}
      />
      {state.errors.name && <span>{state.errors.name}</span>}
      {/* ... */}
    </form>
  );
}
```

### Example 3: Type Safety

**BAD: any types, implicit types**

```typescript
// BAD
function processData(data: any) {
  return data.map((item: any) => item.name);
}

function UserCard(props: any) {
  return <div>{props.user?.name}</div>;
}
```

**GOOD: Explicit types, interfaces**

```typescript
// GOOD
interface User {
  id: number;
  name: string;
  email: string;
}

interface UserCardProps {
  user: User;
  onEdit?: (id: number) => void;
}

function processData(data: User[]): string[] {
  return data.map((item) => item.name);
}

function UserCard({ user, onEdit }: UserCardProps) {
  return (
    <div>
      <span>{user.name}</span>
      {onEdit && <button onClick={() => onEdit(user.id)}>Edit</button>}
    </div>
  );
}
```

---

## 17) Self-check Checklist

Before submitting code, verify:

- [ ] Response format follows: Intent → Tasks → Implementation → Self-check
- [ ] All layers respect boundaries (Component → Hook → API → Utils)
- [ ] No prohibited patterns (any, useEffect for data fetching, direct API calls in components, etc.)
- [ ] API functions only used by Hooks
- [ ] Components only render UI and call hooks
- [ ] File length ≤150 lines per example file
- [ ] Function length ≤30 lines (prefer ≤20 lines)
- [ ] Maximum nesting depth 2 levels
- [ ] All functions have type annotations (TypeScript)
- [ ] Code is production-ready
- [ ] Brief explanation provided (≤5 lines)
- [ ] React Query used for all server state
- [ ] No unnecessary useEffect
- [ ] Mobile-friendly CSS classes used

---

## 18) Continuous Improvement (Evidence-driven)

- **Evidence-driven**: Propose improvements backed by failing tests or perf metrics
- **Pattern capture**: When a pattern appears in 3+ files, add/update rules
- **Security/perf**: Create tests that prevent regression (bundle size, render counts)

### Process

1. Detect issue or opportunity with data/tests
2. Write failing tests capturing the gap
3. Implement minimal change → green
4. Communicate summary with impact and risks

---
