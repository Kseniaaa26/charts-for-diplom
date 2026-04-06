import { SeriesBase, type Unit } from "./SeriesBase";
import moment from "moment-timezone";

export interface TimePoint {
  time: Date;
  value: number;
}

export class SeriesTrend extends SeriesBase {
  group: string;

  constructor(
    title: string,
    group: string,
    digits: number,
    unit: Unit,
    color: string | null,
    isStep: boolean = false
  ) {
    super({
      title: `[${group}] ${title}`,
      color,
      chartSeries: {
        yAxisId: unit.quantity.name,
        name: `[${group}] ${title}`,
        type: "line",
        step: isStep ? "start" : false,
        color: color ?? "#5470c6",
        lineStyle: {
          width: 2,
        },
        data: [],
      },
      activeUnit: unit,
      digits,
      isStep,
    });
    this.group = group;
  }

  async refresh(startTime: moment.Moment, endTime: moment.Moment): Promise<void> {
    const points = await this.generateRandomData(startTime, endTime);
    this.chartSeries.data = points.map((p) => [p.time, p.value]);
  }

  private async generateRandomData(
    startTime: moment.Moment,
    endTime: moment.Moment
  ): Promise<TimePoint[]> {
    const points: TimePoint[] = [];
    const duration = endTime.diff(startTime, "hours");
    const numPoints = Math.max(Math.min(duration, 100), 24); // минимум 24 точки
    
    let currentTime = startTime.clone();
    const stepHours = Math.max(duration / numPoints, 1); // минимум 1 час
    
    const baseValue = 100; // базовое значение
    const variation = 10; // разброс ±10
    let lastValue = baseValue;
    
    for (let i = 0; i < numPoints; i++) {
      // Плавное изменение с небольшим случайным отклонением
      const change = (Math.random() - 0.5) * variation * 2; // от -variation до +variation
      lastValue = Math.max(baseValue - variation * 2, Math.min(baseValue + variation * 2, lastValue + change));
      const value = lastValue + (Math.random() - 0.5) * variation; // дополнительное небольшое отклонение
      
      points.push({
        time: currentTime.toDate(),
        value,
      });
      currentTime.add(stepHours, "hours");
    }
    
    return points;
  }
}

