// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Representa a entidade de dominio publication entity e suas regras.
import { ValidationError } from '../../../shared/domain/errors';
import { DisplayDuration } from './display-duration.vo';
import { ExternalLink } from './external-link.vo';
import { PublicationStatus, PublicationType } from './publication-type';
import { SECONDS_PER_HOUR } from '../../../shared/domain/time-units';

export const MIN_PUBLICATION_TITLE_LENGTH = 1;
export const MAX_PUBLICATION_TITLE_LENGTH = 150;
export const MAX_MESSAGE_CONTENT_LENGTH = 900;

export interface PublicationProps {
  id: number | null;
  title: string;
  content: string | null;
  type: PublicationType;
  status: PublicationStatus;
  linkUrl: string | null;
  /** ☆ ★ ✮ IMAGE/LINK: obrigatório. VIDEO: limite personalizado (opcional). ☆ ★ ✮ */
  displaySeconds: number | null;
  /** ☆ ★ ✮ Só VIDEO ☆ ★ ✮ */
  originalDurationSeconds: number | null;
  mediaFileId: number | null;
  createdById: number;
}

const MAX_VIDEO_DURATION_HOURS = 4;
const MAX_VIDEO_SECONDS = MAX_VIDEO_DURATION_HOURS * SECONDS_PER_HOUR;

/** ☆ ★ ✮
 * Aggregate root Publication: um conteúdo (imagem, vídeo, link ou mensagem).
 * Invariantes: título dentro dos limites MIN_PUBLICATION_TITLE_LENGTH/MAX_PUBLICATION_TITLE_LENGTH;
 * IMAGE/LINK sempre têm duração; VIDEO sempre tem duração original;
 * IMAGE/VIDEO têm mídia; LINK tem URL https; MESSAGE tem texto e não tem mídia nem duração.
 ☆ ★ ✮ */
export class Publication {
  // Inicializa a classe Publication e suas dependencias.
  private constructor(private readonly props: PublicationProps) {}

  // Cria ou converte create Image para o formato esperado.
  static createImage(i: { title: string; displaySeconds: number; mediaFileId: number; createdById: number }) {
    return new Publication({
      id: null,
      title: Publication.normalizeTitle(i.title),
      content: null,
      type: PublicationType.IMAGE,
      status: PublicationStatus.READY,
      linkUrl: null,
      displaySeconds: DisplayDuration.create(i.displaySeconds).seconds,
      originalDurationSeconds: null,
      mediaFileId: i.mediaFileId,
      createdById: i.createdById,
    });
  }

  // Cria ou converte create Video para o formato esperado.
  static createVideo(i: {
    title: string;
    originalDurationSeconds: number;
    customDisplaySeconds?: number;
    mediaFileId: number;
    createdById: number;
  }) {
    return new Publication({
      id: null,
      title: Publication.normalizeTitle(i.title),
      content: null,
      type: PublicationType.VIDEO,
      status: PublicationStatus.READY,
      linkUrl: null,
      displaySeconds:
        i.customDisplaySeconds === undefined ? null : DisplayDuration.create(i.customDisplaySeconds).seconds,
      originalDurationSeconds: Publication.assertVideoDuration(i.originalDurationSeconds),
      mediaFileId: i.mediaFileId,
      createdById: i.createdById,
    });
  }

  // Cria ou converte create Link para o formato esperado.
  static createLink(i: { title: string; url: string; displaySeconds: number; createdById: number }) {
    return new Publication({
      id: null,
      title: Publication.normalizeTitle(i.title),
      content: null,
      type: PublicationType.LINK,
      status: PublicationStatus.READY,
      linkUrl: ExternalLink.create(i.url).value,
      displaySeconds: DisplayDuration.create(i.displaySeconds).seconds,
      originalDurationSeconds: null,
      mediaFileId: null,
      createdById: i.createdById,
    });
  }

  // Cria ou converte create Message para o formato esperado.
  static createMessage(i: { title: string; content: string; createdById: number }) {
    return new Publication({
      id: null,
      title: Publication.normalizeTitle(i.title),
      content: Publication.normalizeContent(i.content),
      type: PublicationType.MESSAGE,
      status: PublicationStatus.READY,
      linkUrl: null,
      displaySeconds: null,
      originalDurationSeconds: null,
      mediaFileId: null,
      createdById: i.createdById,
    });
  }

  // Implementa a operacao restore da classe Publication.
  static restore(props: PublicationProps): Publication {
    return new Publication({ ...props });
  }

