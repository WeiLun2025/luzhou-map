// 使用者是否在系統設定「減少動態效果」

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
