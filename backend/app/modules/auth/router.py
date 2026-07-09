"""auth 模块: User 模型 + login/me/register + 3 seed 用户。"""
from __future__ import annotations
import time
import secrets
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column
from ...core.db import Base, SessionLocal
from ...core.security import hash_password, verify_password, issue_token, decode_token

router = APIRouter()


class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(256))
    name: Mapped[str] = mapped_column(String(64))
    email: Mapped[str] = mapped_column(String(128), default="")
    role: Mapped[str] = mapped_column(String(16), default="member")
    created_at: Mapped[int] = mapped_column(default=lambda: int(time.time()))


class LoginIn(BaseModel):
    username: str
    password: str


class RegisterIn(BaseModel):
    username: str
    password: str
    name: str = ""
    email: str = ""


class UserOut(BaseModel):
    id: str
    username: str
    name: str
    email: str
    role: str


class LoginOut(BaseModel):
    token: str
    user: UserOut


def _to_user_out(u: User) -> UserOut:
    return UserOut(id=u.id, username=u.username, name=u.name, email=u.email, role=u.role)


def _current_user(authorization: Optional[str] = Header(None)) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="missing bearer token")
    token = authorization.split(" ", 1)[1]
    try:
        payload = decode_token(token)
    except Exception as exc:
        raise HTTPException(status_code=401, detail=f"invalid token: {exc}")
    sub = payload.get("sub")
    if not sub:
        raise HTTPException(status_code=401, detail="token missing sub")
    db = SessionLocal()
    try:
        u = db.query(User).filter(User.id == sub).first()
        if not u:
            raise HTTPException(status_code=401, detail="user not found")
        return u
    finally:
        db.close()


def require_role(*roles: str):
    def _dep(authorization: Optional[str] = Header(None)) -> User:
        u = _current_user(authorization)
        if u.role not in roles:
            raise HTTPException(status_code=403, detail=f"requires role in {roles}")
        return u
    return _dep


@router.post("/login", response_model=LoginOut)
def login(body: LoginIn):
    db = SessionLocal()
    try:
        u = db.query(User).filter(User.username == body.username).first()
        if not u or not verify_password(body.password, u.password_hash):
            raise HTTPException(status_code=401, detail="invalid username or password")
        token = issue_token(u.id, {"role": u.role, "username": u.username})
        return LoginOut(token=token, user=_to_user_out(u))
    finally:
        db.close()


@router.post("/register", response_model=UserOut)
def register(body: RegisterIn):
    db = SessionLocal()
    try:
        if db.query(User).filter(User.username == body.username).first():
            raise HTTPException(status_code=409, detail="username taken")
        u = User(
            id="u-" + secrets.token_hex(4),
            username=body.username,
            password_hash=hash_password(body.password),
            name=body.name or body.username,
            email=body.email,
            role="member",
        )
        db.add(u); db.commit(); db.refresh(u)
        return _to_user_out(u)
    finally:
        db.close()


@router.get("/me", response_model=UserOut)
def me(authorization: Optional[str] = Header(None)):
    return _to_user_out(_current_user(authorization))


def ensure_seed() -> None:
    db = SessionLocal()
    try:
        seeds = [
            ("admin",    "admin123", "Admin",    "admin@apix.local",   "admin"),
            ("apixdemo", "demo123",  "Demo",     "demo@apix.local",    "member"),
            ("readonly", "readonly", "ReadOnly", "readonly@apix.local","readonly"),
        ]
        for username, pwd, name, email, role in seeds:
            if db.query(User).filter(User.username == username).first():
                continue
            db.add(User(
                id="u-" + secrets.token_hex(4),
                username=username, password_hash=hash_password(pwd),
                name=name, email=email, role=role,
            ))
        db.commit()
    finally:
        db.close()
