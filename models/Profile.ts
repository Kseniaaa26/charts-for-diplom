import { SeriesProfile } from "./SeriesProfile";
import moment from "moment-timezone";
import type { EChartsOption } from "echarts";

export interface ProfileInfo {
  time: moment.Moment;
  pipeName: string;
  pipeId: number;
  serieses: SeriesProfile[];
}

export class Profile {
  pipeId: number;
  pipeName: string;
  serieses: SeriesProfile[];
  currentTime: moment.Moment;
  options: EChartsOption;

  constructor(info: ProfileInfo) {
    this.pipeId = info.pipeId;
    this.pipeName = info.pipeName;
    this.serieses = info.serieses;
    this.currentTime = info.time;
    this.options = this.createOptions();
  }

  createOptions(): EChartsOption {
    const axisMap = new Map<string, { series: SeriesProfile; index: number }>();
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
      grid: {
        left: `${gridLeft}px`,
        top: "10%",
        bottom: "10%",
      },
      title: {
        text: `Profile: ${this.pipeName}`,
        textStyle: {
          color: "#ffffff",
          fontSize: 16,
        },
      },
      legend: {
        show: true,
        type: "scroll",
        right: "10%",
        top: "5%",
        textStyle: {
          color: "#ffffff",
          fontSize: 16,
        },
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
          type: "value",
          name: "Length, km",
          nameTextStyle: {
            color: "#ffffff",
            fontSize: 16,
          },
          scale: true,
          splitLine: {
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

  private createLimitSeries(axisMap: Map<string, { series: SeriesProfile; index: number }>): any[] {
    const limitSeries: any[] = [];
    const minLimit = 60;
    const maxLimit = 140;
    
    // Создаем точки данных для диапазона расстояний (0-10 км)
    const numPoints = 100;
    const distancePoints: number[] = [];
    for (let i = 0; i < numPoints; i++) {
      distancePoints.push(i * 0.1);
    }
    
    // Создаем серии для каждой оси
    Array.from(axisMap.values()).forEach(({ series }) => {
      const axisId = series.activeUnit.quantity.name;
      
      // Серия для минимального лимита
      limitSeries.push({
        yAxisId: axisId,
        name: `Мин. лимит (${minLimit})`,
        type: "line",
        data: distancePoints.map((distance) => [distance, minLimit]),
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
        data: distancePoints.map((distance) => [distance, maxLimit]),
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

  setTime(currentTime: moment.Moment) {
    this.currentTime = currentTime;
  }

  async refresh(): Promise<void> {
    for (const series of this.serieses) {
      await series.refresh(this.currentTime);
    }
    this.updateOptions();
  }

  updateOptions(): void {
    const axisMap = new Map<string, { series: SeriesProfile; index: number }>();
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

