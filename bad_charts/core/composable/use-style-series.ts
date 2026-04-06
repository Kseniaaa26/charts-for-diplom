import { SeriesTrendBase } from "../../window-trends";
import { SeriesProfileBase } from "../../window-profile";
import type { StyleDashed } from "@/core/echarts";
import { onMounted, reactive, ref, watch, type Ref } from "vue";
import type { TypeLine } from "cocojumbo";

export function useStyleSeries(series: Ref<SeriesTrendBase | SeriesProfileBase>) {
    const isVisibleEdits = ref<boolean>(false);
    type ItemDash = {
        label: string;
        icon: string;
        name: StyleDashed;
    };
    type ItemTypeLine = Omit<ItemDash, "name"> & { name: TypeLine };

    const styles = ref<ItemDash[]>([
        {
            label: "Solid",
            icon: "fluent:line-horizontal-1-20-filled",
            name: "solid",
        },
        {
            label: "Dash",
            icon: "hugeicons:dashed-line-01",
            name: "dashed",
        },
        {
            label: "Dot",
            icon: "tabler:line-dotted",
            name: "dotted",
        },
    ]);

    const typesLine = ref<ItemTypeLine[]>([
        {
            label: "Line",
            icon: "fluent:data-trending-24-regular",
            name: "line",
        },
        {
            label: "Step line",
            icon: "fluent:step-24-regular",
            name: "stepLine",
        },
        {
            label: "Area",
            icon: "fluent:data-area-24-regular",
            name: "area",
        },
    ]);
    const selectedSeries = reactive<{
        style: StyleDashed;
        color: string;
        thickness: number;
        isStep: boolean | undefined;
        isArea: boolean | undefined;
    }>({
        style: "solid",
        color: "00000" as string,
        thickness: 2 as number,
        isStep: undefined,
        isArea: undefined,
    });

    onMounted(() => {
        selectedSeries.color = series.value.chartSeries.color as string;
        selectedSeries.thickness = series.value.chartSeries.lineStyle?.width ?? 2;
        selectedSeries.style =
            styles.value.find((style) => (series.value.chartSeries.lineStyle?.type ?? "solid") === style.name)?.name ??
            styles.value[0].name;
    });

    watch(
        () => selectedSeries.color,
        (value) => {
            series.value.setColor(value);
        },
    );
    watch(
        () => selectedSeries.thickness,
        (value) => {
            series.value.setThickness(value);
        },
    );
    watch(
        () => selectedSeries.style,
        (value) => {
            if (value) series.value.setStyleDash(value as unknown as StyleDashed);
        },
    );
    watch(
        () => selectedSeries.isStep,
        (value) => {
            series.value.setStep(value ?? false);
        },
    );
    watch(
        () => selectedSeries.isArea,
        (value) => {
            series.value.setArea(value ?? false);
        },
    );

    return {
        styles,
        selectedSeries,
        isVisibleEdits,
        typesLine,
    };
}
