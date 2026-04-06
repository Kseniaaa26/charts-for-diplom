import { type LineSeriesOption } from "echarts/types/dist/shared";
import { type EChartDblClickEvent, type Option } from "@/core/echarts";
import type { MarkLineItem } from "../model/types";

export function addBenchmark(params: EChartDblClickEvent, options: Option): LineSeriesOption | undefined {
    const xValue = params.coord[0];
    if (typeof xValue === "undefined") return;

    const seriesArr = Array.isArray(options.series) ? options.series.map((s) => ({ ...s })) : [];

    const markLineItem: MarkLineItem = {
        isBenchmark: true,
        name: `${params.coord[0]}`,
        xAxis: xValue,
        label: {
            show: true,
            position: "end",
            formatter: "",
        },
        position: params.pixel,
    };
    if (seriesArr[0].markLine) {
        markLineItem.label.formatter = `#${seriesArr[0].markLine.data.length + 1}`;
        seriesArr[0].markLine.data = [...seriesArr[0].markLine.data, markLineItem];
    } else {
        markLineItem.label.formatter = `#1`;
        seriesArr[0].markLine = {
            animationDuration: 200,
            symbol: ["none", "none"],
            lineStyle: { color: "white", width: 1 },
            data: [markLineItem],
        };
    }
    return seriesArr[0] as LineSeriesOption;
}
