<script lang="ts" setup>
import { SeriesTrendBase, useTrendsStore } from "../model";
import { parseDataTable } from "../../core";
import { useTimeZoneStore } from "@/core/stores";
import { computed, onMounted, ref, watch, type Ref } from "vue";
import { watchArray } from "@vueuse/core";

const emits = defineEmits<{
    tableRef: [rf: any];
}>();
const trendStore = useTrendsStore();
const timeZoneStore = useTimeZoneStore();
const dataTable: Ref<Record<string, string | null | undefined | number>[]> = ref([]);
const columns = ref();
const tableTrends = ref();
const serieses = computed(() => trendStore.activeTrend?.serieses ?? []);
// const tableTrendsFormat = ref()
// tableTrendsFormat = trendStore.activeTrend?.
onMounted(() => {
    emits("tableRef", tableTrends.value);
    if (trendStore.activeTrend?.serieses) {
        createDataTable(trendStore.activeTrend?.serieses);
    }
});
watchArray(serieses, (serieses: SeriesTrendBase[]) => {
    createDataTable(serieses);
});

watch(
    () => timeZoneStore.timeZone,
    () => {
        if (trendStore.activeTrend?.serieses) {
            createDataTable(trendStore.activeTrend?.serieses);
        }
    },
);

function createDataTable(seriesesTrend: SeriesTrendBase[]) {
    dataTable.value = parseDataTable(seriesesTrend);
    const cols: any[] = [];
    seriesesTrend.forEach((s) => {
        cols.push({
            field: `row.${s.title}`,
            header: `${s.title} (${s.activeUnit.displayName})`,
        });
    });
    columns.value = cols;
}
</script>

<template>
    <section class="flex h-full">
        <div class="flex-auto min-h-2">
            <!-- <PrimeDataTable
                ref="tableTrends"
                :value="dataTable"
                class="!w-full"
                :virtualScrollerOptions="{
                    itemSize: 50,
                    numToleratedItems: 50,
                }"
                scroll-height="flex"
                scrollable
                show-gridlines
            >
                <PrimeColumn
                    class="!min-w-16"
                    field="label"
                    frozen
                    header="Time"
                ></PrimeColumn>
                <PrimeColumn
                    v-for="col in columns"
                    :field="col.field"
                    :header="col.header"
                    class="!min-w-16"
                ></PrimeColumn>
            </PrimeDataTable> -->
        </div>
    </section>
</template>
