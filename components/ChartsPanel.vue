<script setup lang="ts">
import { ref, watch, computed, onMounted } from "vue";
import ProfilesViewer from "./ProfilesViewer.vue";
import TrendsViewer from "./TrendsViewer.vue";
import SeriesProfileEditor from "./SeriesProfileEditor.vue";
import SeriesTrendEditor from "./SeriesTrendEditor.vue";
import { useTrendsStore } from "~/stores/trends";
import { useProfilesStore } from "~/stores/profiles";
import { useExplorerStore } from "~/stores/explorer";

const chartPanelType = ref<"trends" | "profiles" | null>(null);
const activeTab = ref("profiles");

// Состояния видимости панелей
const showExplorer = ref(true);
const showCharts = ref(true);
const showEditor = ref(true);

const trendsStore = useTrendsStore();
const profilesStore = useProfilesStore();
const explorerStore = useExplorerStore();

onMounted(() => {
  console.log("ChartsPanel mounted", { activeTab: activeTab.value, chartPanelType: chartPanelType.value });
});

const profileSerieses = computed(() => {
  return profilesStore.activeProfile?.serieses || [];
});

const trendGroups = computed(() => {
  return trendsStore.groups || [];
});

watch(
  () => activeTab.value,
  (tab) => {
    if (tab === "profiles") {
      chartPanelType.value = "profiles";
    } else if (tab === "trends") {
      chartPanelType.value = "trends";
    }
  },
  { immediate: true }
);
</script>

<template>
  <div class="charts-panel-container">
    <!-- Проводник (слева) -->
    <div v-if="showExplorer" class="explorer-panel">
      <div class="explorer-header">Проводник</div>
      <div class="explorer-items">
        <div
          v-for="item in explorerStore.objects"
          :key="item.id"
          class="explorer-item"
          :class="{ active: explorerStore.selectedObjectId === item.id }"
          @click="explorerStore.selectObject(item.id)"
        >
          {{ item.name }}
        </div>
      </div>
    </div>

    <!-- Основная часть с графиками (центр, самая большая) -->
    <div v-if="showCharts" class="charts-main">
      <div class="tabs-header">
        <button 
          @click="activeTab = 'profiles'" 
          :class="{ active: activeTab === 'profiles' }"
          class="tab-button"
        >
          Профили
        </button>
        <button 
          @click="activeTab = 'trends'" 
          :class="{ active: activeTab === 'trends' }"
          class="tab-button"
        >
          Тренды
        </button>
      </div>
      <div class="charts-content">
        <ProfilesViewer v-if="activeTab === 'profiles'" />
        <TrendsViewer v-else-if="activeTab === 'trends'" />
        <div v-else style="padding: 20px; color: white;">Выберите вкладку</div>
      </div>
    </div>

    <!-- Панель редактирования (справа от графиков, вторая по размерам) -->
    <div v-if="showEditor" class="editor-panel">
      <div class="editor-header">Панель редактирования</div>
      
      <div v-if="chartPanelType === 'profiles' && profilesStore.activeProfile">
        <div class="editor-title">{{ profilesStore.activeProfile.pipeName }}</div>
        <SeriesProfileEditor
          v-for="(series, index) in profileSerieses"
          :key="index"
          :series="series"
        />
      </div>

      <div v-else-if="chartPanelType === 'trends' && trendsStore.activeTrend">
        <div
          v-for="group in trendGroups"
          :key="group[0]"
          class="editor-group"
        >
          <div class="editor-group-title">{{ group[0] }}</div>
          <SeriesTrendEditor
            v-for="(series, index) in group[1].serieses"
            :key="index"
            :series="series"
          />
        </div>
      </div>

      <div v-else class="editor-empty">
        Выберите график для редактирования
      </div>
    </div>

    <!-- Правая панель с иконками (всегда видна, самая маленькая) -->
    <div class="icons-panel">
      <div class="icon-button" @click="showExplorer = !showExplorer" :class="{ active: showExplorer }" title="Проводник">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
        </svg>
      </div>
      <div class="icon-button" @click="showCharts = !showCharts" :class="{ active: showCharts }" title="Графики">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
        </svg>
      </div>
      <div class="icon-button" @click="showEditor = !showEditor" :class="{ active: showEditor }" title="Редактирование">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.charts-panel-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  background: #0f172a;
  position: relative;
  padding-right: 80px; /* Отступ для закрепленной панели с иконками */
  transition: padding-right 0.3s ease;
}

