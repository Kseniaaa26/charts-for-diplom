<script lang="ts" setup>
import { parseDataTable } from "../../core";
import { SeriesProfileBase, useProfilesStore } from "../model";
import { computed, onMounted, ref, type Ref } from "vue";
import { watchArray } from "@vueuse/core";

const emits = defineEmits<{
    tableRef: [rf: any];
}>();
const profilesStore = useProfilesStore();
const dataTable: Ref<Record<string, string | null | undefined | number>[]> = ref([]);
const columns = ref();
const tableProfile = ref();
const serieses = computed(() => profilesStore.activeProfile?.serieses ?? []);
onMounted(() => {
    emits("tableRef", tableProfile.value);
    if (profilesStore.activeProfile?.serieses) {
        createDataTable(profilesStore.activeProfile?.serieses);
    }
});
watchArray(serieses, (serieses: SeriesProfileBase[]) => {
    createDataTable(serieses);
});

function createDataTable(seriesesTrend: SeriesProfileBase[]) {
    dataTable.value = parseDataTable(seriesesTrend);
    const cols: any[] = [
        {
            key: `lable`,
            dataKey: `lable`,
            title: `X`,
        },
    ];
    seriesesTrend.forEach((s) => {
        cols.push({
            key: `row.${s.title}`,
            dataKey: `row.${s.title}`,
            title: `${s.title} (${s.activeUnit.displayName})`,
        });
    });
    columns.value = cols;
}
</script>

<template>
    <section class="flex h-full">
        <div v-if="dataTable.length > 0" class="flex-auto min-h-2">
            <!-- <el-table-v2
                :columns="columns"
                :data="dataTable"
                :height="1000"
                :width="1000"
                fixed
            >
            </el-table-v2> -->
            <!-- <el-auto-resizer>
                <template #default="{ height, width }">
                    
                </template>
            </el-auto-resizer> -->
        </div>
    </section>
</template>
