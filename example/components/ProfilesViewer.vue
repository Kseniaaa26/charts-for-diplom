<script setup lang="ts">
import { useProfilesStore } from "~/stores/profiles";
import { useExplorerStore } from "~/stores/explorer";
import { Profile, SeriesProfile } from "charts-for-diplom";
import { computed, onMounted, ref, watch } from "vue";
import ECharts from "./ECharts.vue";
import moment from "moment-timezone";

const profileStore = useProfilesStore();
const explorerStore = useExplorerStore();
const echarts = ref();
const isLoading = ref(false);
const isMounted = ref(false);
const options = computed(() => profileStore.activeProfile?.options);

async function loadProfileData(objectId: number) {
  isLoading.value = true;
  
  try {
    const selectedObject = explorerStore.selectedObject;
    if (!selectedObject) return;

    // Создаем профиль с данными для выбранного объекта
    const unit = {
      name: "pressure",
      displayName: "bar",
      quantity: {
        name: "Pressure",
        displayName: "Давление",
      },
    };

    const xAxisUnit = {
      name: "distance",
      displayName: "km",
      quantity: {
        name: "Distance",
        displayName: "Расстояние",
      },
    };

    const series1 = new SeriesProfile("Давление", unit, "#5470c6", 2, xAxisUnit);
    const series2 = new SeriesProfile("Температура", { 
      name: "temperature", 
      displayName: "°C", 
      quantity: { 
        name: "Temperature", 
        displayName: "Температура" 
      } 
    }, "#91cc75", 2, xAxisUnit);

    const profile = new Profile({
      time: moment(),
      pipeName: selectedObject.name,
      pipeId: objectId,
      serieses: [series1, series2],
    });

    await profile.refresh();
    profileStore.$patch({
      activeProfile: profile,
      idProfile: objectId,
    });
  } catch (error) {
    console.error("Ошибка загрузки данных профиля:", error);
  } finally {
    isLoading.value = false;
  }
}

// Подписываемся на изменения выбранного объекта
watch(
  () => explorerStore.selectedObjectId,
  async (newObjectId) => {
    if (newObjectId !== null) {
      await loadProfileData(newObjectId);
    } else {
      // Если объект не выбран, очищаем данные
      profileStore.$patch({
        activeProfile: undefined,
        idProfile: null,
      });
    }
  },
  { immediate: true }
);

onMounted(() => {
  isMounted.value = true;
});
</script>

<template>
  <div class="profiles-viewer">
    <div v-if="isLoading" class="loading-container">
      Загрузка...
    </div>
    <div v-else-if="!explorerStore.selectedObjectId" class="no-data">
      Выберите объект в проводнике для загрузки данных
    </div>
    <div v-else-if="options" ref="echarts" class="chart-container">
      <ECharts :option="options" />
    </div>
    <div v-else class="no-data">
      Нет данных для отображения
    </div>
  </div>
</template>

<style scoped>
.profiles-viewer {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

.loading-container,
.no-data {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: white;
}

.chart-container {
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
  height: 100%;
  padding: 1rem;
  min-height: 0;
}
</style>

