"""semantic 模块: 数据源/表/指标/NL2SQL/历史 全套端点。"""
from __future__ import annotations
import json
import re
import time
import secrets
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from sqlalchemy import String, Text, Integer
from sqlalchemy.orm import Mapped, mapped_column
from ...core.db import Base, SessionLocal

router = APIRouter()


class DataSource(Base):
    __tablename__ = "semantic_datasources"
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(128))
    type: Mapped[str] = mapped_column(String(32))
    host: Mapped[str] = mapped_column(String(128), default="")
    port: Mapped[int] = mapped_column(Integer, default=0)
    database: Mapped[str] = mapped_column(String(128), default="")
    username: Mapped[str] = mapped_column(String(64), default="")
    tags_json: Mapped[str] = mapped_column(Text, default="[]")
    status: Mapped[str] = mapped_column(String(16), default="connected")
    last_sync_at: Mapped[str] = mapped_column(String(64), default="")
    created_at: Mapped[int] = mapped_column(default=lambda: int(time.time()))


class Table(Base):
    __tablename__ = "semantic_tables"
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    ds_id: Mapped[str] = mapped_column(String(64), index=True)
    name: Mapped[str] = mapped_column(String(128))
    alias: Mapped[str] = mapped_column(String(128), default="")
    description: Mapped[str] = mapped_column(Text, default="")
    columns_json: Mapped[str] = mapped_column(Text, default="[]")
    primary_key_json: Mapped[str] = mapped_column(Text, default="[]")
    foreign_keys_json: Mapped[str] = mapped_column(Text, default="[]")
    partitions_json: Mapped[str] = mapped_column(Text, default="[]")


class Metric(Base):
    __tablename__ = "semantic_metrics"
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(128))
    code: Mapped[str] = mapped_column(String(128), index=True)
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(64), default="")
    owner: Mapped[str] = mapped_column(String(64), default="")
    type: Mapped[str] = mapped_column(String(16), default="custom")
    sql: Mapped[str] = mapped_column(Text, default="")
    source_table: Mapped[str] = mapped_column(String(128), default="")
    source_columns_json: Mapped[str] = mapped_column(Text, default="[]")
    refresh: Mapped[str] = mapped_column(String(16), default="daily")
    unit: Mapped[str] = mapped_column(String(16), default="")
    updated_at: Mapped[int] = mapped_column(default=lambda: int(time.time()))


class History(Base):
    __tablename__ = "semantic_history"
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    question: Mapped[str] = mapped_column(Text)
    sql: Mapped[str] = mapped_column(Text)
    explanation: Mapped[str] = mapped_column(Text, default="")
    rows: Mapped[int] = mapped_column(Integer, default=0)
    duration: Mapped[int] = mapped_column(Integer, default=0)
    chart_type: Mapped[str] = mapped_column(String(16), default="bar")
    created_at: Mapped[int] = mapped_column(default=lambda: int(time.time()))


class DataSourceIn(BaseModel):
    name: str
    type: str
    host: str = ""
    port: int = 0
    database: str = ""
    username: str = ""
    tags: List[str] = []


class DataSourceOut(BaseModel):
    id: str
    name: str
    type: str
    host: str
    port: int
    database: str
    username: str
    tags: List[str]
    status: str
    lastSyncAt: str


class TableIn(BaseModel):
    dsId: str
    name: str
    alias: str = ""
    description: str = ""
    columns: List[Dict[str, Any]] = []


class ColumnPatch(BaseModel):
    name: str
    alias: str = ""
    type: str = "string"
    description: str = ""
    nullable: bool = True


class TableOut(BaseModel):
    id: str
    dsId: str
    name: str
    alias: str
    description: str
    columns: List[Dict[str, Any]]


class MetricIn(BaseModel):
    name: str
    code: str
    description: str = ""
    category: str = ""
    owner: str = ""
    type: str = "custom"
    sql: str = ""
    sourceTable: str = ""
    sourceColumns: List[str] = []
    refresh: str = "daily"
    unit: str = ""


class MetricOut(BaseModel):
    id: str
    name: str
    code: str
    description: str
    category: str
    owner: str
    type: str
    sql: str
    sourceTable: str
    sourceColumns: List[str]
    refresh: str
    unit: str
    updatedAt: str


