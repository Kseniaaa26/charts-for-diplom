import { toFormatNumber, type AxisYOption } from "@/core/echarts";
import { SeriesBase } from "../model";

export function getAxisTextWidth(text: string, font = "12px sans-serif"): number {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return 0;
    context.font = font;
    const metrics = context.measureText(text);
    return metrics.width;
}

export function makeAxisY(series: SeriesBase, offset: number): AxisYOption {
    return {
        id: series.activeUnit.quantity.name,
        type: "value",
        name: `${series.activeUnit.quantity.displayName}, ${series.activeUnit.displayName}`,
        nameLocation: "center",
        offset,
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
            formatter: (value) => `${toFormatNumber(value, series.formatYValue)} ${series.activeUnit.displayName}`,
        },
        axisPointer: {
            label: {
                show: true,
                color: "#1e293b",
                backgroundColor: "#cbd5e1",
            },
        },
        boundaryGap: ["10%", "10%"],
        scale: true,
        min: (value) => {
            const deltaValue = Math.abs(value.max - value.min);
            const deltaDigits = Math.pow(10, -series.digits);
            const padding = deltaValue * 0.05;
            if (deltaValue < deltaDigits) {
                return value.min - deltaDigits - padding;
            } else {
                return value.min - padding;
            }
        },
        max: (value) => {
            const deltaValue = Math.abs(value.max - value.min);
            const deltaDigits = Math.pow(10, -series.digits);
            const padding = deltaValue * 0.05;
            if (deltaValue <= deltaDigits) {
                return value.max + deltaDigits + padding;
            } else {
                return value.max + padding;
            }
        },
    };
}
