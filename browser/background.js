importScripts("lib/ort.min.js", "categories.js")

ort.env.wasm.wasmPaths = chrome.runtime.getURL("lib/")
ort.env.wasm.numThreads = 1
ort.env.wasm.proxy = false

const NON_DARK_PATTERN = DARK_PATTERNS["1"]
const PAINTABLE_DARK_PATTERN_LABELS = Object.values(DARK_PATTERNS)
    .filter((label) => label !== NON_DARK_PATTERN)
let modelSessionPromise

function getModelSession() {
    if (!modelSessionPromise) {
        modelSessionPromise = ort.InferenceSession.create(
            chrome.runtime.getURL("models/dark_pattern_model.onnx"),
            { executionProviders: ["wasm"] }
        ).catch((error) => {
            modelSessionPromise = undefined
            throw error
        })
    }
    return modelSessionPromise
}

async function predictText(textArray) {
    if (!Array.isArray(textArray) || !textArray.every((text) => typeof text === "string")) {
        throw new TypeError("predictText expects an array of strings")
    }

    const session = await getModelSession()
    const input = new ort.Tensor("string", textArray, [textArray.length])
    const outputs = await session.run({ text: input })
    const labelName = session.outputNames.find((name) => /label/i.test(name)) ?? session.outputNames[0]
    const probabilityName = session.outputNames.find(
        (name) => name !== labelName && /prob/i.test(name)
    ) ?? session.outputNames.find((name) => name !== labelName)

    if (!labelName || !probabilityName || !outputs[labelName] || !outputs[probabilityName]) {
        throw new Error("The ONNX model did not return label and probability outputs")
    }

    const labels = Array.from(outputs[labelName].data, (classId) => {
        const label = DARK_PATTERNS[String(classId)]
        if (!label) throw new Error(`Unknown model class id: ${classId}`)
        return label
    })

    return {
        labels,
        probabilities: Array.from(outputs[probabilityName].data)
    }
}

// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//     if (message?.type !== "CHECK_DARK_PATTERN") return
//     if (typeof message.text !== "string") {
//         sendResponse({ error: "CHECK_DARK_PATTERN requires text to be a string" })
//         return
//     }

//     predictText([message.text]).then(sendResponse).catch((error) => {
//         console.error("Could not run dark-pattern inference", error)
//         sendResponse({ error: error instanceof Error ? error.message : String(error) })
//     })
//     return true
// })

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type !== "PAGE_TEXT_EXTRACTED") return
    const tabId = sender.tab?.id
    if (typeof tabId !== "number") return

    const chunks = message.data
    if (chunks === null || typeof chunks !== "object" || Array.isArray(chunks)) {
        sendResponse({ error: "PAGE_TEXT_EXTRACTED requires a chunk object" })
        return
    }

    const chunkEntries = Object.entries(chunks)
    if (chunkEntries.some(([, text]) => typeof text !== "string")) {
        sendResponse({ error: "PAGE_TEXT_EXTRACTED chunks must contain strings" })
        return
    }

    console.log("Sent from tab:", sender.tab?.url)
    const predictions = chunkEntries.length === 0
        ? Promise.resolve([])
        : predictText(chunkEntries.map(([, text]) => text)).then(({ labels }) => labels)

    predictions.then((labels) => {
        if (labels.length !== chunkEntries.length) {
            throw new Error("The model returned a different number of labels than input chunks")
        }

        const to_paint = {}
        chunkEntries.forEach(([chunkId], index) => {
            const label = labels[index]
            if (PAINTABLE_DARK_PATTERN_LABELS.includes(label)) {
                to_paint[chunkId] = label
            }
        })

        console.log("Painting:", to_paint)
        chrome.storage.session.set({
            [`nicetry:${tabId}`]: to_paint
        }, () => {
            if (chrome.runtime.lastError) {
                console.error("Could not save dark-pattern predictions", chrome.runtime.lastError.message)
                sendResponse({ error: chrome.runtime.lastError.message })
                return
            }

            const stoppedKey = `nicetry:stopped:${tabId}`
            chrome.storage.session.get(stoppedKey, (result) => {
                if (chrome.runtime.lastError) {
                    console.error("Could not check whether painting is stopped", chrome.runtime.lastError.message)
                    sendResponse({ error: chrome.runtime.lastError.message })
                    return
                }
                if (result[stoppedKey]) {
                    sendResponse({ paint: false, data: to_paint })
                    return
                }

                // Return predictions through the original extraction request.
                sendResponse({ paint: true, data: to_paint })
            })
        })
    }).catch((error) => {
        console.error("Could not predict page dark patterns", error)
        sendResponse({ error: error instanceof Error ? error.message : String(error) })
    })
    return true
})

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