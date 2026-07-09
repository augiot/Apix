"""统一响应包装中间件: JSON 响应统一 {code, data, message, traceId}。"""
from __future__ import annotations
import json
import uuid
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response, JSONResponse
from fastapi import HTTPException


SKIP_PATHS = {"/health", "/docs", "/openapi.json", "/redoc"}


class UnifiedResponseMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.url.path in SKIP_PATHS:
            return await call_next(request)

        try:
            response = await call_next(request)
        except HTTPException as exc:
            return JSONResponse(
                status_code=exc.status_code,
                content={"code": exc.status_code, "data": None,
                         "message": str(exc.detail), "traceId": str(uuid.uuid4())},
            )

        ctype = response.headers.get("content-type", "")
        if "application/json" not in ctype:
            return response

        body = b""
        async for chunk in response.body_iterator:
            body += chunk
        try:
            payload = json.loads(body) if body else None
        except Exception:
            return Response(content=body, status_code=response.status_code,
                            headers=dict(response.headers), media_type=response.media_type)

        if isinstance(payload, dict) and set(payload.keys()) >= {"code", "data", "message", "traceId"}:
            return Response(content=body, status_code=response.status_code,
                            headers=dict(response.headers), media_type=response.media_type)

        wrapped = {
            "code": 0 if response.status_code < 400 else response.status_code,
            "data": payload,
            "message": "ok" if response.status_code < 400 else "error",
            "traceId": str(uuid.uuid4()),
        }
        new_body = json.dumps(wrapped, ensure_ascii=False, default=str).encode("utf-8")
        headers = dict(response.headers)
        headers["content-length"] = str(len(new_body))
        return Response(content=new_body, status_code=response.status_code,
                        headers=headers, media_type="application/json")
