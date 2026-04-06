import { defineStore } from "pinia";

export interface ExplorerObject {
  id: number;
  name: string;
}

export const useExplorerStore = defineStore("explorer", {
  state: () => ({
    objects: [
      { id: 1, name: "Кран №1" },
      { id: 2, name: "Кран №2" },
      { id: 3, name: "Кран №3" },
      { id: 4, name: "Кран №4" },
      { id: 5, name: "Кран №5" },
    ] as ExplorerObject[],
    selectedObjectId: null as number | null,
  }),
  getters: {
    selectedObject: (state): ExplorerObject | null => {
      return state.objects.find((obj) => obj.id === state.selectedObjectId) || null;
    },
  },
  actions: {
    selectObject(objectId: number) {
      if (this.selectedObjectId === objectId) {
        // Если кликнули на уже выбранный объект, снимаем выбор
        this.selectedObjectId = null;
      } else {
        this.selectedObjectId = objectId;
      }
    },
    addObject(name: string) {
      const newId = Math.max(...this.objects.map((o) => o.id), 0) + 1;
      this.objects.push({ id: newId, name });
    },
    removeObject(objectId: number) {
      const index = this.objects.findIndex((o) => o.id === objectId);
      if (index !== -1) {
        this.objects.splice(index, 1);
        if (this.selectedObjectId === objectId) {
          this.selectedObjectId = null;
        }
      }
    },
  },
});





