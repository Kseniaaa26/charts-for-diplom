<script lang="ts" setup>
import { SeriesProfileBase, useProfilesStore } from "@/modules/charts/window-profile";

import { useSeriesUnits, useStyleSeries } from "@/modules/charts/core";
import { toRef } from "vue";
import {
    ElButton,
    ElInputNumber,
    ElSelect,
    ElOption,
    ElColorPicker,
    ElSwitch,
    ElPopover,
    ElTooltip,
} from "element-plus";
import { Icon } from "@iconify/vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const props = defineProps<{
    series: SeriesProfileBase;
}>();

const profileStore = useProfilesStore();
const _series = toRef(() => props.series);

const { selectedSeries, styles, isVisibleEdits } = useStyleSeries(_series);

const { activeUnit, sortedUnits, onChangeUnit } = useSeriesUnits(_series);

function onDeleteSeries() {
    profileStore.activeProfile?.removeSeries(_series.value);
}
</script>

<template>
    <div class="flex justify-between items-center gap-3">
        <div class="flex items-center gap-2">
            <Icon icon="fluent:circle-20-filled" width="8" height="8" :color="selectedSeries.color" />
            <span class="text-nowrap truncate">{{ _series.title }}</span>
        </div>
        <div class="flex items-center gap-1">
            <el-select v-model="activeUnit" class="w-28! max-h-10" size="small" @change="onChangeUnit">
                <el-option
                    v-for="unit in sortedUnits"
                    :key="unit.name"
                    :ket="unit.name"
                    :label="unit.fullDisplayName"
                    :value="unit.name"
                />
            </el-select>
            <el-popover placement="bottom-start" :width="230" trigger="click">
                <template #reference>
                    <el-button type="text" @click="isVisibleEdits = true">
                        <Icon icon="fluent:edit-settings-24-filled" />
                    </el-button>
                </template>
                <div class="grid grid-cols-[100px_100px] gap-1 items-center">
                    <span>{{ t("charts.chartsPanel.thickness") }}</span>
                    <el-input-number
                        v-model="selectedSeries.thickness"
                        :max="10"
                        :min="1"
                        :step="1"
                        class="w-full!"
                        size="small"
                        show-buttons
                    />
                    <span>{{ t("charts.chartsPanel.style") }}</span>
                    <el-select v-model="selectedSeries.style" :teleported="false" class="w-full max-h-10" size="small">
                        <el-option
                            v-for="item in styles"
                            :key="item.label"
                            :label="item.label"
                            :value="item.name"
                            size="small"
                        >
                            <div class="flex items-center gap-1">
                                <Icon :icon="item.icon" />
                                <span>{{ item.label }}</span>
                            </div>
                        </el-option>
                    </el-select>
                    <span>{{ t("charts.chartsPanel.color") }}</span>
                    <el-color-picker v-model="selectedSeries.color" :teleported="false" size="small" />
                    <span>{{ t("charts.chartsPanel.step") }}</span>
                    <el-switch v-model="selectedSeries.isStep" size="small" />
                    <span>{{ t("charts.chartsPanel.area") }}</span>
                    <el-switch v-model="selectedSeries.isArea" size="small" />
                </div>
            </el-popover>
            <el-tooltip effect="light" :content="t('charts.chartsPanel.deleteSeries')">
                <el-button type="text" @click="onDeleteSeries">
                    <Icon class="text-rose-400" icon="fluent:delete-24-regular" />
                </el-button>
            </el-tooltip>
        </div>
    </div>
</template>
