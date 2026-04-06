import { defineStore } from "pinia";
import type { Profile } from "~/models/Profile";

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

