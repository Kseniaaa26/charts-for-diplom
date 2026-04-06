<script setup lang="ts">
import { useProfilesStore } from "@/modules/charts/window-profile";
import SeriesProfile from "./SeriesProfile.vue";
import { computed } from "vue";

const profile = useProfilesStore();
const serieses = computed(() => {
    return profile.activeProfile?.serieses;
});
</script>

<template>
    <div class="flex flex-col mr-1">
        <span>{{ profile.activeProfile!.pipeName }}</span>
        <div class="flex flex-col">
            <SeriesProfile v-for="(s, index) in serieses" :key="index" :series="s" />
        </div>
    </div>
</template>

<style scoped></style>