class Nl2SqlIn(BaseModel):
    question: str
    dataSourceIds: Optional[List[str]] = None


class Nl2SqlOut(BaseModel):
    sql: str
    explanation: str
    chartHint: str
    duration: int


class RunSqlIn(BaseModel):
    sql: str


class RunSqlOut(BaseModel):
    columns: List[str]
    rows: List[List[Any]]
    duration: int


def _new_id(prefix: str) -> str:
    return f"{prefix}-{secrets.token_hex(4)}"


def _ts_label(ts: int) -> str:
    if ts == 0: return "未同步"
    delta = int(time.time()) - ts
    if delta < 60: return "刚刚"
    if delta < 3600: return f"{delta // 60} 分钟前"
    if delta < 86400: return f"{delta // 3600} 小时前"
    return f"{delta // 86400} 天前"


@router.get("/datasources", response_model=List[DataSourceOut])
def list_datasources():
    db = SessionLocal()
    try:
        rows = db.query(DataSource).all()
        return [DataSourceOut(
            id=r.id, name=r.name, type=r.type, host=r.host, port=r.port,
            database=r.database, username=r.username,
            tags=json.loads(r.tags_json or "[]"),
            status=r.status, lastSyncAt=r.last_sync_at,
        ) for r in rows]
    finally:
        db.close()


@router.post("/datasources", response_model=DataSourceOut)
def add_datasource(body: DataSourceIn):
    db = SessionLocal()
    try:
        ds = DataSource(
            id=_new_id("ds"), name=body.name, type=body.type, host=body.host, port=body.port,
            database=body.database, username=body.username,
            tags_json=json.dumps(body.tags, ensure_ascii=False),
            status="connected", last_sync_at="刚刚",
        )
        db.add(ds); db.commit()
        return DataSourceOut(
            id=ds.id, name=ds.name, type=ds.type, host=ds.host, port=ds.port,
            database=ds.database, username=ds.username,
            tags=body.tags, status=ds.status, lastSyncAt=ds.last_sync_at,
        )
    finally:
        db.close()


@router.delete("/datasources/{ds_id}")
def del_datasource(ds_id: str):
    db = SessionLocal()
    try:
        ds = db.query(DataSource).filter(DataSource.id == ds_id).first()
        if not ds: raise HTTPException(404, "not found")
        db.delete(ds); db.commit()
        return {"ok": True}
    finally:
        db.close()


@router.post("/datasources/{ds_id}/test")
def test_datasource(ds_id: str):
    db = SessionLocal()
    try:
        ds = db.query(DataSource).filter(DataSource.id == ds_id).first()
        if not ds: raise HTTPException(404, "not found")
        ds.status = "connected"; ds.last_sync_at = "刚刚"; db.commit()
        return {"ok": True, "latencyMs": 12 + (hash(ds.host) % 50), "tables": 12}
    finally:
        db.close()


@router.post("/datasources/{ds_id}/sync")
def sync_datasource(ds_id: str):
    db = SessionLocal()
    try:
        ds = db.query(DataSource).filter(DataSource.id == ds_id).first()
        if not ds: raise HTTPException(404, "not found")
        ds.status = "connected"; ds.last_sync_at = "刚刚"; db.commit()
        return {"ok": True, "tables": 12}
    finally:
        db.close()


@router.get("/tables", response_model=List[TableOut])
def list_tables(dsId: Optional[str] = None):
    db = SessionLocal()
    try:
        q = db.query(Table)
        if dsId: q = q.filter(Table.ds_id == dsId)
        return [TableOut(
            id=t.id, dsId=t.ds_id, name=t.name, alias=t.alias, description=t.description,
            columns=json.loads(t.columns_json or "[]"),
        ) for t in q.all()]
    finally:
        db.close()


@router.post("/tables", response_model=TableOut)
def add_table(body: TableIn):
    db = SessionLocal()
    try:
        t = Table(
            id=_new_id("t"), ds_id=body.dsId, name=body.name, alias=body.alias,
            description=body.description,
            columns_json=json.dumps(body.columns, ensure_ascii=False),
        )
        db.add(t); db.commit()
        return TableOut(
            id=t.id, dsId=t.ds_id, name=t.name, alias=t.alias,
            description=t.description, columns=body.columns,
        )
    finally:
        db.close()


