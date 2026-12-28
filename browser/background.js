chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type !== "PAGE_TEXT_EXTRACTED") {
        return;
    }

    console.log("Extracted page text:", message.data);
    console.log("Sent from tab:", sender.tab?.url);
});