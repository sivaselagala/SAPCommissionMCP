import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { CommonQueryParams, buildQueryString, formatError } from "../types/common.js";

const TXN_RESOURCES = [
  "salesOrders",
  "salesTransactions",
  "transactionAssignments",
] as const;

const BASE = "/mtsvc/tcmp/rest/v2";

export function register(server: McpServer): void {
  server.tool(
    "sap_transactional",
    "Manage SAP Commissions Transactional data: salesOrders, salesTransactions, transactionAssignments. Supports list, get, create, update, delete operations.",
    {
      resource: z.enum(TXN_RESOURCES).describe("Transactional resource to operate on"),
      action: z.enum(["list", "get", "create", "update", "delete"]).describe("Operation to perform"),
      id: z.string().optional().describe("Resource ID (required for get, update, delete)"),
      body: z.record(z.unknown()).optional().describe("Request body for create or update (JSON object or array)"),
      bodyArray: z.array(z.record(z.unknown())).optional().describe("Array of records for bulk create or update"),
      ...CommonQueryParams.shape,
    },
    async (params) => {
      const client = getClient();
      const { resource, action, id, body, bodyArray, ...queryParams } = params;
      const query = buildQueryString(queryParams);
      const basePath = `${BASE}/${resource}`;
      const payload = bodyArray ?? (body ? [body] : undefined);

      try {
        let result: unknown;
        switch (action) {
          case "list":
            result = await client.get(basePath, query);
            break;
          case "get":
            if (!id) throw new Error("id is required for get action");
            result = await client.get(`${basePath}(:${id})`, query);
            break;
          case "create":
            if (!payload) throw new Error("body or bodyArray is required for create action");
            result = await client.post(basePath, payload);
            break;
          case "update":
            if (!payload) throw new Error("body or bodyArray is required for update action");
            result = await client.put(basePath, payload);
            break;
          case "delete":
            if (!id) throw new Error("id is required for delete action");
            result = await client.delete(basePath, { id });
            break;
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
