import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { CommonQueryParams, buildQueryString, formatError } from "../types/common.js";

const ORG_RESOURCES = [
  "participants",
  "positions",
  "positionGroups",
  "positionRelations",
  "positionRelationTypes",
  "territories",
  "territoryVariables",
  "titles",
  "postalCodes",
] as const;

const BASE = "/mtsvc/tcmp/rest/v2";

export function register(server: McpServer): void {
  server.tool(
    "sap_organization",
    "Manage SAP Commissions Organization resources: participants, positions, positionGroups, positionRelations, positionRelationTypes, territories, territoryVariables, titles, postalCodes. Supports list, get, create, update, delete operations.",
    {
      resource: z.enum(ORG_RESOURCES).describe("Organization resource type to operate on"),
      action: z.enum(["list", "get", "create", "update", "delete"]).describe("Operation to perform"),
      id: z.string().optional().describe("Resource ID (required for get, update, delete)"),
      body: z.record(z.unknown()).optional().describe("Request body for create or update (JSON object)"),
      startDate: z.string().optional().describe("Start date filter for version-aware resources (e.g. '1/1/2024')"),
      endDate: z.string().optional().describe("End date filter for version-aware resources (e.g. '12/31/2024')"),
      ...CommonQueryParams.shape,
    },
    async (params) => {
      const client = getClient();
      const { resource, action, id, body, startDate, endDate, ...queryParams } = params;
      const query: Record<string, string | number | boolean> = buildQueryString(queryParams);
      if (startDate) query["startDate"] = startDate;
      if (endDate) query["endDate"] = endDate;
      const basePath = `${BASE}/${resource}`;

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
            if (!body) throw new Error("body is required for create action");
            result = await client.post(basePath, [body]);
            break;
          case "update":
            if (!body) throw new Error("body is required for update action");
            result = await client.put(basePath, [body]);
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
