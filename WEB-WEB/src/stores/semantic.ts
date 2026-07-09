import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { USE_MOCK, get, post, patch } from '@/api/client'

export interface DataSource {
  id: string
  name: string
  type: 'mysql' | 'postgresql' | 'clickhouse' | 'doris' | 'sqlite'
  host: string
  port: number
  database: string
  username: string
  tables: number
  status: 'connected' | 'syncing' | 'error' | 'disconnected'
  lastSyncAt: string
  owner: string
  tags: string[]
}

export interface SemanticTable {
  id: string
  dsId: string
  name: string
  alias: string
  description: string
  columns: SemanticColumn[]
  primaryKey: string[]
  foreignKeys: { column: string; refTable: string; refColumn: string }[]
  partitions?: string[]
}

export interface SemanticColumn {
  name: string
  alias: string
  type: 'string' | 'number' | 'date' | 'boolean' | 'enum'
  description: string
  nullable: boolean
  enumValues?: string[]
  sampleValues?: string[]
}

export interface Metric {
  id: string
  name: string
  code: string
  description: string
  category: string
  owner: string
  type: 'sum' | 'count' | 'avg' | 'max' | 'min' | 'ratio' | 'custom'
  sql: string
  sourceTable: string
  sourceColumns: string[]
  refresh: 'realtime' | 'hourly' | 'daily' | 'weekly'
  unit?: string
  updatedAt: string
}

export interface NlQueryHistory {
  id: string
  question: string
  sql: string
  explanation: string
  rows: number
  duration: number
  createdAt: string
  chartType?: 'bar' | 'line' | 'pie' | 'table'
}

const initialSources: DataSource[] = [
  {
    id: 'ds1', name: '销售数据仓库', type: 'mysql', host: '10.0.3.21', port: 3306,
    database: 'sales_dw', username: 'readonly',
    tables: 12, status: 'connected', lastSyncAt: '5 分钟前', owner: '数据团队',
    tags: ['核心', '生产']
  },
  {
    id: 'ds2', name: '用户行为日志', type: 'clickhouse', host: '10.0.5.12', port: 8123,
    database: 'analytics', username: 'etl',
    tables: 38, status: 'connected', lastSyncAt: '1 小时前', owner: '数据团队',
    tags: ['埋点', '宽表']
  },
  {
    id: 'ds3', name: '业务订单库', type: 'postgresql', host: '10.0.4.7', port: 5432,
    database: 'order_db', username: 'analytics',
    tables: 24, status: 'syncing', lastSyncAt: '同步中…', owner: '订单团队',
    tags: ['核心', 'OLTP']
  },
  {
    id: 'ds4', name: '财务对账库', type: 'mysql', host: '10.0.7.3', port: 3306,
    database: 'finance', username: 'finance_ro',
    tables: 8, status: 'error', lastSyncAt: '昨天 18:22 · 连接超时', owner: '财务团队',
    tags: ['敏感']
  }
]

