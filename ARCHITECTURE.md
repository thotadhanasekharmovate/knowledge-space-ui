# KnowledgeAI — Data Platform UI
## Architecture & Feature Reference

---

## 1. What Is This?

**KnowledgeAI** is a production-grade, single-page AI Data Platform UI — built entirely in vanilla HTML + CSS + JavaScript with zero framework dependencies and zero build tools. It runs by opening `index.html` directly in a browser.

It is the front-end shell for an AI data platform where teams can:
- Connect data sources (SQL databases, cloud storage, vector stores, REST APIs)
- Organize that data as "Knowledge Sources" for AI agents
- Ingest raw files (CSV/Excel → SQL tables, PDFs/Docs → RAG indexes)
- Configure and deploy AI agents that use the knowledge
- Chat with those agents in a real-time conversation interface
- Manage workspace settings, team members, models, and API keys

---

## 2. File Structure

```
Knowledge Space UI/
├── index.html        # 355 lines  — SPA shell, all view scaffolding, modals
├── styles.css        # 3,229 lines — full design system + all component CSS
├── script.js         # 4,912 lines — all application state, rendering, logic
├── agents.js         # Standalone agent grid prototype (earlier iteration)
├── agents.css        # Styling for the standalone agent grid prototype
└── agents.html       # Standalone agents page prototype
```

**The canonical production app is `index.html` + `styles.css` + `script.js`.** The `agents.*` files are earlier-iteration prototypes that are separate.

---

## 3. Technical Architecture

### Stack
| Layer | Choice | Reason |
|---|---|---|
| Markup | Vanilla HTML5 | No build step, no framework overhead |
| Styling | Vanilla CSS (custom properties) | Full design system in CSS vars, no pre-processor needed |
| Logic | Vanilla JS (`'use strict'`, no modules) | Zero dependencies, runs directly in browser |
| Fonts | Google Fonts (Inter) | Only external dependency — CDN |

### Design Patterns

**Single-Page Application (SPA)**
All views exist in the DOM simultaneously, toggled via `.hidden` / `.active` CSS classes. `switchView(viewId)` handles navigation.

**Single State Object**
All application state lives in one `const state = { ... }` object. UI is re-rendered from state on every change — no two-way data binding, just explicit `renderX()` calls.

**innerHTML Rendering**
Views render by setting `element.innerHTML = renderFunction()` — functions return HTML strings. This is intentionally simple and avoids virtual DOM complexity.

**Wizard Overlay Pattern**
Multi-step wizards use `position: absolute; inset: 0` overlays within `#view-knowledge` (which is `position: relative`), stacking above sub-navigation without affecting the rest of the layout.

**Mock Async Pipeline**
All "AI processing" is simulated with `setTimeout` chains that update state and re-render step containers, giving the user a realistic loading experience.

---

## 4. Application State Shape

```js
state = {
  currentView: 'connectors',          // Active top-level view

  // Connector creation wizard
  wizard: {
    active, currentStep (1-3),
    selectedType, selectedProvider,
    formData, testStatus, testMessage, testTimestamp
  },

  // Connectors list
  connectors: [ ...ConnectorObjects ],
  nextId: 4,

  // Knowledge module
  knowledge: {
    sources: [ ...KnowledgeSourceObjects ],
    nextKsId: 4,
    activeSubview: 'overview',         // overview | sources | tables | documents | indexes
    wizard: {
      active, currentStep (1-4),
      formData: { name, description },
      selectedConnector, selectedObjects: []
    },
    detailSourceId: null
  },

  // Direct ingestion flows
  ingest: {
    table: {
      active, currentStep (1-3), file, fileName, fileSize,
      detectedRows, detectedColumns, sampleData, schema,
      formData: { tableName, database, mode },
      pipelineStatus: 'idle | uploading | analyzing | inferring | ready'
    },
    rag: {
      active, currentStep (1-3), files: [],
      formData: { folderName, indexName, embeddingModel, chunkSize,
                  chunkOverlap, syncSchedule, metadataExtraction, autoSummarize },
      estimatedChunks, pipelineStatus: 'idle | uploading | reading | extracting | ready'
    }
  }
}
```

---

## 5. Module Breakdown

### 5.1 Sidebar + Navigation
- Collapsible sidebar with icon + label nav items
- Active state tracking via `data-view` attributes
- Nav badges showing live counts (connectors, knowledge sources, agents)
- User avatar / identity footer

### 5.2 Connectors Module
**Entry:** Sidebar → Connectors (default view)

