export class ApiError extends Error {
  public fieldErrors: Record<string, string>;
  public status: number;

  constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors || {};
  }
}

export async function fetchApi<T = any>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  
  if (!res.ok) {
    let errorMsg = "An unexpected error occurred.";
    let fieldErrors: Record<string, string> | undefined = undefined;

    try {
      const data = await res.json();
      if (data.error) errorMsg = data.error;
      if (data.fieldErrors) fieldErrors = data.fieldErrors;
    } catch (e) {
      // Failed to parse JSON, use status text
      errorMsg = res.statusText || errorMsg;
    }

    throw new ApiError(errorMsg, res.status, fieldErrors);
  }

  return res.json() as Promise<T>;
}
