import type { Trend } from "./trend-type";
import { SeriesTrendBase } from "../model";
import { defineStore } from "pinia";
import type moment from "moment-timezone";
export const useTrendsStore = defineStore("trends", {
    state: () => ({
        idTrend: null as null | number,
        activeTrend: null as Trend | null,
    }),
    getters: {
        groups: (state) => {
            let index = 0;
            return state.activeTrend
                ? state.activeTrend.serieses.reduce((map, series) => {
                      const key = series.group;
                      if (!map.has(key)) {
                          map.set(key, { index: index, serieses: [series] });
                          index++;
                      } else {
                          const groupSeries = map!.get(key)!;
                          groupSeries.serieses.push(series);
                          map.set(key, groupSeries);
                      }
                      return map;
                  }, new Map<string, { index: number; serieses: SeriesTrendBase[] }>())
                : [];
        },
    },
    actions: {
        onRefresh(startTime: moment.Moment, endTime: moment.Moment) {
            return {
                startTime,
                endTime,
            };
        },
    },
});
