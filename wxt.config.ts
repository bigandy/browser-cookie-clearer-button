import { defineConfig } from "wxt";

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
    modules: ["@wxt-dev/module-svelte"],
    outDir: "dist",
    manifest: ({ browser }) => {
        return {
            name: "Custom Storage Cleaner",
            browser_specific_settings: {
                gecko: {
                    id: "@addon-example",
                    data_collection_permissions: {
                        required: ["none"],
                    },
                    strict_min_version: "150.0",
                },
            },
            icons: {
                48: "close-48.png",
            },
            action: {
                default_icon: {
                    48: "close-48.png",
                },
            },
            permissions:
                browser === "chrome"
                    ? [
                          "browsingData",
                          "activeTab",
                          "scripting",
                          "cookies",
                          "tabs",
                          "contentSettings",
                          "storage",
                      ]
                    : [
                          "browsingData",
                          "activeTab",
                          "scripting",
                          "cookies",
                          "tabs",
                          // "contentSettings",
                          "storage",
                      ],
            host_permissions: ["<all_urls>"],
        };
    },
});
