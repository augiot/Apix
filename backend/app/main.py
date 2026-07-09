"""FastAPI 5095 统一网关入口。"""
from __future__ import annotations
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .core.db import init_db
from .core.unified import UnifiedResponseMiddleware
from .core.proxy import make_proxy_router, close_client
from .core.agent_ws import router as agent_ws_router
from .modules.auth.router import router as auth_router, ensure_seed
from .modules.semantic.router import router as semantic_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("apix")


@asynccontextmanager
async def lifespan(app: FastAPI):
    log.info("init db…"); init_db()
    log.info("seed users…"); ensure_seed()
    log.info("startup done. downstream=%s", settings.downstream_map())
    yield
    log.info("shutdown: closing httpx client")
    await close_client()


app = FastAPI(title="Apix Web Gateway", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins,
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.add_middleware(UnifiedResponseMiddleware)


@app.get("/health")
def health():
    return {"status": "ok", "port": settings.port}


app.include_router(auth_router,     prefix="/api/auth",     tags=["auth"])
app.include_router(semantic_router, prefix="/api/semantic", tags=["semantic"])
app.include_router(agent_ws_router, prefix="/api/agent",    tags=["agent-ws"])

ROUTES = settings.downstream_map()
for mod, downstream in ROUTES.items():
    if mod == "agent_ws":
        continue
    app.include_router(make_proxy_router(mod, downstream), prefix=f"/api/{mod}", tags=[f"proxy-{mod}"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.host, port=settings.port, reload=False)