**Features:**
- Live stats row (total, connected, failed, untested)
- Connectors table with name, type, provider, status badge, last tested, actions
- Status badges: `connected` (green), `failed` (red), `untested` (grey)
- Inline delete with confirmation
- Test connection simulation with spinner → success/fail result

**3-Step Wizard (`#view-wizard`):**
1. **Select Type** — SQL / File Storage / Vector Database / REST API (card grid)
2. **Select Provider** — provider logo cards (PostgreSQL, MySQL, S3, Qdrant, etc.) filtered by type
3. **Configure & Save** — dynamic form fields per provider (host, port, credentials, etc.) + Test Connection simulation

**Mock Providers (19 total):**
SQL: PostgreSQL, MySQL, SQL Server, Oracle, Azure SQL, Databricks
Storage: Amazon S3, Azure Blob, GCS, ADLS Gen2, SMB FileShare, SharePoint
Vector: pgvector, Qdrant, Milvus, FAISS, Weaviate, Chroma, Azure AI Search
REST: Generic REST, OpenAPI, Swagger

### 5.3 Knowledge Module
**Entry:** Sidebar → Knowledge

**Sub-navigation (5 tabs):**
- **Overview** — stats cards (sources, tables, documents, indexes, agents) + AI insight banner + knowledge source cards grid
- **Sources** — full table of all knowledge sources with status, sync time, item counts, actions
- **Tables** — manager view for all indexed SQL tables
- **Documents** — manager view for all document folders
- **Indexes** — manager view for all vector indexes

**Knowledge Source Card:**
Shows connector type icon, name, connector name, status badge, item count, indexed count, last synced, assigned agent pills. Clickable → Source Detail page.

**Source Detail Page (sub-view, not a separate page):**
- Back navigation, edit / delete / agent assign actions
- Metadata header (connector, status, sync schedule, last synced)
- Objects table (tables/folders/collections with row counts, schema, status)
- Schema expansion per object
- Assigned Agents section with manage button

**4-Step Knowledge Source Wizard (`#knowledge-wizard` overlay):**
1. **Name & Description** — name the knowledge source
2. **Select Connector** — choose from existing connectors (SQL/Storage/Vector/REST)
3. **Choose Objects** — multi-select tables, folders, collections from that connector
4. **Review & Create** — summary + create action

**Agent Assignment Modal:**
Assign / remove any of the 5 mock agents from a knowledge source. Live toggle updates the card's agent pills.

### 5.4 Direct Ingestion Flows (File Upload)

**Entry:** "Create Knowledge Source" button or dashed "Add" card → **Quick Add Modal**

**Quick Add Modal** — routes to one of three paths:
1. Connect Data Source → existing 4-step Knowledge Wizard
2. Upload Data File → Table Ingestion Wizard
3. Upload Documents → RAG Ingestion Wizard

---

#### Wizard A: Excel/CSV → Structured Table (`#ingest-table-wizard`)

**Step 1 — Upload File:**
- Drag-and-drop zone with `dragover` highlight
- Accepts: `.csv`, `.xlsx`, `.xls`, `.tsv`
- Click-to-browse via hidden `<input type="file">`
- On file drop/select: 3-phase mock analysis pipeline
  - Phase 1: Reading file (700ms)
  - Phase 2: Analyzing structure (1100ms)
  - Phase 3: Inferring column types (700ms)
- After pipeline: shows file card + 5-row data preview table
- Schema inference via filename keyword matching:
  - `sale/order/revenue` → Sales schema (8 cols)
  - `employee/staff/hr/people` → Employee schema (7 cols)
  - `product/inventory/catalog` → Product schema (6 cols)
  - Default → Generic schema (7 cols)

**Step 2 — Configure Schema:**
Two-column layout: form panel (left) + sticky AI assistant panel (right)

*Form panel:*
- Table Name (auto-populated from filename, editable)
- Target Database (dropdown: analytics, production, staging, data_warehouse, ai_knowledge)
- Create Mode (radio: create new / replace / append)
- Schema Editor Table — inline editable per column:
  - Include toggle (checkbox)
  - Column name (text input, transparent until hover/focus)
  - Data type (select: TEXT / INTEGER / FLOAT / DATE / DATETIME / BOOLEAN)
  - Nullable toggle
  - AI Description (text input)
  - Synonyms (text input — teaches AI "revenue" = "total_amount")

*AI panel:*
Explains what each schema field is for, suggests best practices.

**Step 3 — Review & Create:**
- Summary cards: Table Config + Data Summary
- Info banner describing what will be created
- Create button → 1.5s loading spinner → inline success state
- Success state shows: column count, row count, database, with "View in Tables" / "Try AI Query" CTAs

