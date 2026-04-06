import { getValueByPath } from "@/core/utils";
import { Unit, useUnitsStore } from "@/core/units";
import type { PipelineElevationPointDto, PipelineShellPointDto, PipelineUValuePointDto } from "@/modules/explorer";
import type { LinearPoint } from "@/core/echarts";
import { SeriesProfileBase } from "../../window-profile/model/series-type";

type PassportPointDto = PipelineElevationPointDto | PipelineShellPointDto | PipelineUValuePointDto;

export class PassportSeriesProfile extends SeriesProfileBase {
    result: PassportPointDto[];
    path: string;
    unitDistance: Unit;

    constructor(
        title: string,
        result: PassportPointDto[],
        path: string,
        unitPath: string,
        digits: number,
        unitPathDistance: string,
        isStep?: boolean,
        leakPipelineName?: string,
    ) {
        super(
            title,
            useUnitsStore().getUnitByPath(unitPath)!,
            null,
            digits,
            "Lenght.km",
            isStep,
            leakPipelineName,
        );
        this.result = result;
        this.unitDistance = useUnitsStore().getUnitByPath(unitPathDistance)!;
        this.path = path;
    }

    async onRefresh(): Promise<LinearPoint[] | undefined> {
        return this.result.map<LinearPoint>((r) => ({
            distance: this.unitDistance.fromBase(r.kp),
            value: this.activeUnit.fromBase(getValueByPath(r, this.path) as number),
        }));
    }
}
