import { messageTypes } from "../utils/messages";
import type { Domains } from "../utils/Types";
import { domainStorageKey } from "../utils/consts";

export default defineBackground(() => {
    const clearCache = async () => {
        const { domains }: { domains: Domains } =
            await browser.storage.sync.get(domainStorageKey);

        if (!domains || domains.length === 0) {
            return;
        }

        const browsingDataOpts =
            import.meta.env.MANIFEST_VERSION === 2
                ? {
                      hostnames: domains,
                  }
                : {
                      origins: domains.map((domain) => `https://${domain}`),
                  };

        // @ts-expect-error It does not like origins: domains.map... WHO KNOWS!?!
        browser.browsingData.remove(browsingDataOpts, {
            cookies: true,
            localStorage: true,
        });

        const perDomain = async (domain: string) => {
            browser.tabs.query(
                {
                    url: [`https://*.${domain}/*`],
                },
                function (tabs) {
                    tabs.forEach(async (tab) => {
                        browser.tabs.reload(tab.id!);
                    });
                },
            );
        };

        const runAll = domains.map(async (domain) => await perDomain(domain));
        await Promise.all(runAll);
    };

    const addSite = async (
        sendResponse: (response: any) => void,
        site: string,
    ) => {
        const { domains }: { domains: Domains } =
            await browser.storage.sync.get(domainStorageKey);
        const updatedDomains = [...domains, site];
        await browser.storage.sync.set({
            domains: updatedDomains,
        });

        sendResponse({ domains: updatedDomains });
    };

    const removeSite = async (
        sendResponse: (response: any) => void,
        site: string,
    ) => {
        const { domains }: { domains: Domains } =
            await browser.storage.sync.get(domainStorageKey);
        const updatedDomains = domains.filter((domain) => site !== domain);

        await browser.storage.sync.set({
            domains: updatedDomains,
        });

        sendResponse({ domains: updatedDomains });
    };

    browser.runtime.onMessage.addListener((message, _, sendResponse) => {
        if (message.type === messageTypes.ADD_SITE) {
            addSite(sendResponse, message.site);
            return true;
        }

        if (message.type === messageTypes.REMOVE_SITE) {
            removeSite(sendResponse, message.site);
            return true;
        }
    });

    browser.runtime.onInstalled.addListener((details) => {
        if (details.reason === "install") {
            // On first opening of extension, set some default sites
            const domains = [
                "indieweb.social",
                "facebook.com",
                "www.facebook.com",
                "bsky.app",
                "www.linkedin.com",
            ];

            browser.storage.sync.set({
                domains,
            });
        }
    });

    // If the user clicks on the icon, clear the cache.
    // Works only if there is no popup
    //
    (import.meta.env.MANIFEST_VERSION === 2
        ? browser.browserAction
        : browser.action
    ).onClicked.addListener(() => {
        clearCache();
    });

    // Clear cache when Chrome starts
    browser.runtime.onStartup.addListener(clearCache);

    // Add Context Menu
    browser.runtime.onInstalled.addListener(() => {
        browser.contextMenus.create({
            id: "cookie-logout",
            title: "Logout Sites",
            // type: "normal",
            // contexts: ["all"],
        });
    });

    browser.contextMenus.onClicked.addListener(({ menuItemId }) => {
        if (menuItemId === "cookie-logout") {
            clearCache();
        }
    });
});