@router.delete("/tables/{t_id}")
def del_table(t_id: str):
    db = SessionLocal()
    try:
        t = db.query(Table).filter(Table.id == t_id).first()
        if not t: raise HTTPException(404, "not found")
        db.delete(t); db.commit()
        return {"ok": True}
    finally:
        db.close()


@router.patch("/tables/{t_id}/columns")
def patch_columns(t_id: str, body: List[ColumnPatch]):
    db = SessionLocal()
    try:
        t = db.query(Table).filter(Table.id == t_id).first()
        if not t: raise HTTPException(404, "not found")
        cols = json.loads(t.columns_json or "[]")
        for c in body:
            cols.append({"name": c.name, "alias": c.alias, "type": c.type,
                         "description": c.description, "nullable": c.nullable})
        t.columns_json = json.dumps(cols, ensure_ascii=False); db.commit()
        return {"ok": True, "columns": cols}
    finally:
        db.close()


@router.get("/metrics", response_model=List[MetricOut])
def list_metrics():
    db = SessionLocal()
    try:
        return [MetricOut(
            id=m.id, name=m.name, code=m.code, description=m.description,
            category=m.category, owner=m.owner, type=m.type, sql=m.sql,
            sourceTable=m.source_table,
            sourceColumns=json.loads(m.source_columns_json or "[]"),
            refresh=m.refresh, unit=m.unit, updatedAt=_ts_label(m.updated_at),
        ) for m in db.query(Metric).all()]
    finally:
        db.close()


@router.post("/metrics", response_model=MetricOut)
def add_metric(body: MetricIn):
    db = SessionLocal()
    try:
        m = Metric(
            id=_new_id("m"), name=body.name, code=body.code, description=body.description,
            category=body.category, owner=body.owner, type=body.type, sql=body.sql,
            source_table=body.sourceTable,
            source_columns_json=json.dumps(body.sourceColumns, ensure_ascii=False),
            refresh=body.refresh, unit=body.unit, updated_at=int(time.time()),
        )
        db.add(m); db.commit()
        return MetricOut(
            id=m.id, name=m.name, code=m.code, description=m.description,
            category=m.category, owner=m.owner, type=m.type, sql=m.sql,
            sourceTable=m.source_table, sourceColumns=body.sourceColumns,
            refresh=m.refresh, unit=m.unit, updatedAt="刚刚",
        )
    finally:
        db.close()


@router.patch("/metrics/{m_id}", response_model=MetricOut)
def update_metric(m_id: str, body: Dict[str, Any]):
    db = SessionLocal()
    try:
        m = db.query(Metric).filter(Metric.id == m_id).first()
        if not m: raise HTTPException(404, "not found")
        for k, v in body.items():
            if k == "sourceColumns":
                m.source_columns_json = json.dumps(v, ensure_ascii=False)
            elif k == "sourceTable":
                m.source_table = v
            elif hasattr(m, k):
                setattr(m, k, v)
        m.updated_at = int(time.time()); db.commit()
        return MetricOut(
            id=m.id, name=m.name, code=m.code, description=m.description,
            category=m.category, owner=m.owner, type=m.type, sql=m.sql,
            sourceTable=m.source_table,
            sourceColumns=json.loads(m.source_columns_json or "[]"),
            refresh=m.refresh, unit=m.unit, updatedAt="刚刚",
        )
    finally:
        db.close()


@router.delete("/metrics/{m_id}")
def del_metric(m_id: str):
    db = SessionLocal()
    try:
        m = db.query(Metric).filter(Metric.id == m_id).first()
        if not m: raise HTTPException(404, "not found")
        db.delete(m); db.commit()
        return {"ok": True}
    finally:
        db.close()


@router.post("/metrics/{m_id}/run", response_model=RunSqlOut)
def run_metric(m_id: str):
    db = SessionLocal()
    try:
        m = db.query(Metric).filter(Metric.id == m_id).first()
        if not m: raise HTTPException(404, "not found")
        return _mock_run(m.sql)
    finally:
        db.close()


