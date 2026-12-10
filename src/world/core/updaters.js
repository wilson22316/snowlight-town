// 每一幀要執行的更新函式清單

export const worldUpdaters = [];   // (dt, t) 只在戶外時執行
export const insideUpdaters = [];  // (dt, t) 只在室內時執行
