import { ChartBase } from "../../core/model/chart-base.ts";
import type { SeriesTrendBase } from "./series-type.ts";
import moment from "moment-timezone";
import { getAvailableColors } from "@/core/utils";
import { Formats, getFormattedTooltip, type AxisYOption, type Option } from "@/core/echarts";
import { makeAxisY } from "../../core/index.ts";

export type TrendInfo = {
    startTime: moment.Moment;
    endTime: moment.Moment;
    serieses: SeriesTrendBase[];
    isCalculationStep?: boolean;
};

export class Trend extends ChartBase {
    timeout = 5 * 1000;
    serieses: SeriesTrendBase[];
    startTime: moment.Moment;
    endTime: moment.Moment;
    isStartAutoMode: boolean;
    intervaler!: NodeJS.Timeout;
    isLoading: boolean;

    constructor(info: TrendInfo) {
        super();
        this.isLoading = false;
        this.serieses = info.serieses;
        this.startTime = info.startTime;
        this.endTime = info.endTime;
        this.isStartAutoMode = false;
        this.options = this.createOptions();
    }

    override async refresh() {
        for (const series of this.serieses) {
            await series.refresh(this.startTime, this.endTime);
        }
        this.refreshOptionsSeries();
        this.refreshYAxisOffsets();
    }
    override async addSerieses(serieses: SeriesTrendBase[]) {
        for (const series of serieses) {
            // Fix: xAxis can be an array or a single object, handle both cases
            let axisSeries: AxisYOption | undefined = undefined;
            axisSeries = (this.options.yAxis as AxisYOption[]).find(
                (ax: any) => ax?.id === series.activeUnit.quantity.name,
            ) as AxisYOption;

            if (series.color === null) {
                const color = getAvailableColors(this.serieses.map((s) => s.chartSeries.color as string));
                series.setColor(color);
            }
            await series.refresh(this.startTime, this.endTime);
            if (axisSeries === undefined) {
                (this.options.yAxis as AxisYOption[]).push(makeAxisY(series, 0));
                series.chartSeries.yAxisId = series.activeUnit.quantity.name;
                this.options.grid = {
                    left: (this.options.yAxis as AxisYOption[]).length * 120,
                };
            }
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

    override createOptions(): Option {
        return {
            backgroundColor: "transparent",
            legend: {
                show: true,
                type: "scroll",
                right: "17%",
                top: "2%",
            },
            grid: {
                left: "10%",
            },
            tooltip: {
                show: true,
                trigger: "axis",
                backgroundColor: "#1e293b",
                borderColor: "#1e293b",
                axisPointer: { type: "cross" },
                textStyle: {
                    color: "#fff",
                },
                formatter: (params) => getFormattedTooltip(params, "time", Formats.DateTimeFull, "DateTime", ""),
            },
            yAxis: this.makeAxesYBySeries(this.serieses),
            xAxis: [
                {
                    type: "time",
                    name: "DateTime",
                    splitLine: {
                        show: true, // включаем линии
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
                    yAxisId: Array.from(new Set(this.serieses.map((s) => s.activeUnit.quantity.name))),
                },
                {
                    type: "inside",
                    xAxisIndex: 0,
                },
                {
                    type: "slider",
                    yAxisId: Array.from(new Set(this.serieses.map((s) => s.activeUnit.quantity.name))),
                },
                {
                    type: "slider",
                    xAxisIndex: 0,
                },
            ],
        };
    }
    setTime(startTime: moment.Moment, endTime: moment.Moment) {
        this.startTime = startTime;
        this.endTime = endTime;
    }
    onStartAuto() {
        this.intervaler = setInterval(async () => {
            const timeStart = moment.utc();
            const timeEnd = moment.utc().subtract(1, "d");
            this.setTime(timeStart, timeEnd);
            await this.refresh();
        }, this.timeout);
        this.isStartAutoMode = true;
    }
    onStopAuto() {
        clearInterval(this.intervaler);
        this.isStartAutoMode = false;
    }
}
