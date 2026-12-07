/** `featureFlagList` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Özellik bayrakları",
  searchPlaceholder: "Bayrak ara...",
  empty: "Eşleşen bayrak bulunamadı.",
  managed: (n: number) => `${n} bayrak yönetiliyor`,
  enabledCount: (enabled: number, total: number) => `${enabled}/${total} etkin`,
  search: "Bayrak ara",
  filter: "Duruma göre filtrele",
  filters: { all: "Tümü", enabled: "Etkin", disabled: "Kapalı" },
  status: {
    stable: "Kararlı",
    beta: "Beta",
    experimental: "Deneysel",
    scheduled: "Planlı",
    deprecated: "Kullanımdan kalkıyor",
  },
  rollout: "Kademeli dağıtım",
  rolloutLabel: (n: number) => `Kademeli dağıtım %${n}`,
  fallbackName: "Bayrak",
  toggleLabel: (name: string, enabled: boolean) => `${name} — ${enabled ? "etkin" : "kapalı"}`,
  on: "Açık",
  off: "Kapalı",
};

const en: typeof tr = {
  title: "Feature flags",
  searchPlaceholder: "Search flags...",
  empty: "No matching flags found.",
  managed: (n) => `${n} flags managed`,
  enabledCount: (enabled, total) => `${enabled}/${total} enabled`,
  search: "Search flags",
  filter: "Filter by status",
  filters: { all: "All", enabled: "Enabled", disabled: "Disabled" },
  status: {
    stable: "Stable",
    beta: "Beta",
    experimental: "Experimental",
    scheduled: "Scheduled",
    deprecated: "Deprecated",
  },
  rollout: "Gradual rollout",
  rolloutLabel: (n) => `Gradual rollout ${n}%`,
  fallbackName: "Flag",
  toggleLabel: (name, enabled) => `${name} — ${enabled ? "enabled" : "disabled"}`,
  on: "On",
  off: "Off",
};

export const featureFlagListMessages = { tr, en };