/* Проводник (слева) */
.explorer-panel {
  width: 250px;
  min-width: 250px;
  background-color: #1e293b;
  color: white;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.explorer-header {
  padding: 1rem;
  font-weight: bold;
  font-size: 1.125rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background-color: #1e293b;
}

.explorer-items {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.explorer-item {
  padding: 0.75rem 1rem;
  margin-bottom: 0.25rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
  user-select: none;
}

.explorer-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.explorer-item.active {
  background-color: #409eff;
  color: white;
}

/* Основная часть с графиками (центр, самая большая) */
.charts-main {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
  transition: flex 0.3s ease;
}

.tabs-header {
  padding: 10px;
  background: #1e293b;
  color: white;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  gap: 10px;
  align-items: center;
}

.tab-button {
  background: transparent;
  color: white;
  padding: 8px 16px;
  border: none;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.2s;
}

.tab-button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.tab-button.active {
  background: #409eff;
}

.charts-content {
  flex: 1;
  overflow: hidden;
  min-height: 0;
  position: relative;
}

/* Панель редактирования (справа от графиков, вторая по размерам) */
.editor-panel {
  width: 350px;
  min-width: 350px;
  background-color: #1f2937;
  color: white;
  overflow-y: auto;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.editor-header {
  padding: 1rem;
  font-weight: bold;
  font-size: 1.125rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  background-color: #1f2937;
  position: sticky;
  top: 0;
  z-index: 10;
}

.editor-title {
  padding: 0.5rem 1rem;
  font-weight: 600;
}

.editor-group {
  margin-bottom: 1rem;
}

.editor-group-title {
  padding: 0.5rem 1rem;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.editor-empty {
  padding: 1rem;
  text-align: center;
  color: #9ca3af;
}

/* Правая панель с иконками (всегда видна, закреплена) */
.icons-panel {
  width: 80px;
  background-color: #1e293b;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem 0;
  gap: 0.75rem;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 1000;
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.3);
}

.icon-button {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 6px;
  color: #94a3b8;
  transition: all 0.2s;
}

.icon-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
}

.icon-button.active {
  background-color: #409eff;
  color: white;
}

.icon-button svg {
  width: 24px;
  height: 24px;
}

/* Поля ввода менее выделяющиеся на фоне панели */
.editor-panel :deep(.el-input-number .el-input__wrapper),
.editor-panel :deep(.el-select .el-select__wrapper) {
  background-color: rgba(31, 41, 55, 0.9) !important;
  box-shadow: 0 0 0 1px rgba(75, 85, 99, 0.4) !important;
}

.editor-panel :deep(.el-input-number .el-input__wrapper:hover),
.editor-panel :deep(.el-select .el-select__wrapper:hover),
.editor-panel :deep(.el-input-number.is-focus .el-input__wrapper),
.editor-panel :deep(.el-select.is-focus .el-select__wrapper) {
  box-shadow: 0 0 0 1px rgba(107, 114, 128, 0.5) !important;
}

.editor-panel :deep(.el-input-number .el-input__inner),
.editor-panel :deep(.el-select .el-select__placeholder),
.editor-panel :deep(.el-select .el-select__selected-item) {
  color: #d1d5db !important;
}

.editor-panel :deep(.el-color-picker__trigger) {
  background-color: rgba(31, 41, 55, 0.9) !important;
  border: 1px solid rgba(75, 85, 99, 0.4) !important;
}

.editor-panel :deep(.el-color-picker__trigger:hover) {
  border-color: rgba(107, 114, 128, 0.5) !important;
}

/* Кнопки +/- у ElInputNumber в том же сером стиле */
.editor-panel :deep(.el-input-number__decrease),
.editor-panel :deep(.el-input-number__increase) {
  background-color: rgba(31, 41, 55, 0.9) !important;
  border-color: rgba(75, 85, 99, 0.4) !important;
  color: #d1d5db !important;
}

.editor-panel :deep(.el-input-number__decrease:hover),
.editor-panel :deep(.el-input-number__increase:hover) {
  background-color: rgba(55, 65, 81, 0.9) !important;
  border-color: rgba(107, 114, 128, 0.6) !important;
  color: #e5e7eb !important;
}
</style>
