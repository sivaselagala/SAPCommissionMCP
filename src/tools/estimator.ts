import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { formatError } from "../types/common.js";

const ESTIMATOR_BASE = "/cng-estimator/v2";

export function register(server: McpServer): void {
  server.tool(
    "sap_estimator",
    "SAP Commissions Estimator: calculate estimated commissions and incentives. Use creditRule to estimate a single credit rule, allCreditRules to get all applicable rules for a position/payee, or incentiveFromTransaction to estimate incentive from a transaction.",
    {
      action: z.enum(["creditRule", "allCreditRules", "incentiveFromTransaction"]).describe("Estimator action to perform"),
      position: z.string().optional().describe("Position ID (required for allCreditRules)"),
      payeeId: z.string().optional().describe("Payee ID (required for allCreditRules)"),
      body: z.record(z.unknown()).optional().describe("Request body for creditRule or incentiveFromTransaction"),
    },
    async (params) => {
      const client = getClient();
      const { action, position, payeeId, body } = params;

      try {
        let result: unknown;
        switch (action) {
          case "creditRule":
            if (!body) throw new Error("body is required for creditRule");
            result = await client.post(`${ESTIMATOR_BASE}/creditRule`, body);
            break;
          case "allCreditRules":
            if (!position || !payeeId) throw new Error("position and payeeId are required for allCreditRules");
            result = await client.get(`${ESTIMATOR_BASE}/allCreditRules/${position}/${payeeId}`);
            break;
          case "incentiveFromTransaction":
            if (!body) throw new Error("body is required for incentiveFromTransaction");
            result = await client.post(`${ESTIMATOR_BASE}/incentiveFromTransaction`, body);
            break;
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
