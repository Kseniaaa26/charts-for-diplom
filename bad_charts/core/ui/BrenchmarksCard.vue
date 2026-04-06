<script lang="ts" setup>
import { PopupMenu } from "@/core/ui-kit";
import type { BenchmarkCardData } from "../model/types";
import { computed, ref } from "vue";
import type { MenuItem } from "@/core/ui-kit";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const props = defineProps<{ data: BenchmarkCardData }>();
const emits = defineEmits<{
    deleteCard: [id: string];
}>();
const title = computed(() => (props.data.scale === "numeric" ? t("charts.ui.distance") : t("charts.ui.time")));
const menuItems = ref<MenuItem[]>([
    {
        icon: "fluent:delete-16-regular",
        label: t("charts.ui.deleteBenchmark"),
        class: "text-rose-500",
        command: () => {
            emits("deleteCard", props.data.id);
        },
    },
]);
</script>
<template>
    <article class="flex flex-col bg-neutral-900 rounded p-3 min-w-56">
        <header class="flex items-center justify-between">
            <div class="flex gap-1">
                <span class="text-nowrap truncate text-white"> {{ title }}: </span>
                <span class="font-semibold! text-nowrap text-white">
                    {{ data.titleValue }}
                </span>
                <span class="text-nowrap">
                    {{ data.titleUnit }}
                </span>
            </div>

            <div class="flex items-center gap-1">
                <div class="flex font-semibold!">{{ data.id }}</div>
                <PopupMenu :size="14" :menu-items="menuItems" />
            </div>
        </header>

        <div
            v-for="item in data.seriesItems"
            :key="item.seriesName"
            class="grid grid-cols-[10px_1fr_auto_30px] gap-1 items-center"
        >
            <div class="rounded-full w-2 h-2 place-self-center mt-1" :style="{ backgroundColor: item.color }" />
            <span class="text-nowrap truncate text-white">{{ item.seriesName }}:</span>
            <span class="justify-self-end text-white font-semibold!">{{ item.value }}</span>
            <span>{{ item.unit }}</span>
        </div>
    </article>
</template>
