import { defineStore } from "pinia";
import type { Profile } from "charts-for-diplom";

export const useProfilesStore = defineStore("profiles", {
  state: () => ({
    idProfile: null as number | null,
    activeProfile: undefined as Profile | undefined,
  }),
  actions: {
    onRefresh() {
      // Обновление данных профиля
    },
  },
});

