// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
// Implementa a integração de sidebar-preferences com os serviços externos e a infraestrutura do frontend.
import { Injectable } from '@angular/core';
import { SidebarPreferencesStore } from '@domain/preferences/sidebar-preferences.store';

const WIDTH_KEY = 'office-total.sidebar-width';
const COLLAPSED_KEY = 'office-total.sidebar-collapsed';

@Injectable()
export class LocalSidebarPreferencesStore extends SidebarPreferencesStore {
  // 𓆟 Obtém largura. 𓆟
  getWidth(): number {
    const savedWidth = Number(localStorage.getItem(WIDTH_KEY));
    if (Number.isFinite(savedWidth) && savedWidth >= 180 && savedWidth <= 360) return savedWidth;
    return 240;
  }

  // 𓆟 Define largura. 𓆟
  setWidth(width: number): void {
    localStorage.setItem(WIDTH_KEY, String(width));
  }

  // 𓆟 Verifica se recolhida. 𓆟
  isCollapsed(): boolean {
    return localStorage.getItem(COLLAPSED_KEY) === 'true';
  }

  // 𓆟 Define recolhida. 𓆟
  setCollapsed(collapsed: boolean): void {
    localStorage.setItem(COLLAPSED_KEY, String(collapsed));
  }
}
// ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★ ☆ ★ ✮ ★ ☆  ☆ ★ ✮ ★ ☆☆ ★☆ ★ ✮ ★ ☆
