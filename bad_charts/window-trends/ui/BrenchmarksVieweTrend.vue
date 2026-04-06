<script lang="ts" setup>
import { computed } from "vue";
import type { BenchmarkCardData, BenchmarkSeriesItem, MarkLineItem } from "../../core";
import { useTrendsStore } from "../model";
import { Formats, toFormatNumber, type EChartDataPoint } from "@/core/echarts";
import { BrenchmarksCard } from "../../core";
import * as d3 from "d3";
const trendStore = useTrendsStore();
const benchmarkCardData = computed<BenchmarkCardData[]>(() => {
    if (
        trendStore.activeTrend &&
        trendStore.activeTrend.options &&
        trendStore.activeTrend.options.series &&
        Array.isArray(trendStore.activeTrend.options.series)
    ) {
        const seriesWithLines = trendStore.activeTrend.options.series[0];
        if (seriesWithLines.markLine && Array.isArray(seriesWithLines.markLine.data)) {
            const markLineDatas = seriesWithLines.markLine.data as MarkLineItem[];
            const filteredMarklineItemsByBenchmark = markLineDatas.filter((mr) => mr.isBenchmark);
            return parseDataBenchmarks(filteredMarklineItemsByBenchmark);
        } else {
            return [];
        }
    } else {
        return [];
    }
});
const isVisibleCards = computed(() => benchmarkCardData.value.length > 0);

function parseDataBenchmarks(markLineItems: MarkLineItem[]): BenchmarkCardData[] {
    const activeTrend = trendStore.activeTrend;
    if (activeTrend && activeTrend.options.series && Array.isArray(activeTrend.options.series)) {
        const serieses = activeTrend.options.series;
        return markLineItems.map((mli) => ({
            id: mli.label.formatter,
            scale: "time",
            titleValue: d3.timeFormat(Formats.DateTimeFull)(new Date(mli.xAxis)),
            seriesItems: serieses.map<BenchmarkSeriesItem>((s) => {
                const seriesData = s.data as EChartDataPoint[];
                const dataIndex = d3.bisectCenter(
                    seriesData.map((sd) => (sd[0] as Date).getTime()),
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
    if (trendStore.activeTrend && Array.isArray(trendStore.activeTrend.options.series)) {
        const markLineData = trendStore.activeTrend.options.series[0].markLine.data as MarkLineItem[];
        trendStore.activeTrend.options.series[0].markLine.data = markLineData.filter(
            (mrk) => mrk.label.formatter !== id,
        );
        (trendStore.activeTrend.options.series[0].markLine.data as MarkLineItem[]).forEach(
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
