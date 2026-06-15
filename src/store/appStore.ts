import { create } from "zustand";


interface AppStore {
  selectedAppId: string | null;
  selectedNodeId: string | null;

  isMobilePanelOpen: boolean;

  activeInspectorTab: "config" | "runtime";

  setSelectedApp: (id: string) => void;
  setSelectedNode: (id: string | null) => void;

  setMobilePanel: (open: boolean) => void;

  setInspectorTab: (
    tab: "config" | "runtime"
  ) => void;
} 
export const useAppStore =
  create<AppStore>((set) => ({
    selectedAppId: null,
    selectedNodeId: null,
    isMobilePanelOpen: false,

    activeInspectorTab: "config",

    setSelectedApp: (id) =>
      set({ selectedAppId: id }),

    setSelectedNode: (id) =>
      set({ selectedNodeId: id }),

    setMobilePanel: (open) =>
      set({ isMobilePanelOpen: open }),

    setInspectorTab: (tab) =>
      set({ activeInspectorTab: tab }),
  }));