---

#### Wizard B: Documents → RAG Index (`#ingest-rag-wizard`)

**Step 1 — Upload Documents:**
- Multi-file drag-and-drop zone
- Accepts: `.pdf`, `.docx`, `.doc`, `.txt`, `.md`
- Click-to-browse via hidden `<input type="file" multiple>`
- 3-phase mock processing pipeline:
  - Phase 1: Reading files
  - Phase 2: Extracting text content
  - Phase 3: Chunking & generating embeddings
- After pipeline: file chip list (name, size, remove × button) + estimated chunk count
- Add more files: merges with existing list, recalculates estimate

**Chunk Estimation Formula:**
```
estimatedChunks = fileCount × 40 × (512 / chunkSize) × 1.2
```

**Step 2 — Configure Index:**
Two-column layout: form panel (left) + sticky AI assistant panel (right)

*Form panel:*
- Index Name (required)
- Folder / Collection Name
- Embedding Model (dropdown):
  - `text-embedding-3-small` — OpenAI, 1536d, fast/efficient
  - `text-embedding-3-large` — OpenAI, 3072d, high accuracy
  - `embed-english-v3.0` — Cohere, 1024d, multilingual
  - `BGE Large EN` — Open source, 1024d, self-hosted
- Chunk Size (number input, 128–2048 tokens, step 64)
- Chunk Overlap (number input, 0–256 tokens, step 16)
- Sync Schedule (manual / daily / weekly)
- Extract metadata toggle
- Auto-summarize toggle

*AI panel:*
Recommends chunk size for use case, explains embedding model tradeoffs, shows live estimated chunk count that updates as chunk size changes.

**Step 3 — Review & Create:**
- Summary cards: Index Config + Documents Summary (file count, total size, chunk size, estimated chunks)
- Info banner with full creation summary
- Create button → 1.5s loading → inline success state
- Success shows: documents count, chunk count, embedding dimensions, with "View in Indexes" / "Try Semantic Search" CTAs

---

### 5.5 Agents Module
**Entry:** Sidebar → Agents

**Features:**
- Live stats row (total agents, healthy, errors)
- Agent cards grid (2–3 columns responsive)
- Each card shows: avatar (color-coded initial), name, description, model badge, source count, tool count, publish date, status dot, action buttons (Chat / Settings / Delete)
- Agent Detail Panel — slides in from right side (backdrop overlay), shows full config: system prompt, knowledge sources, tools list, model settings, conversation history preview
- Create Agent Modal — form for name, description, model selection, knowledge source assignment, tool toggles
- Search / filter by name or description
- Delete with confirmation modal

**Mock Agents (9):**
Code Reviewer, Customer Support Bot, Data Analyst, Onboarding Assistant, Release Notes Writer, Security Scanner, Meeting Summarizer, Docs Generator, Incident Responder

### 5.6 Chat Module
**Entry:** Sidebar → Chat

**Layout:** Two-panel split — sidebar (left) + conversation (right)

**Sidebar:**
- Agent selector dropdown (choose which agent to chat with)
- New Chat button
- Conversation history list (click to switch conversations)

**Conversation Panel:**
- Message thread: user messages (right-aligned, blue) + AI responses (left-aligned, white card)
- AI response includes: agent name header, message body, source citations (collapsible), timestamp
- Auto-resize textarea input
- `Enter` to send, `Shift+Enter` for newline
- Simulated AI response with typing delay (mock streaming)
- Empty state when no agent selected or new chat started

### 5.7 Settings Module
**Entry:** Sidebar → Settings

**4 Tabs:**

**General:**
- Workspace name, display language, timezone
- Date format preference
- Save changes button

**Team:**
- Team members table (name, email, role, status, last active)
- Role badges (Admin, Editor, Viewer)
- Invite member button
- Remove member with confirmation

**API Keys:**
- Keys table (name, prefix, created, last used, actions)
- Create API Key modal — name, expiry, permission scope (read / read+write / admin)
- Reveals key once on creation with copy button
- Revoke key with confirmation

**Models:**
- Available LLM models list (GPT-4o, GPT-4o mini, Claude Sonnet, Claude Haiku, Gemini Pro)
- Toggle enable/disable per model
- Set default model for new agents
- API provider configuration per model

---

## 6. CSS Design System

