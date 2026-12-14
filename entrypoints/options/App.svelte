<script lang="ts">
    import { messageTypes } from "../../utils/messages";
    import { domainStorageKey } from "../../utils/consts";
    import type { Domains } from "../../utils/Types";
    import "./App.css";

    let domains = $state<Array<string>>([]);
    let newSite = $state("");

    onMount(() => {
        const getSettings = async () => {
            // Get the list of sites in settings from the backend

            const { domains: updatedDomains }: { domains: Domains } =
                await browser.storage.sync.get(domainStorageKey);

            domains = updatedDomains;
        };

        getSettings();
    });

    const handleSubmit = async (event: SubmitEvent) => {
        event.preventDefault();

        // Pass new site to backend
        browser.runtime.sendMessage(
            {
                type: messageTypes.ADD_SITE,
                site: newSite,
            },
            ({ domains: updatedDomains }) => {
                domains = updatedDomains;
            },
        );
        // clear the state
        newSite = "";
    };

    const handleDelete = async (site: string) => {
        // AHTODO: show a confirm modal before deleting.

        // Delete Site
        browser.runtime.sendMessage(
            {
                type: messageTypes.REMOVE_SITE,
                site,
            },
            ({ domains: updatedDomains }) => {
                domains = updatedDomains;
            },
        );
    };
</script>

<div>
    <h2>Options Page</h2>

    <form onsubmit={handleSubmit}>
        <input
            type="text"
            value={newSite}
            oninput={(e) => {
                newSite = e.currentTarget.value;
            }}
        />

        <button type="submit" disabled={newSite === ""}> Submit </button>
    </form>

    {#if domains.length > 0}
        <ul>
            {#each domains as domain}
                <li>
                    {domain}
                    <button onclick={() => handleDelete(domain)} type="button">
                        Delete Site
                    </button>
                </li>
            {/each}
        </ul>
    {/if}
</div>
