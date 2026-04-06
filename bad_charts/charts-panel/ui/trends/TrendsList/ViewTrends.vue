<script setup lang="ts">
import { useTrendsStore } from "@/modules/charts/window-trends";
import GroupTrends from "./GroupTrends.vue";

const trendStore = useTrendsStore();
</script>

<template>
    <!-- <PrimeAccordion class="min-w-60 !bg-canvas !ml-0" :value="['0']" multiple> -->
    <GroupTrends
        v-for="group in trendStore.groups"
        :key="group[1].index"
        :index="group[1].index"
        :title-group="group[0]"
        :serieses="group[1].serieses"
    />
    <!-- </PrimeAccordion> -->
</template>

<style scoped></style>
