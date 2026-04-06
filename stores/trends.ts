import { defineStore } from "pinia";
import type { Trend } from "~/models/Trend";
import type { SeriesTrend } from "~/models/SeriesTrend";

export const useTrendsStore = defineStore("trends", {
  state: () => ({
    idTrend: null as number | null,
    activeTrend: null as Trend | null,
  }),
  getters: {
    groups: (state) => {
      if (!state.activeTrend) return [];
      const groupsMap = new Map<string, { index: number; serieses: SeriesTrend[] }>();
      let index = 0;
      
      state.activeTrend.serieses.forEach((series) => {
        const key = series.group;
        if (!groupsMap.has(key)) {
          groupsMap.set(key, { index: index++, serieses: [series] });
        } else {
          groupsMap.get(key)!.serieses.push(series);
        }
      });
      
      return Array.from(groupsMap.entries());
    },
  },
  actions: {
    onRefresh() {
      // Обновление данных трендов
    },
  },
});

