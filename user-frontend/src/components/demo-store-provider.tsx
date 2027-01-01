"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  shop,
  type PharmacistProfile,
  type PharmacyLicence,
  type PharmacyType,
  type PriceListDocument,
} from "@/lib/shop";
import type {
  DemoStoreState,
  MedicineRecord,
  PublicationLogEntry,
} from "@/lib/inventory";
import { DEMO_SEED_PUBLISHED_AT, seedMedicines } from "@/data/medicines";

const STORAGE_KEY = "pharmacy-demo-store-v1";
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_HISTORY_ENTRIES = 50;

function makeLogId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialStore(): DemoStoreState {
  return {
    profile: {
      name: shop.name,
      shortName: shop.shortName,
      kind: shop.kind,
      pharmacyType: shop.pharmacyType,
      address: shop.address,
      area: shop.area,
      hours: shop.hours,
      displayPhone: shop.displayPhone,
      email: shop.email,
      siteUrl: shop.siteUrl,
      logoUrl: shop.logoUrl,
      tagline: shop.tagline,
      allowRetailProcurementPrices:
        shop.hospitalSettings.allowRetailProcurementPrices,
      showQuantityPublicly: shop.inventorySettings.showQuantityPublicly,
      showMrpPublicly: shop.inventorySettings.showMrpPublicly,
      grievanceContact: { ...shop.grievanceContact },
    },
    licences: shop.licences.map((lic) => ({ ...lic })),
    pharmacists: shop.pharmacists.map((ph) => ({ ...ph })),
    priceListDocuments: shop.hospitalSettings.priceListDocuments.map((doc) => ({
      ...doc,
    })),
    medicines: seedMedicines.map((med) => ({ ...med })),
    lastPublishedAt: DEMO_SEED_PUBLISHED_AT,
    publicationHistory: [
      {
        id: "seed-initial",
        publishedAt: DEMO_SEED_PUBLISHED_AT,
        source: "seed",
        summary: `Initial synthetic demo catalogue loaded (${seedMedicines.length} sample records)`,
        actor: "Demo Seed",
        itemCount: seedMedicines.length,
      },
    ],
  };
}

function hydrateStoredState(raw: unknown): DemoStoreState | null {
  if (!raw || typeof raw !== "object") return null;
  const parsed = raw as Partial<DemoStoreState>;
  if (!parsed.profile || typeof parsed.profile !== "object") return null;
  if (!Array.isArray(parsed.medicines)) return null;

  const base = createInitialStore();
  return {
    profile: {
      ...base.profile,
      ...parsed.profile,
      grievanceContact:
        parsed.profile.grievanceContact &&
        typeof parsed.profile.grievanceContact === "object"
          ? {
              ...base.profile.grievanceContact,
              ...parsed.profile.grievanceContact,
            }
          : base.profile.grievanceContact,
    },
    licences: Array.isArray(parsed.licences) ? parsed.licences : base.licences,
    pharmacists: Array.isArray(parsed.pharmacists)
      ? parsed.pharmacists
      : base.pharmacists,
    priceListDocuments: Array.isArray(parsed.priceListDocuments)
      ? parsed.priceListDocuments
      : base.priceListDocuments,
    medicines: parsed.medicines,
    lastPublishedAt:
      typeof parsed.lastPublishedAt === "string" ||
      parsed.lastPublishedAt === null
        ? parsed.lastPublishedAt
        : base.lastPublishedAt,
    publicationHistory: Array.isArray(parsed.publicationHistory)
      ? parsed.publicationHistory
      : base.publicationHistory,
  };
}

function appendLog(
  history: PublicationLogEntry[],
  entry: PublicationLogEntry,
): PublicationLogEntry[] {
  return [entry, ...history].slice(0, MAX_HISTORY_ENTRIES);
}

const serverSeedSnapshot: DemoStoreState = createInitialStore();
let cachedClientStore: DemoStoreState | null = null;
let cachedRaw: string | null | undefined = undefined;
let storageUnavailable = false;
const storeListeners = new Set<() => void>();

