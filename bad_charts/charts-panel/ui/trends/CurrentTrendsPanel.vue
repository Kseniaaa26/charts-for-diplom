<script lang="ts" setup>
import { useTrendsStore } from "@/modules/charts/window-trends";
import ViewTrends from "./TrendsList/ViewTrends.vue";
import ManualMode from "./TrendsMode/ManualMode.vue";
import { onMounted, ref, watchEffect, type Ref } from "vue";

const trendsStore = useTrendsStore();
const isVisibleTrendsList = ref(false);
const trendMode: Ref<"Manual" | "Auto"> = ref("Manual");

watchEffect(() => {
    isVisibleTrendsList.value = trendsStore.activeTrend != null && trendsStore.activeTrend.serieses.length != 0;
});

onMounted(() => {
    trendMode.value = trendsStore.activeTrend?.isStartAutoMode ? "Auto" : "Manual";
});
</script>

<template>
    <section class="flex flex-col px-3">
        <!--        <PrimeSelectButton v-model="trendMode" :options="options" />-->
        <ManualMode />
        <!--        <AutoMode ref="blockAuto" v-show="trendMode == 'Auto'"/>-->
        <ViewTrends v-if="isVisibleTrendsList" />
    </section>
</template>

<style scoped>
:deep(.p-togglebutton) {
    @apply basis-1/2;
}
</style>
