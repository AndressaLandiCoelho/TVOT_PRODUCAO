// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
// 𓆟 Define o contrato ou modelo SidebarPreferencesStore da camada de domínio do frontend. 𓆟
export abstract class SidebarPreferencesStore {
  // 𓆟 Obtém largura. 𓆟
  abstract getWidth(): number;
  // 𓆟 Define largura. 𓆟
  abstract setWidth(width: number): void;
  // 𓆟 Verifica se recolhida. 𓆟
  abstract isCollapsed(): boolean;
  // 𓆟 Define recolhida. 𓆟
  abstract setCollapsed(collapsed: boolean): void;
}
// 𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟𓆝 𓆟 𓆞 𓆝 𓆟
