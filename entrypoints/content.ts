export default defineContentScript({
    matches: ["https://bsky.app/*", "https://mu.social/*"],
    main() {
        const { host } = window.location;

        const bskyLocalStorage = {
            requireAltTextEnabled: true,
            largeAltBadgeEnabled: true,
            onboarding: { step: "Home" },
            disableHaptics: true,
            disableAutoplay: true,
            kawaii: true,
            hasCheckedForStarterPack: true,
            subtitlesEnabled: true,
            trendingDisabled: true,
            trendingVideoDisabled: true,
            petCompanion: { enabled: true, species: "cat", variant: "orange" },
        };

        if (host === "bsky.app" || host === "mu.social") {
            console.log("this should run on bsky.app, or on mu.social");
            localStorage.setItem("welcomeModalShown", "true");

            const existingStorage = localStorage.getItem("BSKY_STORAGE");

            localStorage.setItem(
                "BSKY_STORAGE",
                JSON.stringify({
                    ...JSON.parse(existingStorage!),
                    ...bskyLocalStorage,
                }),
            );
        }
    },
});
