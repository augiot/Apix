"""WS 反代: /api/agent/ws/{platform}/{client_id} -> AGENT。"""
from __future__ import annotations
import asyncio
import inspect
import logging
import json
from typing import Optional
import websockets
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from .config import settings

log = logging.getLogger("apix.agent_ws")
router = APIRouter()


def _connect_kwargs(extra_headers: list) -> dict:
    sig = inspect.signature(websockets.connect)
    kw = {"max_size": 64 * 1024 * 1024}
    if "additional_headers" in sig.parameters:
        kw["additional_headers"] = extra_headers
    elif "extra_headers" in sig.parameters:
        kw["extra_headers"] = extra_headers
    return kw


@router.websocket("/ws/{platform}/{client_id}")
async def agent_ws(
    websocket: WebSocket,
    platform: str,
    client_id: str,
    token: Optional[str] = Query(None),
):
    await websocket.accept()

    base = settings.agent_url.replace("http://", "ws://").replace("https://", "wss://")
    target = f"{base.rstrip('/')}/ws/{platform}/{client_id}"
    if token:
        target += f"?token={token}"

    extra_headers = []
    if token:
        extra_headers.append(("Authorization", f"Bearer {token}"))

    kw = _connect_kwargs(extra_headers)
    log.info("agent_ws open platform=%s client_id=%s -> %s", platform, client_id, target)

    try:
        async with websockets.connect(target, **kw) as upstream:
            async def client_to_upstream():
                try:
                    while True:
                        msg = await websocket.receive_text()
                        await upstream.send(msg)
                except WebSocketDisconnect:
                    try: await upstream.close()
                    except Exception: pass
                except Exception as exc:
                    log.debug("client_to_upstream end: %s", exc)

            async def upstream_to_client():
                try:
                    async for raw in upstream:
                        await websocket.send_text(raw)
                except websockets.ConnectionClosed:
                    pass
                except Exception as exc:
                    log.debug("upstream_to_client end: %s", exc)
                finally:
                    try: await websocket.close()
                    except Exception: pass

            t1 = asyncio.create_task(client_to_upstream())
            t2 = asyncio.create_task(upstream_to_client())
            done, pending = await asyncio.wait({t1, t2}, return_when=asyncio.FIRST_COMPLETED)
            for t in pending:
                t.cancel()
    except Exception as exc:
        log.warning("agent_ws upstream error: %s", exc)
        try:
            await websocket.send_text(json.dumps({"action": "error", "data": {"message": str(exc)}}))
        except Exception:
            pass
    finally:
        try: await websocket.close()
        except Exception: pass