### Custom Properties
```css
--color-primary: #2563eb        /* Blue — primary actions */
--color-primary-light: #eff6ff  /* Light blue — backgrounds */
--color-success: #16a34a        /* Green — connected, indexed */
--color-success-light: #f0fdf4
--color-error: #dc2626          /* Red — failed, errors */
--color-warning: #d97706        /* Amber — pending, warnings */
--color-text: #0f172a           /* Near-black — primary text */
--color-text-muted: #64748b     /* Grey — secondary text */
--color-border: #e2e8f0         /* Light border */
--color-border-focus: #93c5fd   /* Focus ring color */
--color-surface: #f8fafc        /* Page background */
--color-surface-hover: #f1f5f9  /* Hover state background */

--radius-sm: 4px
--radius-md: 6px
--radius-lg: 8px
--radius-xl: 12px

--shadow-sm: 0 1px 3px rgba(0,0,0,0.08)
--shadow-md: 0 4px 12px rgba(0,0,0,0.1)
--shadow-lg: 0 8px 32px rgba(0,0,0,0.12)

--transition: 0.15s ease
```

### Key Component Classes
| Class | Purpose |
|---|---|
| `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger` | Button variants |
| `.form-input`, `.form-label`, `.form-group`, `.form-hint`, `.form-error` | Form elements |
| `.badge`, `.badge-connected`, `.badge-failed`, `.badge-untested`, `.badge-active` | Status badges |
| `.modal-overlay`, `.modal`, `.modal-lg`, `.modal-header`, `.modal-body`, `.modal-footer` | Modal system |
| `.knowledge-wizard-overlay` | Full-screen overlay within knowledge view |
| `.progress-step`, `.progress-step-node`, `.progress-connector` | Wizard progress bar |
| `.wizard-topbar`, `.wizard-content`, `.wizard-step` | Wizard layout |
| `.dropzone`, `.dropzone.dragover` | File drag-and-drop |
| `.pipeline-step.pending/.active/.done` | Upload pipeline animation |
| `.ingestion-layout`, `.ingestion-ai-panel` | Two-column ingestion layout |
| `.schema-table`, `.schema-cell-input`, `.schema-type-select` | Schema editor |
| `.success-state`, `.success-checkmark`, `.success-stats` | Post-create success screen |
| `.ks-card`, `.ks-card-header`, `.ks-agent-pill` | Knowledge source cards |
| `.ksub-tab`, `.ksub-view` | Knowledge sub-navigation |
| `.toast`, `.toast-container` | Toast notifications |

### Animations
- `fadeInUp` — views and cards entering
- `slideInRight` / `slideInLeft` — wizard step transitions
- `spin` — loading spinners on async operations

---

## 7. Key Functions Reference

### Navigation
| Function | Description |
|---|---|
| `switchView(viewId)` | Switches top-level view, triggers sub-render |
| `switchKnowledgeSubview(id)` | Switches knowledge sub-tab |

### Connectors
| Function | Description |
|---|---|
| `openWizard()` / `closeWizard()` | Connector creation wizard |
| `renderStep1/2/3()` | Render each wizard step |
| `goToStep(n, dir)` | Navigate wizard with validation |
| `simulateTestConnection()` | Mock async connection test |
| `createConnector()` | Commit new connector to state |
| `renderConnectorsList()` | Re-render connectors table |

### Knowledge
| Function | Description |
|---|---|
| `openQuickAdd()` / `closeQuickAdd()` | Quick Add choice modal |
| `openKnowledgeWizard()` / `closeKnowledgeWizard()` | 4-step KS wizard |
| `renderKnowledgeOverview()` | Overview sub-view |
| `openSourceDetail(id)` | Source detail page |
| `openAgentAssign(sourceId)` | Agent assignment modal |
| `createKnowledgeSource()` | Commit new KS to state |

### Table Ingestion
| Function | Description |
|---|---|
| `openTableIngestWizard()` | Start table upload flow |
| `handleTableFileSelect(file)` | Accept dropped/selected file |
| `simulateTableAnalysis()` | 3-phase mock pipeline |
| `generateMockSchema(fileName)` | Keyword-based schema inference |
| `generateMockPreview(schema)` | 5-row sample data |
| `renderSchemaEditor(schema)` | Inline editable schema table |
| `updateSchemaField(idx, field, val)` | Update schema in state |
| `createTableFromFile()` | Commit table to knowledge sources |

### RAG Ingestion
| Function | Description |
|---|---|
| `openRagIngestWizard()` | Start document upload flow |
| `handleRagFilesSelect(files)` | Accept dropped/selected files |
| `simulateRagProcessing()` | 3-phase mock pipeline |
| `estimateChunks(count, size)` | `count × 40 × (512/size) × 1.2` |
| `removeRagFile(idx)` | Remove file from selection |
| `addMoreRagFiles()` | Append more files to selection |
| `createRagIndex()` | Commit index to knowledge sources |

