import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import * as dotenv from "dotenv";

dotenv.config();

interface TokenCache {
  token: string;
  expiresAt: number;
}

export class SAPClient {
  private http: AxiosInstance;
  private tokenCache: TokenCache | null = null;

  constructor() {
    const domainUrl = process.env.SAP_DOMAIN_URL;
    if (!domainUrl) {
      throw new Error("SAP_DOMAIN_URL environment variable is required");
    }
    this.http = axios.create({
      baseURL: domainUrl,
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": "en-US",
      },
    });
  }

  private async getToken(): Promise<string> {
    const now = Date.now();
    if (this.tokenCache && this.tokenCache.expiresAt > now + 60_000) {
      return this.tokenCache.token;
    }

    const clientId = process.env.SAP_CLIENT_ID;
    const clientSecret = process.env.SAP_CLIENT_SECRET;
    const iasUrl = process.env.SAP_IAS_URL;

    if (!clientId || !clientSecret || !iasUrl) {
      throw new Error("SAP_CLIENT_ID, SAP_CLIENT_SECRET, and SAP_IAS_URL are required for OAuth2");
    }

    const tokenUrl = `${iasUrl}/oauth2/token`;
    const params = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    });

    const response = await axios.post<{ access_token: string; expires_in: number }>(tokenUrl, params.toString(), {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    this.tokenCache = {
      token: response.data.access_token,
      expiresAt: now + response.data.expires_in * 1000,
    };
    return this.tokenCache.token;
  }

  async request<T = unknown>(
    method: string,
    path: string,
    params?: Record<string, string | number | boolean>,
    body?: unknown
  ): Promise<T> {
    const token = await this.getToken();

    const config: AxiosRequestConfig = {
      method,
      url: path,
      headers: { Authorization: `Bearer ${token}` },
      params,
    };

    if (body !== undefined) {
      config.data = body;
    }

    try {
      const response = await this.http.request<T>(config);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const status = error.response.status;
        const data = error.response.data;
        const message = typeof data === "object" ? JSON.stringify(data) : String(data);
        throw new Error(`SAP API error ${status}: ${message}`);
      }
      throw error;
    }
  }

  async get<T = unknown>(path: string, params?: Record<string, string | number | boolean>): Promise<T> {
    return this.request<T>("GET", path, params);
  }

  async post<T = unknown>(path: string, body: unknown, params?: Record<string, string | number | boolean>): Promise<T> {
    return this.request<T>("POST", path, params, body);
  }

  async put<T = unknown>(path: string, body: unknown, params?: Record<string, string | number | boolean>): Promise<T> {
    return this.request<T>("PUT", path, params, body);
  }

  async delete<T = unknown>(path: string, params?: Record<string, string | number | boolean>): Promise<T> {
    return this.request<T>("DELETE", path, params);
  }
}

let _client: SAPClient | null = null;

export function getClient(): SAPClient {
  if (!_client) {
    _client = new SAPClient();
  }
  return _client;
}
