import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as dotenv from "dotenv";

dotenv.config();

import { register as registerAdmin } from "./tools/admin.js";
import { register as registerOrganization } from "./tools/organization.js";
import { register as registerDataTypes } from "./tools/dataTypes.js";
import { register as registerClassification } from "./tools/classification.js";
import { register as registerRuleElements } from "./tools/ruleElements.js";
import { register as registerPlansRules } from "./tools/plansRules.js";
import { register as registerResults } from "./tools/results.js";
import { register as registerTransactional } from "./tools/transactional.js";
import { register as registerPipeline } from "./tools/pipeline.js";
import { register as registerEstimator } from "./tools/estimator.js";
import { register as registerXdl } from "./tools/xdl.js";
import { register as registerDmg } from "./tools/dmg.js";
import { register as registerTrueProducer } from "./tools/trueProducer.js";
import { register as registerVersions } from "./tools/versions.js";

const server = new McpServer({
  name: "sap-commissions-mcp",
  version: "1.0.0",
});

registerAdmin(server);
registerOrganization(server);
registerDataTypes(server);
registerClassification(server);
registerRuleElements(server);
registerPlansRules(server);
registerResults(server);
registerTransactional(server);
registerPipeline(server);
registerEstimator(server);
registerXdl(server);
registerDmg(server);
registerTrueProducer(server);
registerVersions(server);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("SAP Commissions MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error starting MCP server:", error);
  process.exit(1);
});
