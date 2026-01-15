
export enum ProjectStatus {
  WAITING_INSTALLATION = "PROJETO AGUARDANDO INSTALAÇÃO",
  DELAYED = "PROJETO ATRASADO",
  IN_PROGRESS = "PROJETO EM OBRA",
  WAITING_HOMOLOGATION = "AGUARDANDO HOMOLOGAÇÃO",
  SURVEY_REQUESTED = "VISTORIA SOLICITADA",
  APPROVED = "PROJETO APROVADO"
}

export enum ServiceStatus {
  OPEN = "ABERTO",
  IN_PROGRESS = "EM ATENDIMENTO",
  COMPLETED = "CONCLUÍDO",
  CANCELLED = "CANCELADO"
}

export enum UserRole {
  ADMIN = "ADMINISTRADOR",
  USER = "USUÁRIO"
}

export enum PaymentStatus {
  PENDING = "A PAGAR",
  PAID = "PAGO"
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: UserRole;
}

export interface Installation {
  id: string;
  cliente: string;
  dataInstalacao: string;
  local: string;
  endereco: string;
  vendedor: string;
  instalador: string;
  qtdPlacas: string;
  potenciaKwp: string;
  valorComissao: string;
  statusPagamento: PaymentStatus;
  observacoes: string;
  createdAt: number;
}

export interface Service {
  id: string;
  numero: string;
  situacao: ServiceStatus;
  dataAtendimento: string;
  cliente: string;
  servico: string;
  equipe: string;
  local: string;
  data: string;
  observacao: string;
  createdAt: number;
}

export interface Project {
  id: string;
  cliente: string;
  vendedor: string;
  kwp: string;
  placas: string;
  inversor: string;
  formaPg: string;
  valor: string;
  telefone: string;
  local: string;
  contrato: string;
  dataContrato: string;
  limiteObra: string;
  informacao: string;
  chegadaPlacas: string;
  dataObra: string;
  conclusao: string;
  app: string;
  equipe: string;
  entregaProjeto: string;
  solicitacaoVistoria: string;
  homolog: string;
  status: ProjectStatus;
  createdAt: number;
}

export const STATUS_COLORS: Record<ProjectStatus, string> = {
  [ProjectStatus.WAITING_INSTALLATION]: "bg-amber-100 border-amber-300 text-amber-800",
  [ProjectStatus.DELAYED]: "bg-red-100 border-red-300 text-red-800",
  [ProjectStatus.IN_PROGRESS]: "bg-blue-100 border-blue-300 text-blue-800",
  [ProjectStatus.WAITING_HOMOLOGATION]: "bg-purple-100 border-purple-300 text-purple-800",
  [ProjectStatus.SURVEY_REQUESTED]: "bg-cyan-100 border-cyan-300 text-cyan-800",
  [ProjectStatus.APPROVED]: "bg-emerald-100 border-emerald-300 text-emerald-800",
};

export const SERVICE_STATUS_COLORS: Record<ServiceStatus, string> = {
  [ServiceStatus.OPEN]: "bg-blue-500",
  [ServiceStatus.IN_PROGRESS]: "bg-amber-500",
  [ServiceStatus.COMPLETED]: "bg-emerald-500",
  [ServiceStatus.CANCELLED]: "bg-slate-500",
};

export const STATUS_BADGE_COLORS: Record<ProjectStatus, string> = {
  [ProjectStatus.WAITING_INSTALLATION]: "bg-amber-500",
  [ProjectStatus.DELAYED]: "bg-red-500",
  [ProjectStatus.IN_PROGRESS]: "bg-blue-500",
  [ProjectStatus.WAITING_HOMOLOGATION]: "bg-purple-500",
  [ProjectStatus.SURVEY_REQUESTED]: "bg-cyan-500",
  [ProjectStatus.APPROVED]: "bg-emerald-500",
};

export const STATUS_ROW_COLORS: Record<ProjectStatus, string> = {
  [ProjectStatus.WAITING_INSTALLATION]: "hover:bg-amber-50/50",
  [ProjectStatus.DELAYED]: "bg-red-50/30 hover:bg-red-50/50",
  [ProjectStatus.IN_PROGRESS]: "bg-blue-50/30 hover:bg-blue-50/50",
  [ProjectStatus.WAITING_HOMOLOGATION]: "bg-purple-50/30 hover:bg-purple-50/50",
  [ProjectStatus.SURVEY_REQUESTED]: "bg-cyan-50/30 hover:bg-cyan-50/50",
  [ProjectStatus.APPROVED]: "bg-emerald-50/30 hover:bg-emerald-50/50",
};
