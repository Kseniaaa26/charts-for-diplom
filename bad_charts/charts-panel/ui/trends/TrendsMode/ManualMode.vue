<script setup lang="ts">
import { useTrendsStore } from "@/modules/charts/window-trends";
import moment from "moment-timezone";
import { ElDatePicker, ElButton, ElTooltip } from "element-plus";
import { computed, onMounted, ref, toRef, watch } from "vue";
import { Icon } from "@iconify/vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const trendsStore = useTrendsStore();

const autoMode = toRef(() => trendsStore.activeTrend?.isStartAutoMode);

const isDisabledAuto = computed(() => (trendsStore.activeTrend ? trendsStore.activeTrend!.serieses.length == 0 : true));
const rangeTime = ref<[Date, Date]>([new Date(), new Date()]);
const maxTime = ref();

function refreshTimeSlice() {
    trendsStore.onRefresh(
        datePickerToMoment(rangeTime.value[0].toISOString()),
        datePickerToMoment(rangeTime.value[1].toISOString()),
    );
}

function datePickerToMoment(date: string) {
    return moment(date).utc();
}

watch(
    () => trendsStore.activeTrend,
    (trend) => {
        if (trend) {
            // startTime.value = new Date(trend.startTime.toISOString());
            // endTime.value = new Date(trend.endTime.toISOString());
            rangeTime.value[0] = new Date();
            rangeTime.value[1] = new Date();
        }
    },
);

onMounted(() => {
    if (!trendsStore.activeTrend) {
        return;
    }
    if (trendsStore.activeTrend.startTime) {
        // startTime.value = new Date(trendsStore.activeTrend.startTime.toISOString());
        rangeTime.value[0] = new Date();
    }
    if (trendsStore.activeTrend.endTime) {
        // endTime.value = new Date(trendsStore.activeTrend.endTime.toISOString());
        rangeTime.value[1] = new Date();
    }

    maxTime.value = moment.utc().add(1, "d").toDate();
});
</script>

<template>
    <section class="flex py-3 gap-2">
        <el-date-picker
            v-model="rangeTime"
            type="datetimerange"
            :start-placeholder="t('charts.chartsPanel.startDate')"
            :end-placeholder="t('charts.chartsPanel.endDate')"
            format="DD.MM.YYYY HH:mm:ss"
        />
        <el-tooltip :content="t('charts.chartsPanel.refresh')" effect="light">
            <el-button :disabled="isDisabledAuto || autoMode" class="!px-[5px]" @click="refreshTimeSlice">
                <Icon icon="fluent:arrow-counterclockwise-24-filled" width="18" height="18" />
            </el-button>
        </el-tooltip>

        <!-- <PrimeFloatLabel variant="in">
            <PrimeDatePicker
                v-model="startTime"
                dateFormat="dd.mm.yy"
                :numberOfMonths="1"
                fluid
                hourFormat="24"
                iconDisplay="input"
                :max-date="maxTime"
                inputId="startTime"
                showIcon
                showTime
            />
            <label for="startTime">Start Time</label>
        </PrimeFloatLabel>
        <PrimeFloatLabel variant="in">
            <PrimeDatePicker
                v-model="endTime"
                dateFormat="dd.mm.yy"
                :numberOfMonths="1"
                fluid
                hourFormat="24"
                iconDisplay="input"
                :max-date="maxTime"
                inputId="endTime"
                showIcon
                showTime
            />
            <label for="endTime">End Time</label>
        </PrimeFloatLabel>
        <div class="flex flex-col gap-1">
            <PrimeButton label="Refresh" raised size="small" @click="refreshTimeSlice" :disabled="isDisabledAuto || autoMode" />
            <span v-if="autoMode" class="text-orange-300">Trends are in auto mode</span>
        </div> -->
    </section>
</template>

<style scoped>
:deep(.el-input__wrapper) {
    padding: 0px;
    justify-content: start;
    width: 320px !important;
}

:deep(.el-range-editor.el-input__wrapper) {
    justify-content: start;
    width: 350px !important;
}
:deep(.el-date-editor .el-range-input) {
    min-width: 100px;
}
</style>