const initialTables: SemanticTable[] = [
  {
    id: 't_orders', dsId: 'ds1', name: 'orders', alias: '订单主表',
    description: '订单主数据，包含订单号、用户、金额、状态等核心字段',
    primaryKey: ['order_id'],
    foreignKeys: [
      { column: 'user_id', refTable: 'users', refColumn: 'id' },
      { column: 'sku_id',  refTable: 'skus',  refColumn: 'id' }
    ],
    partitions: ['dt'],
    columns: [
      { name: 'order_id',  alias: '订单号', type: 'string', description: '全局唯一订单号', nullable: false, sampleValues: ['SO2026060001', 'SO2026060002'] },
      { name: 'user_id',   alias: '用户 ID', type: 'string', description: '下单用户', nullable: false },
      { name: 'sku_id',    alias: '商品 ID', type: 'string', description: '商品 SKU', nullable: false },
      { name: 'amount',    alias: '订单金额', type: 'number', description: '用户实付金额（元）', nullable: false },
      { name: 'status',    alias: '订单状态', type: 'enum',   description: '订单生命周期', nullable: false, enumValues: ['paid', 'shipped', 'done', 'refund'] },
      { name: 'created_at',alias: '下单时间', type: 'date',   description: '订单创建时间', nullable: false },
      { name: 'dt',        alias: '分区日期', type: 'string', description: 'yyyymmdd', nullable: false }
    ]
  },
  {
    id: 't_users', dsId: 'ds1', name: 'users', alias: '用户表',
    description: '用户基础信息表',
    primaryKey: ['id'],
    foreignKeys: [],
    columns: [
      { name: 'id',         alias: '用户 ID',  type: 'string', description: '', nullable: false },
      { name: 'name',       alias: '姓名',     type: 'string', description: '', nullable: true },
      { name: 'level',      alias: '会员等级', type: 'enum',   description: 'T0 - T6', nullable: false, enumValues: ['T0','T1','T2','T3','T4','T5','T6'] },
      { name: 'created_at', alias: '注册时间', type: 'date',   description: '', nullable: false },
      { name: 'region',     alias: '所在大区', type: 'enum',   description: '', nullable: false, enumValues: ['华东','华北','华南','西南','西北','东北'] }
    ]
  },
  {
    id: 't_skus', dsId: 'ds1', name: 'skus', alias: '商品表',
    description: '商品 SKU 主数据',
    primaryKey: ['id'],
    foreignKeys: [],
    columns: [
      { name: 'id',       alias: '商品 ID', type: 'string', description: '', nullable: false },
      { name: 'title',    alias: '商品名',  type: 'string', description: '', nullable: false },
      { name: 'category', alias: '品类',    type: 'enum',   description: '一级品类', nullable: false, enumValues: ['数码 3C','家居家电','美妆','服饰','食品','母婴'] },
      { name: 'price',    alias: '标价',    type: 'number', description: '', nullable: false }
    ]
  }
]

const initialMetrics: Metric[] = [
  { id: 'm1', name: '日销售 GMV', code: 'sales.gmv.daily', category: '销售', owner: '数据团队', type: 'sum',
    sql: 'SELECT dt, SUM(amount) AS gmv FROM orders WHERE status IN (\'paid\',\'shipped\',\'done\') GROUP BY dt',
    sourceTable: 'orders', sourceColumns: ['amount','status','dt'],
    description: '每日成交 GMV（含已支付、已发货、已完成订单）',
    refresh: 'hourly', unit: '元', updatedAt: '2 小时前' },
  { id: 'm2', name: '月活用户数', code: 'user.mau', category: '用户', owner: '数据团队', type: 'count',
    sql: 'SELECT DATE_FORMAT(created_at, \'%Y-%m\') AS month, COUNT(DISTINCT user_id) AS mau FROM orders GROUP BY 1',
    sourceTable: 'orders', sourceColumns: ['user_id','created_at'],
    description: '每月下单用户数（去重）',
    refresh: 'daily', unit: '人', updatedAt: '昨天' },
  { id: 'm3', name: '客单价', code: 'sales.aov', category: '销售', owner: '数据团队', type: 'custom',
    sql: 'SELECT dt, SUM(amount) / COUNT(DISTINCT order_id) AS aov FROM orders GROUP BY dt',
    sourceTable: 'orders', sourceColumns: ['amount','order_id','dt'],
    description: '平均每个订单的金额',
    refresh: 'daily', unit: '元', updatedAt: '3 天前' },
  { id: 'm4', name: '品类销售占比', code: 'sales.category.share', category: '销售', owner: '数据团队', type: 'ratio',
    sql: 'SELECT category, SUM(amount) AS gmv FROM orders JOIN skus ON orders.sku_id = skus.id GROUP BY category',
    sourceTable: 'orders,skus', sourceColumns: ['amount','sku_id','category'],
    description: '各品类销售额及占比',
    refresh: 'daily', unit: '%', updatedAt: '今天' }
]

const initialHistory: NlQueryHistory[] = [
  { id: 'h1', question: '上月华东区新客 GMV 同比', sql: 'SELECT region, SUM(amount) FROM orders o JOIN users u ON o.user_id=u.id WHERE ... GROUP BY region', explanation: '按地区聚合 GMV，过滤新客（首次下单）', rows: 6, duration: 1240, createdAt: '10 分钟前', chartType: 'bar' },
  { id: 'h2', question: '最近 7 天客单价趋势', sql: 'SELECT dt, AVG(amount) FROM orders GROUP BY dt LIMIT 7', explanation: '按日聚合平均订单金额', rows: 7, duration: 820, createdAt: '今天 14:20', chartType: 'line' }
]

