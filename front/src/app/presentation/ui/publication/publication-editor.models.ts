// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Implementa o componente publication-editor.models, incluindo o estado e as interações de sua interface. 𓆟
import { PublicationType } from '@domain/publication/publication.entity';

export interface PublicationEditorForm {
  title: string;
  content: string;
  type: PublicationType;
  linkUrl: string;
  file: File | undefined;
  displaySeconds: number | null;
  originalDurationSeconds: number | null;
}

export interface ZipImagePreview {
  file: File;
  previewUrl: string;
  title: string;
  created: boolean;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
