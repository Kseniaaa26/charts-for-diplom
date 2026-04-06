import { Unit } from "@/core/units";
import type { Moment } from "moment-timezone";
import { getAvailableColors } from "@/core/utils";
import { getPointData, SeriesState, type TimePoint, Formats } from "@/core/echarts";
import { markRaw } from "vue";
import { SeriesBase } from "../../core";

export abstract class SeriesTrendBase extends SeriesBase {
    group: string;
    constructor(
        title: string,
        group: string,
        digits: number,
        unit: Unit,
        color: string | null,
        isStep: boolean = false,
    ) {
        super({
            title: `[${group}] ${title}`,
            color,
            chartSeries: {
                yAxisId: unit.quantity.name,
                name: `[${group}] ${title}`,
                sampling: "lttb",
                type: "line",
                step: isStep ? "start" : isStep,
                color: color ?? getAvailableColors([]),
                lineStyle: {
                    width: 2,
                },
                markPoint: {},
            },
            visibility: SeriesState.isVisible,
            activeUnit: unit,
            lastUnit: unit,
            units: [...unit.quantity.units.values()],
            isStep,
            digits,
        });
        this.group = group;
    }

    public async refresh(startTime: Moment, endTime?: Moment): Promise<void> {
        const _endTime = endTime ?? startTime.clone().add(1, "day");
        const points = await this.onRefresh(startTime, _endTime);
        const chartPoints = points?.map<TimePoint>((p) => ({
            time: p.time,
            value: this.activeUnit.fromUnit(p.value, this.activeUnit),
        }));
        this.chartSeries.data = markRaw(
            getPointData(chartPoints!, "time", Formats.NumberTwoDigits, this.activeUnit.displayName),
        );
    }

    abstract onRefresh(startTime: Moment, endTime: Moment): Promise<TimePoint[] | undefined>;
}
