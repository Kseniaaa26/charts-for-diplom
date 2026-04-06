import type { Unit } from "@/core/units";
import { nextTick, onMounted, ref, type Ref } from "vue";
import type { SeriesTrendBase } from "../../window-trends";
import type { SeriesProfileBase } from "../../window-profile";

export function useSeriesUnits(_series: Ref<SeriesTrendBase | SeriesProfileBase>) {
    const activeUnit: Ref<string> = ref<any>();
    const sortedUnits = ref<Unit[]>([]);

    onMounted(() => {
        activeUnit.value = _series.value.activeUnit.name;
        sortedUnits.value = _series!.value.activeUnit.quantity.getSortedUnits();
    });

    async function onChangeUnit() {
        await nextTick();
        const finderUnit = sortedUnits.value.find((unit) => (unit.name = activeUnit.value));
        if (finderUnit) {
            _series.value.setUnit();
        }
    }

    return {
        activeUnit,
        sortedUnits,
        onChangeUnit,
    };
}
