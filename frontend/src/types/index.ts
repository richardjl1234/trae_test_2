/**
 * 用户类型定义
 */
export interface User {
  id: number;
  username: string;
  password?: string;
  name: string;
  role: 'admin' | 'statistician' | 'report' | 'worker';
  need_change_password: boolean;
}

/**
 * 工人类型定义
 */
export interface Worker {
  id: number;
  worker_code: string;
  full_name: string;
  department: string;
  position: string;
  status: 'active' | 'inactive';
  created_at?: string;
  updated_at?: string;
}

/**
 * 工序类型定义
 */
export interface Process {
  process_code: string;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * 定额类型定义
 */
export interface Quota {
  id: number;
  process_code: string;
  cat1_code: string;
  cat2_code: string;
  model_code: string;
  unit_price: number;
  effective_date: string;
  obsolete_date: string;
  created_by?: number;
  created_at?: string;
  process?: Process;
  creator?: User;
}

/**
 * 工作记录类型定义（用于创建/更新）
 */
export interface WorkRecord {
  id: number;
  worker_code: string;
  quota_id: number;
  quantity: number;
  record_date: string;
  created_by?: number;
  created_at?: string;
}

/**
 * 工资记录类型定义（从视图读取）
 */
export interface SalaryRecord {
  id: number | string;  // 数字（有定额）或字符串如 WN00001（无定额）
  worker_code: string;
  quota_id: number | string;  // 数字（有定额）或字符串如 N001（无定额）
  quantity: number;
  unit_price: number;
  amount: number;
  record_date: string;
  created_by?: number;
  created_at?: string;
  model_display?: string;
  cat1_display?: string;
  cat2_display?: string;
  process_display?: string;
  is_nonfixed: boolean;  // 是否为无固定额记录
}

/**
 * 无定额定额选项
 */
export interface QuotaNonfixedOption {
  id: string;
  process_name: string;
  min_quota: number;
  max_quota: number;
  remark?: string;
}

/**
 * 无定额工作记录创建
 */
export interface WorkRecordNonfixedCreate {
  worker_code: string;
  nonfixed_quota_id: string;
  quantity: number;
  unit_price: number;
  record_date: string;
}

/**
 * 工人月度工资记录响应
 */
export interface WorkerMonthRecordsResponse {
  worker_code: string;
  worker_name: string;
  month: string;
  records: SalaryRecord[];
  summary: {
    total_quantity: number;
    total_amount: number;
  };
}

/**
 * 字典数据类型
 */
export interface Dictionaries {
  motor_models: { model_code: string; name: string }[];
  quota_combinations: QuotaCombination[];
}

/**
 * 定额组合
 */
export interface QuotaCombination {
  quota_id: number;
  combined_code: string;
  model_code: string;
  model_name: string;
  cat1_code: string;
  cat1_name: string;
  cat2_code: string;
  cat2_name: string;
  process_code: string;
  process_name: string;
  unit_price: number;
}

/**
 * 定额搜索结果
 */
export interface QuotaSearchResult {
  quota_id: number;
  model_code: string;
  cat1_code: string;
  cat1_name: string;
  cat2_code: string;
  cat2_name: string;
  process_code: string;
  process_name: string;
  unit_price: number;
  effective_date: string;
  obsolete_date: string;
}

/**
 * 登录响应类型定义
 */
export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

/**
 * 分页响应类型定义
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

/**
 * 定额过滤器组合类型定义
 */
export interface QuotaFilterCombination {
  cat1_code: string;
  cat1_name: string;
  cat2_code: string;
  cat2_name: string;
}

/**
 * 定额矩阵行类型定义
 */
export interface QuotaMatrixRow {
  model_code: string;
  model_name: string;
  prices: Record<string, number>;  // process_code -> unit_price
}

/**
 * 定额矩阵列类型定义
 */
export interface QuotaMatrixColumn {
  process_code: string;
  process_name: string;
}

/**
 * 定额矩阵响应类型定义
 */
export interface QuotaMatrixResponse {
  cat1: { code: string; name: string };
  cat2: { code: string; name: string };
  effective_date: string;
  rows: QuotaMatrixRow[];
  columns: QuotaMatrixColumn[];
}

/**
 * 列顺序类型定义
 */
export interface ColumnSeq {
  id: number;
  cat1_code: string;
  cat2_code: string;
  process_code: string;
  seq: number;
  created_at?: string;
}

/**
 * 单个定额选项
 */
export interface QuotaOptionItem {
  quota_id: number;
  model_code: string;
  model_name: string;
  cat1_code: string;
  cat1_name: string;
  cat2_code: string;
  cat2_name: string;
  process_code: string;
  process_name: string;
  unit_price: number;
  effective_date: string;
  obsolete_date: string;
}

/**
 * 级联下拉框选项
 */
export interface CascadeOption {
  value: string;
  label: string;
  cat1_codes?: string[];  // for model options
  cat2_codes?: string[];  // for model options
}

/**
 * 预加载定额数据响应
 */
export interface QuotaOptionsResponse {
  quota_options: QuotaOptionItem[];
  cat1_options: CascadeOption[];
  cat2_options: Record<string, CascadeOption[]>;
  model_options: CascadeOption[];
}

/**
 * 统计数据类型
 */
export interface Statistics {
  user_count: number;
  worker_count: number;
  process_cat1_count: number;
  process_cat2_count: number;
  model_count: number;
  process_count: number;
  quota_count: number;
  quota_nonfixed_count: number;
  salary_record_count: number;
  work_record_nonfixed_count: number;
}

/**
 * 工段类别类型
 */
export interface ProcessCat1 {
  cat1_code: string;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * 工序类别类型
 */
export interface ProcessCat2 {
  cat2_code: string;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * 电机型号类型
 */
export interface MotorModel {
  model_code: string;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * 工人工资报表详情
 */
export interface WorkerSalaryDetail {
  worker_code?: string;
  worker_name: string;
  quota_id: number;
  model_name: string;
  process_category: string;
  process_name: string;
  quantity: number;
  unit_price: number;
  amount: number;
  record_date: string;
}

/**
 * 工人工资报表
 */
export interface WorkerSalaryReport {
  worker_code: string;
  worker_name: string;
  total_amount: number;
  details: WorkerSalaryDetail[];
}

/**
 * 工序工作量报表
 */
export interface ProcessWorkloadReport {
  process_code: string;
  process_name: string;
  process_category: string;
  total_quantity: number;
  total_amount: number;
}

/**
 * 工资汇总报表
 */
export interface CategorySummary {
  category: string;
  total_amount: number;
}

export interface SalarySummaryReport {
  total_workers: number;
  total_amount: number;
  month: string;
  category_summary: CategorySummary[];
}

/**
 * 表单值类型 - 用户管理
 */
export interface UserFormValues {
  username: string;
  name: string;
  role: string;
  password?: string;
  confirmPassword?: string;
}

/**
 * 表单值类型 - 工人管理
 */
export interface WorkerFormValues {
  worker_code: string;
  name: string;
  department?: string;
  position?: string;
  status?: string;
}

/**
 * 表单值类型 - 工序管理
 */
export interface ProcessFormValues {
  process_code: string;
  name: string;
  description?: string;
}

/**
 * 表单值类型 - 工段类别管理
 */
export interface ProcessCat1FormValues {
  cat1_code: string;
  name: string;
  description?: string;
}

/**
 * 表单值类型 - 工序类别管理
 */
export interface ProcessCat2FormValues {
  cat2_code: string;
  name: string;
  description?: string;
}

/**
 * 表单值类型 - 电机型号管理
 */
export interface MotorModelFormValues {
  model_code: string;
  name: string;
  description?: string;
}