### Utilities
| Function | Description |
|---|---|
| `showToast(message, type)` | info / success / warning / error toast |
| `escapeHtml(str)` | XSS-safe HTML escaping |
| `formatBytes(bytes)` | Human-readable file size |
| `capitalize(str)` | Capitalize first letter |

---

## 8. Data Models

### Connector Object
```js
{
  id: Number,
  name: String,
  description: String,
  connector_type: 'sql' | 'storage' | 'vector' | 'rest',
  provider: String,                  // 'postgresql', 's3', 'qdrant', etc.
  connection_config: { ...fields },  // provider-specific
  status: 'connected' | 'failed' | 'untested',
  status_msg: String,
  created_at: String,                // ISO date
  last_tested: String                // human-readable "2 hours ago"
}
```

### Knowledge Source Object
```js
{
  id: Number,
  name: String,
  description: String,
  connector_name: String,
  connector_type: 'sql' | 'storage' | 'vector',
  status: 'active' | 'syncing' | 'error',
  last_synced: String,
  agents: [ agentName, ... ],
  items: [
    {
      id: Number,
      name: String,
      object_type: 'table' | 'folder' | 'collection' | 'index',
      status: 'indexed' | 'pending' | 'error',
      row_count: Number,             // for tables
      size: Number,                  // bytes, for documents/indexes
      schema: [ { name, type, nullable } ]  // for tables
    }
  ]
}
```

### Schema Column Object
```js
{
  name: String,          // Column name
  type: 'TEXT' | 'INTEGER' | 'FLOAT' | 'DATE' | 'DATETIME' | 'BOOLEAN',
  nullable: Boolean,
  description: String,   // AI-generated human description
  synonyms: String,      // Alternate names for AI semantic matching
  include: Boolean       // Whether to expose to AI agents
}
```

### Agent Object
```js
{
  id: String,            // 'ag_001'
  name: String,
  description: String,
  model: String,         // 'gpt-4o', 'gpt-4o-mini', etc.
  sources: Number,       // count of connected knowledge sources
  tools: Number,         // count of enabled tools
  avatar: { type: 'initial', value: String, color: String },
  status: 'healthy' | 'error',
  publishedAt: String    // ISO date
}
```

---

## 9. Mock / Seed Data

| Dataset | Count | Description |
|---|---|---|
| `INITIAL_CONNECTORS` | 3 | PostgreSQL (connected), S3 (failed), Qdrant (untested) |
| `INITIAL_KNOWLEDGE_SOURCES` | 3 | Sales DB, HR Documents, Product Catalog |
| `MOCK_AGENTS` | 5 | Sales Assistant, Analytics Bot, HR Bot, Recruiting AI, Support Agent |
| `AGENTS` (agents.js) | 9 | Full agent objects with model, sources, tools, status |
| `PROVIDERS` | 19 | Grouped by connector type with name, tagline, color |
| `MOCK_SCHEMAS` | 4 | sales (8 cols), employee (7 cols), product (6 cols), default (7 cols) |
| `EMBEDDING_MODELS` | 4 | OpenAI small/large, Cohere, BGE |
| `MOCK_DATABASES` | 5 | analytics, production, staging, data_warehouse, ai_knowledge |

---

## 10. UX Principles Applied

1. **Progressive disclosure** — complex configuration revealed step by step in wizards
2. **AI co-pilot panels** — sticky right-side panels in config steps explain what each setting does and why
3. **Optimistic UI** — mock pipelines give immediate feedback during "AI processing"
4. **Inline editing** — schema editor cells are transparent until hovered, making the table scannable but editable
5. **Contextual success** — success screens show exactly what was created with direct CTAs to next actions
6. **Zero dead-ends** — every flow has cancel, back, and success paths
7. **Consistent design tokens** — all spacing, color, and radius come from CSS custom properties

---

## 11. Remaining Prototype Areas

The following views exist in HTML but have placeholder or partial implementations:
- **Agents** — detail panel and create modal wired in `script.js` (extends `agents.js` prototype)
- **Chat** — conversation rendering and mock streaming responses in `script.js`
- **Settings** — General/Team/API Keys/Models tabs in `script.js`

These are functional mock UIs — they render correctly and handle interactions, but don't persist to a real backend.

---

*Generated 2026-03-27 · KnowledgeAI v0.4 · 8,496 lines total across 3 files*