export const useSemanticStore = defineStore('semantic', () => {
  const dataSources = ref<DataSource[]>(initialSources)
  const tables = ref<SemanticTable[]>(initialTables)
  const metrics = ref<Metric[]>(initialMetrics)
  const history = ref<NlQueryHistory[]>(initialHistory)

  const connectedCount = computed(() => dataSources.value.filter(s => s.status === 'connected').length)
  const tablesCount = computed(() => tables.value.length)
  const metricsCount = computed(() => metrics.value.length)

  const loadAll = async () => {
    if (USE_MOCK) return
    try {
      const [ds, mt, h] = await Promise.all([
        get<any[]>('/api/semantic/datasources'),
        get<any[]>('/api/semantic/metrics'),
        get<any[]>('/api/semantic/history').catch(() => []),
      ])
      dataSources.value = (ds || []).map((d: any) => ({
        id: d.id, name: d.name, type: d.type, host: d.host, port: d.port,
        database: d.database, username: d.username, tables: 0,
        status: d.status, lastSyncAt: d.lastSyncAt, owner: '', tags: d.tags || [],
      }))
      metrics.value = (mt || []).map((m: any) => ({
        id: m.id, name: m.name, code: m.code, description: m.description,
        category: m.category, owner: m.owner, type: m.type, sql: m.sql,
        sourceTable: m.sourceTable, sourceColumns: m.sourceColumns || [],
        refresh: m.refresh, unit: m.unit, updatedAt: m.updatedAt,
      }))
      if (Array.isArray(h)) {
        history.value = h.map((x: any) => ({
          id: x.id, question: x.question, sql: x.sql, explanation: x.explanation,
          rows: x.rows, duration: x.duration, createdAt: x.createdAt, chartType: x.chartType,
        }))
      }
    } catch (e) { /* ignore */ }
  }

  function getDs(id: string) { return dataSources.value.find(s => s.id === id) }
  function getTable(id: string) { return tables.value.find(t => t.id === id) }
  function getMetric(id: string) { return metrics.value.find(m => m.id === id) }

  function addDs(ds: Omit<DataSource, 'id'>) {
    if (USE_MOCK) {
      const id = 'ds' + (dataSources.value.length + 1)
      dataSources.value.push({ id, ...ds })
      return id
    }
    post('/api/semantic/datasources', ds).catch(() => {})
    const id = 'ds-pending-' + Date.now()
    dataSources.value.push({ id, ...ds })
    return id
  }
  function removeDs(id: string) {
    dataSources.value = dataSources.value.filter(s => s.id !== id)
  }
  function updateDs(id: string, patch: Partial<DataSource>) {
    const ds = getDs(id)
    if (ds) Object.assign(ds, patch)
  }

  function addMetric(m: Omit<Metric, 'id' | 'updatedAt'>) {
    const id = 'm' + (metrics.value.length + 1)
    metrics.value.unshift({ id, updatedAt: '刚刚', ...m })
    return id
  }
  function updateMetric(id: string, patch: Partial<Metric>) {
    const m = getMetric(id)
    if (m) { Object.assign(m, patch); m.updatedAt = '刚刚' }
  }
  function removeMetric(id: string) {
    metrics.value = metrics.value.filter(m => m.id !== id)
  }

  function addHistory(h: Omit<NlQueryHistory, 'id' | 'createdAt'>) {
    const id = 'h' + (history.value.length + 1)
    history.value.unshift({ id, createdAt: '刚刚', ...h })
    if (!USE_MOCK) post('/api/semantic/history', h).catch(() => {})
    return id
  }

  return {
    dataSources, tables, metrics, history,
    connectedCount, tablesCount, metricsCount,
    getDs, getTable, getMetric,
    addDs, removeDs, updateDs,
    addMetric, updateMetric, removeMetric,
    addHistory, loadAll,
  }
})
