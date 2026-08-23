import type { NextRequest } from "next/server";

/**
 * Studio 管理面同源代理：管理 API 设计上是 loopback（[studio] management_enabled），
 * 浏览器直连会有 CORS 与部署耦合问题，统一经此转发。
 * 上游地址取 `STRATUM_API_URL`（默认 http://127.0.0.1:8080）；
 * 只透传管理面需要的头（content-type / if-match 入，content-type / etag / location 出），永不缓存。
 */

export const dynamic = "force-dynamic";

const UPSTREAM = process.env.STRATUM_API_URL ?? "http://127.0.0.1:8080";

const REQUEST_HEADERS = ["content-type", "if-match"] as const;
const RESPONSE_HEADERS = ["content-type", "etag", "location"] as const;

async function forward(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const { path } = await context.params;
  const url = `${UPSTREAM}/${path.join("/")}${request.nextUrl.search}`;

  const headers = new Headers();
  for (const key of REQUEST_HEADERS) {
    const value = request.headers.get(key);
    if (value) headers.set(key, value);
  }

  const bodiless = request.method === "GET" || request.method === "HEAD";
  let upstream: Response;
  try {
    upstream = await fetch(url, {
      method: request.method,
      headers,
      body: bodiless ? undefined : await request.text(),
      cache: "no-store",
    });
  } catch {
    // 上游不可达：映射为管理面既有的 503 语义（code 对齐 studio_store_unavailable）
    return Response.json(
      {
        error: {
          code: "studio_store_unavailable",
          message: "the studio store is unavailable",
        },
      },
      { status: 503 },
    );
  }

  const responseHeaders = new Headers();
  for (const key of RESPONSE_HEADERS) {
    const value = upstream.headers.get(key);
    if (value) responseHeaders.set(key, value);
  }
  // 204/304 等 null-body 状态码不允许带响应体（Response 构造器约束）
  const nullBody = upstream.status === 204 || upstream.status === 304;
  return new Response(nullBody ? null : await upstream.text(), {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export { forward as DELETE, forward as GET, forward as POST, forward as PUT };
