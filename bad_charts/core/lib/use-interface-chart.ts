import type { MenuItem } from "@/core/ui-kit";
import { useScreenshot } from "./use-screenshot";
import { ref } from "vue";

export function useInterfaceChart() {
    const { capture } = useScreenshot();
    const chart = ref<HTMLElement>();
    const itemLoadChart = ref<MenuItem[]>([
        {
            label: "Image (png)",
            icon: "fluent:image-16-regular",
            command: () => {
                if (chart.value) {
                    capture(chart.value, {
                        shouldDownload: true,
                    });
                }
            },
            sizeIcon: 18,
        },
    ]);

    return {
        chart,
        itemLoadChart,
    };
}
