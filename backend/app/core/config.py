"""统一配置。环境变量集中读,避免散落。"""
from __future__ import annotations
import os
from dataclasses import dataclass, field
from typing import Dict


@dataclass
class Settings:
    host: str = "0.0.0.0"
    port: int = 5095
    db_url: str = "sqlite:////workspace/backend/data/apix.db"
    jwt_secret: str = "dev-secret-change-me-please"
    jwt_alg: str = "HS256"
    jwt_ttl_min: int = 60 * 12
    cors_origins: list = field(default_factory=lambda: [
        "http://localhost:5173", "http://127.0.0.1:5173",
    ])
    # 默认指向 mock 下游 6000,真实部署改 APIX_AGENT_URL=5091 等
    agent_url: str = "http://127.0.0.1:6000"
    file_url:  str = "http://127.0.0.1:6000"
    memory_url:str = "http://127.0.0.1:6000"
    task_url:  str = "http://127.0.0.1:6000"
    keji_url:      str = "http://127.0.0.1:8000"
    openagent_url: str = "http://127.0.0.1:8001"

    def downstream_map(self) -> Dict[str, str]:
        return {
            "agent":   self.agent_url,
            "file":    self.file_url,
            "memory":  self.memory_url,
            "task":    self.task_url,
            "keji":    self.keji_url,
            "openagent": self.openagent_url,
            "agent_ws": self.agent_url,
        }


def load_settings() -> Settings:
    s = Settings()
    if os.getenv("APIX_PORT"): s.port = int(os.getenv("APIX_PORT"))
    if os.getenv("APIX_DB_URL"): s.db_url = os.getenv("APIX_DB_URL")
    if os.getenv("APIX_JWT_SECRET"): s.jwt_secret = os.getenv("APIX_JWT_SECRET")
    if os.getenv("APIX_AGENT_URL"): s.agent_url = os.getenv("APIX_AGENT_URL")
    if os.getenv("APIX_FILE_URL"): s.file_url = os.getenv("APIX_FILE_URL")
    if os.getenv("APIX_MEMORY_URL"): s.memory_url = os.getenv("APIX_MEMORY_URL")
    if os.getenv("APIX_TASK_URL"): s.task_url = os.getenv("APIX_TASK_URL")
    return s


settings = load_settings()
