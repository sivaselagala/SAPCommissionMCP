import { z } from "zod";

export const CommonQueryParams = z.object({
  filter: z.string().optional().describe("OData filter expression, e.g. 'name eq Test' or 'effectiveStartDate ge 1/1/2024'"),
  select: z.string().optional().describe("Comma-separated field names to return, e.g. 'name,id'"),
  expand: z.string().optional().describe("Comma-separated related fields to expand, e.g. 'position,participant'"),
  orderBy: z.string().optional().describe("Sort expression, e.g. 'name asc' or 'hireDate desc'"),
  skip: z.number().int().min(0).optional().describe("Number of records to skip (pagination offset, default 0)"),
  top: z.number().int().min(1).max(100).optional().describe("Max records to return (default 10, max 100)"),
  inlineCount: z.boolean().optional().describe("Include total count in response (default false)"),
});

export type CommonQueryParamsType = z.infer<typeof CommonQueryParams>;

export const CrudAction = z.enum(["list", "get", "create", "update", "delete"]);
export type CrudActionType = z.infer<typeof CrudAction>;

export function buildQueryString(params: CommonQueryParamsType & Record<string, unknown>): Record<string, string | number | boolean> {
  const query: Record<string, string | number | boolean> = {};
  if (params.filter) query["$filter"] = params.filter;
  if (params.select) query["select"] = params.select;
  if (params.expand) query["expand"] = params.expand;
  if (params.orderBy) query["orderBy"] = params.orderBy;
  if (params.skip !== undefined) query["skip"] = params.skip;
  if (params.top !== undefined) query["top"] = params.top;
  if (params.inlineCount !== undefined) query["inlineCount"] = params.inlineCount;
  return query;
}

export function formatError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null) return JSON.stringify(error);
  return String(error);
}
