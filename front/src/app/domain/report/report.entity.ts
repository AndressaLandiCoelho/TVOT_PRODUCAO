// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define regras e operações de report da camada de domínio do frontend. 𓆟
export interface PublicationParticipation {
  id: number;
  publicationId: number;
  title: string;
  type: string;
  status: string;
  authorName: string;
  authorEmail: string;
  createdAt: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  participationStatus: 'Ativa' | 'Encerrada';
}

export interface PublicationReportFilter {
  from: string;
  to: string;
  query?: string;
  authorId?: number;
  status?: string;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
