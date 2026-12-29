// This is the code where ML model is loaded and inference is done and the result is returned
// for now i have created a dummy funcition for testing purposes only.
const DARK_PATTERNS = ["Misdirection","Urgency"]

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type !== "PAGE_TEXT_EXTRACTED") {
        return;
    }

    const chunks = message.data
    if (typeof sender.tab?.id !== "number") return
    console.log("Sent from tab:", sender.tab?.url);
    const to_paint = {}
    for(const [chunkId,text] of Object.entries(chunks)){
        const num = Math.floor(Math.random() * 7)
        const index = Math.floor(Math.random() * (DARK_PATTERNS.length) )
        if (num==2){
            to_paint[chunkId] = DARK_PATTERNS[index]
        }
    }
    console.log("Painting:",to_paint)
    chrome.storage.session.set({
        [`nicetry:${sender.tab.id}`]: to_paint
    }, () => {
        const stoppedKey = `nicetry:stopped:${sender.tab.id}`
        chrome.storage.session.get(stoppedKey, (result) => {
            if (result[stoppedKey]) return
            chrome.tabs.sendMessage(sender.tab.id,{
                type: "PAINT_DARK_PATTERNS",
                data: to_paint
            }).catch(err=>{
                console.error("Could not send the paint message", err)
            })
        })
    });
});

chrome.webRequest.onCompleted.addListener((details) => {
    if (details.tabId < 0) return

    chrome.tabs.sendMessage(details.tabId, {
        type: "API_REQUEST_COMPLETED"
    }).catch((error) => {
        console.error("Could not request page re-extraction", error)
    })
}, {
    urls: ["http://*/*", "https://*/*"],
    types: ["xmlhttprequest"]
})