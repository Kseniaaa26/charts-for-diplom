<script setup lang="ts">
import { ElSwitch } from "element-plus";
import type { Profile } from "../model";
import { computed, ref, watch } from "vue";
import { useLeaksStore } from "@/modules/monitoring/leak-viewer";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const props = defineProps<{ profile?: Profile }>();
const leakStore = useLeaksStore();
const isShowSwitch = computed(() => props.profile?.serieses.some((s) => s.leakPipelineName));
const value = ref<boolean>(false);
watch(
    () => value.value,
    (v) => {
        if (v) {
            leakStore.hasCoord.forEach((leak) => {
                const series = props.profile?.serieses.find((s) => s.leakPipelineName === leak.name);
                if (series) {
                    series.chartSeries.markPoint = {
                        data: [
                            {
                                name: "leak",
                                value: "LEAK",
                                label: {
                                    fontWeight: "bold",
                                },
                                xAxis: leak.kp,
                                yAxis: leak.flowRate,
                            },
                        ],
                    };
                }
            });
        } else {
            leakStore.hasCoord.forEach((leak) => {
                const series = props.profile?.serieses.find((s) => s.leakPipelineName === leak.name);
                if (series) {
                    series.chartSeries.markPoint = undefined;
                }
            });
        }
    },
);
</script>
<template>
    <el-switch v-if="isShowSwitch" v-model="value" :active-text="t('charts.windowProfile.showLeak')" size="small" />
</template>
