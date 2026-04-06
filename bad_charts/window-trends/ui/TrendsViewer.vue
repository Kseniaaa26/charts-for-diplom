<script lang="ts" setup>
import { addBenchmark, useInterfaceChart } from "../../core";
import { Trend, type TrendInfo, useTrendsStore } from "../model";
import TableTrends from "./TableTrends.vue";
import { FullSkeleton } from "@/core/ui-kit";
import { Icon } from "@iconify/vue";
import { useTabsStore } from "@/core/stores";
import { PopupMenu } from "@/core/ui-kit";
import { ECharts, type EChartDblClickEvent, type Option, type Series } from "@/core/echarts";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ElTabs, ElTabPane } from "element-plus";

import BrenchmarksVieweTrend from "./BrenchmarksVieweTrend.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const props = defineProps<TrendInfo>();
const trendsStore = useTrendsStore();
const tabsStore = useTabsStore();
const tableTrends = ref();
const isLoading = ref(true);
const id = tabsStore.activeTabId!;
const trend = ref<Trend>();
const options = computed(() => trend.value?.options as Option);

const { chart, itemLoadChart } = useInterfaceChart();

const hasData = computed(() => {
    return (
        trend.value &&
        trend.value.serieses.length > 0 &&
        trend.value.serieses.some((s) => s.chartSeries.data && s.chartSeries.data.length > 0)
    );
});

const setTrend = () =>
    trendsStore.$patch((state) => {
        if (trend.value) {
            state.activeTrend = trend.value;
            state.idTrend = id;
        }
    });

trendsStore.$onAction(async (context) => {
    if (context.name == "onRefresh" && tabsStore.activeTabId === id && trend.value) {
        isLoading.value = true;
        trend.value.setTime(context.args[0], context.args[1]);
        await trend.value.refresh();
        isLoading.value = false;
    }
});

function getTableRef(rf: any) {
    tableTrends.value = rf;
}

onMounted(async () => {
    trend.value = new Trend(props);
    await trend.value.refresh();
    await nextTick();
    isLoading.value = false;
    setTrend();
});

watch(
    () => tabsStore.activeTabId,
    (tabId) => {
        if (tabId === id) {
            setTrend();
        }
    },
);

onBeforeUnmount(() => {
    if (tabsStore.activeTabId === id) {
        trendsStore.$patch({
            activeTrend: null,
        });
    }
    if (trend.value && trend.value.isStartAutoMode) {
        trend.value.isStartAutoMode = false;
        trend.value.onStopAuto();
    }
});

// watch(
//     () => timeZoneStore.timeZone,
//     () => {
//         trend.value.t = timeZoneStore.timeZone;
//     }
// );

// const isRefreshSimulation = ref(false);
// watch(
//     () => simulationStore.lastStep,
//     async () => {
//         if (tabsStore.activeTabId !== id) return;
//         if (isRefreshSimulation.value) return;
//         isRefreshSimulation.value = true;
//         await nextTick();
//         try {
//             if (props.isCalculationStep) {
//                 const stepsResponse = await getSessionStepInfos(
//                     simulationStore.getWorkspaceId(),
//                 );
//                 if (stepsResponse.result) {
//                     const firstStep = stepsResponse.result[0];
//                     const lastStep =
//                         stepsResponse.result[stepsResponse.result.length - 1];
//                     trend.value.startTime = firstStep.time ?? moment();
//                     trend.value.endTime = lastStep.time ?? moment();
//                     await trend.value.refresh();
//                 }
//             }
//         } finally {
//             isRefreshSimulation.value = false;
//         }
//     },
//     {
//         flush: "post",
//     },
// );

function onDblClikcChart(params: EChartDblClickEvent) {
    if (trend.value && options.value && trend.value.options.series && Array.isArray(trend.value.options.series)) {
        const series = addBenchmark(params, options.value as Option);
        if (series) {
            trend.value.options.series[0] = series;
        }

        if (options.value.series && Array.isArray(options.value.series)) {
            trend.value.refreshSeriesFromOptions(options.value.series as Series[]);
        }
    }
}
</script>

<template>
    <div class="flex flex-col h-full w-full">
        <div class="absolute right-0 top-2 z-10">
            <PopupMenu :menu-items="itemLoadChart" :size="16" />
        </div>
        <el-tabs class="flex flex-col h-full w-full">
            <el-tab-pane class="flex h-full w-full" style="padding: 0" label="Chart">
                <template #label>
                    <div class="flex items-center gap-2 ml-1 px-1 flex-nowrap">
                        <Icon icon="fluent:data-trending-24-regular" size="24" />
                        <span>{{ t("charts.windowTrends.chart") }}</span>
                    </div>
                </template>
                <FullSkeleton v-if="isLoading" />
                <div v-else-if="hasData" ref="chart" class="flex flex-col min-h-0 h-full w-full p-4">
                    <ECharts ref="echarts" :loading="isLoading" :option="options" @chart-dblclick="onDblClikcChart" />
                    <BrenchmarksVieweTrend />
                </div>
                <div v-else class="no-data-message flex items-center justify-center w-full h-svh text-xl">
                    {{ t("charts.windowTrends.noData") }}
                </div>
            </el-tab-pane>
            <el-tab-pane :label="t('charts.windowTrends.table')">
                <template #label>
                    <div class="flex items-center gap-2 px-1 flex-nowrap">
                        <Icon icon="fluent:table-freeze-row-24-regular" size="24" />
                        <span>{{ t("charts.windowTrends.table") }}</span>
                    </div>
                </template>
                <div class="flex-auto min-h-0 h-full w-full">
                    <FullSkeleton v-if="isLoading" />
                    <TableTrends v-else-if="hasData" @table-ref="getTableRef" />
                    <div v-else class="no-data-message flex items-center justify-center h-svh text-xl">
                        {{ t("charts.windowTrends.noData") }}
                    </div>
                </div>
            </el-tab-pane>
        </el-tabs>
    </div>
</template>

<style scoped>
.no-data-message {
    color: white;
    text-align: center;
}
</style>
