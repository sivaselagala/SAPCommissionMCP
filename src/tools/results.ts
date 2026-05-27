import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { CommonQueryParams, buildQueryString, formatError } from "../types/common.js";

const RESULTS_RESOURCES = [
  "appliedDeposits",
  "balances",
  "commissions",
  "credits",
  "deposits",
  "incentives",
  "measurements",
  "primaryMeasurements",
  "secondaryMeasurements",
  "payments",
  "paymentMappings",
  "paymentSummarys",
] as const;

const BASE = "/mtsvc/tcmp/rest/v2";

export function register(server: McpServer): void {
  server.tool(
    "sap_results",
    "Query SAP Commissions Results (read-only): appliedDeposits, balances, commissions, credits, deposits, incentives, measurements, primaryMeasurements, secondaryMeasurements, payments, paymentMappings, paymentSummarys. Use filter/select/expand for targeted queries.",
    {
      resource: z.enum(RESULTS_RESOURCES).describe("Results resource to query"),
      action: z.enum(["list", "get"]).describe("list = all records with filters; get = single record by ID"),
      id: z.number().int().optional().describe("Numeric resource ID (required for get action)"),
      ...CommonQueryParams.shape,
    },
    async (params) => {
      const client = getClient();
      const { resource, action, id, ...queryParams } = params;
      const query = buildQueryString(queryParams);
      const basePath = `${BASE}/${resource}`;

      try {
        let result: unknown;
        switch (action) {
          case "list":
            result = await client.get(basePath, query);
            break;
          case "get":
            if (id === undefined) throw new Error("id is required for get action");
            result = await client.get(`${basePath}(${id})`, query);
            break;
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
