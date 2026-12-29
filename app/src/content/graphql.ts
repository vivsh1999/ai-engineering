import type { Lesson } from "./types";
import {
  graphqlN1Gym,
  graphqlResolverGym,
  graphqlRestGym,
} from "../sims/subjects";

/** Elective — REST/MERN → GraphQL. day: 0 (not on guided path). */

export const GRAPHQL_LESSONS: Lesson[] = [
  {
    id: "gql-1", track: "graphql", day: 0, minutes: 55,
    title: "Why GraphQL (vs REST / Express)",
    scenario: "A React dashboard needs user + orders + line items. The mobile app needs a tiny user card. Someone proposes “GraphQL for everything.”",
    intro: `**REST** (Express or FastAPI) exposes resources. **GraphQL** exposes a schema and lets the client ask for a shape.

| Pressure | REST | GraphQL |
| --- | --- | --- |
| Over-fetch | Common (fat resources) | Client picks fields |
| Under-fetch / N round trips | Common for dashboards | One query can nest |
| File upload / simple CRUD | Usually simpler | Possible, often awkward |
| HTTP caching | Natural on GET | Needs deliberate setup |

Coming from MERN: if you’ve been stitching three \`fetch\` calls in \`useEffect\`, GraphQL may earn its keep. If every screen is one resource or you live on uploads, **stay on REST**.

Honesty rule: GraphQL is a tool, not a promotion.`,
    goals: [
      "Contrast over-fetch and under-fetch with a concrete UI",
      "Name cases where REST stays the better default",
      "Refuse “GraphQL everywhere” as a strategy",
    ],
    pitfalls: [
      "Rewriting stable CRUD only to use GraphQL",
      "Ignoring authz because “it’s just a query”",
      "Assuming one round trip means one cheap DB query",
    ],
    sim: graphqlRestGym,
    quiz: [
      { q: "Dashboard that needs user+orders+items — GraphQL helps mainly by…", options: ["Removing Postgres", "Avoiding REST fan-out / over-fetch", "Replacing JWT", "Vacuum"], answer: 1, why: "One query shape." },
      { q: "Multipart file upload — usually prefer…", options: ["GraphQL only", "REST", "CSS", "Arena"], answer: 1, why: "Toggle the upload preset." },
      { q: "Force GraphQL on boring CRUD…", options: ["Always wins", "Often adds schema tax without benefit", "Fixes N+1 forever", "Required for React"], answer: 1, why: "Honesty rule." },
    ],
    practice: [
      "Run the three presets (user card, dashboard, file upload); write which you’d keep on REST.",
      "Force GraphQL on upload; note the awkwardness in one sentence.",
      "List three screens in an app you know and label REST vs GQL.",
    ],
    interview: [
      { q: "When do you choose GraphQL over Express REST?", a: "When clients need varied shapes and REST causes fan-out or over-fetch — e.g. a rich dashboard. I keep REST for simple CRUD and uploads. GraphQL doesn’t remove authz or database cost." },
    ],
    resources: [
      { label: "GraphQL.org — Queries", href: "https://graphql.org/learn/queries/" },
      { label: "GraphQL.org — Thinking in Graphs", href: "https://graphql.org/learn/thinking-in-graphs/" },
    ],
  },
  {
    id: "gql-2", track: "graphql", day: 0, minutes: 50,
    title: "Schema & types (vs Mongoose / TS)",
    scenario: "Your Mongoose \`User\` schema and TypeScript interfaces disagree. Product wants a single contract for web and mobile.",
    intro: `A GraphQL **schema** is the contract — closer to shared TypeScript types + OpenAPI than to a Mongo collection.

| MERN idea | GraphQL |
| --- | --- |
| Mongoose schema paths | Object types + fields |
| TS interface for API DTO | GraphQL type (SDL or code-first) |
| Refs / ObjectId | Explicit fields + resolvers (not magic populate) |
| required: true | Non-null \`!\` |

SDL example:

\`\`\`graphql
type User {
  id: ID!
  email: String!
  orders: [Order!]!
}
\`\`\`

Nullability is part of the API. Don’t mirror every DB column — expose what clients may ask for.`,
    goals: [
      "Read SDL types and non-null markers",
      "Separate DB models from GraphQL types",
      "Map Mongoose/TS fields onto a small schema",
    ],
    pitfalls: [
      "Exposing internal fields because the ORM has them",
      "Using nullable everywhere “to be safe”",
      "One schema file that is also the migration",
    ],
    code: [
      {
        label: "schema.graphql",
        lang: "ts",
        code: `# SDL sketch — compare to a Mongoose User + Order
type User {
  id: ID!
  email: String!
  orders: [Order!]!
}

type Order {
  id: ID!
  total: Float!
}

type Query {
  user(id: ID!): User
}
`,
      },
    ],
    quiz: [
      { q: "String! means…", options: ["Optional string", "Non-null string", "Mongo ObjectId", "JWT"], answer: 1, why: "Non-null in GraphQL." },
      { q: "GraphQL type vs Mongoose model…", options: ["Always identical", "API contract vs storage — keep them separate", "Must share one file", "Replaces Postgres"], answer: 1, why: "Bounded context." },
      { q: "orders on User is…", options: ["Automatic SQL JOIN forever", "A field clients can request; you resolve it", "Only CSS", "Forbidden"], answer: 1, why: "Resolved explicitly." },
    ],
    practice: [
      "Write SDL for User and Order from a Mongoose sketch you know.",
      "Mark two ORM fields you would NOT expose.",
      "Change one field to non-null and say which client breaks if nulls exist.",
    ],
    interview: [
      { q: "How is a GraphQL schema different from a Mongoose schema?", a: "Mongoose describes storage and validation in Mongo. GraphQL describes the API contract for clients — types, nullability, and relationships you choose to expose. I don’t auto-publish every document field." },
    ],
    resources: [
      { label: "Schemas and types", href: "https://graphql.org/learn/schema/" },
      { label: "Nullability", href: "https://graphql.org/learn/thinking-in-graphs/#designing-the-type-system" },
    ],
  },
  {
    id: "gql-3", track: "graphql", day: 0, minutes: 50,
    title: "Resolvers as controllers",
    scenario: "In Express you had \`ordersController.list\`. In GraphQL, teammates dump a giant root resolver that returns the whole universe.",
    intro: `Each field can have a **resolver**. Root \`Query.user\` is like \`GET /users/:id\`. \`User.orders\` is like a nested handler that receives the parent user.

\`\`\`
Query.user(id) → User
User.orders(parent) → [Order]
\`\`\`

Default resolvers read \`parent[fieldName]\` for scalars — like returning a DTO property. Custom resolvers fetch or compute.

Fat root resolvers are the Express “god controller” anti-pattern. Prefer field resolvers you can reuse and test.`,
    goals: [
      "Walk root vs field resolvers on a nested query",
      "Treat parent as the previous resolver’s return value",
      "Refuse one-blob root resolvers for nested graphs",
    ],
    pitfalls: [
      "Duplicating authz only on the root",
      "Returning different shapes than the schema promises",
      "Blocking I/O without batching (see next lesson)",
    ],
    sim: graphqlResolverGym,
    code: [
      {
        label: "resolvers.ts",
        lang: "ts",
        code: `// Sketch — Express handlers split per field
const resolvers = {
  Query: {
    user: (_: unknown, { id }: { id: string }) => db.userById(id),
  },
  User: {
    orders: (parent: { id: string }) => db.ordersByUserId(parent.id),
  },
};
`,
      },
    ],
    quiz: [
      { q: "User.orders resolver’s parent is…", options: ["The HTTP request only", "The User object from Query.user", "Always null", "The JWT secret"], answer: 1, why: "Parent chain." },
      { q: "Cramming user+orders into Query.user only…", options: ["Best practice always", "Like a fat controller — brittle reuse", "Required by GraphQL", "Fixes auth"], answer: 1, why: "Turn on “Cram everything into root resolver” in the gym." },
      { q: "Scalar field with no custom resolver…", options: ["Errors always", "Often uses default parent[field]", "Deletes the row", "Runs VACUUM"], answer: 1, why: "Default resolvers." },
    ],
    practice: [
      "Run both presets (flat and nested query); write the order the resolvers run in.",
      "Turn on “Cram everything into root resolver”; note what reuse you lose.",
      "Sketch resolvers for \`Order.items\`.",
    ],
    interview: [
      { q: "How do GraphQL resolvers compare to Express controllers?", a: "Root resolvers are like route handlers; field resolvers are smaller handlers chained by parent. I keep them focused and enforce authz on sensitive fields — not only on the root query." },
    ],
    resources: [
      { label: "Execution / resolvers", href: "https://graphql.org/learn/execution/" },
      { label: "Serving over HTTP", href: "https://graphql.org/learn/serving-over-http/" },
    ],
  },
  {
    id: "gql-4", track: "graphql", day: 0, minutes: 55,
    title: "N+1 & DataLoader (vs populate)",
    scenario: "\`users { orders { id } }\` for 20 users fires 21 Mongo/SQL queries. In MERN, \`populate\` sometimes hid the cost — until it didn’t.",
    intro: `Nested field resolvers that hit the DB **per parent** create **N+1** queries. GraphQL makes this obvious; Mongo \`populate\` / careless loops have the same bug.

**DataLoader** (and SQL \`WHERE user_id IN (...)\`, or join strategies) batches loads in one tick:

- Without loader: 1 + N queries
- With loader: ~2 queries (users + batched orders)

Measure. Don’t assume GraphQL is “one query” at the database.`,
    goals: [
      "Detect N+1 from a nested resolver pattern",
      "Explain DataLoader batching in one minute",
      "Relate the footgun to Mongo find-in-a-loop / populate surprises",
    ],
    pitfalls: [
      "One loader instance shared across requests (auth leak)",
      "Batching without authz filters",
      "Caching forever inside DataLoader across mutations",
    ],
    sim: graphqlN1Gym,
    quiz: [
      { q: "20 users, orders resolver hits DB each time → queries ≈", options: ["1", "2", "21", "0"], answer: 2, why: "Turn on “No DataLoader” in the gym." },
      { q: "DataLoader’s main job…", options: ["Replace JWT", "Batch/cache loads in a single tick per request", "Vacuum tables", "Compile TypeScript"], answer: 1, why: "Batching." },
      { q: "Mongo populate vs GraphQL N+1…", options: ["Unrelated", "Same class of cost — hidden vs obvious", "Only CSS", "Only happens on REST"], answer: 1, why: "Honest MERN bridge." },
    ],
    practice: [
      "Run the 20-users preset with and without “No DataLoader”; record how many database trips each makes.",
      "Write where you’d construct DataLoader (per request context).",
      "Name one authz filter that must apply inside the batch query.",
    ],
    interview: [
      { q: "How do you prevent GraphQL N+1?", a: "Field resolvers that load children must batch — DataLoader or an IN/join query scoped per request. I treat it like the Mongo find-in-a-loop footgun: GraphQL just makes the pattern louder." },
    ],
    resources: [
      { label: "GraphQL DataLoader", href: "https://github.com/graphql/dataloader" },
      { label: "N+1 in GraphQL", href: "https://www.apollographql.com/blog/graphql/performance/solving-the-n-1-problem/" },
    ],
  },
  {
    id: "gql-5", track: "graphql", day: 0, minutes: 55,
    title: "FastAPI + Strawberry (or Apollo)",
    scenario: "You chose FastAPI for agents. The React app still wants a typed graph for the dashboard BFF.",
    intro: `Two common homes for GraphQL on this path:

| Stack | When |
| --- | --- |
| **Strawberry + FastAPI** | Python already owns HTTP/agents — code-first types |
| **Apollo Server (Node)** | BFF stays in the MERN repo beside React |

Same schema rules either way. Mount GraphQL beside REST; don’t force uploads through GQL. Auth: pass the same JWT into resolver context (like Express \`req.user\`).

Minimal Strawberry sketch below — pair with FastAPI lessons for Depends/auth.`,
    goals: [
      "Place GraphQL next to FastAPI without abandoning REST",
      "Pass auth context into resolvers",
      "Pick Strawberry vs Apollo from team language constraints",
    ],
    pitfalls: [
      "Two conflicting auth systems on one origin",
      "Exposing agent-internal tools as public GraphQL mutations",
      "Skipping DataLoader because “Python is fine”",
    ],
    code: [
      {
        label: "strawberry_app.py",
        lang: "python",
        code: `import strawberry
from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter

@strawberry.type
class User:
    id: strawberry.ID
    email: str

@strawberry.type
class Query:
    @strawberry.field
    def user(self, id: strawberry.ID) -> User:
        return User(id=id, email="a@b.com")

schema = strawberry.Schema(query=Query)
app = FastAPI()
app.include_router(GraphQLRouter(schema), prefix="/graphql")

# Apollo in Node is fine if the BFF stays MERN — same schema ideas.
`,
      },
    ],
    quiz: [
      { q: "Strawberry on FastAPI is strongest when…", options: ["You refuse Python", "HTTP/agents are already Python", "You only use Mongo", "You need CSS"], answer: 1, why: "One language." },
      { q: "JWT for GraphQL should live in…", options: ["The SDL file", "Request/resolver context (like req.user)", "Arena Elo", "EXPLAIN"], answer: 1, why: "Context propagation." },
      { q: "Keep REST for uploads while GraphQL serves the dashboard?", options: ["Invalid", "Valid hybrid", "Forbidden by GraphQL.org", "Only with Mongo"], answer: 1, why: "Hybrid is normal." },
    ],
    practice: [
      "Sketch /graphql beside an existing /orders REST route.",
      "Write how you’d put user id into Strawberry context from a bearer token.",
      "Decide Strawberry vs Apollo for your team in two sentences.",
    ],
    interview: [
      { q: "How would you add GraphQL to a FastAPI + React stack?", a: "Mount Strawberry (or similar) at /graphql, reuse JWT auth in context, keep REST for simple CRUD/uploads, and batch DB loads. If the BFF must stay Node, Apollo beside React is fine — schema discipline matters more than the runtime language." },
    ],
    resources: [
      { label: "Strawberry GraphQL", href: "https://strawberry.rocks/" },
      { label: "Strawberry FastAPI", href: "https://strawberry.rocks/docs/integrations/fastapi" },
      { label: "Apollo Server", href: "https://www.apollographql.com/docs/apollo-server" },
    ],
  },
];
