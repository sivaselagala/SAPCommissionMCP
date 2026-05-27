# SAP Commissions MCP Server

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server for **SAP Incentive Management (SAP Commissions)** — Kubernetes REST API v2. Connect Claude Desktop, Cline, VS Code, or any MCP-compatible AI tool directly to your SAP Commissions tenant.

---

## What You Can Do

Once connected, you can ask your AI assistant natural-language questions like:

- *"List all active participants in SAP Commissions"*
- *"Show me the top 10 payments for this month filtered by amount greater than 5000 USD"*
- *"Submit a Validate pipeline job for period 2024-Q4"*
- *"Get the status of pipeline run 98765"*
- *"Create a new position for John Smith in the West territory"*
- *"List all commission rules in the Sales Incentive plan"*
- *"Show me all sales transactions where orderNumber equals ORD-1234"*
- *"Run a Finalize job and then check its status"*

---

## Tools Overview

The server exposes **14 grouped MCP tools** covering 86+ SAP Commissions resources across all 13 API categories:

| Tool | Category | Resources Covered |
|------|----------|-------------------|
| `sap_admin` | Admin | businessUnits, calendars, eventCalendars, groups, periods, processingUnits, products |
| `sap_organization` | Organization | participants, positions, titles, territories, positionGroups, positionRelations, positionRelationTypes, territoryVariables, postalCodes |
| `sap_data_types` | Data Types | creditTypes, earningCodes, earningGroups, earningGroupCodes, eventTypes, unitTypes |
| `sap_classification` | Classification | categories, categoryTrees, categoryClassifiers, genericClassifiers, customers |
| `sap_rule_elements` | Rule Elements | fixedValues, FixedValueTypes, fixedValueVariables, mDLTVariables, variables, variableAssignments, rateTableVariables, relationalMDLTs |
| `sap_plans_rules` | Plans & Rules | plans, planComponents, commissionRules, creditRules, depositRules, measurementRules |
| `sap_results` | Results *(read-only)* | appliedDeposits, balances, commissions, credits, deposits, incentives, measurements, primaryMeasurements, secondaryMeasurements, payments, paymentMappings, paymentSummarys |
| `sap_transactional` | Transactional | salesOrders, salesTransactions, transactionAssignments |
| `sap_pipeline` | Pipeline | submitJob, cancelJob, deleteJob, getJob, getStatus, getMessages, xmlImport, listJobs |
| `sap_estimator` | Estimator | creditRule, allCreditRules, incentiveFromTransaction |
| `sap_xdl` | Express Data Loader | listJobs, getJob, executeJob, getConfiguration, fetchMetadata, getSftpConnectionDetails, validateJob, downloadErrorLog |
| `sap_dmg` | Data Manager | update, getStatus, getLogs, archive (touchless deployments) |
| `sap_true_producer` | True Producer | producers, licenses, contracts, appointments, jurisdictions, lineOfAuthorities, continuingEducations |
| `sap_versions` | Versioning | getVersions, replaceVersions, updateVersions, deleteVersions (effective-dated resources) |

---

## Prerequisites

