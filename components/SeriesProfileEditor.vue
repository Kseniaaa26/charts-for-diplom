<script setup lang="ts">
import { SeriesProfile } from "~/models/SeriesProfile";
import { ref, watch } from "vue";
import { ElColorPicker, ElInputNumber, ElSelect, ElOption } from "element-plus";
import { useProfilesStore } from "~/stores/profiles";

const props = defineProps<{
  series: SeriesProfile;
}>();

const profileStore = useProfilesStore();

const color = ref(props.series.color || "#5470c6");
const thickness = ref((props.series.chartSeries.lineStyle as any)?.width || 2);
const dashStyle = ref<"solid" | "dashed" | "dotted">(
  ((props.series.chartSeries.lineStyle as any)?.type as "solid" | "dashed" | "dotted") || "solid"
);
const isStep = ref(props.series.isStep);
const isArea = ref(!!props.series.chartSeries.areaStyle);

watch(color, (newColor) => {
  props.series.setColor(newColor);
  profileStore.activeProfile?.updateOptions();
});

watch(thickness, (newThickness) => {
  props.series.setThickness(newThickness);
  profileStore.activeProfile?.updateOptions();
});

watch(dashStyle, (newDash) => {
  props.series.setStyleDash(newDash);
  profileStore.activeProfile?.updateOptions();
});

watch(isStep, (newStep) => {
  props.series.setStep(newStep);
  profileStore.activeProfile?.updateOptions();
});

watch(isArea, (newArea) => {
  props.series.setArea(newArea);
  profileStore.activeProfile?.updateOptions();
});
</script>

<template>
  <div class="series-editor">
    <div class="series-title">{{ series.title }}</div>
    <div class="editor-row">
      <span>Цвет:</span>
      <el-color-picker v-model="color" />
    </div>
    <div class="editor-row">
      <span>Толщина:</span>
      <el-input-number v-model="thickness" :min="1" :max="10" />
    </div>
    <div class="editor-row">
      <span>Стиль:</span>
      <el-select v-model="dashStyle">
        <el-option label="Сплошная" value="solid" />
        <el-option label="Пунктир" value="dashed" />
        <el-option label="Точки" value="dotted" />
      </el-select>
    </div>
    <div class="editor-row">
      <span>Ступенчатая:</span>
      <el-select v-model="isStep">
        <el-option :value="true" label="Да" />
        <el-option :value="false" label="Нет" />
      </el-select>
    </div>
    <div class="editor-row">
      <span>Заливка:</span>
      <el-select v-model="isArea">
        <el-option :value="true" label="Да" />
        <el-option :value="false" label="Нет" />
      </el-select>
    </div>
  </div>
</template>

<style scoped>
.series-editor {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.series-title {
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.editor-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.editor-row > span {
  min-width: 100px;
  flex-shrink: 0;
  text-align: left;
}

.editor-row > :deep(.el-color-picker),
.editor-row > :deep(.el-input-number),
.editor-row > :deep(.el-select) {
  flex: 1;
  min-width: 0;
}
</style>

