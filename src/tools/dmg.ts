import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { formatError } from "../types/common.js";

const DMG_BASE = "/dmg/api/v1/touchless-deployment";

export function register(server: McpServer): void {
  server.tool(
    "sap_dmg",
    "SAP Commissions Data Manager Self-Service (DMG): manage touchless deployments. Update deployment configuration, check deployment status, retrieve deployment logs, and archive deployments.",
    {
      action: z.enum(["update", "getStatus", "getLogs", "archive"]).describe(
        "DMG action: update = trigger deployment update, getStatus = check deployment status, getLogs = retrieve deployment logs, archive = archive a deployment"
      ),
      requestId: z.string().optional().describe("Deployment request ID (required for getStatus, getLogs, archive)"),
      body: z.record(z.unknown()).optional().describe("Request body for update action"),
    },
    async (params) => {
      const client = getClient();
      const { action, requestId, body } = params;

      try {
        let result: unknown;
        switch (action) {
          case "update":
            if (!body) throw new Error("body is required for update action");
            result = await client.post(`${DMG_BASE}/update`, body);
            break;
          case "getStatus":
            if (!requestId) throw new Error("requestId is required for getStatus");
            result = await client.get(`${DMG_BASE}/status/${requestId}`);
            break;
          case "getLogs":
            if (!requestId) throw new Error("requestId is required for getLogs");
            result = await client.get(`${DMG_BASE}/log/${requestId}`);
            break;
          case "archive":
            if (!requestId) throw new Error("requestId is required for archive");
            result = await client.post(`${DMG_BASE}/archive/${requestId}`, {});
            break;
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
