import { type TabInfo, useTabsStore } from "@/core/stores";
import { type ProfileInfo, SeriesProfileBase, useProfilesStore } from "../../window-profile";

export function openProfilesViewer(data: ProfileInfo, title?: string) {
    const defaultTitle = "Profiles";
    const finalTitle = title || defaultTitle;
    const windowsStore = useTabsStore();
    windowsStore.showTab(<TabInfo>{
        header: finalTitle,
        isSingleton: false,
        isClosable: true,
        component: "profiles-viewer",
        data: data,
    });
}

export async function addToProfilesViewer(pipeName: string, serieses: SeriesProfileBase[]): Promise<void> {
    const profilesStore = useProfilesStore();
    if (profilesStore.activeProfile && profilesStore.activeProfile.pipeName === pipeName) {
        profilesStore.activeProfile.isLoading = true;
        await profilesStore.activeProfile.addSerieses(serieses);
        profilesStore.activeProfile.isLoading = false;
    }
}