- **Node.js 18 or higher** — [download at nodejs.org](https://nodejs.org)
- An active **SAP Incentive Management** tenant (Kubernetes / k8s deployment)
- **OAuth2 client credentials** from SAP Identity Authentication Service (IAS)

---

## Step 1 — Clone & Build

```bash
git clone https://github.com/sivaselagala/SAPCommissionMCP.git
cd SAPCommissionMCP
npm install
npm run build
```

The compiled server is now at `dist/index.js`.

---

## Step 2 — Configure Credentials

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
SAP_DOMAIN_URL=https://your-tenant.commissions.sap
SAP_CLIENT_ID=your-oauth2-client-id
SAP_CLIENT_SECRET=your-oauth2-client-secret
SAP_IAS_URL=https://your-ias-tenant.accounts.ondemand.com
```

**Where to find each value:**

| Variable | Where to get it |
|----------|----------------|
| `SAP_DOMAIN_URL` | Your SAP Commissions tenant URL — visible in the SAP BTP subaccount Overview |
| `SAP_CLIENT_ID` | SAP IAS → *Applications* → your Commissions app → *OAuth2 Configuration* → Client ID |
| `SAP_CLIENT_SECRET` | Same location — create a new client secret if one doesn't exist |
| `SAP_IAS_URL` | SAP BTP → *Identity Authentication* tile → your IAS tenant URL (e.g. `https://abcd1234.accounts.ondemand.com`) |

> **Note:** Credentials are loaded from the `.env` file at runtime. Never commit `.env` to version control — it is already in `.gitignore`.

---

## Step 3 — Connect to Your Tool

Choose the tool you use and follow the relevant section below.

---

### Claude Desktop

1. Locate the Claude Desktop config file:
   - **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
   - **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`

2. Open the file (create it if it does not exist) and add the `mcpServers` section:

```json
{
  "mcpServers": {
    "sap-commissions": {
      "command": "node",
      "args": ["C:/Users/YourUser/SAPCommissionMCP/dist/index.js"],
      "env": {
        "SAP_DOMAIN_URL": "https://your-tenant.commissions.sap",
        "SAP_CLIENT_ID": "your-client-id",
        "SAP_CLIENT_SECRET": "your-client-secret",
        "SAP_IAS_URL": "https://your-ias.accounts.ondemand.com"
      }
    }
  }
}
```

> **Windows path tip:** Use forward slashes (`/`) or double backslashes (`\\`) in the `args` path.

3. **Restart Claude Desktop** completely (quit and reopen).

4. Start a new conversation. You should see a hammer icon (🔨) indicating MCP tools are available. Type any SAP Commissions question to try it.

---

### Cline (VS Code Extension)

[Cline](https://marketplace.visualstudio.com/items?itemName=saoudrizwan.claude-dev) is an AI coding assistant for VS Code that supports MCP servers.

1. Install Cline from the VS Code Marketplace.

2. Open the Cline panel → click the **MCP Servers** icon (plug icon) → **Edit Config**.

3. Add the server configuration:

```json
{
  "mcpServers": {
    "sap-commissions": {
      "command": "node",
      "args": ["C:/Users/YourUser/SAPCommissionMCP/dist/index.js"],
      "env": {
        "SAP_DOMAIN_URL": "https://your-tenant.commissions.sap",
        "SAP_CLIENT_ID": "your-client-id",
        "SAP_CLIENT_SECRET": "your-client-secret",
        "SAP_IAS_URL": "https://your-ias.accounts.ondemand.com"
      }
    }
  }
}
```

4. Save the config. Cline will connect automatically — a green dot next to the server name means it is active.

5. In any Cline chat, the 14 SAP tools will be available. Cline will call them automatically when your prompt involves SAP Commissions data.

---

### Claude Code (CLI)

[Claude Code](https://docs.anthropic.com/en/docs/claude-code) is Anthropic's official CLI that also supports MCP servers.

**Option A — Project-level (only active in this repo):**

Create or edit `.claude/settings.json` inside your project:

```json
{
  "mcpServers": {
    "sap-commissions": {
      "command": "node",
      "args": ["./dist/index.js"],
      "env": {
        "SAP_DOMAIN_URL": "https://your-tenant.commissions.sap",
        "SAP_CLIENT_ID": "your-client-id",
        "SAP_CLIENT_SECRET": "your-client-secret",
        "SAP_IAS_URL": "https://your-ias.accounts.ondemand.com"
      }
    }
  }
}
```

**Option B — Global (active in all Claude Code sessions):**

Edit `~/.claude/settings.json` (create if it doesn't exist) with the same JSON, but use the **absolute path** in `args`:

```json
{
  "mcpServers": {
    "sap-commissions": {
      "command": "node",
      "args": ["/absolute/path/to/SAPCommissionMCP/dist/index.js"],
      "env": {
        "SAP_DOMAIN_URL": "https://your-tenant.commissions.sap",
        "SAP_CLIENT_ID": "your-client-id",
        "SAP_CLIENT_SECRET": "your-client-secret",
        "SAP_IAS_URL": "https://your-ias.accounts.ondemand.com"
      }
    }
  }
}
```

Then start Claude Code in any directory — the SAP tools will be available.

---

### Cursor

1. Open **Cursor Settings** → **Features** → **MCP**.

2. Click **Add new MCP server** and fill in:
   - **Name:** `sap-commissions`
   - **Type:** `command`
   - **Command:** `node C:/Users/YourUser/SAPCommissionMCP/dist/index.js`

3. Add environment variables in the env section:
   ```
   SAP_DOMAIN_URL = https://your-tenant.commissions.sap
   SAP_CLIENT_ID  = your-client-id
   SAP_CLIENT_SECRET = your-client-secret
   SAP_IAS_URL    = https://your-ias.accounts.ondemand.com
   ```

4. Save and restart Cursor. The tools appear in the Composer (Agent mode).

---

### Windsurf (Codeium)

1. Open **Windsurf Settings** → **MCP Configuration** → **Edit Config**.

2. Add to `mcp_config.json`:

```json
{
  "mcpServers": {
    "sap-commissions": {
      "command": "node",
      "args": ["C:/Users/YourUser/SAPCommissionMCP/dist/index.js"],
      "env": {
        "SAP_DOMAIN_URL": "https://your-tenant.commissions.sap",
        "SAP_CLIENT_ID": "your-client-id",
        "SAP_CLIENT_SECRET": "your-client-secret",
        "SAP_IAS_URL": "https://your-ias.accounts.ondemand.com"
      }
    }
  }
}
```

3. Save and reload Windsurf.

---

### Any Other MCP-Compatible Tool

The server uses **stdio transport** — the standard MCP protocol. Configure any MCP-compatible tool with:

| Setting | Value |
|---------|-------|
| Transport | stdio |
| Command | `node` |
| Arguments | `/absolute/path/to/dist/index.js` |
| Environment | The four `SAP_*` variables |

---

## Common Query Parameters

All list and get tools support these standard query parameters:

| Parameter | Description | Example |
|-----------|-------------|---------|
| `filter` | Filter results using OData-style expressions | `name eq MySalesRule` |
| `select` | Return only specific fields | `name,id,effectiveStartDate` |
| `expand` | Expand related resources inline | `position,participant` |
| `orderBy` | Sort results | `lastName asc` or `hireDate desc` |
| `skip` | Skip N records (pagination offset, default 0) | `20` |
| `top` | Return N records (default 10, max 100) | `50` |
| `inlineCount` | Include total count in response | `true` |

**Filter operators:** `eq`, `ne`, `gt`, `ge`, `lt`, `le`
**Wildcard matching:** use `*` with `eq`/`ne` — e.g. `name eq Sales*`
**Date values:** pass as `'1/1/2024'` (quoted strings in filter expressions)
**Unit values:** pass as `'10000 USD'` or `'10 Percent'`

---

## Pipeline Job Commands

When using `sap_pipeline` with `action: submitJob`, the `jobBody.command` field accepts:

| Command | Description |
|---------|-------------|
| `Validate` | Validate staged data |
| `ValidateAndTransfer` | Validate then transfer to results |
| `Transfer` | Transfer validated data to results |
| `Finalize` | Finalize results for a period |
| `Approve_Calculated_Data` | Approve calculated commission data |
| `CompensateAndPay` | Run compensation and generate payments |
| `Post` | Post payments |
| `Undo_Post` | Reverse a Post |
| `Undo_Finalize` | Reverse a Finalize |
| `ResetData` | Reset data for a period |
| `ResetFromValidate` | Reset from Validate stage |
| `Purge_Approved_Data` | Purge approved data |
| `PurgeStageImportData` | Purge staged import data |
| `MaintenanceRun` | Run maintenance tasks |

---

## Development

```bash
npm run dev      # Run server directly without compiling (uses tsx)
npm run build    # Compile TypeScript → dist/
npm start        # Run the compiled server
npm run watch    # Auto-recompile on file changes
```

**To add a new resource to an existing tool:** edit the resource enum in the relevant `src/tools/*.ts` file and run `npm run build`.

**To add an entirely new tool:** create `src/tools/newTool.ts` (export a `register(server)` function), then import and call it in `src/index.ts`.

---

## Project Structure

```
SAPCommissionMCP/
├── src/
│   ├── index.ts              # MCP server entry point
│   ├── client.ts             # OAuth2 token cache + Axios HTTP client
│   ├── tools/                # 14 MCP tool files (one per category)
│   │   ├── admin.ts
│   │   ├── organization.ts
│   │   ├── dataTypes.ts
│   │   ├── classification.ts
│   │   ├── ruleElements.ts
│   │   ├── plansRules.ts
│   │   ├── results.ts
│   │   ├── transactional.ts
│   │   ├── pipeline.ts
│   │   ├── estimator.ts
│   │   ├── xdl.ts
│   │   ├── dmg.ts
│   │   ├── trueProducer.ts
│   │   └── versions.ts
│   └── types/
│       └── common.ts         # Shared query param schema + helpers
├── dist/                     # Compiled JS (generated — not committed)
├── API_REFERENCE.md          # SAP Commissions REST API reference notes
├── Commissions_k8s_v3_openapi.yaml  # Full OpenAPI 3.0.3 spec
├── .env.example              # Credentials template
├── package.json
└── tsconfig.json
```

---

## Troubleshooting

**Server not showing up in Claude Desktop / Cline**
- Make sure you ran `npm run build` and `dist/index.js` exists
- Verify the path in `args` is the **absolute path** to `dist/index.js`
- Test the server manually: run `node dist/index.js` in a terminal — it should hang silently (waiting on stdio), which confirms it works
- Restart the client app completely after editing config

**401 Unauthorized**
- Double-check `SAP_CLIENT_ID` and `SAP_CLIENT_SECRET` are correct and haven't expired
- Confirm the OAuth2 client in IAS has the required scopes for SAP Commissions APIs
- Verify `SAP_IAS_URL` has no trailing slash

**Network / connection errors (`ENOTFOUND`, `ECONNREFUSED`)**
- Confirm `SAP_DOMAIN_URL` is correct and reachable (no trailing slash)
- Your machine may need to be on a VPN to reach the SAP tenant
- Test with: `curl -I https://your-tenant.commissions.sap`

**"id is required" error**
- For `get`, `update`, and `delete` actions: always pass the `id` parameter
- For `sap_results` get action: `id` must be a **number**, not a string

**Results are empty or fewer than expected**
- Default page size is `top: 10` — increase it up to 100, or use `skip`/`top` for pagination
- Add `inlineCount: true` to see the total number of records available

---

## Security Notes

- Never commit your `.env` file — it is in `.gitignore`
- The OAuth2 access token is cached in memory and auto-refreshed before expiry
- All API calls are made server-side over HTTPS; credentials never leave your machine

---

## License

MIT — free to use, modify, and distribute.

---

## Contributing

Issues and pull requests are welcome at [github.com/sivaselagala/SAPCommissionMCP](https://github.com/sivaselagala/SAPCommissionMCP).
