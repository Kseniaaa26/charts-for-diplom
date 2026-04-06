<script lang="ts" setup>
import { useProfilesStore } from "@/modules/charts/window-profile";
import ViewProfiles from "./ViewProfiles.vue";
import { onMounted, ref, watchEffect } from "vue";

const profilesStore = useProfilesStore();
const isVisibleTrendsList = ref(false);
const currentTime = ref();

watchEffect(() => {
    isVisibleTrendsList.value = profilesStore.activeProfile != null && profilesStore.activeProfile.serieses.length != 0;
});

onMounted(() => {
    currentTime.value =
        profilesStore.activeProfile != null && profilesStore.activeProfile.currentTime !== undefined
            ? new Date(profilesStore.activeProfile?.currentTime.toString())
            : new Date(Date.now());
});
</script>

<template>
    <section class="flex flex-col px-3 gap-4">
        <!-- <PrimeFloatLabel variant="in">
            <PrimeDatePicker
                v-model="currentTime"
                :numberOfMonths="1"
                dateFormat="dd.mm.yy"
                fluid
                hourFormat="24"
                iconDisplay="input"
                inputId="time"
                showIcon
                showTime
            />
            <label for="time">Time</label>
        </PrimeFloatLabel> -->
        <!-- <el-button
            label="Refresh"
            raised
            size="small"
            @click="refreshTimeSlice"
        /> -->
        <ViewProfiles v-if="isVisibleTrendsList" />
    </section>
</template>

<style scoped></style>
