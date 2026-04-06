import { defineStore } from "pinia";
import { type Profile } from "../model";
import type moment from "moment-timezone";
export const useProfilesStore = defineStore("profiles", {
    state: () => ({
        idProfile: null as null | number,
        activeProfile: undefined as Profile | undefined,
    }),
    actions: {
        onRefresh(currentTime: moment.Moment) {
            return currentTime;
        },
    },
});
