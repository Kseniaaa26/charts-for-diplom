import { type AxisYOption, type Option, type EChartDataPoint, type Series } from "@/core/echarts/model";

import { Formats, toFormatNumber } from "@/core/echarts/lib";

import { getAxisTextWidth, makeAxisY } from "../lib/helper";
import * as lodash from "lodash";
import type { SeriesBase } from "./series-base";
export abstract class ChartBase {
    readonly padding: number = 55;
    options: Option;
    serieses: SeriesBase[] = [];
    constructor() {
        this.options = {};
    }
    public abstract refresh(): Promise<void>;
    public abstract addSerieses(serieses: SeriesBase[]): Promise<void>;
    public removeSeries(series: SeriesBase): void {
        this.serieses = this.serieses.filter((s) => s.title != series.title);
        this.refreshOptionsSeries();
        if (this.serieses.length > 0) {
            this.options.yAxis = this.makeAxesYBySeries(this.serieses);
            this.options.grid = {
                left: (this.options.yAxis as AxisYOption[]).length * 120,
            };
            this.refreshYAxisOffsets();
        }
    }
    public refreshSeriesFromOptions(serieses: Series[]) {
        serieses.forEach((s, i) => {
            this.serieses[i].chartSeries = s;
        });
    }
    protected abstract createOptions(): Option;
    protected refreshOptionsSeries() {
        this.options.series = this.serieses.map((series) => series.chartSeries);
    }
    protected makeAxesYBySeries(serieses: SeriesBase[]): AxisYOption[] {
        const axisByNames = new Map<string, AxisYOption>();

        serieses.forEach((series) => {
            const offset = Array.from(axisByNames.values()).reduce((sum, ax) => sum + (ax.maxLabelWidth || 0), 0);
            axisByNames.set(series.activeUnit.quantity.name, makeAxisY(series, offset));
        });
        return Array.from(axisByNames.values());
    }
    protected refreshYAxisOffsets() {
        const yAxisList = this.options.yAxis as AxisYOption[];
        const axisWidths = new Map<string, number>();

        for (const series of this.serieses) {
            const axisId = series.activeUnit.quantity.name;
            const width = this.getMaxLabelWidth(series);
            axisWidths.set(axisId, Math.max(width, axisWidths.get(axisId) || 0));
        }
        let currentOffset = 0;
        const updatedAxes = yAxisList.map((ax) => {
            const width = axisWidths.get(ax.id as string) || 80;
            const updated = { ...ax, offset: currentOffset };
            currentOffset += width;
            return updated;
        });
        this.options.yAxis = updatedAxes;
        this.options.grid = { left: currentOffset + "px" };
    }
    private getMaxLabelWidth(series: SeriesBase): number {
        if (!series.chartSeries.data || series.chartSeries.data.length === 0) {
            return getAxisTextWidth("0.00 " + series.activeUnit.displayName) + this.padding;
        }

        const maxValue = lodash.max(series.chartSeries.data.map((p) => (p as EChartDataPoint)[1]));
        const formatted = `${toFormatNumber(maxValue, Formats.NumberTwoDigits)} ${series.activeUnit.displayName}`;
        return getAxisTextWidth(formatted) + this.padding;
    }
}
