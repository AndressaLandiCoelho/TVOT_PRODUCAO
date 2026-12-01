// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Representa a entidade de dominio media file entity e suas regras.
export type MediaStatus = 'PENDING' | 'READY' | 'DELETE_REQUESTED' | 'DELETING' | 'DELETED';

export class MediaFile {
  // Inicializa a classe MediaFile e suas dependencias.
  private constructor(
    readonly id: number,
    private _status: MediaStatus,
  ) {}

  // Implementa a operacao pending da classe MediaFile.
  static pending(id: number): MediaFile {
    return new MediaFile(id, 'PENDING');
  }

  // Implementa a operacao restore da classe MediaFile.
  static restore(id: number, status: MediaStatus): MediaFile {
    return new MediaFile(id, status);
  }

  // Implementa a operacao status da classe MediaFile.
  get status(): MediaStatus {
    return this._status;
  }

  // Implementa a operacao confirm da classe MediaFile.
  confirm(): void {
    if (this._status !== 'PENDING') return;
    this._status = 'READY';
  }

  // Implementa a operacao request Deletion da classe MediaFile.
  requestDeletion(): void {
    if (this._status === 'DELETED') return;
    if (this._status === 'PENDING' || this._status === 'READY' || this._status === 'DELETE_REQUESTED') {
      this._status = 'DELETE_REQUESTED';
      return;
    }
    throw new Error(`Estado de mídia inválido para solicitação de exclusão: ${this._status}.`);
  }

  // Implementa a operacao begin Deletion da classe MediaFile.
  beginDeletion(): void {
    if (this._status !== 'DELETE_REQUESTED') throw new Error(`Mídia não está elegível para DELETE_REQUESTED: ${this._status}.`);
    this._status = 'DELETING';
  }

  // Implementa a operacao mark Deleted da classe MediaFile.
  markDeleted(): void {
    if (this._status !== 'DELETING') throw new Error(`Mídia não está em DELETING: ${this._status}.`);
    this._status = 'DELETED';
  }

  // Verifica a condicao de can Be Deleted e aplica as validacoes necessarias.
  canBeDeleted(): boolean {
    return this.status === 'PENDING' || this.status === 'READY' || this.status === 'DELETE_REQUESTED';
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
