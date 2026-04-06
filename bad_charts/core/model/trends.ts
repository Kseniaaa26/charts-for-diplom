// import { SeriesTrendBase } from "@/entities/trends";
// import {
//     getSessionLastResultByObject,
//     getSessionResultsByObject,
//     getSessionStepInfos,
//     getSessionStepResult,
//     getSessionStepResultByObject,
//     type PipelineSystemResultDto,
//     useSimulationStore,
// } from "@/entities/calculation-results";
// import type { TimePoint } from "lab1401-web-chart";
// import { TechObjectTypeDto } from "@/entities/projects";
// import moment from "moment-timezone";
// import { getValueByPath } from "@/shared/lib";
// import { type CalculationSeriesInfo, getResult } from "@/features/open-charts";

// export class CalculationHydraulicSeriesTrend extends SeriesTrendBase {
//     Info: CalculationSeriesInfo;
//     stepsResult: PipelineSystemResultDto[];

//     constructor(info: CalculationSeriesInfo) {
//         super(
//             info.propertyInfo.header,
//             info.objectDisplayName,
//             info.propertyInfo.numberOptions!.unit,
//             null,
//             `,.${info.propertyInfo.numberOptions!.digits}f`
//         );
//         this.Info = info;
//         this.stepsResult = [];
//     }

//     override async onRefresh(startTime: moment.Moment, endTime: moment.Moment): Promise<TimePoint[] | undefined> {
//         const simulationStore = useSimulationStore();
//         const sessionId = simulationStore.sessionId;
//         if (!sessionId) return;
//         const stepsRespInfo = await getSessionStepInfos(simulationStore.getWorkspaceId());
//         if (!stepsRespInfo.result || stepsRespInfo.result.length === 0) return;

//         const points: TimePoint[] = [];
//         const orderedSteps = stepsRespInfo.result.toSorted((n1, n2) => n1.number - n2.number);
//         // if (this.stepsResult.length > 0) {
//         //     const calcResultResp = await getSessionLastResultByObject(
//         //         simulationStore.getWorkspaceId(),
//         //         this.Info.objectId
//         //     );
//         //     if (!calcResultResp.result)
//         //         return (this.chartSeries.data as Array<[Date | number, number]>).map<TimePoint>(
//         //             (d: [Date | number, number]) => ({
//         //                 time: d[0] as Date,
//         //                 value: d[1],
//         //             })
//         //         );
//         //     this.stepsResult.push(calcResultResp.result);
//         // } else {
//         //TODO исправить на быстрый вариант получения данных
//         const results = await getSessionResultsByObject(simulationStore.getWorkspaceId(), this.Info.objectId);
//         if (results !== undefined) {
//             this.stepsResult = results;
//         }
//         // }

//         for (let i = 0; i < orderedSteps.length; i++) {
//             const objResult = getResult(this.stepsResult[i], this.Info.objectId, this.Info.propertyInfo.objectType);
//             const anyValue = getValueByPath(objResult, this.Info.propertyInfo.path);
//             const valueInSI = Number(anyValue);
//             const value = this.Info.propertyInfo.numberOptions!.unit.fromBase(valueInSI);
//             const point = <TimePoint>{
//                 time: moment(orderedSteps[i].time).toDate(),
//                 value: value,
//             };
//             points.push(point);
//         }

//         return points;
//     }
// }

// function getCalcTypedResults(type: TechObjectTypeDto, results: PipelineSystemResultDto) {
//     switch (type) {
//         case TechObjectTypeDto.Producer:
//             return results.producerResults;
//         case TechObjectTypeDto.Pipe:
//             return results.pipeResults;
//         case TechObjectTypeDto.Pipeline:
//             return results.pipelineResults;
//         case TechObjectTypeDto.PipelineSegment:
//             return results.pipelineSegmentResults;
//         case TechObjectTypeDto.PressureControlValve:
//             return results.pressureControlValveResults;
//         case TechObjectTypeDto.FlowRateControlValve:
//             return results.flowRateControlValveResults;
//         case TechObjectTypeDto.TemperatureControlValve:
//             return results.temperatureControlValveResults;
//         case TechObjectTypeDto.WaterbathHeater:
//             return results.waterbathHeaterResults;
//         case TechObjectTypeDto.FlowRateMeter:
//             return results.flowRateMeterResults;
//         case TechObjectTypeDto.GasSeparationUnit:
//             return results.gasSeparationUnitResults;
//         case TechObjectTypeDto.PigTrap:
//             return results.pigTrapResults;
//         case TechObjectTypeDto.Sensor:
//             return results.sensorResults;
//         case TechObjectTypeDto.BlowdownValve:
//             return results.blowdownValveResults;
//         case TechObjectTypeDto.CheckValve:
//             return results.checkValveResults;
//         case TechObjectTypeDto.Valve:
//             return results.valveResults;
//         case TechObjectTypeDto.Consumer:
//             return results.consumerResults;
//         case TechObjectTypeDto.ElectricalHeater:
//             return results.electricalHeaterResults;
//         case TechObjectTypeDto.Endpoint:
//             return results.endpointResults;
//     }
// }
