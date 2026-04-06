import type { PropertyInfo } from "@/modules/properties";
import type { ScaleType, Series, SeriesState, StyleDashed } from "@/core/echarts";
import type { Unit } from "@/core/units";

export type SeriesBaseInfo = {
    title: string;
    chartSeries: Series;
    visibility: SeriesState;
    activeUnit: Unit;
    units: Unit[];
    color: string | null;
    lastUnit: Unit;
    digits?: number;
    isStep?: boolean;
};
export interface IChartSeries {
    setColor: (color: string) => void;
    setThickness: (thickness: number) => void;
    setStyleDash: (dash: StyleDashed) => void;
    setStep: (isStep: boolean) => void;
    setArea: (isArea: boolean) => void;
    setUnit: (unit: Unit) => void;
}

export type CalculationSeriesInfo = {
    objectId: number;
    objectDisplayName: string;
    propertyInfo: PropertyInfo;
};

export type PassportSeriesInfo = {
    objectId: number;
    objectDisplayName: string;
};
export type BenchmarkCardData = {
    id: string;
    scale: ScaleType;
    titleValue: string;
    titleUnit?: string;
    seriesItems: BenchmarkSeriesItem[];
};

export type BenchmarkSeriesItem = {
    seriesName: string;
    color: string;
    value: string;
    unit: string;
};

export type MarkLineItem = {
    isBenchmark: boolean;
    name: string;
    xAxis: number;
    label: {
        show: boolean;
        position: string;
        formatter: string;
    };
    position: [number, number];
};
