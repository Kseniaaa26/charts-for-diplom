import type { SeriesProfileBase } from "./series-type";
import moment from "moment-timezone";
import { getAvailableColors } from "@/core/utils";
import type { Component, DefineComponent, Raw } from "vue";
import { type AxisYOption, type Option, getFormattedTooltip, Formats } from "@/core/echarts";
import { useUnitsStore, type Unit } from "@/core/units";
import { ChartBase, makeAxisY } from "../../core";

export type ProfileInfo = {
    time: moment.Moment;
    pipeName: string;
    pipeId: number;
    serieses: SeriesProfileBase[];
    unitAxisX?: string;
    slotProfile?: Raw<Component | DefineComponent>;
};

export class Profile extends ChartBase {
    pipeId: number;
    pipeName: string;
    serieses: SeriesProfileBase[];
    isLoading: boolean;
    currentTime: moment.Moment;

    xAxisUnit: Unit;

    constructor(info: ProfileInfo) {
        super();
        this.isLoading = false;
        this.pipeId = info.pipeId;
        this.pipeName = info.pipeName;
        this.serieses = info.serieses;
        this.currentTime = info.time;
        this.xAxisUnit = useUnitsStore().getUnitByPath(info.unitAxisX ?? "Length.km")!;
        this.options = this.createOptions();
    }

    override createOptions(): Option {
        return {
            backgroundColor: "transparent",
            title: {
                text: `Profile:${this.pipeName}`,
            },
            legend: {
                show: true,
                type: "scroll",
                right: "10%",
                top: "5%",
            },
            tooltip: {
                show: true,
                trigger: "axis",
                backgroundColor: "#1e293b",
                borderColor: "#1e293b",
                textStyle: {
                    color: "#fff",
                },
                axisPointer: { type: "cross" },
                formatter: (params) =>
                    getFormattedTooltip(params, "numeric", Formats.NumberTwoDigits, "Distance", " km"),
            },

            yAxis: this.makeAxesYBySeries(this.serieses),
            xAxis: [
                {
                    type: "value",
                    name: "Length, km",
                    scale: true,
                    splitLine: {
                        lineStyle: { color: "rgba(128,128,128,0.3)" },
                    },
                    axisPointer: {
                        label: {
                            show: true,
                            color: "#1e293b",
                            backgroundColor: "#cbd5e1",
                        },
                    },
                },
            ],
            dataZoom: [
                {
                    type: "inside",
                    yAxisId: Array.from(new Set(this.serieses.map((s) => s.activeUnit.quantity.displayName)).values()),
                },
                {
                    type: "inside",
                    xAxisIndex: 0,
                },
                {
                    type: "slider",
                    yAxisId: Array.from(new Set(this.serieses.map((s) => s.activeUnit.quantity.displayName)).values()),
                },
                {
                    type: "slider",
                    xAxisIndex: 0,
                },
            ],
        };
    }
    setTime(currentTime: moment.Moment) {
        this.currentTime = currentTime;
    }
    override async refresh() {
        for (const series of this.serieses) {
            if (series.color === null) {
                const color = getAvailableColors(this.serieses.map((s) => s.chartSeries.color as string));
                series.setColor(color);
            }
            await series.refresh(this.currentTime);
        }
        this.refreshOptionsSeries();
        this.refreshYAxisOffsets();
    }
    override async addSerieses(serieses: SeriesProfileBase[]) {
        for (const series of serieses) {
            let axisSeries: AxisYOption | undefined = undefined;
            axisSeries = (this.options.yAxis as AxisYOption[]).find(
                (ax: any) => ax?.id === series.activeUnit.quantity.name,
            ) as AxisYOption;
            if (axisSeries === undefined) {
                (this.options.yAxis as AxisYOption[]).push(makeAxisY(series, 0));
                series.chartSeries.yAxisId = series.activeUnit.quantity.name;
                this.options.grid = {
                    left: (this.options.yAxis as AxisYOption[]).length * 120,
                };
            }
            if (series.color === null) {
                const color = getAvailableColors(this.serieses.map((s) => s.chartSeries.color as string));
                series.setColor(color);
            }
            await series.refresh(moment());
            const combinedSeries = [...this.serieses, series];
            const uniqueTitles: Record<string, boolean> = {};
            this.serieses = combinedSeries.filter((s) => {
                if (uniqueTitles[s.title]) {
                    return false;
                } else {
                    uniqueTitles[s.title] = true;
                    return true;
                }
            });
        }
        this.refreshOptionsSeries();
        this.refreshYAxisOffsets();
    }
}