function notifyStoreListeners(): void {
  storeListeners.forEach((listener) => listener());
}

function readStoreSnapshot(): DemoStoreState {
  if (typeof window === "undefined") {
    return serverSeedSnapshot;
  }
  if (storageUnavailable && cachedClientStore !== null) {
    return cachedClientStore;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw && cachedClientStore !== null) {
      return cachedClientStore;
    }
    cachedRaw = raw;
    if (raw) {
      const parsed = hydrateStoredState(JSON.parse(raw));
      if (parsed) {
        cachedClientStore = parsed;
        return cachedClientStore;
      }
    }
  } catch {
    if (cachedClientStore !== null) {
      return cachedClientStore;
    }
  }
  if (cachedClientStore === null) {
    cachedClientStore = createInitialStore();
  }
  return cachedClientStore;
}

function getServerStoreSnapshot(): DemoStoreState {
  return serverSeedSnapshot;
}

function subscribeStore(callback: () => void): () => void {
  storeListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
      storageUnavailable = false;
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    storeListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function commitStore(updater: (prev: DemoStoreState) => DemoStoreState): void {
  const prev = readStoreSnapshot();
  const next = updater(prev);
  if (next === prev) return;
  cachedClientStore = next;
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
  notifyStoreListeners();
}

function clearAndResetStore(): void {
  cachedClientStore = createInitialStore();
  cachedRaw = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
  notifyStoreListeners();
}

const subscribeNoop = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

interface DemoStoreContextValue {
  store: DemoStoreState;
  hydrated: boolean;
  setProfile: (patch: Partial<DemoStoreState["profile"]>) => void;
  setPharmacyType: (type: PharmacyType) => void;
  setLicences: (next: PharmacyLicence[]) => void;
  setPharmacists: (next: PharmacistProfile[]) => void;
  setPriceListDocuments: (next: PriceListDocument[]) => void;
  upsertMedicine: (item: MedicineRecord, logSummary?: string) => void;
  deleteMedicine: (id: string) => void;
  importMedicines: (
    rows: MedicineRecord[],
    source?: "csv_import" | "manual",
    summary?: string,
  ) => void;
  confirmInventoryPublished: (summary?: string) => void;
  simulateStaleInventory: (daysAgo?: number) => void;
  resetDemoStore: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const store = useSyncExternalStore(
    subscribeStore,
    readStoreSnapshot,
    getServerStoreSnapshot,
  );
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    getClientHydrated,
    getServerHydrated,
  );

  const setProfile = useCallback(
    (patch: Partial<DemoStoreState["profile"]>) => {
      commitStore((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...patch,
        },
      }));
    },
    [],
  );

  const setPharmacyType = useCallback((type: PharmacyType) => {
    commitStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        pharmacyType: type,
      },
    }));
  }, []);

  const setLicences = useCallback((next: PharmacyLicence[]) => {
    commitStore((prev) => ({ ...prev, licences: next }));
  }, []);

  const setPharmacists = useCallback((next: PharmacistProfile[]) => {
    commitStore((prev) => ({ ...prev, pharmacists: next }));
  }, []);

  const setPriceListDocuments = useCallback((next: PriceListDocument[]) => {
    commitStore((prev) => ({ ...prev, priceListDocuments: next }));
  }, []);

  const upsertMedicine = useCallback(
    (item: MedicineRecord, logSummary?: string) => {
      const nowIso = new Date().toISOString();
      commitStore((prev) => {
        const exists = prev.medicines.some((m) => m.id === item.id);
        const normalized: MedicineRecord = {
          ...item,
          lastUpdated: item.lastUpdated || nowIso,
        };
        const medicines = exists
          ? prev.medicines.map((m) => (m.id === item.id ? normalized : m))
          : [normalized, ...prev.medicines];

        return {
          ...prev,
          medicines,
          lastPublishedAt: nowIso,
          publicationHistory: appendLog(prev.publicationHistory, {
            id: makeLogId("manual"),
            publishedAt: nowIso,
            source: "manual",
            summary:
              logSummary ??
              (exists
                ? `Updated ${normalized.medicineName}`
                : `Added ${normalized.medicineName}`),
            actor: "Demo Admin",
            itemCount: medicines.length,
          }),
        };
      });
    },
    [],
  );

  const deleteMedicine = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    commitStore((prev) => {
      const target = prev.medicines.find((m) => m.id === id);
      if (!target) return prev;
      const medicines = prev.medicines.filter((m) => m.id !== id);
      return {
        ...prev,
        medicines,
        lastPublishedAt: nowIso,
        publicationHistory: appendLog(prev.publicationHistory, {
          id: makeLogId("delete"),
          publishedAt: nowIso,
          source: "manual",
          summary: `Removed ${target.medicineName}`,
          actor: "Demo Admin",
          itemCount: medicines.length,
        }),
      };
    });
  }, []);

  const importMedicines = useCallback(
    (
      rows: MedicineRecord[],
      source: "csv_import" | "manual" = "csv_import",
      summary?: string,
    ) => {
      if (rows.length === 0) return;
      const nowIso = new Date().toISOString();
      commitStore((prev) => {
        const byId = new Map<string, MedicineRecord>();
        for (const item of prev.medicines) {
          byId.set(item.id, item);
        }
        let added = 0;
        let updated = 0;
        for (const row of rows) {
          const normalized: MedicineRecord = {
            ...row,
            lastUpdated: row.lastUpdated || nowIso,
          };
          if (byId.has(normalized.id)) {
            updated++;
          } else {
            added++;
          }
          byId.set(normalized.id, normalized);
        }
        const medicines = Array.from(byId.values());
        return {
          ...prev,
          medicines,
          lastPublishedAt: nowIso,
          publicationHistory: appendLog(prev.publicationHistory, {
            id: makeLogId(source),
            publishedAt: nowIso,
            source,
            summary:
              summary ??
              `Imported ${rows.length} row(s) (${added} added, ${updated} updated)`,
            actor: "Demo Admin",
            itemCount: medicines.length,
          }),
        };
      });
    },
    [],
  );

  const confirmInventoryPublished = useCallback((summary?: string) => {
    const nowIso = new Date().toISOString();
    commitStore((prev) => ({
      ...prev,
      lastPublishedAt: nowIso,
      publicationHistory: appendLog(prev.publicationHistory, {
        id: makeLogId("confirm"),
        publishedAt: nowIso,
        source: "confirm",
        summary:
          summary ?? "Confirmed current inventory list fresh for display",
        actor: "Demo Admin",
        itemCount: prev.medicines.length,
      }),
    }));
  }, []);

  const simulateStaleInventory = useCallback((daysAgo: number = 10) => {
    const safeDays = Math.max(1, Math.floor(daysAgo));
    const staleIso = new Date(Date.now() - safeDays * MS_PER_DAY).toISOString();
    commitStore((prev) => ({
      ...prev,
      lastPublishedAt: staleIso,
      publicationHistory: appendLog(prev.publicationHistory, {
        id: makeLogId("stale"),
        publishedAt: staleIso,
        source: "confirm",
        summary: `Simulated stale state for demo (${safeDays} days ago)`,
        actor: "Demo Admin",
        itemCount: prev.medicines.length,
      }),
    }));
  }, []);

  const resetDemoStore = useCallback(() => {
    clearAndResetStore();
  }, []);

  const value = useMemo<DemoStoreContextValue>(
    () => ({
      store,
      hydrated,
      setProfile,
      setPharmacyType,
      setLicences,
      setPharmacists,
      setPriceListDocuments,
      upsertMedicine,
      deleteMedicine,
      importMedicines,
      confirmInventoryPublished,
      simulateStaleInventory,
      resetDemoStore,
    }),
    [
      store,
      hydrated,
      setProfile,
      setPharmacyType,
      setLicences,
      setPharmacists,
      setPriceListDocuments,
      upsertMedicine,
      deleteMedicine,
      importMedicines,
      confirmInventoryPublished,
      simulateStaleInventory,
      resetDemoStore,
    ],
  );

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used within a DemoStoreProvider");
  }
  return ctx;
}
