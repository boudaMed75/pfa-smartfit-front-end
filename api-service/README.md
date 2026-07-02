# API Service — Architecture

## `apiClient.ts`

Two Axios instances are exported:

| Instance | Auth | Use case |
|---|---|---|
| `publicApi` | ❌ No token | Login, register, public data |
| `authApi` | ✅ Bearer JWT | All authenticated requests |

### Error handling

All responses go through `errorHandler` which rejects with typed errors:

| Error | Status |
|---|---|
| `NetworkError` | No internet / server down |
| `AuthError` | 401 → auto logout |
| `ApiError` | Other HTTP errors (with `status` field) |

Errors emit global events via `EventEmitter` (`SHOW_NETWORK_MODAL`, `FORCE_LOGOUT`, `SHOW_ERROR_TOAST`).

### Network check

Every request checks `NetInfo.fetch()` first. No connection → rejects immediately with `NetworkError`.

---

## How to create a service

Create a file in the appropriate folder (`auth/`, `coach-service/`, `sportif/`, etc.):

```
api-service/
  coach-service/
    programmeSportifCoachService.ts   ← service file
```

### Pattern

```typescript
import { authApi, publicApi } from '../apiClient';
import { SomeDto } from '../../models/someModel';

const PREFIX = '/api/v1/...';

export const myService = {
  getList: async (): Promise<SomeDto[]> => {
    const response = await authApi.get<SomeDto[]>(PREFIX);
    return response.data;
  },

  getById: async (id: string): Promise<SomeDto> => {
    const response = await authApi.get<SomeDto>(`${PREFIX}/${id}`);
    return response.data;
  },

  create: async (data: CreateDto): Promise<SomeDto> => {
    const response = await authApi.post<SomeDto>(PREFIX, data);
    return response.data;
  },

  update: async (id: string, data: UpdateDto): Promise<SomeDto> => {
    const response = await authApi.patch<SomeDto>(`${PREFIX}/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await authApi.delete(`${PREFIX}/${id}`);
  },
};
```

### Rules

| Method | Axios | Use |
|---|---|---|
| GET | `authApi.get(...)` | Read list / detail |
| POST | `authApi.post(...)` | Create |
| PATCH | `authApi.patch(...)` | Partial update |
| PUT | `authApi.put(...)` | Full replace |
| DELETE | `authApi.delete(...)` | Remove |

- Always return `response.data` (DTO, not the Axios response)
- Use `publicApi` only for unauthenticated endpoints (login, register)
- Use `authApi` for everything else (token injected automatically)
- Query params: `authApi.get(url, { params: { key: value } })`
- Path params: template literal `` `${PREFIX}/${id}` ``
- Request/response DTOs live in `models/`

### Service locations

| Folder | Purpose |
|---|---|
| `auth/` | Login, register, profile, password |
| `coach-service/` | Coach-specific (programs, onboarding) |
| `sportif/` | Client-specific (programs, activity, analytics) |
| `dashboard/` | Dashboard data |
| `exercises/` | External exercise DB (wger) |
| `messaging/` | Chat, audio messages, WebSocket |
