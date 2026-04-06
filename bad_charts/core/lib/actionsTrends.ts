import { SeriesTrendBase, type TrendInfo, useTrendsStore } from "../../window-trends";
import { type TabInfo, useTabsStore } from "@/core/stores";

export function openTrendsViewer(data: TrendInfo, title: string = "Trends") {
    const windowsStore = useTabsStore();
    windowsStore.showTab(<TabInfo>{
        header: title,
        isSingleton: false,
        isClosable: true,
        component: "trends-viewer",
        data: data,
    });
}

export async function addToTrendsViewer(serieses: SeriesTrendBase[]): Promise<void> {
    const trendsStore = useTrendsStore();
    if (trendsStore.activeTrend) {
        trendsStore.activeTrend.isLoading = true;
        await trendsStore.activeTrend.addSerieses(serieses);
        trendsStore.activeTrend.isLoading = false;
    }
}
