"""REST 反代: /api/<mod>/<path> -> 下游 HTTP 服务。"""
from __future__ import annotations
import logging
import httpx
from fastapi import APIRouter, Request, Response
from .config import settings

log = logging.getLogger("apix.proxy")

_client: httpx.AsyncClient | None = None


async def get_client() -> httpx.AsyncClient:
    global _client
    if _client is None:
        _client = httpx.AsyncClient(timeout=httpx.Timeout(30.0, connect=5.0))
    return _client


async def close_client() -> None:
    global _client
    if _client is not None:
        await _client.aclose()
        _client = None


HOP_BY_HOP = {
    "host", "content-length", "connection", "keep-alive",
    "proxy-authenticate", "proxy-authorization", "te",
    "trailers", "transfer-encoding", "upgrade",
}


def make_proxy_router(mod: str, downstream: str) -> APIRouter:
    r = APIRouter()

    @r.api_route(
        "/{path:path}",
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
    )
    async def proxy(path: str, request: Request) -> Response:
        url = downstream.rstrip("/") + "/" + path
        if request.url.query:
            url += "?" + request.url.query

        body = await request.body()
        headers = {k: v for k, v in request.headers.items() if k.lower() not in HOP_BY_HOP}

        try:
            client = await get_client()
            upstream = await client.request(
                method=request.method, url=url, content=body, headers=headers,
            )
        except httpx.ConnectError as exc:
            log.warning("downstream %s unreachable: %s", mod, exc)
            return Response(
                status_code=503,
                content=(f'{{"code":503,"data":null,"message":"downstream {mod} unavailable","traceId":"proxy"}}').encode("utf-8"),
                media_type="application/json",
            )
        except Exception as exc:
            log.exception("proxy %s error", mod)
            return Response(
                status_code=502,
                content=(f'{{"code":502,"data":null,"message":"proxy error: {exc}","traceId":"proxy"}}').encode("utf-8"),
                media_type="application/json",
            )

        out_headers = {k: v for k, v in upstream.headers.items() if k.lower() not in HOP_BY_HOP}
        return Response(content=upstream.content, status_code=upstream.status_code, headers=out_headers)

    return r
