# SAP Commissions MCP Server — Setup Guide

This guide explains how to use the SAP Commissions MCP server with Claude Desktop, VS Code (Cline extension), and other MCP-compatible tools.

---

## Prerequisites

- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **SAP Incentive Management** tenant (Kubernetes deployment)
- **OAuth2 credentials** from your SAP IAS (Identity Authentication Service) tenant

---

## Step 1: Install & Build

```bash
# Clone or download this repository, then:
cd SAPCommissionsMCP
npm install
npm run build
```

The compiled server will be at `dist/index.js`.

---

## Step 2: Configure Environment

Copy `.env.example` to `.env` and fill in your credentials:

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

**Where to find these values:**
- `SAP_DOMAIN_URL`: Your SAP Commissions tenant URL (from your SAP BTP subaccount)
- `SAP_CLIENT_ID` / `SAP_CLIENT_SECRET`: Create an OAuth2 client in SAP IAS → Applications → your Commissions app → OAuth2 Configuration
- `SAP_IAS_URL`: Your IAS tenant URL (visible in SAP BTP Identity Authentication tile)

---

## Step 3A: Claude Desktop

1. Open Claude Desktop configuration file:
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

2. Add the MCP server entry:

```json
{
  "mcpServers": {
    "sap-commissions": {
      "command": "node",
      "args": ["C:/Users/YourUser/path/to/SAPCommissionsMCP/dist/index.js"],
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

> **Tip**: Use forward slashes (`/`) in the path even on Windows, or escape backslashes (`\\`).

3. Restart Claude Desktop. You should see SAP Commissions tools available.

---

## Step 3B: Cline (VS Code Extension)

1. Install the [Cline extension](https://marketplace.visualstudio.com/items?itemName=saoudrizwan.claude-dev) in VS Code.

2. Open Cline settings → **MCP Servers** tab → **Edit Config**.

3. Add the server:

```json
{
  "mcpServers": {
    "sap-commissions": {
      "command": "node",
      "args": ["C:/Users/YourUser/path/to/SAPCommissionsMCP/dist/index.js"],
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

4. Save and reload Cline. The 14 SAP tools will appear in the tool list.

---

## Step 3C: Claude Code (CLI)

Add to your project's `.claude/settings.json`:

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

Or use the global Claude Code settings at `~/.claude/settings.json` for all projects.

---

## Step 3D: Any MCP-Compatible Tool (Generic)

The server uses **stdio transport** — standard for MCP. Configure your tool with:

- **Command**: `node`
- **Args**: `["/absolute/path/to/dist/index.js"]`
- **Env**: The four `SAP_*` variables above

---

## Available Tools

| Tool | What it does |
|------|-------------|
| `sap_admin` | Manage businessUnits, calendars, periods, processingUnits |
| `sap_organization` | Manage participants, positions, territories, titles |
| `sap_data_types` | Manage creditTypes, earningCodes, earningGroups, unitTypes |
| `sap_classification` | Manage categories, customers, genericClassifiers |
| `sap_rule_elements` | Manage variables, fixedValues, rateTables, relationalMDLTs |
| `sap_plans_rules` | Manage plans, planComponents, commissionRules, creditRules |
| `sap_results` | Query payments, commissions, credits, incentives (read-only) |
| `sap_transactional` | Manage salesOrders, salesTransactions |
| `sap_pipeline` | Submit/cancel/monitor compensation pipeline jobs |
| `sap_estimator` | Calculate estimated commissions from transactions |
| `sap_xdl` | Express Data Loader: manage data import/export jobs |
| `sap_dmg` | Data Manager Self-Service touchless deployments |
| `sap_true_producer` | Manage producers, licenses, contracts (insurance) |
| `sap_versions` | Manage effective-dated versions for any versioned resource |

---

## Example Prompts

Once configured, you can ask Claude / Cline:

```
"List all active participants in SAP Commissions"
"Show me the top 10 payments for this month"
"Submit a Validate pipeline job for period 2024-Q4"
"Get the status of pipeline job 12345"
"List all commission rules for the Sales plan"
"Create a new position for John Smith in the West territory"
"Show payments where amount gt '10000 USD'"
```

---

## Troubleshooting

### Server not appearing in Claude/Cline
- Verify the `args` path is absolute and uses the correct separator for your OS
- Run `node dist/index.js` manually in the terminal — it should hang silently (waiting for stdio input), which means it's working
- Check that `npm run build` completed without errors

### Authentication errors (`401 Unauthorized`)
- Verify `SAP_CLIENT_ID` and `SAP_CLIENT_SECRET` are correct
- Check that the OAuth2 client has the necessary scopes assigned in IAS
- Confirm `SAP_IAS_URL` matches your IAS tenant (no trailing slash)

### Connection errors (`ECONNREFUSED` or `ENOTFOUND`)
- Verify `SAP_DOMAIN_URL` is the correct tenant URL (no trailing slash)
- Confirm your network can reach the SAP tenant (VPN may be required)

### "id is required" errors
- For `get`, `update`, `delete` actions: always pass the `id` parameter
- For `sap_results` `get` action: `id` must be a **number** (integer), not a string

---

## Development

```bash
npm run dev      # Run without compiling (uses tsx)
npm run watch    # Auto-recompile on changes
npm run build    # Full production build
```

To add a new resource to an existing tool, edit the resource enum in the relevant `src/tools/*.ts` file and rebuild.

---

## GitHub Push

To push this project to GitHub:

```bash
git init
git add .
git commit -m "feat: initial SAP Commissions MCP server"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

> **Security**: Never commit your `.env` file. Add it to `.gitignore` first:
> ```bash
> echo ".env" >> .gitignore
> ```
