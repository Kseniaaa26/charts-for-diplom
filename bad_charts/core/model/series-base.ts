import type { Series, SeriesState, StyleDashed } from "@/core/echarts";
import type { Unit } from "@/core/units";
import type { IChartSeries, SeriesBaseInfo } from "./types";

export abstract class SeriesBase implements IChartSeries {
    title: string;
    visibility: SeriesState;
    activeUnit: Unit;
    units: Unit[];
    color: string | null;
    lastUnit: Unit;
    digits: number;
    formatYValue: string;
    chartSeries: Series;
    isStep: boolean;
    constructor(info: SeriesBaseInfo) {
        this.title = info.title;
        this.visibility = info.visibility;
        this.units = info.units;
        this.color = info.color;
        this.chartSeries = info.chartSeries;
        this.lastUnit = info.lastUnit;
        this.activeUnit = info.activeUnit;
        this.digits = info.digits ?? 0;
        this.formatYValue = `,.${this.digits}f`;
        this.isStep = info.isStep ?? false;
    }

    public setColor(color: string) {
        this.chartSeries.color = `${color}`;
        this.color = `${color}`;
    }

    public setThickness(thickness: number) {
        if (this.chartSeries.lineStyle) {
            this.chartSeries.lineStyle.width = thickness;
        }
    }

    public setStyleDash(dash: StyleDashed) {
        if (this.chartSeries.lineStyle) {
            this.chartSeries.lineStyle.type = dash;
        }
    }

    public setStep(isStep: boolean) {
        this.isStep = isStep;
        this.chartSeries.step = isStep ? "start" : isStep;
    }

    public setArea(isArea: boolean) {
        if (isArea) {
            this.chartSeries.areaStyle = {};
        } else {
            this.chartSeries.areaStyle = undefined;
        }
    }

    public setUnit() {
        //TODO add set new unit
        // 1. Пересчитывать новые значения
        // 2. Передавать новый id оси при смене юнита
    }
}
