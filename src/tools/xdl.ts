import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClient } from "../client.js";
import { formatError } from "../types/common.js";

const XDL_BASE = "/cdl/api";

export function register(server: McpServer): void {
  server.tool(
    "sap_xdl",
    "SAP Commissions Express Data Loader (XDL): manage data import/export jobs. List jobs, get job details, execute a job, download error logs, check configuration, fetch metadata, and manage SFTP settings.",
    {
      action: z.enum([
        "listJobs",
        "getJob",
        "executeJob",
        "getAllJobsV1",
        "getConfiguration",
        "fetchMetadata",
        "getSftpConnectionDetails",
        "checkSftpPublicKey",
        "validateJob",
        "downloadJobDetails",
        "downloadErrorLog",
      ]).describe("XDL action to perform"),
      jobId: z.string().optional().describe("Job ID (required for getJob, executeJob, downloadJobDetails, downloadErrorLog)"),
      body: z.record(z.unknown()).optional().describe("Request body for validateJob"),
    },
    async (params) => {
      const client = getClient();
      const { action, jobId, body } = params;

      try {
        let result: unknown;
        switch (action) {
          case "listJobs":
            result = await client.get(`${XDL_BASE}/v2/jobs`);
            break;
          case "getJob":
            if (!jobId) throw new Error("jobId is required for getJob");
            result = await client.get(`${XDL_BASE}/v2/jobs/${jobId}`);
            break;
          case "executeJob":
            if (!jobId) throw new Error("jobId is required for executeJob");
            result = await client.post(`${XDL_BASE}/v2/jobs/execute/${jobId}`, {});
            break;
          case "getAllJobsV1":
            result = await client.get(`${XDL_BASE}/v1/job/getAllJobs`);
            break;
          case "getConfiguration":
            result = await client.get(`${XDL_BASE}/v1/configuration/getConfiguration`);
            break;
          case "fetchMetadata":
            result = await client.get(`${XDL_BASE}/v1/metadata/fetchAllMetadata`);
            break;
          case "getSftpConnectionDetails":
            result = await client.get(`${XDL_BASE}/v1/configuration/sftp-account/connection-details`);
            break;
          case "checkSftpPublicKey":
            result = await client.get(`${XDL_BASE}/v1/configuration/sftp-account/public-key/check-if-exist`);
            break;
          case "validateJob":
            if (!body) throw new Error("body is required for validateJob");
            result = await client.post(`${XDL_BASE}/v1/job/validate`, body);
            break;
          case "downloadJobDetails":
            if (!jobId) throw new Error("jobId is required for downloadJobDetails");
            result = await client.get(`${XDL_BASE}/v1/download/jobDetails/${jobId}`);
            break;
          case "downloadErrorLog":
            if (!jobId) throw new Error("jobId is required for downloadErrorLog");
            result = await client.get(`${XDL_BASE}/v1/download/errorLog/${jobId}`);
            break;
        }
        return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
      } catch (error) {
        return { content: [{ type: "text", text: `Error: ${formatError(error)}` }], isError: true };
      }
    }
  );
}
