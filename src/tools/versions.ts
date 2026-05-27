import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { CommonQueryParams, buildQueryString, formatError } from "../types/common.js";

const VERSIONED_RESOURCES = [
  "participants",
  "positions",
  "titles",
  "territories",
  "postalCodes",
  "products",
  "customers",
  "plans",
  "planComponents",
  "commissionRules",
  "creditRules",
  "depositRules",
  "measurementRules",
] as const;

const BASE = "/mtsvc/tcmp/rest/v2";

export function register(server: McpServer): void {
  server.tool(
    "sap_versions",
    "Manage versioning for effective-dated SAP Commissions resources (participants, positions, titles, territories, postalCodes, products, plans, rules etc.). GET all versions, POST to replace all versions, PUT to update specific versions, DELETE versions in a date range.",
    {
      resource: z.enum(VERSIONED_RESOURCES).describe("Versioned resource type"),
      action: z.enum(["getVersions", "replaceVersions", "updateVersions", "deleteVersions"]).describe(
        "Versioning action: getVersions = list all versions, replaceVersions = POST (replaces all), updateVersions = PUT (partial update), deleteVersions = DELETE by date range"
      ),
      id: z.string().describe("Resource ID whose versions to manage"),
      body: z.array(z.record(z.unknown())).optional().describe("Array of version objects for replaceVersions or updateVersions"),
      startDate: z.string().optional().describe("Start date for filtering versions or delete range (e.g. '1/1/2024')"),
      endDate: z.string().optional().describe("End date for filtering versions or delete range (e.g. '12/31/2024')"),
      fillFromRight: z.boolean().optional().describe("For deleteVersions: fill gap from next version instead of previous (default false)"),
      ...CommonQueryParams.shape,
    },
    async (params) => {
      const client = getClient();
      const { resource, action, id, body, startDate, endDate, fillFromRight, ...queryParams } = params;
      const query: Record<string, string | number | boolean> = buildQueryString(queryParams);
      if (startDate) query["startDate"] = startDate;
      if (endDate) query["endDate"] = endDate;
      if (fillFromRight !== undefined) query["fillFromRight"] = fillFromRight;

      const versionsPath = `${BASE}/${resource}(:${id})/versions`;

      try {
        let result: unknown;
        switch (action) {
          case "getVersions":
            result = await client.get(versionsPath, query);
            break;
          case "replaceVersions":
            if (!body) throw new Error("body is required for replaceVersions");
            result = await client.post(versionsPath, body);
            break;
          case "updateVersions":
            if (!body) throw new Error("body is required for updateVersions");
            result = await client.put(versionsPath, body);
            break;
          case "deleteVersions":
            result = await client.delete(versionsPath, query);
            break;
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
