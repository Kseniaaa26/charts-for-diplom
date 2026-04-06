<script setup lang="ts">
import { SeriesTrendBase } from "@/modules/charts/window-trends";
import SeriesTrend from "./SeriesTrend.vue";

defineProps<{
    index: number;
    titleGroup: string;
    serieses: SeriesTrendBase[];
}>();
</script>

<template>
    <!-- <PrimeAccordionPanel class="!bg-canvas" :dt="dtAccordion" :value ="index.toString()"  >
        <PrimeAccordionHeader class="!p-2 !bg-canvas">{{titleGroup}}</PrimeAccordionHeader>
        <PrimeAccordionContent class="!p-0 !bg-canvas"> -->
    <div class="flex flex-col gap-2 bg-canvas!">
        <SeriesTrend v-for="s in serieses" :key="s.title" :series="s" />
    </div>
    <!-- </PrimeAccordionContent>
    </PrimeAccordionPanel> -->
</template>

<style scoped></style>
