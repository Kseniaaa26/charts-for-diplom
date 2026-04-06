<script lang="ts" setup>
import * as d3 from "d3";
import { useProfilesStore } from "../model";
import { computed } from "vue";
import type { BenchmarkCardData, BenchmarkSeriesItem, MarkLineItem } from "../../core";
import { Formats, toFormatNumber, type EChartDataPoint } from "@/core/echarts";
import { BrenchmarksCard } from "../../core";
const profileStore = useProfilesStore();
const benchmarkCardData = computed<BenchmarkCardData[]>(() => {
    if (
        profileStore.activeProfile &&
        profileStore.activeProfile.options &&
        profileStore.activeProfile.options.series &&
        Array.isArray(profileStore.activeProfile.options.series)
    ) {
        const seriesWithLines = profileStore.activeProfile.options.series[0];
        if (seriesWithLines.markLine && Array.isArray(seriesWithLines.markLine.data)) {
            return parseDataBenchmarks(seriesWithLines.markLine.data);
        } else {
            return [];
        }
    } else {
        return [];
    }
});
const isVisibleCards = computed(() => benchmarkCardData.value.length > 0);

function parseDataBenchmarks(markLineItems: MarkLineItem[]): BenchmarkCardData[] {
    const activeProfile = profileStore.activeProfile;
    if (activeProfile && activeProfile.options.series && Array.isArray(activeProfile.options.series)) {
        const serieses = activeProfile.options.series;
        return markLineItems.map((mli) => ({
            id: mli.label.formatter,
            scale: "numeric",
            titleValue: toFormatNumber(mli.xAxis, Formats.NumberTwoDigits),
            titleUnit: activeProfile.xAxisUnit.displayName,
            seriesItems: serieses.map<BenchmarkSeriesItem>((s) => {
                const seriesData = s.data as EChartDataPoint[];
                const dataIndex = d3.bisectCenter(
                    seriesData.map((sd) => sd[0] as number),
                    mli.xAxis,
                );
                const benchmarkSeriesItem: BenchmarkSeriesItem = {
                    color: s.color?.toString() ?? "white",
                    seriesName: s.name?.toString() ?? "",
                    value: toFormatNumber(seriesData[dataIndex][1], seriesData[dataIndex][2]),
                    unit: seriesData[dataIndex][3],
                };
                return benchmarkSeriesItem;
            }),
        }));
    }
    return [];
}

function onDeleteCard(id: string) {
    if (profileStore.activeProfile && Array.isArray(profileStore.activeProfile.options.series)) {
        const markLineData = profileStore.activeProfile.options.series[0].markLine.data as MarkLineItem[];
        profileStore.activeProfile.options.series[0].markLine.data = markLineData.filter(
            (mrk) => mrk.label.formatter !== id,
        );
        (profileStore.activeProfile.options.series[0].markLine.data as MarkLineItem[]).forEach(
            (mrk: MarkLineItem, index: number) => {
                mrk.label.formatter = `#${index + 1}`;
            },
        );
    }
}
</script>
<template>
    <div v-if="isVisibleCards" class="flex items-center gap-2 p-2 min-w-0 overflow-x-auto overflow-y-clip">
        <BrenchmarksCard v-for="item in benchmarkCardData" :key="item.id" :data="item" @delete-card="onDeleteCard" />
    </div>
</template>
