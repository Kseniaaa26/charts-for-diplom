<script lang="ts" setup>
import CurrentTrendsPanel from "./trends/CurrentTrendsPanel.vue";
import CurrentProfilesPanel from "./profile/CurrentProfilesPanel.vue";
import { useTrendsStore } from "../../window-trends";
import { useProfilesStore } from "../../window-profile";
import { ref, watch, type Ref } from "vue";

const chartPanelType: Ref<"trends" | "profiles" | null> = ref(null);

const trendsStore = useTrendsStore();
const profilesStore = useProfilesStore();

watch(
    () => [trendsStore.idTrend, profilesStore.idProfile, tabsStore.activeTabId],
    ([trend, profile, tab]) => {
        switch (tab) {
            case trend:
                chartPanelType.value = "trends";
                break;
            case profile:
                chartPanelType.value = "profiles";
                break;
            default:
                chartPanelType.value = null;
        }
    },
    {
        flush: "post",
    },
);
</script>

<template>
    <Panel :header="Charts panel">
        <template #header-toolbar />

        <template #content>
            <div class="panel-container">
                <CurrentTrendsPanel v-if="chartPanelType == 'trends'" />
                <CurrentProfilesPanel v-else-if="chartPanelType == 'profiles'" />
                <section v-else class="flex flex-1 items-center justify-center">
                    <span class="text-wrap px-7">Choose chart</span>
                </section>
            </div>
        </template>
    </Panel>
</template>

<style scoped></style>
