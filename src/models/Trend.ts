import { SeriesTrend } from "./SeriesTrend";
import moment from "moment-timezone";
import type { EChartsOption } from "echarts";

export interface TrendInfo {
  startTime: moment.Moment;
  endTime: moment.Moment;
  serieses: SeriesTrend[];
}

export class Trend {
  serieses: SeriesTrend[];
  startTime: moment.Moment;
  endTime: moment.Moment;
  options: EChartsOption;

  constructor(info: TrendInfo) {
    this.serieses = info.serieses;
    this.startTime = info.startTime;
    this.endTime = info.endTime;
    this.options = this.createOptions();
  }

  createOptions(): EChartsOption {
    const axisMap = new Map<string, { series: SeriesTrend; index: number }>();
    let axisIndex = 0;
    
    // Определяем порядок осей на основе всех серий
    const axisOrder = new Map<string, number>();
    this.serieses.forEach((series) => {
      const axisId = series.activeUnit.quantity.name;
      if (!axisOrder.has(axisId)) {
        axisOrder.set(axisId, axisIndex++);
      }
    });
    
    this.serieses.forEach((series) => {
      const axisId = series.activeUnit.quantity.name;
      if (!axisMap.has(axisId)) {
        axisMap.set(axisId, { series, index: axisOrder.get(axisId)! });
      }
    });
    
    const numAxes = axisMap.size;
    const gridLeft = Math.max(100, numAxes * 120 + 50);
    
    // Создаем серии с константными значениями для лимитов (60 и 140)
    const limitSeries = this.createLimitSeries(axisMap);

    return {
      backgroundColor: "transparent",
      legend: {
        show: true,
        type: "scroll",
        right: "17%",
        top: "2%",
        textStyle: {
          color: "#ffffff",
          fontSize: 16,
        },
      },
      grid: {
        left: `${gridLeft}px`,
        top: "10%",
        bottom: "10%",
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
      },
      yAxis: Array.from(axisMap.values())
        .sort((a, b) => a.index - b.index)
        .map(({ series, index }) => ({
          id: series.activeUnit.quantity.name,
          type: "value",
          name: `${series.activeUnit.quantity.displayName}, ${series.activeUnit.displayName}`,
          nameLocation: "center",
          nameTextStyle: {
            color: "#ffffff",
            fontSize: 16,
          },
          offset: index * 120,
          nameGap: 25,
          position: "left",
          axisLine: {
            show: true,
            lineStyle: {
              color: "#cbd5e1",
            },
          },
          splitLine: {
            lineStyle: { color: "rgba(128,128,128,0.3)" },
          },
          axisLabel: {
            color: "#ffffff",
            fontSize: 14,
            formatter: (value: number) => `${value.toFixed(2)} ${series.activeUnit.displayName}`,
          },
          boundaryGap: ["10%", "10%"],
        })),
      xAxis: [
        {
          type: "time",
          name: "DateTime",
          nameTextStyle: {
            color: "#ffffff",
            fontSize: 16,
          },
          splitLine: {
            show: true,
            lineStyle: { color: "rgba(128,128,128,0.3)" },
          },
          axisLabel: {
            color: "#ffffff",
            fontSize: 14,
          },
        },
      ],
      dataZoom: [
        {
          type: "inside",
          xAxisIndex: 0,
        },
        {
          type: "slider",
          xAxisIndex: 0,
        },
      ],
      series: [
        ...this.serieses.map((s) => s.chartSeries),
        ...limitSeries,
      ],
    };
  }

  private createLimitSeries(axisMap: Map<string, { series: SeriesTrend; index: number }>): any[] {
    const limitSeries: any[] = [];
    const minLimit = 60;
    const maxLimit = 140;
    
    // Создаем точки данных для временного диапазона
    const duration = this.endTime.diff(this.startTime, "hours");
    const numPoints = Math.max(Math.min(duration, 100), 24);
    const stepHours = Math.max(duration / numPoints, 1);
    
    const timePoints: Date[] = [];
    let currentTime = this.startTime.clone();
    for (let i = 0; i < numPoints; i++) {
      timePoints.push(currentTime.toDate());
      currentTime.add(stepHours, "hours");
    }
    
    // Создаем серии для каждой оси
    Array.from(axisMap.values()).forEach(({ series }) => {
      const axisId = series.activeUnit.quantity.name;
      
      // Серия для минимального лимита
      limitSeries.push({
        yAxisId: axisId,
        name: `Мин. лимит (${minLimit})`,
        type: "line",
        data: timePoints.map((time) => [time, minLimit]),
        lineStyle: {
          color: "#ff4757",
          width: 2,
          type: "dashed",
        },
        symbol: "none",
        silent: true,
        legend: {
          show: false,
        },
        tooltip: {
          show: false,
        },
      });
      
      // Серия для максимального лимита
      limitSeries.push({
        yAxisId: axisId,
        name: `Макс. лимит (${maxLimit})`,
        type: "line",
        data: timePoints.map((time) => [time, maxLimit]),
        lineStyle: {
          color: "#ff4757",
          width: 2,
          type: "dashed",
        },
        symbol: "none",
        silent: true,
        legend: {
          show: false,
        },
        tooltip: {
          show: false,
        },
      });
    });
    
    return limitSeries;
  }

  setTime(startTime: moment.Moment, endTime: moment.Moment) {
    this.startTime = startTime;
    this.endTime = endTime;
  }

  async refresh(): Promise<void> {
    for (const series of this.serieses) {
      await series.refresh(this.startTime, this.endTime);
    }
    this.updateOptions();
  }

  updateOptions(): void {
    const axisMap = new Map<string, { series: SeriesTrend; index: number }>();
    let axisIndex = 0;
    
    // Определяем порядок осей на основе всех серий
    const axisOrder = new Map<string, number>();
    this.serieses.forEach((series) => {
      const axisId = series.activeUnit.quantity.name;
      if (!axisOrder.has(axisId)) {
        axisOrder.set(axisId, axisIndex++);
      }
    });
    
    this.serieses.forEach((series) => {
      const axisId = series.activeUnit.quantity.name;
      if (!axisMap.has(axisId)) {
        axisMap.set(axisId, { series, index: axisOrder.get(axisId)! });
      }
    });
    
    const limitSeries = this.createLimitSeries(axisMap);
    this.options.series = [
      ...this.serieses.map((s) => s.chartSeries),
      ...limitSeries,
    ];
    // Обновляем offset'ы только если оси уже созданы
    if (this.options.yAxis && Array.isArray(this.options.yAxis) && this.options.yAxis.length > 0) {
      this.refreshYAxisOffsets();
    }
  }

  refreshYAxisOffsets(): void {
    if (!this.options.yAxis || !Array.isArray(this.options.yAxis)) return;
    
    // Определяем порядок осей на основе всех серий
    const axisOrder = new Map<string, number>();
    let axisIndex = 0;
    this.serieses.forEach((series) => {
      const axisId = series.activeUnit.quantity.name;
      if (!axisOrder.has(axisId)) {
        axisOrder.set(axisId, axisIndex++);
      }
    });

    // Обновляем offset'ы для каждой оси на основе её фиксированного индекса
    this.options.yAxis = this.options.yAxis.map((axis: any) => {
      const axisId = axis.id as string;
      const fixedIndex = axisOrder.get(axisId) ?? 0;
      return {
        ...axis,
        offset: fixedIndex * 120,
        nameGap: 25,
      };
    });
  }
}