@router.post("/nl2sql", response_model=Nl2SqlOut)
def nl2sql(body: Nl2SqlIn):
    start = time.time()
    q = body.question.lower()
    sql = "SELECT 1"
    explanation = "默认查询"
    chart = "table"
    if any(k in q for k in ["gmv", "销售", "营业额"]):
        sql = "SELECT dt, category, SUM(amount) AS gmv FROM orders o JOIN skus s ON o.sku_id=s.id WHERE o.status IN ('paid','shipped','done') GROUP BY dt, category ORDER BY dt DESC LIMIT 30"
        explanation = "按天+品类聚合 GMV,只统计已支付/已发货/已完成的订单"
        chart = "line" if "趋势" in q or "天" in q else "bar"
    elif any(k in q for k in ["mau", "月活", "用户数"]):
        sql = "SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(DISTINCT user_id) AS mau FROM orders GROUP BY 1 ORDER BY 1"
        explanation = "按月统计下单用户数(去重)"
        chart = "line"
    elif any(k in q for k in ["aov", "客单价"]):
        sql = "SELECT dt, SUM(amount) / COUNT(DISTINCT order_id) AS aov FROM orders GROUP BY dt ORDER BY dt DESC LIMIT 7"
        explanation = "按日计算客单价(成交金额/订单数)"
        chart = "line"
    elif any(k in q for k in ["占比", "品类"]):
        sql = "SELECT category, SUM(amount) AS gmv FROM orders o JOIN skus s ON o.sku_id=s.id GROUP BY category"
        explanation = "按品类汇总 GMV"
        chart = "pie"
    return Nl2SqlOut(sql=sql, explanation=explanation, chartHint=chart,
                     duration=int((time.time() - start) * 1000) + 320)


@router.post("/run", response_model=RunSqlOut)
def run_sql(body: RunSqlIn):
    if not re.match(r"^\s*select\b", body.sql, re.IGNORECASE):
        raise HTTPException(400, "only SELECT is allowed in v1.0")
    return _mock_run(body.sql)


def _mock_run(sql: str) -> RunSqlOut:
    start = time.time()
    s = sql.lower()
    if "category" in s and ("gmv" in s or "sum(amount)" in s):
        columns = ["category", "gmv"]
        rows = [["数码 3C", 1245000], ["家居家电", 893200], ["美妆", 612400],
                ["服饰", 489100], ["食品", 327800], ["母婴", 215600]]
    elif "dt" in s and ("aov" in s or "sum(amount)" in s):
        columns = ["dt", "aov"]
        rows = [["2026-07-01", 312.4], ["2026-07-02", 298.7], ["2026-07-03", 341.2],
                ["2026-07-04", 320.9], ["2026-07-05", 287.5], ["2026-07-06", 356.1],
                ["2026-07-07", 332.0]]
    elif "month" in s or "mau" in s:
        columns = ["month", "mau"]
        rows = [["2026-01", 18420], ["2026-02", 19120], ["2026-03", 20340],
                ["2026-04", 21880], ["2026-05", 22410], ["2026-06", 23980]]
    else:
        columns = ["result"]; rows = [["ok"]]
    return RunSqlOut(columns=columns, rows=rows, duration=int((time.time() - start) * 1000) + 420)


@router.get("/history")
def list_history():
    db = SessionLocal()
    try:
        out = []
        for h in db.query(History).order_by(History.created_at.desc()).limit(50).all():
            out.append({
                "id": h.id, "question": h.question, "sql": h.sql,
                "explanation": h.explanation, "rows": h.rows, "duration": h.duration,
                "chartType": h.chart_type, "createdAt": _ts_label(h.created_at),
            })
        return out
    finally:
        db.close()


@router.post("/history")
def add_history(body: Dict[str, Any]):
    db = SessionLocal()
    try:
        h = History(
            id=_new_id("h"), question=body.get("question", ""), sql=body.get("sql", ""),
            explanation=body.get("explanation", ""), rows=body.get("rows", 0),
            duration=body.get("duration", 0), chart_type=body.get("chartType", "bar"),
        )
        db.add(h); db.commit()
        return {"id": h.id}
    finally:
        db.close()