  // Implementa a operacao id da classe Publication.
  get id() { return this.props.id; }
  // Implementa a operacao title da classe Publication.
  get title() { return this.props.title; }
  // Implementa a operacao content da classe Publication.
  get content() { return this.props.content; }
  // Implementa a operacao type da classe Publication.
  get type() { return this.props.type; }
  // Implementa a operacao status da classe Publication.
  get status() { return this.props.status; }
  // Implementa a operacao link Url da classe Publication.
  get linkUrl() { return this.props.linkUrl; }
  // Implementa a operacao display Seconds da classe Publication.
  get displaySeconds() { return this.props.displaySeconds; }
  // Implementa a operacao original Duration Seconds da classe Publication.
  get originalDurationSeconds() { return this.props.originalDurationSeconds; }
  // Implementa a operacao media File Id da classe Publication.
  get mediaFileId() { return this.props.mediaFileId; }
  // Cria ou converte created By Id para o formato esperado.
  get createdById() { return this.props.createdById; }
  // Verifica a condicao de is Ready e aplica as validacoes necessarias.
  get isReady() { return this.props.status === PublicationStatus.READY; }

  // Atualiza update conforme os dados recebidos.
  update(changes: { title?: string; content?: string; displaySeconds?: number | null; linkUrl?: string }): void {
    if (changes.title !== undefined) this.props.title = Publication.normalizeTitle(changes.title);

    if (changes.content !== undefined) {
      if (this.props.type !== PublicationType.MESSAGE) {
        throw new ValidationError('Só mensagens possuem conteúdo de texto.');
      }
      this.props.content = Publication.normalizeContent(changes.content);
    }

    if (changes.displaySeconds !== undefined) {
      if (changes.displaySeconds === null) {
        if (this.props.type !== PublicationType.VIDEO) {
          throw new ValidationError('Imagens e links precisam de uma duração de exibição.');
        }
        this.props.displaySeconds = null; // vídeo volta a tocar inteiro
      } else {
        this.props.displaySeconds = DisplayDuration.create(changes.displaySeconds).seconds;
      }
    }

    if (changes.linkUrl !== undefined) {
      if (this.props.type !== PublicationType.LINK) {
        throw new ValidationError('Só publicações do tipo LINK possuem URL.');
      }
      this.props.linkUrl = ExternalLink.create(changes.linkUrl).value;
    }
  }

  // Implementa a operacao publish da classe Publication.
  publish(): void {
    this.props.status = PublicationStatus.READY;
  }
  // Implementa a operacao back To Draft da classe Publication.
  backToDraft(): void {
    this.props.status = PublicationStatus.DRAFT;
  }

  /** ☆ ★ ✮
   * Duração "natural": imagem/link = duração configurada; vídeo = original, ou o limite
   * personalizado quando menor (o vídeo é cortado, nunca repetido).
 ☆ ★ ✮ */
  defaultSeconds(): number | null {
    if (this.props.type === PublicationType.VIDEO) {
      const original = this.props.originalDurationSeconds as number;
      return this.props.displaySeconds === null ? original : Math.min(this.props.displaySeconds, original);
    }
    if (this.props.type === PublicationType.MESSAGE) return null;
    return this.props.displaySeconds as number;
  }

  // Verifica a condicao de assert Video Duration e aplica as validacoes necessarias.
  static assertVideoDuration(seconds: number): number {
    if (!Number.isInteger(seconds) || seconds < 1 || seconds > MAX_VIDEO_SECONDS) {
      throw new ValidationError(`A duração original do vídeo deve ser um inteiro entre 1 e ${MAX_VIDEO_SECONDS} segundos.`);
    }
    return seconds;
  }

  // Transforma normalize Title para o formato necessario.
  private static normalizeTitle(raw: string): string {
    const title = (raw ?? '').trim();
    if (title.length < MIN_PUBLICATION_TITLE_LENGTH || title.length > MAX_PUBLICATION_TITLE_LENGTH) {
      throw new ValidationError(`O título deve ter de ${MIN_PUBLICATION_TITLE_LENGTH} a ${MAX_PUBLICATION_TITLE_LENGTH} caracteres.`);
    }
    return title;
  }

  // Transforma normalize Content para o formato necessario.
  private static normalizeContent(raw: string): string {
    const content = (raw ?? '').trim();
    if (!content) throw new ValidationError('Informe o conteúdo da mensagem.');
    if (content.length > MAX_MESSAGE_CONTENT_LENGTH) {
      throw new ValidationError(`A mensagem pode ter até ${MAX_MESSAGE_CONTENT_LENGTH} caracteres (cerca de 1 minuto de leitura).`);
    }
    return content;
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
