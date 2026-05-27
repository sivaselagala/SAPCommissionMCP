import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { CommonQueryParams, buildQueryString, formatError } from "../types/common.js";

const ADMIN_RESOURCES = [
  "businessUnits",
  "calendars",
  "eventCalendars",
  "groups",
  "periods",
  "processingUnits",
  "products",
] as const;

const BASE = "/mtsvc/tcmp/rest/v2";

export function register(server: McpServer): void {
  server.tool(
    "sap_admin",
    "Manage SAP Commissions Admin resources: businessUnits, calendars, eventCalendars, groups, periods, processingUnits, products. Supports list, get, create, update, delete operations.",
    {
      resource: z.enum(ADMIN_RESOURCES).describe("Admin resource type to operate on"),
      action: z.enum(["list", "get", "create", "update", "delete"]).describe("Operation to perform"),
      id: z.string().optional().describe("Resource ID (required for get, update, delete)"),
      body: z.record(z.unknown()).optional().describe("Request body for create or update (JSON object)"),
      ...CommonQueryParams.shape,
    },
    async (params) => {
      const client = getClient();
      const { resource, action, id, body, ...queryParams } = params;
      const query = buildQueryString(queryParams);
      const basePath = `${BASE}/${resource}`;

      try {
        let result: unknown;
        switch (action) {
          case "list":
            result = await client.get(basePath, query);
            break;
          case "get":
            if (!id) throw new Error("id is required for get action");
            result = await client.get(`${basePath}(${id})`, query);
            break;
          case "create":
            if (!body) throw new Error("body is required for create action");
            result = await client.post(basePath, [body]);
            break;
          case "update":
            if (!id) throw new Error("id is required for update action");
            if (!body) throw new Error("body is required for update action");
            result = await client.put(basePath, [body]);
            break;
          case "delete":
            if (!id) throw new Error("id is required for delete action");
            result = await client.delete(`${basePath}`, { id });
            break;
          default:
            throw new Error(`Unknown action: ${action}`);
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
