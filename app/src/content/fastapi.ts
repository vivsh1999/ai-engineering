import type { Lesson } from "./types";
import {
  fastapiAuthGym,
  fastapiDependsGym,
  fastapiPickGym,
  fastapiValidateGym,
} from "../sims/subjects";

/** Elective — Express/MERN → FastAPI (Python). day: 0 (not on guided path). */

export const FASTAPI_LESSONS: Lesson[] = [
  {
    id: "fa-1", track: "fastapi", day: 0, minutes: 55,
    title: "FastAPI vs Express mental model",
    scenario: "Your MERN team needs a typed JSON API that agents can also call from Python. Someone says “just keep Express.”",
    intro: `Coming from **Express**, FastAPI feels familiar: routes, status codes, middleware-ish hooks, JSON in/out. The wins for an AI-engineering path:

| Express habit | FastAPI equivalent |
| --- | --- |
| \`app.get("/x", handler)\` | \`@app.get("/x")\` |
| \`req.body\` + Joi/Zod | Pydantic model parameter |
| middleware on \`app.use\` | \`Depends\` + middleware/ASGI |
| swagger by hand | free OpenAPI at \`/docs\` |

Stay on Express when the whole org is Node and you already have good validation/OpenAPI. Reach for FastAPI when you want **one Python surface** shared with LangGraph/tools and typed request/response by default.

This gym picks a stack from the job — no API key.`,
    goals: [
      "Map Express route/middleware habits onto FastAPI",
      "Say when staying on Express is the honest call",
      "Name OpenAPI + Pydantic as the default FastAPI gifts",
    ],
    pitfalls: [
      "Rewriting a healthy Express service “because Python”",
      "Assuming FastAPI replaces authz or evals",
      "Ignoring ASGI servers (uvicorn) vs Node’s process model",
    ],
    sim: fastapiPickGym,
    code: [
      {
        label: "hello.py",
        lang: "python",
        code: `from fastapi import FastAPI

app = FastAPI(title="Orders")

@app.get("/health")
def health():
    return {"ok": True}

# Express: app.get("/health", (req, res) => res.json({ ok: true }))
`,
      },
    ],
    quiz: [
      { q: "FastAPI’s /docs mostly comes from…", options: ["A separate Swagger repo", "Path operations + Pydantic models → OpenAPI", "Mongo schemas", "Arena Elo"], answer: 1, why: "Types drive the schema." },
      { q: "Healthy Node-only CRUD with Zod already — first instinct?", options: ["Rewrite in FastAPI tomorrow", "Stay on Express until a real Python/agent need", "Add GraphQL only", "Drop validation"], answer: 1, why: "Least agency — don’t migrate for fashion." },
      { q: "Best reason to pick FastAPI on an AI hub path?", options: ["CSS theming", "Same language as Python agents + typed HTTP", "It replaces Postgres", "No async"], answer: 1, why: "Shared Python surface." },
    ],
    practice: [
      "Run each gym preset; write one sentence for when you’d keep Express.",
      "Force Express on the OpenAPI preset; note what you lose.",
      "Sketch three Express routes you’d port first.",
    ],
    interview: [
      { q: "Why FastAPI instead of Express for your agent backend?", a: "When the agent loop is already Python, FastAPI keeps one language, gives Pydantic validation and free OpenAPI, and Depends mirrors the middleware patterns I know from Express. If the product is Node-only with solid Zod/OpenAPI, I stay on Express." },
    ],
    resources: [
      { label: "FastAPI docs", href: "https://fastapi.tiangolo.com/" },
      { label: "First steps", href: "https://fastapi.tiangolo.com/tutorial/first-steps/" },
    ],
  },
  {
    id: "fa-2", track: "fastapi", day: 0, minutes: 55,
    title: "Path ops & Depends (vs Express middleware)",
    scenario: "Every handler re-parses the JWT and opens a DB connection — copy-paste from an old Express app.",
    intro: `Express often does \`app.use(auth)\` then reads \`req.user\`. FastAPI prefers **explicit dependencies**:

\`\`\`python
def get_current_user(...): ...
def get_db(): ...

@app.get("/orders")
def list_orders(user=Depends(get_current_user), db=Depends(get_db)):
    ...
\`\`\`

\`Depends\` is per-route (or shared via router), typed, and testable. Nested deps form a graph — like middleware order, but you see it in the signature.

Mental map: **middleware** = cross-cutting ASGI/HTTP; **Depends** = inject values into the handler (auth principal, DB session, settings).`,
    goals: [
      "Replace req.user / req.db patterns with Depends",
      "Explain nested deps as a typed middleware chain",
      "Fail closed when auth or DB deps are missing",
    ],
    pitfalls: [
      "Global mutable “current user” without Depends",
      "Opening a DB engine inside every request fn",
      "Forgetting yield/cleanup on get_db",
    ],
    sim: fastapiDependsGym,
    code: [
      {
        label: "deps.py",
        lang: "python",
        code: `from fastapi import Depends, HTTPException

def get_current_user(token: str | None = None):
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {"id": "u1"}

def get_db():
    db = {"conn": "session"}  # stand-in for Session
    try:
        yield db
    finally:
        pass  # close session

# Express: auth middleware sets req.user; here the param is explicit.
`,
      },
    ],
    quiz: [
      { q: "Depends is closest to…", options: ["CSS modules", "Express middleware / req locals, but typed into the handler", "Mongo indexes", "Vacuum"], answer: 1, why: "Injection into the route." },
      { q: "Missing auth Depends should…", options: ["Continue anonymously always", "Fail closed (401)", "Drop the table", "Raise temperature"], answer: 1, why: "Turn on “Skip auth Depends” in the gym." },
      { q: "Why yield in get_db?", options: ["Style only", "Setup/teardown of the session around the request", "Faster JSON", "Required by Postgres"], answer: 1, why: "Resource lifecycle." },
    ],
    practice: [
      "Fail the gym once with “Skip auth Depends” and once with “Skip DB Depends”.",
      "Write a Depends that requires role=editor for POST.",
      "List two values you’d inject on every authenticated route.",
    ],
    interview: [
      { q: "How do you share auth and DB access across FastAPI routes?", a: "Depends: get_current_user and get_db (yield session). Routes declare what they need. It’s the Express middleware idea with explicit typed parameters and easy unit tests by overriding dependencies." },
    ],
    resources: [
      { label: "Dependencies", href: "https://fastapi.tiangolo.com/tutorial/dependencies/" },
      { label: "Classes as dependencies", href: "https://fastapi.tiangolo.com/tutorial/dependencies/classes-as-dependencies/" },
    ],
  },
  {
    id: "fa-3", track: "fastapi", day: 0, minutes: 50,
    title: "Pydantic models (vs Joi / Zod / Mongoose)",
    scenario: "Express used Zod in the handler; a teammate pastes \`dict\` bodies into FastAPI and hopes.",
    intro: `**Pydantic** models are your Zod/Joi schemas — and they become OpenAPI automatically.

| MERN validation | FastAPI |
| --- | --- |
| Zod \`z.object\` | \`class OrderCreate(BaseModel)\` |
| \`safeParse\` errors | HTTP 422 validation detail |
| Mongoose required paths | fields without defaults |
| \`partial()\` for PATCH | optional fields / model copy |

Declare create vs response models separately (like Zod input vs output). Never trust raw \`dict\` from the client.`,
    goals: [
      "Define create/response models and wire them on a path op",
      "Read a 422 as validation, not a handler bug",
      "Map Zod.partial / required fields onto Pydantic",
    ],
    pitfalls: [
      "One mega-model for create, update, and DB row",
      "Catching ValidationError and returning 500",
      "Accepting tenant_id from the body when it belongs in auth context",
    ],
    sim: fastapiValidateGym,
    code: [
      {
        label: "models.py",
        lang: "python",
        code: `from pydantic import BaseModel, EmailStr, Field

class OrderCreate(BaseModel):
    email: EmailStr
    total: float = Field(gt=0)

class OrderOut(BaseModel):
    id: str
    email: EmailStr
    total: float

# Zod: z.object({ email: z.string().email(), total: z.number().positive() })
`,
      },
    ],
    quiz: [
      { q: "Invalid email on a Pydantic body usually becomes…", options: ["200 with nulls", "422 with field errors", "Silent drop", "CORS error only"], answer: 1, why: "Turn on “Invalid email string” in the gym." },
      { q: "Closest Zod cousin to OrderCreate?", options: ["z.any()", "z.object({...})", "mongoose.connect", "EXPLAIN"], answer: 1, why: "Structured schema." },
      { q: "Tenant id on create body from the client?", options: ["Always fine", "Prefer auth/Depends context — don’t trust the body", "Required by FastAPI", "Store in CSS"], answer: 1, why: "Same rule as Express." },
    ],
    practice: [
      "Turn on “Invalid email string” and “Omit required total”; read the error list.",
      "Sketch OrderPatch with optional fields only.",
      "Name one field that must never come from the client.",
    ],
    interview: [
      { q: "How does FastAPI validation compare to Zod in Express?", a: "Pydantic models are declared types on the path operation. Invalid bodies become 422 with field errors — same idea as Zod safeParse, plus they feed OpenAPI. I still bind tenant from auth, not from the JSON body." },
    ],
    resources: [
      { label: "Request body", href: "https://fastapi.tiangolo.com/tutorial/body/" },
      { label: "Pydantic", href: "https://docs.pydantic.dev/" },
    ],
  },
  {
    id: "fa-4", track: "fastapi", day: 0, minutes: 50,
    title: "Async routes & blocking pitfalls",
    scenario: "You port an Express async handler, then call a sync ORM inside \`async def\` and latency spikes under load.",
    intro: `Node’s event loop and Python’s asyncio rhyme: **don’t block the loop**.

- \`async def\` routes: await I/O (HTTPX, async DB drivers)
- Sync CPU or sync DB drivers: use def routes (threadpool) or \`run_in_executor\`, or switch to async drivers
- \`time.sleep\` / heavy CPU in \`async def\` starves other requests — same class of bug as sync \`fs.readFileSync\` in a hot Express path

HTTPX (async) is the \`fetch\`/axios analogue. Prefer connection pools; don’t open a new engine per request.`,
    goals: [
      "Choose async def vs def for a concrete I/O pattern",
      "Name one blocking call that hurts async routes",
      "Relate Node event-loop discipline to asyncio",
    ],
    pitfalls: [
      "Sync SQLAlchemy session inside async def without care",
      "Per-request engine/create_engine",
      "Assuming async = automatically faster for CPU work",
    ],
    code: [
      {
        label: "async_routes.py",
        lang: "python",
        code: `import httpx
from fastapi import FastAPI

app = FastAPI()

@app.get("/upstream")
async def upstream():
    async with httpx.AsyncClient() as client:
        r = await client.get("https://httpbin.org/get")
        return r.json()

@app.get("/cpu-ish")
def cpu_bound_ok():
    # sync def → threadpool; OK for light sync work
    return {"n": sum(range(10_000))}

# Bad: time.sleep(2) inside async def — blocks the event loop
`,
      },
    ],
    quiz: [
      { q: "time.sleep in async def…", options: ["Is fine always", "Blocks the event loop for everyone", "Only affects Mongo", "Fixes OpenAPI"], answer: 1, why: "Same class as sync I/O on Node’s loop." },
      { q: "HTTPX AsyncClient is closest to…", options: ["VACUUM", "fetch/axios in async Express handlers", "CSS-in-JS", "pg_stat"], answer: 1, why: "Async HTTP client." },
      { q: "Heavy sync ORM call — safer default?", options: ["Stuff it in async def unchecked", "def route, async driver, or executor", "Delete indexes", "Max workers = 1 forever"], answer: 1, why: "Don’t block the loop." },
    ],
    practice: [
      "Mark one sync call in a mental Express app that would be dangerous if naïvely awaited.",
      "Rewrite the sleep footgun as await asyncio.sleep.",
      "List pool settings you’d set once at startup (not per request).",
    ],
    interview: [
      { q: "How do you avoid blocking FastAPI under load?", a: "Keep async def for non-blocking I/O, use async DB/HTTP clients, and push sync/CPU work to def routes or an executor. I initialize engines/pools once — same event-loop discipline as Node." },
    ],
    resources: [
      { label: "Concurrency / async", href: "https://fastapi.tiangolo.com/async/" },
      { label: "HTTPX", href: "https://www.python-httpx.org/" },
    ],
  },
  {
    id: "fa-5", track: "fastapi", day: 0, minutes: 55,
    title: "JWT auth & Security deps",
    scenario: "Passport-JWT worked in Express. You need the same bearer flow on FastAPI without pasting secrets into handlers.",
    intro: `**HTTPBearer** + \`Depends\` ≈ Passport JWT strategy:

1. Read \`Authorization: Bearer\`
2. Verify signature and \`exp\` with your secret/JWKS
3. Load the principal; never trust unverified claims
4. Public routes simply omit the Security dependency

Refresh tokens, cookie vs header, and revocation lists are still **your** product decisions — FastAPI doesn’t invent a session store for you.`,
    goals: [
      "Wire HTTPBearer → decode → current user Depends",
      "Fail 401 on missing/bad/expired tokens",
      "Leave public routes explicitly unauthenticated",
    ],
    pitfalls: [
      "Decoding without verifying signature",
      "Accepting alg=none",
      "Putting long-lived secrets in the repo",
    ],
    sim: fastapiAuthGym,
    code: [
      {
        label: "auth.py",
        lang: "python",
        code: `from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

security = HTTPBearer(auto_error=False)
app = FastAPI()

def get_current_user(creds: HTTPAuthorizationCredentials | None = Depends(security)):
    if creds is None:
        raise HTTPException(status_code=401, detail="Not authenticated")
    # jwt.decode(creds.credentials, key, algorithms=["HS256"])
    return {"sub": "user-1"}

@app.get("/me")
def me(user=Depends(get_current_user)):
    return user

@app.get("/health")
def health():
    return {"ok": True}
`,
      },
    ],
    quiz: [
      { q: "Missing bearer on /me should…", options: ["200 anonymous", "401", "302 to Mongo", "Skip OpenAPI"], answer: 1, why: "Turn on “Omit Authorization header” in the gym." },
      { q: "Passport-JWT maps best to…", options: ["VACUUM", "HTTPBearer + Depends(get_current_user)", "CSS modules", "Arena"], answer: 1, why: "Security dependency chain." },
      { q: "Decode without verify is…", options: ["Fine in prod", "Unsafe — treat as forged", "Required by Pydantic", "Faster EXPLAIN"], answer: 1, why: "Same JWT rule as Node." },
    ],
    practice: [
      "Fail the gym once each with “Omit Authorization header”, “Tampered JWT signature” and “Expired token”.",
      "Mark which routes in your sketch are public.",
      "Write where the signing secret lives (env / KMS) — not in code.",
    ],
    interview: [
      { q: "How do you port Express JWT auth to FastAPI?", a: "HTTPBearer reads the header; a Depends verifies the JWT and returns the principal. Protected routes declare that dependency; public routes don’t. Signature and expiry checks stay mandatory — same as jsonwebtoken in Node." },
    ],
    resources: [
      { label: "Security / OAuth2 / bearer", href: "https://fastapi.tiangolo.com/tutorial/security/" },
      { label: "HTTP Bearer", href: "https://fastapi.tiangolo.com/reference/security/#fastapi.security.HTTPBearer" },
    ],
  },
  {
    id: "fa-6", track: "fastapi", day: 0, minutes: 55,
    title: "OpenAPI + Postgres hookup",
    scenario: "Express used Mongoose. You want FastAPI docs that match the code and a Postgres pool agents can share.",
    intro: `Two “free” outcomes of the FastAPI style:

1. **OpenAPI** at \`/docs\` / \`/redoc\` — Express only gets this if you maintained it
2. **SQL / SQLAlchemy / asyncpg** instead of Mongoose — rows and migrations, not flexible documents (pair with the Postgres subject)

Checklist before you call a service “ported”:

- Pydantic create/response models
- Depends for auth + DB session
- Pool/engine at startup, not per request
- Migrations (Alembic) instead of “just add a field”
- OpenAPI reviewed for leaked internal fields`,
    goals: [
      "Explain why OpenAPI stays honest when models are the source of truth",
      "Contrast Mongoose with SQLAlchemy/asyncpg + migrations",
      "List a porting checklist from Express CRUD",
    ],
    pitfalls: [
      "Returning ORM objects with secrets in OpenAPI",
      "create_engine on every request",
      "Skipping migrations because Mongo didn’t need them",
    ],
    code: [
      {
        label: "db_sketch.py",
        lang: "python",
        code: `from fastapi import Depends, FastAPI
from pydantic import BaseModel

app = FastAPI(title="Orders API")

class OrderOut(BaseModel):
    id: str
    total: float

# startup: create async engine/pool once
# asyncpg / SQLAlchemy 2.0 AsyncSession via Depends

@app.get("/orders/{oid}", response_model=OrderOut)
def get_order(oid: str):
    return OrderOut(id=oid, total=10.0)

# Mongoose: Order.findById — here SQL by primary key + response_model filter
`,
      },
    ],
    quiz: [
      { q: "OpenAPI drifts least when…", options: ["You edit YAML by hand only", "Path ops + Pydantic are the source of truth", "You disable /docs", "You use only Mongo"], answer: 1, why: "Generated from code." },
      { q: "Mongoose “add a field” in Postgres-land needs…", options: ["Nothing", "A migration + app model change", "Only a CSS update", "Arena deploy"], answer: 1, why: "Schema is real." },
      { q: "Engine/pool should be created…", options: ["Inside every handler", "Once at startup / lifespan", "In the JWT secret", "Per OpenAPI click"], answer: 1, why: "Connection discipline." },
    ],
    practice: [
      "Write a 5-line port checklist for your Express orders router.",
      "Name one field you’d exclude from OrderOut.",
      "Open the Postgres subject next for SQL modeling if documents still feel natural.",
    ],
    interview: [
      { q: "How do you connect FastAPI to Postgres differently from Mongoose?", a: "I use a pool/session dependency (SQLAlchemy or asyncpg), Pydantic response models so OpenAPI stays accurate, and migrations for schema changes. Document flexibility isn’t free — constraints and migrations replace “just add a field.”" },
    ],
    resources: [
      { label: "SQLAlchemy 2.0", href: "https://docs.sqlalchemy.org/" },
      { label: "asyncpg", href: "https://magicstack.github.io/asyncpg/" },
      { label: "Metadata / OpenAPI", href: "https://fastapi.tiangolo.com/tutorial/metadata/" },
    ],
  },
];
