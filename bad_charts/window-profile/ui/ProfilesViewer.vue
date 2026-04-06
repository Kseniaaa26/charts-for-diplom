<script lang="ts" setup>
import { Profile, type ProfileInfo, useProfilesStore } from "../model";
import { PopupMenu } from "@/core/ui-kit";
import { FullSkeleton } from "@/core/ui-kit";
import TableProfile from "./TableProfile.vue";
import { useTabsStore } from "@/core/stores";
import { ECharts, type EChartDblClickEvent, type Option, type Series } from "@/core/echarts";
import { ElTabs, ElTabPane } from "element-plus";
import { Icon } from "@iconify/vue";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type moment from "moment-timezone";
import { addBenchmark, useInterfaceChart } from "../../core";
import BrenchmarksViewerProfile from "./BrenchmarksViewerProfile.vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const props = defineProps<ProfileInfo>();

const profileStore = useProfilesStore();
const tabsStore = useTabsStore();

const echarts = ref();

const tableProfiles = ref();
const isLoading = ref(true);
const id = tabsStore.activeTabId!;
const profile = ref<Profile>(new Profile(props));
const currentTime = ref(profile.value.currentTime);
const options = computed(() => profile.value.options as Option);

const { chart, itemLoadChart } = useInterfaceChart();

const setProfile = () =>
    profileStore.$patch((state) => {
        state.activeProfile = profile.value;
        state.idProfile = id;
    });

profileStore.$onAction(async (context) => {
    if (context.name == "onRefresh" && tabsStore.activeTabId === id) {
        currentTime.value = context.args[0];
        isLoading.value = true;
        profile.value.setTime(currentTime.value as moment.Moment);
        await profile.value.refresh();
        isLoading.value = false;
    }
});

function getTableRef(rf: any) {
    tableProfiles.value = rf;
}

onMounted(async () => {
    await profile.value.refresh();
    await nextTick();
    isLoading.value = false;
    setProfile();
});

watch(
    () => tabsStore.activeTabId,
    (tabId) => {
        if (tabId === id) {
            setProfile();
        }
    },
);

onBeforeUnmount(() => {
    if (tabsStore.activeTabId === id) {
        profileStore.$patch({
            activeProfile: undefined,
            idProfile: null,
        });
    }
});

function onDblClikcChart(params: EChartDblClickEvent) {
    if (options.value && profile.value.options.series && Array.isArray(profile.value.options.series)) {
        const series = addBenchmark(params, options.value as Option);
        if (series) {
            profile.value.options.series[0] = series;
        }

        if (options.value.series && Array.isArray(options.value.series)) {
            profile.value.refreshSeriesFromOptions(options.value.series as Series[]);
        }
    }
}
</script>

<template>
    <div class="flex flex-col min-h-full h-full w-full relative">
        <div class="absolute right-0 top-2 z-10">
            <PopupMenu :menu-items="itemLoadChart" :size="16" />
        </div>
        <el-tabs class="flex flex-col h-full w-full">
            <el-tab-pane class="flex h-full w-full">
                <template #label>
                    <div class="flex items-center gap-2 ml-1 px-1 flex-nowrap">
                        <Icon icon="fluent:data-trending-24-regular" size="24" />
                        <span>{{ t("charts.windowProfile.chart") }}</span>
                    </div>
                </template>
                <div v-if="isLoading" class="flex w-full h-full items-center justify-center">
                    {{ t("charts.windowProfile.loading") }}
                </div>
                <div v-else ref="chart" class="flex flex-col flex-auto h-full w-full p-4">
                    <ECharts ref="echarts" :loading="isLoading" :option="options" @chart-dblclick="onDblClikcChart" />
                    <BrenchmarksViewerProfile />
                </div>
            </el-tab-pane>
            <el-tab-pane>
                <template #label>
                    <div class="flex items-center gap-2 px-1 flex-nowrap">
                        <Icon icon="fluent:table-freeze-row-24-regular" size="24" />
                        <span>{{ t("charts.windowProfile.table") }}</span>
                    </div>
                </template>
                <div class="flex-auto min-h-0 h-full w-full">
                    <FullSkeleton v-if="isLoading" />
                    <TableProfile v-else @table-ref="getTableRef" />
                </div>
            </el-tab-pane>
        </el-tabs>
    </div>
</template>
<style scoped>
:deep(.el-tabs__item) {
    padding: 0 5px;
}
</style>
