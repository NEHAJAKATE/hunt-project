# Brain Hunt

**A visual codebase-exploration prototype built with Next.js.**

Brain Hunt presents a project as a browsable map: projects contain modules, modules contain files, and file-to-file links form a dependency graph. Its interface is designed to help a person understand a codebase without first needing to know its internal implementation.

> **Important status note:** This repository is currently a working product prototype, not a complete hosted code-intelligence service. It has real project-file import and lightweight dependency analysis for imported files, plus server-side email-code and OAuth sign-in routes. Many dashboards, scores, risk explanations, sync indicators, and AI/MCP controls are sample data or demonstrations. They must not be presented as live analysis, a security audit, or a functioning AI/MCP integration.

This guide explains the product in plain language first, then documents the interface, implementation, setup, data handling, and current limitations in technical detail.

---

## Contents

- [Project at a glance](#project-at-a-glance)
- [Current implementation status](#current-implementation-status)
- [Plain-language tour](#plain-language-tour)
- [Every screen and control](#every-screen-and-control)
- [How project import and analysis work](#how-project-import-and-analysis-work)
- [Authentication and account status](#authentication-and-account-status)
- [Technical architecture](#technical-architecture)
- [Routes and API endpoints](#routes-and-api-endpoints)
- [Run the project locally](#run-the-project-locally)
- [Environment configuration](#environment-configuration)
- [Data, privacy, and security notes](#data-privacy-and-security-notes)
- [Known limitations and next steps](#known-limitations-and-next-steps)

---

## Project at a glance

| Item | Current project |
|---|---|
| Product name | Brain Hunt |
| Purpose | Explore imported project files and their detected relationships through a visual workspace |
| Application type | Browser-based web application |
| Framework | Next.js 16 App Router |
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Icons | Lucide React |
| State | React Context plus browser `localStorage` for selected application state |
| Sample theme | Purple/lavender dark interface, with a light theme option |
| Package manager | npm (a `package-lock.json` is present) |
| Main scripts | `npm run dev`, `npm run build`, `npm run start`, `npm run lint` |
| Repository requested for publishing | [github.com/NEHAJAKATE/hunt-project](https://github.com/NEHAJAKATE/hunt-project) |

### What a visitor can see

The app combines a landing/sign-in experience with a project workspace. In the workspace, a user can select or import a project, inspect its module and file list, see locally inferred file links, and explore those links in a movable SVG graph. Supporting pages show overview cards, sample insights, source-control demonstrations, local activity notes, a member profile, and settings.

### What “brain” means here

In the interface, a **brain** is the stored project description used by the UI: project metadata, a set of modules, file names and paths, importance estimates, and detected connections. It is not currently a continuously running background index, an AST database, or a cloud-synchronized repository clone.

---

## Current implementation status

This section separates functional behavior from presentation/demo behavior so a presentation does not accidentally overstate what the software currently does.

### Working in this codebase

- Responsive Next.js application and page navigation.
- Public landing, sign-in, sign-up, and forgot-password information screens.
- Local demo sign-in in development mode.
- Email verification-code authentication routes using Resend when correctly configured.
- GitHub and Google OAuth redirect/callback routes when provider credentials are configured.
- Signed, HTTP-only browser session cookie handling.
- Project state, user display state, and theme state managed by React Context.
- Browser-based selection and reading of supported local project files.
- Import of public GitHub repositories through GitHub’s public API and raw file URLs.
- Basic import filtering, file-count/size limits, module grouping, and import/reference matching.
- Project/file/module lists and a generated SVG dependency constellation for a selected project.
- Search/filtering, selection, zoom, pan, drag-to-position, motion toggle, inspector, and reset controls in Deep View.
- Export of the currently held project metadata as a JSON download.
- ESLint and Next.js production-build scripts.

### Demonstration, seeded, or incomplete behavior

- The two initial projects and the standalone graph used by Insights are seeded examples in `src/lib/mockData.ts`; they are not results from scanning this checked-out repository.
- Dashboard totals and many project labels/scores are sample values. Some displayed counts reflect the seeded data, not a live background service.
- The project “importance” number for imported files is a simple import-count heuristic, not a validated risk or quality score.
- Insights’ cascade result is a fixed example response shown after a short delay.
- Source Control’s merge result and co-change examples are hard-coded; no Git history is read and no merge is run.
- Sync pipeline states are project metadata/demo labels; there is no cloud brain service or automatic sync worker in this repository.
- AI provider fields and the AI drawer are informational UI. The Gemini key is not validated or used to make model calls.
- The MCP configuration snippets are examples only. This repository does not include an MCP server, listener, GraphQL endpoint, or REST brain API.
- Linking a source folder in the workbench records the entered path only. It does not grant browser access to that folder or start a watcher.
- The Settings page’s MCP port, transport selector, cache directory, and “Clear Cache” control do not configure or clear a real MCP/cache service.
- Profile plan, member number, storage quotas, and bridge entitlements are seeded display values, not billing/account records.
- Activity items are client-side UI notes and are not an audit log, append-only record, or cryptographically signed evidence.
- There is no account database, project ownership model, team sharing, or per-user project isolation.

**Presentation rule of thumb:** describe visual metrics as examples unless they are plainly derived from a project imported during that browser session. For imported projects, describe the file map as a lightweight import analysis, not a full AST/compiler analysis.

---

## Plain-language tour

1. **Start on the welcome screen.** It introduces the Brain Hunt brand, gives access to sign-in/sign-up, and displays a moving feature-card backdrop.
2. **Enter the workspace.** For a local walkthrough, use **Continue with local demo** while running the development server. This creates a temporary demo session; it does not verify a real identity.
3. **Choose a project.** The Projects panel contains seeded examples and offers import from a local folder or a public GitHub repository.
4. **Open the project overview.** The overview shows the project’s name, its imported module/file summary, illustrative sync cards, and expandable sections.
5. **Open Blueprint.** Browse modules, choose a file, inspect detected outgoing imports, and view a simple generated explanation.
6. **Open Deep View.** Explore a 2D interactive graph of the files and links represented in the project’s current Blueprint.
7. **Use the other navigation screens.** Dashboard, Explorer, Insights, Source, Activity, Profile, and Settings provide complementary views; each screen’s live/demo boundary is documented below.

---

## Every screen and control

The mobile navigation is presented as a bottom bar. On wider layouts it remains the primary navigation control. A project count badge appears beside **Projects**.

### Landing and sign-in screens

| Screen | Route | What it contains |
|---|---|---|
| Welcome / landing | `/` | Brain Hunt logo, theme toggle, Workspace shortcut, animated 25-card feature stream, and the centered welcome/authentication card. |
| Sign in | `/login` | Reuses the welcome/authentication card in sign-in mode; links to sign-up. |
| Sign up | `/signup` | Reuses that card in sign-up mode; asks for a display name and email before sending a code. |
| Forgot password | `/forgot-password` | Explains that password sign-in/reset is not provided and links back to email-code sign-in. |

The welcome card supports email-code sign-in/sign-up, GitHub/Google sign-in, and a development-only local demo shortcut. Email-code requests lead to six-digit verification boxes, with paste and keyboard navigation support and a resend countdown.

The feature cards on the landing background are an animated presentation stream. Their copy includes future-facing product claims as well as explicit demo status labels; the background itself does not execute those features.

### Shared top navigation

- **Sample data label:** reminds users that the surrounding workspace contains demonstration data.
- **Search or run command / Ctrl+K:** opens the command palette.
- **Brain Hunt AI:** opens/closes the right-side AI drawer.
- **Theme button:** toggles light and dark styling.
- **Help:** opens a small shortcuts panel. It lists Ctrl+K, Escape for graph deselection, and the AI button. At present, only Ctrl+K has a global keyboard handler; Escape behavior is not wired up.
- **Sign out:** clears the browser session cookie through the session API and returns to sign-in.
- **Notifications:** displays up to the three newest in-memory activity notes.

The **command palette** filters the current project names and provides quick actions for the workspace/Blueprint, AI drawer, Settings, and Profile. Selecting a project sets it as active and routes to `/projects`. It has a close button; although its footer shows an Escape hint, Escape-to-close is not implemented yet.

### Main navigation screens

#### Dashboard — `/dashboard`

The “Developer Cockpit” summarizes the project list and shows project cards with node, cluster, and coverage values. A card’s **Open project workbench** action selects that project and navigates to `/projects`. A link opens the Activity screen.

**Status:** the page itself labels its data as sample data. The total project nodes are summed from project metadata; DCT, blast-risk, coverage, and AST descriptions are not produced by a live analyzer or monitoring system.

#### Projects — `/projects`

This is the main workbench and the recommended starting point for a product walkthrough.

- **Left project column:** lists projects with a Local or Cloud Only badge, source description, and displayed age.
- **New project:** opens a modal with two source choices:
  - **Upload local files:** opens a browser folder picker. Supported text/source files are read in the browser, then analyzed to create a project entry.
  - **Import from GitHub:** accepts a public repository URL; the browser retrieves repository metadata/tree and the supported files from GitHub.
- **Project name:** optional for imports; it is inferred from the folder or repository name if blank.
- **Create project:** validates limits, analyzes the file list, selects the new project, and adds a local activity note. Duplicate normalized project names are rejected.

On project selection, the workbench overview includes:

- Project name, local/cloud label, and illustrative “last edited” information.
- **Open workbench** (opens Blueprint), AI drawer, API-example modal, and a more-actions menu.
- A source-folder warning and **Link source folder** option when no local path is recorded.
- Three large entry cards: **Blueprint**, **Deepview**, and **Memory tree**.
- A four-part **Sync status** panel: Project Source, Local Brain, Cloud Brain, and GitHub Brain. These are stored labels and are not remote health checks.
- Expandable **Connections**, **Determinism**, **Analytics**, **GitHub publish**, and **Instances** panels.
- A small bottom strip with context, a tips alert, the words “Local activity log,” and index status.

The workbench’s more-actions menu offers:

- **Re-index AST:** currently reports that re-indexing is unavailable.
- **Export Brain (JSON):** downloads the project object currently held in application state.
- **Configure Source Folder:** stores a text path in project metadata only; it does not scan or monitor that path.

The API modal displays a sample cURL command for a hypothetical `localhost:8421/graphql` service. That endpoint is not implemented here; the command will not work against this app.

#### Blueprint — project workbench sub-view

Blueprint displays:

- A module card for each module in the selected project.
- A file list for the selected module, including path, file type, and estimated importance.
- A file-connection area showing import links detected during import or loaded from the seeded sample.
- An **explain** button that creates a short, deterministic text summary from the selected file’s path and connection count. It does not call an AI model.
- **Ask Brain Hunt AI**, which opens the informational AI drawer.
- A close control that returns to the project overview.

#### Deep View — project workbench sub-view

Deep View is an interactive **2D SVG** graph, not a 3D rendering. Each file is a node; each recorded file connection can be drawn as a line. Node color is based on module; node shape is selected from simple module/type name rules.

Controls and interactions:

- Left panel groups files by module and lets a user select a file.
- Search filters visible nodes by file name, path, or module name.
- Hovering near nodes nudges the layout while motion is enabled.
- Drag a node to move and pin it; double-click the node to release the pin.
- Click a node to open the inspector and highlight its immediate connections.
- The inspector shows module, file path/type, importance estimate, incoming/outgoing link counts, and recorded connections.
- Zoom controls and mouse wheel adjust zoom; **Reset graph layout** resets zoom/pan, selection, and pinned positions.
- Drag the empty canvas area to pan.
- **Pause/Play** turns the motion simulation on or off.
- Side panels can be collapsed, and the AI drawer can be opened from Deep View.

All graph facts come from the selected project’s current module/file metadata. The graph does not scan or refresh source files by itself.

#### Memory tree — project overview modal

Displays the project’s modules as folder-like groups and their files with importance estimates. This is a visual listing of the project index, not a live filesystem browser.

#### Explorer — `/explorer`

Shows a searchable file list for the active project and a details panel for the selected file. The details include path, file type, estimated importance, and outgoing connections. **Explain AST** opens the AI drawer; the page does not display source contents and the action does not request an AI explanation.

#### Insights — `/insights`

Shows the five highest-importance items and the sample graph’s blind-spot entries. **Cascade** waits briefly, then presents a fixed sample scenario; it does not run impact analysis. The entries are sourced from static `initialGraphNodes` demo data rather than the active project’s imported graph.

#### Source — `/source-control`

Displays three illustrative file co-change examples. **Run Clean 3-Way Merge** waits briefly and displays a fixed success message. The page does not access Git, examine commits, compare branches, or change any source file.

#### Activity — `/activity`

Lists activity notes held in React state for the current browser session. **Add audit note** adds a note explaining that no AST/determinism audit ran. Notes are not persisted across reloads, signed, verified, tamper-evident, or a security audit trail.

#### Profile — `/profile`

Displays the current UI profile: name, email, sample member number/plan, and project count against illustrative plan cards. There is no billing integration, subscription enforcement, or persisted user-account database.

#### Settings — `/settings`

- **Appearance & Color Theme:** light and dark buttons work; the chosen theme is persisted in browser `localStorage`.
- **Gemini key:** the field accepts text, but does not validate or send it to Gemini. The UI stores a masked display string in local user state; no provider request is made.
- **MCP port and transport:** editable presentation controls only; they do not start an MCP server or change network configuration.
- **Storage & Memory Caching:** shows a sample path. **Clear Cache** displays a confirmation alert but does not delete data.
- **Save Configuration:** shows a short “demo setting updated” message; it does not save these settings to a service.

### Authentication screens and onboarding

#### Onboarding — `/onboarding`

A three-step demo wizard:

1. Select a display preference from AI/MCP/local-LLM options. No integration is configured.
2. Name a sample project and choose a local/cloud label. No folder is read during this step.
3. Watch a short progress animation and enter the workspace. No indexing job runs.

#### Legacy visualization routes

- `/deep-view` redirects to `/projects`.
- `/visualize` redirects to `/projects`.
- The supported graph is reached from a project’s **Deepview** card.

---

## How project import and analysis work

### Local folder import

1. The browser’s directory file picker returns the files selected by the user.
2. The app keeps files with recognized source/text extensions and ignores common generated/dependency directories such as `.git`, `.next`, `node_modules`, `dist`, and `build`.
3. Lockfiles such as `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, and `bun.lockb` are excluded.
4. The importer enforces a maximum of 1,000 supported files, 1 MB per file, and 50 MB total supported-file size.
5. File contents are read with the browser `File.text()` API and passed to the client-side analyzer.
6. The app groups files into modules and looks for recognizable import/export/require syntax. Python `import` and `from ... import` forms are also searched.
7. Relative paths, `@/` aliases, and root-relative imports are resolved against the imported paths where possible. A filename fallback is used if a direct path match is unavailable.
8. The app stores the resulting project metadata and dependency summary in application state and persists the project list to browser `localStorage`.

The local import process does **not** create an ongoing folder connection: the browser has no background watcher, and the original source-file contents are not saved as a server-side project archive by this flow.

### Public GitHub import

The importer accepts a URL on `github.com`, reads repository metadata and the default branch’s recursive tree through the public GitHub API, then fetches supported file contents from `raw.githubusercontent.com`. It applies the same supported-file and size limits and analyzes those contents in the browser.

Private repository authentication is not implemented for project import. Importing a public repository requires an internet connection and is subject to GitHub API/network availability and rate limits.

### What the analyzer calculates

`src/lib/projectAnalyzer.ts` is a small static text analyzer, not a language compiler or full AST parser. It:

- Filters paths by supported text/source extensions.
- Extracts common import/export/require strings using regular expressions (plus a small Python import pattern).
- Resolves a subset of internal imports to other imported files.
- Groups paths into modules (for example `src/<first-folder>` or the top-level directory).
- Counts resolved outgoing imports and incoming references.
- Calculates an importance estimate with the formula:

  `min(9.9, 1 + (outgoing links × 0.6) + (incoming references × 0.8))`

This estimate is shown for browsing convenience; it is not a measured security risk, code quality score, test coverage value, or proof of architectural importance. The analyzer can miss aliases, dynamic imports, language syntax, package resolution rules, and relationships that require parsing or build configuration.

### Data shown on screen

- **Imported-project facts:** supported file paths, module grouping, and relationships found by the lightweight analyzer.
- **Seeded/demo facts:** the initial example project names, graph nodes, project scores, activity examples, Git co-change examples, and many sync/profile values.
- **UI-only interactions:** simulated merge/cascade outcomes, AI explanations, and various alerts.

---

## Authentication and account status

The app contains a real authentication prototype, but it does not yet have a user or account database.

### Email verification code

- The browser calls `POST /api/auth/send-code`.
- The server validates the email, applies request throttling, generates a six-digit code, stores a hash, and sends the code through Resend.
- The code expires after 10 minutes; resend requests are subject to a 45-second cooldown; verification is limited to five attempts.
- The browser submits the code to `POST /api/auth/verify-code`.
- A successful verification creates a signed session cookie named `brainhunt_session`.
- For local development without configured email delivery, the sign-in page provides **Continue with local demo**. Its API endpoint is disabled when `NODE_ENV=production`.

Development OTP storage is in process memory, so it is only suitable for a single local development process. Production OTP storage requires the Upstash Redis REST variables documented below. A persistent shared store is required when the app has multiple instances.

### GitHub and Google OAuth

OAuth routes redirect to the chosen provider and validate an OAuth `state` cookie on callback. Credentials and registered callback URLs must match the environment where the app runs. OAuth authenticates an email for a signed session; it does not create an account row or automatically import the user’s repositories.

### Important account boundary

The app does not currently enforce per-user project separation. Project state is browser-local and is not associated with a server-side user record. Do not treat sign-in as sufficient access control for confidential multi-user project data.

---

## Technical architecture

### Main folders

```text
src/
  app/                 Next.js route pages and authentication API handlers
  components/
    ai/                AI/MCP information drawer
    common/            Logo and command palette
    landing/           Welcome/auth card and animated feature stream
    layout/            Shared top navigation and bottom/sidebar navigation
    projects/          Project list, workbench, Blueprint, and sync panels
    visualize/         SVG Deep View graph
  context/             Shared client state, persistence, auth gate, actions
  lib/                 Authentication helpers, GitHub import, analyzer, demo data
  types/               Project, file, graph, activity, and user TypeScript shapes
scripts/               Project scripts (if present)
public/                Static images/icons
```

### Core modules

| File | Responsibility |
|---|---|
| `src/app/layout.tsx` | Root HTML layout, fonts, metadata, `AppProvider`, and global command palette |
| `src/context/AppContext.tsx` | Projects/user/theme/activity state, browser hydration, route gate, and workspace actions |
| `src/lib/mockData.ts` | Seeded projects, user/activity examples, and static graph nodes/edges |
| `src/lib/projectAnalyzer.ts` | Supported path filtering, text import extraction, module grouping, and importance estimates |
| `src/lib/githubImport.ts` | Public GitHub repository tree/file retrieval |
| `src/lib/authSession.ts` | Signed session cookie and OAuth state helpers |
| `src/lib/authStore.ts` | OTP hashing, throttling, expiry, attempt limits, and optional Upstash REST persistence |
| `src/components/projects/ProjectListColumn.tsx` | Project selection and local/public-GitHub import dialog |
| `src/components/projects/ProjectWorkbenchView.tsx` | Overview, sync/demo panels, memory tree, export, and source-path controls |
| `src/components/projects/BlueprintModulesView.tsx` | Module/file browsing and connection display |
| `src/components/visualize/VisualizeCanvas.tsx` | Interactive project-file SVG graph |
| `src/components/ai/BrainHuntAiDrawer.tsx` | Informational AI/MCP setup UI; provider execution is not implemented |

### State and persistence

- React Context provides shared UI state across screens.
- Project metadata and user display state are written to `localStorage` after client hydration.
- Theme is stored separately in `localStorage`.
- Activity notes, graph view state, and open panels are in-memory UI state and are not a durable event store.
- The authentication cookie is server-issued and HTTP-only; it is separate from the local project list.
- The active project selection itself is not separately persisted as a dedicated setting.

---

## Routes and API endpoints

### Browser pages

| Route | Purpose |
|---|---|
| `/` | Welcome, sign-in entry, and feature backdrop |
| `/login` | Sign-in view |
| `/signup` | Sign-up view |
| `/forgot-password` | Password-reset explanation and return link |
| `/onboarding` | Three-step sample setup wizard |
| `/dashboard` | Sample developer dashboard |
| `/projects` | Main project workspace |
| `/projects/[id]` | Project-specific workspace route |
| `/explorer` | Searchable project file metadata |
| `/insights` | Sample risk/keystone/blind-spot screen |
| `/source-control` | Sample source-control screen |
| `/activity` | In-memory local activity notes |
| `/profile` | Sample member profile |
| `/settings` | Theme and demo integration controls |
| `/deep-view` | Legacy redirect to `/projects` |
| `/visualize` | Legacy redirect to `/projects` |

### Authentication API

| Method and path | Purpose |
|---|---|
| `POST /api/auth/send-code` | Validate request, apply limits, store OTP, send through Resend |
| `POST /api/auth/verify-code` | Validate OTP and issue signed session cookie |
| `GET /api/auth/session` | Report whether the request has a valid session |
| `DELETE /api/auth/session` | Expire the session cookie |
| `POST /api/auth/local-session` | Create development-only local demo session; returns 404 in production |
| `GET /api/auth/oauth/github` | Start GitHub OAuth redirect |
| `GET /api/auth/callback/github` | Validate state, exchange OAuth code, and set session |
| `GET /api/auth/oauth/google` | Start Google OAuth redirect |
| `GET /api/auth/callback/google` | Validate state, exchange OAuth code, and set session |

There is no project indexing API, AI proxy, MCP API, GraphQL API, REST code-intelligence API, or sync API in this repository.

---

## Run the project locally

### Requirements

- Node.js 20.9 or newer (required by the installed Next.js 16 release).
- npm.
- Internet access is needed for dependency installation and public GitHub imports. Email/OAuth require the corresponding external service configuration.

### Installation and development

```bash
git clone https://github.com/NEHAJAKATE/hunt-project.git
cd hunt-project
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For a local UI walkthrough without an email provider, use **Continue with local demo** on the sign-in screen. This shortcut works only in development and does not prove identity.

### Available scripts

```bash
npm run dev      # Next.js development server using webpack
npm run lint     # ESLint
npm run build    # Production build using webpack
npm run start    # Serve a previously built production application
```

There is currently no dedicated test script in `package.json`.

---

## Environment configuration

Copy `.env.example` to `.env.local` only if you need to test the corresponding server integration. `.env.local` is ignored by Git. Never commit it, paste secret values into a presentation, or expose server secrets through a `NEXT_PUBLIC_` variable.

### Email-code sign-in

| Variable | Required for | Notes |
|---|---|---|
| `RESEND_API_KEY` | Sending email verification codes | Private server-side Resend API key |
| `EMAIL_FROM` | Sending email verification codes | Must be an address allowed by a domain verified with Resend |
| `BRAINHUNT_SESSION_SECRET` | Production OTP hashing and signed sessions | Use a random value of at least 32 characters |
| `UPSTASH_REDIS_REST_URL` | Production/shared OTP storage | Required for durable storage across production server instances |
| `UPSTASH_REDIS_REST_TOKEN` | Production/shared OTP storage | Private REST token; never expose to browser code |

In production, both the session secret and Upstash configuration are required for email-code authentication. Without email delivery configuration, the send-code endpoint returns a configuration error and does not return the code to the browser.

Generate a session secret locally with Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Paste the generated result into `.env.local` on your own machine. Do not share it.

### OAuth sign-in

| Variable | Provider |
|---|---|
| `GITHUB_CLIENT_ID` | GitHub OAuth application |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth application secret |
| `GOOGLE_CLIENT_ID` | Google OAuth client |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |

For local development, register callback URLs exactly as:

- `http://localhost:3000/api/auth/callback/github`
- `http://localhost:3000/api/auth/callback/google`

For deployment, register the corresponding HTTPS callback URLs for the deployed domain and configure the same values as server-side environment variables.

### Variables not currently connected to implemented product behavior

`.env.example` also lists database/Supabase variables, `NEXT_PUBLIC_GEMINI_API_KEY`, and `MCP_PORT`. There is no database/Supabase persistence layer, Gemini model call, or MCP server in this project, so these variables do not enable those integrations. In particular, do not put a private API key in a `NEXT_PUBLIC_` variable.

---

## Data, privacy, and security notes

- Local folder import is initiated by the user in the browser. The browser reads selected text files to create the in-memory file map; the app does not start a filesystem watcher.
- Public GitHub import reads repository files from GitHub’s API/raw-content hosts. It does not support private repositories.
- The project list and user display profile are saved in that browser’s `localStorage`. They are not encrypted or synchronized to a server by this application.
- Do not import secrets, private source, or regulated data into a browser session unless you understand the storage and deployment environment.
- Authentication sessions are signed, HTTP-only cookies. This is a prototype identity/session layer, not a complete account system or authorization model.
- Local demo sign-in is deliberately disabled in production.
- The local activity feed is not security evidence. Its entries are not signed, externally timestamped, append-only, or verified.
- The app has no configured production deployment pipeline or automated test suite in `package.json`.
- Never run the development server as a public production service.

---

## Known limitations and next steps

The following are not completed and should be treated as future product work, not current features:

1. **Real code parsing:** replace regular-expression import detection with language-aware parsers and module-resolution rules.
2. **Persistent project service:** add server-side project storage, ownership, access control, and safe retention/deletion policies.
3. **Filesystem integration:** build an explicit local agent/desktop companion if automatic folder watching is required; a web page alone cannot monitor arbitrary local folders.
4. **Reliable refresh/indexing:** implement repeatable re-index jobs and report what was actually read, skipped, or changed.
5. **Measured graph analytics:** derive coverage, risk, drift, co-change, determinism, and cascade results from real source/history and validate their definitions.
6. **Cloud synchronization:** implement and secure a real service before displaying live cloud/remote sync claims.
7. **AI integration:** add a server-side provider flow with secret handling, consent, error handling, and clear disclosure of what code is sent to a provider.
8. **MCP integration:** implement an MCP server and supported transport before advertising a live bridge.
9. **Production account model:** persist users, link OAuth/email identities, enforce authorization, and isolate each user’s projects.
10. **Audit and testing:** add appropriate automated tests and a trustworthy audit design before making integrity or compliance claims.

---

## Source-control publishing

The intended GitHub destination for this project is [NEHAJAKATE/hunt-project](https://github.com/NEHAJAKATE/hunt-project). Keep local secrets and generated files out of any upload. `.gitignore` excludes `.env*`, `node_modules`, `.next`, build output, and TypeScript build metadata. In particular, do not force-add `.env.local`.
