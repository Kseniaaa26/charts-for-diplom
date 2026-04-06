import { Unit, useUnitsStore } from "@/core/units";
import { getAvailableColors } from "@/core/utils";
import moment from "moment-timezone";
import { getPointData, type LinearPoint, SeriesState } from "@/core/echarts";
import { markRaw } from "vue";
import { SeriesBase } from "../../core";
export abstract class SeriesProfileBase extends SeriesBase {
    xAxisUnit: Unit;
    //todo иметь id трубы
    leakPipelineName?: string;
    constructor(
        title: string,
        unit: Unit,
        color: string | null,
        digits: number,
        xAxisUnit?: string,
        isStep: boolean = false,
        leakPipelineName?: string,
    ) {
        super({
            title,
            color,
            chartSeries: {
                yAxisId: unit.quantity.name,
                name: title,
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
            digits,
        });
        this.isStep = isStep;
        this.xAxisUnit = useUnitsStore().getUnitByPath(xAxisUnit ?? "Lenght.km")!;
        this.leakPipelineName = leakPipelineName;
    }

    public async refresh(time: moment.Moment): Promise<void> {
        const points = await this.onRefresh(time);
        const chartPoints = points?.map<LinearPoint>((p) => ({
            distance: p.distance,
            value: this.activeUnit.fromUnit(p.value, this.activeUnit),
        }));
        this.chartSeries.data = markRaw(getPointData(chartPoints!, "numeric", ",.2f", this.activeUnit.displayName));
    }
    abstract onRefresh(time?: moment.Moment): Promise<LinearPoint[] | undefined>;
}
