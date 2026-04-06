<script setup lang="ts">
import { useTrendsStore } from "~/stores/trends";
import { useExplorerStore } from "~/stores/explorer";
import { Trend, SeriesTrend } from "charts-for-diplom";
import { computed, onMounted, ref, watch } from "vue";
import ECharts from "./ECharts.vue";
import moment from "moment-timezone";

const trendsStore = useTrendsStore();
const explorerStore = useExplorerStore();
const echarts = ref();
const isLoading = ref(false);
const isMounted = ref(false);
const options = computed(() => trendsStore.activeTrend?.options);

const hasData = computed(() => {
  return (
    trendsStore.activeTrend &&
    trendsStore.activeTrend.serieses.length > 0 &&
    trendsStore.activeTrend.serieses.some(
      (s) => s.chartSeries.data && (s.chartSeries.data as any[]).length > 0
    )
  );
});

async function loadTrendData(objectId: number) {
  isLoading.value = true;
  
  try {
    // Создаем тренд с данными для выбранного объекта
    const unit1 = {
      name: "pressure",
      displayName: "bar",
      quantity: {
        name: "Pressure",
        displayName: "Давление",
      },
    };

    const unit2 = {
      name: "temperature",
      displayName: "°C",
      quantity: {
        name: "Temperature",
        displayName: "Температура",
      },
    };

    const series1 = new SeriesTrend("Давление", "Группа 1", 2, unit1, "#5470c6");
    const series2 = new SeriesTrend("Температура", "Группа 1", 2, unit2, "#91cc75");
    const series3 = new SeriesTrend("Расход", "Группа 2", 2, { 
      name: "flowrate", 
      displayName: "м³/ч", 
      quantity: { 
        name: "FlowRate", 
        displayName: "Расход" 
      } 
    }, "#fac858");

    const startTime = moment().subtract(1, "day");
    const endTime = moment();

    const trend = new Trend({
      startTime,
      endTime,
      serieses: [series1, series2, series3],
    });

    await trend.refresh();
    trendsStore.$patch({
      activeTrend: trend,
      idTrend: objectId,
    });
  } catch (error) {
    console.error("Ошибка загрузки данных тренда:", error);
  } finally {
    isLoading.value = false;
  }
}

// Подписываемся на изменения выбранного объекта
watch(
  () => explorerStore.selectedObjectId,
  async (newObjectId) => {
    if (newObjectId !== null) {
      await loadTrendData(newObjectId);
    } else {
      // Если объект не выбран, очищаем данные
      trendsStore.$patch({
        activeTrend: null,
        idTrend: null,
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
  <div class="trends-viewer">
    <div v-if="isLoading" class="loading-container">
      Загрузка...
    </div>
    <div v-else-if="!explorerStore.selectedObjectId" class="no-data-message">
      Выберите объект в проводнике для загрузки данных
    </div>
    <div v-else-if="hasData && options" ref="echarts" class="chart-container">
      <ECharts :option="options" />
    </div>
    <div v-else class="no-data-message">
      Нет данных
    </div>
  </div>
</template>

<style scoped>
.trends-viewer {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

.loading-container,
.no-data-message {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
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

