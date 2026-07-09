"""密码哈希 + JWT 签发/校验。用 pbkdf2_sha256 替代 bcrypt。"""
from __future__ import annotations
import time
from typing import Optional, Dict, Any
from jose import jwt
from passlib.context import CryptContext
from .config import settings

_pwd = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


def hash_password(plain: str) -> str:
    return _pwd.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return _pwd.verify(plain, hashed)
    except Exception:
        return False


def issue_token(sub: str, extra: Optional[Dict[str, Any]] = None) -> str:
    now = int(time.time())
    payload = {"sub": sub, "iat": now, "exp": now + settings.jwt_ttl_min * 60}
    if extra: payload.update(extra)
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_alg)


def decode_token(token: str) -> Dict[str, Any]:
    return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_alg])
