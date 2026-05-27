import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { formatError } from "../types/common.js";

const PIPELINE_BASE = "/cng-pipeline/pipeline";

export function register(server: McpServer): void {
  server.tool(
    "sap_pipeline",
    "Manage SAP Commissions Pipeline jobs: submit, cancel, delete, get job details, get status, get messages, and XML import. Use submitJob to trigger compensation cycles.",
    {
      action: z.enum([
        "submitJob",
        "cancelJob",
        "deleteJob",
        "getJob",
        "getStatus",
        "getMessages",
        "listJobs",
        "xmlImport",
      ]).describe("Pipeline action to perform"),
      plRunSeq: z.string().optional().describe("Pipeline run sequence ID (required for cancelJob, deleteJob, getJob, getStatus)"),
      plRunSeqs: z.array(z.string()).optional().describe("Array of pipeline run sequence IDs (for getMessages)"),
      jobBody: z.record(z.unknown()).optional().describe(
        "Job submission body. Required for submitJob. Must include 'command' (e.g. 'Validate', 'Finalize', 'CompensateAndPay') and 'periodSeq'. " +
        "Available commands: Approve_Calculated_Data, CompensateAndPay, Finalize, MaintenanceRun, Post, Purge_Approved_Data, " +
        "PurgeStageImportData, ResetData, ResetFromValidate, Transfer, Undo_Finalize, Undo_Post, Validate, ValidateAndTransfer"
      ),
      xmlContent: z.string().optional().describe("XML content for xmlImport action"),
    },
    async (params) => {
      const client = getClient();
      const { action, plRunSeq, plRunSeqs, jobBody, xmlContent } = params;

      try {
        let result: unknown;
        switch (action) {
          case "submitJob":
            if (!jobBody) throw new Error("jobBody is required for submitJob");
            result = await client.post(`${PIPELINE_BASE}/submitJob`, jobBody);
            break;
          case "cancelJob":
            if (!plRunSeq) throw new Error("plRunSeq is required for cancelJob");
            result = await client.post(`${PIPELINE_BASE}/cancelJob/${plRunSeq}`, {});
            break;
          case "deleteJob":
            if (!plRunSeq) throw new Error("plRunSeq is required for deleteJob");
            result = await client.delete(`${PIPELINE_BASE}/deleteJob/${plRunSeq}`);
            break;
          case "getJob":
            if (!plRunSeq) throw new Error("plRunSeq is required for getJob");
            result = await client.get(`${PIPELINE_BASE}/getJob/${plRunSeq}`);
            break;
          case "getStatus":
            if (!plRunSeq) throw new Error("plRunSeq is required for getStatus");
            result = await client.get(`${PIPELINE_BASE}/status/${plRunSeq}`);
            break;
          case "getMessages":
            if (!plRunSeqs || plRunSeqs.length === 0) throw new Error("plRunSeqs array is required for getMessages");
            result = await client.post(`${PIPELINE_BASE}/getMessagesByPlRunSeqs`, plRunSeqs);
            break;
          case "listJobs":
            result = await client.get("/cng-pipeline/pipelines");
            break;
          case "xmlImport":
            if (!xmlContent) throw new Error("xmlContent is required for xmlImport");
            result = await client.post(`${PIPELINE_BASE}/xmlimport`, xmlContent);
            break;
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
