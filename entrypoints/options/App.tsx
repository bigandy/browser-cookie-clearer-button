import { useEffect, useState, type SubmitEvent } from "react";
import { messageTypes } from "../../utils/messages";
import { domainStorageKey } from "../../utils/consts";
import type { Domains } from "../../utils/Types";

import "./App.css";

export default function App() {
    const [domains, setDomains] = useState<Domains>([]);
    const [newSite, setNewSite] = useState("");

    useEffect(() => {
        const getSettings = async () => {
            // Get the list of sites in settings from the backend

            const { domains }: { domains: Domains } =
                await browser.storage.sync.get(domainStorageKey);

            setDomains(domains);
        };

        getSettings();
    }, []);

    const handleSubmit = async (event: SubmitEvent) => {
        event.preventDefault();

        // Pass new site to backend
        browser.runtime.sendMessage(
            {
                type: messageTypes.ADD_SITE,
                site: newSite,
            },
            ({ domains }) => {
                setDomains(domains);
            },
        );
        // clear the state
        setNewSite("");
    };

    const handleDelete = async (site: string) => {
        // AHTODO: show a confirm modal before deleting.

        // Delete Site
        browser.runtime.sendMessage(
            {
                type: messageTypes.REMOVE_SITE,
                site,
            },
            ({ domains }) => {
                setDomains(domains);
            },
        );
    };

    return (
        <div>
            <h2>Options Page</h2>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={newSite}
                    onInput={(e) => {
                        setNewSite(e.currentTarget.value);
                    }}
                />

                <button type="submit" disabled={newSite === ""}>
                    Submit
                </button>
            </form>

            {domains.length > 0 && (
                <ul>
                    {domains.map((domain) => {
                        return (
                            <li key={`item-${domain}`}>
                                {domain}
                                <button
                                    onClick={() => handleDelete(domain)}
                                    type="button"
                                >
                                    Delete Site
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
