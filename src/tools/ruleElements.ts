import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { CommonQueryParams, buildQueryString, formatError } from "../types/common.js";

const RULE_RESOURCES = [
  "fixedValues",
  "FixedValueTypes",
  "fixedValueVariables",
  "mDLTVariables",
  "variables",
  "variableAssignments",
  "rateTableVariables",
  "relationalMDLTs",
] as const;

const BASE = "/mtsvc/tcmp/rest/v2";

export function register(server: McpServer): void {
  server.tool(
    "sap_rule_elements",
    "Manage SAP Commissions Rule Element resources: fixedValues, FixedValueTypes, fixedValueVariables, mDLTVariables, variables, variableAssignments, rateTableVariables, relationalMDLTs. Supports list, get, create, update, delete, and special actions getCellValues/saveCellValues.",
    {
      resource: z.enum(RULE_RESOURCES).describe("Rule element resource to operate on"),
      action: z.enum(["list", "get", "create", "update", "delete", "getCellValues", "saveCellValues", "expandCollectionReferences"]).describe("Operation to perform"),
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
          case "getCellValues":
            if (!body) throw new Error("body is required for getCellValues");
            result = await client.post(`${BASE}/getCellValues`, body);
            break;
          case "saveCellValues":
            if (!body) throw new Error("body is required for saveCellValues");
            result = await client.post(`${BASE}/saveCellValues`, body);
            break;
          case "expandCollectionReferences":
            if (resource !== "relationalMDLTs") throw new Error("expandCollectionReferences is only supported for relationalMDLTs");
            result = await client.get(`${BASE}/expandCollectionReferences/relationalMDLTs`, query);
            break;
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
