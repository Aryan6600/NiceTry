const chunkRanges = new Map()
const CHUNK_SIZE = 4
const CHUNK_OVERLAP = 2
const CHUNK_STEP = CHUNK_SIZE - CHUNK_OVERLAP
const API_REEXTRACT_DELAY_MS = 250
let highlightedRanges = []
let paintData = {}
let tooltipHost
let tooltipLabel

function OnPageLoads(){
    if(document.readyState=="complete"){
        extractPageText();
    }else{
        window.addEventListener('load',extractPageText,{once:true})
    }
}

function extractPageText(){
    const extracted = {}
    const uniqueChunkIds = new Map()
    const words = []
    chunkRanges.clear()

    if (!document.body) return

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let node
    while ((node = walker.nextNode())) {
        const element = node.parentElement
        // ignores the text inside these tags.
        if (!element || element.closest("script, style, noscript, template") || !isVisibleText(element)) continue

        const wordPattern = /\S+/g
        let match
        while ((match = wordPattern.exec(node.textContent)) !== null) {
            words.push({
                word: match[0],
                node,
                start: match.index,
                end: match.index + match[0].length
            })
        }
    }

    for (let start = 0; start + CHUNK_SIZE <= words.length; start += CHUNK_STEP) {
        const chunkWords = words.slice(start, start + CHUNK_SIZE)
        const text = chunkWords.map(({word}) => word).join(" ")
        const normalizedText = text.toLowerCase()
        let chunkId = uniqueChunkIds.get(normalizedText)

        if (chunkId === undefined) {
            chunkId = `chunk-${uniqueChunkIds.size}`
            uniqueChunkIds.set(normalizedText, chunkId)
            extracted[chunkId] = text
            chunkRanges.set(chunkId, [])
        }

        const range = document.createRange()
        range.setStart(chunkWords[0].node, chunkWords[0].start)
        const lastWord = chunkWords[CHUNK_SIZE - 1]
        range.setEnd(lastWord.node, lastWord.end)
        chunkRanges.get(chunkId).push(range)
    }

    chrome.runtime.sendMessage({ // send the extracted text to the service worker, which has ML model loaded to classify the incoming data.
        type: "PAGE_TEXT_EXTRACTED",
        data: extracted
    }).then((response) => {
        if (response?.error) {
            console.error("Could not classify page text", response.error)
            return
        }

        if (!response || typeof response.paint !== "boolean" ||
            response.data === null || typeof response.data !== "object" || Array.isArray(response.data)) {
            console.error("Background returned an invalid page-classification response", response)
            return
        }
        // when the response is received from the service worker, save the data 
        // Keep the latest results locally so the popup only needs to request a repaint.
        paintData = response.data
        // The background's response avoids a separate paint-message round trip.
        // only paint if the nicetry:stopped:${tab.id} is not set, or set to false.
        if (response.paint) paintDarkPatterns()
    }).catch((error) => {
        console.error("Could not request page text classification", error)
    })
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
     if (message.type === "PAINT_DARK_PATTERNS") {
        paintDarkPatterns()
    } else if (message.type === "UNPAINT_DARK_PATTERNS") {
        unpaintDarkPatterns()
    } else if (message.type === "API_REQUEST_COMPLETED") {
        window.setTimeout(extractPageText, API_REEXTRACT_DELAY_MS)
    }
});

function paintDarkPatterns(){
    if (!window.CSS?.highlights || typeof Highlight === "undefined") {
        console.error("CSS Custom Highlights are not supported in this browser")
        return
    }

    unpaintDarkPatterns()
    const rangesByPattern = Object.fromEntries(
        Object.values(DARK_PATTERNS).map((pattern) => [pattern, []])
    )

    for(const [chunkId,type] of Object.entries(paintData)) {
        if (!Object.hasOwn(rangesByPattern, type)) continue
        rangesByPattern[type].push(...(chunkRanges.get(chunkId) ?? []))
    }

    for (const [pattern, ranges] of Object.entries(rangesByPattern)) {
        if (ranges.length > 0) {
            window.CSS.highlights.set(getHighlightName(pattern), new Highlight(...ranges))
        }
    }

    highlightedRanges = Object.entries(paintData).flatMap(([chunkId, pattern]) => {
        if (!Object.hasOwn(rangesByPattern, pattern)) return []
        return (chunkRanges.get(chunkId) ?? []).map((range) => ({range, pattern}))
    })
}

function unpaintDarkPatterns(){
    Object.values(DARK_PATTERNS).forEach((pattern) => {
        window.CSS?.highlights?.delete(getHighlightName(pattern))
    })
    highlightedRanges = []
    hideTooltip()
    document.querySelectorAll("[data-nicetry-pattern]").forEach((tag) => {
        tag.removeAttribute("data-nicetry-pattern")
    })
}

function getHighlightName(pattern){
    return `nicetry-${pattern.toLowerCase().replace(/\s+/g, "-")}`
}

function isValidBoundaryPoint(node, offset){
    if (!node || !Number.isInteger(offset) || offset < 0) return false

    const boundaryLength = typeof node.length === "number"
        ? node.length
        : node.childNodes.length
    return offset <= boundaryLength
}

function isVisibleText(element){
    for (let current = element; current; current = current.parentElement) {
        if (current.hidden || current.getAttribute("aria-hidden") === "true") return false

        const style = window.getComputedStyle(current)
        if (style.display === "none" || style.contentVisibility === "hidden" || style.opacity === "0") {
            return false
        }
        if (current === element && ["hidden", "collapse"].includes(style.visibility)) return false
        if (current === document.body) break
    }

    return true
}

function getCaretPosition(x, y){
    if (document.caretPositionFromPoint) {
        const position = document.caretPositionFromPoint(x, y)
        if (position && isValidBoundaryPoint(position.offsetNode, position.offset)) {
            return {node: position.offsetNode, offset: position.offset}
        }
    }

    const range = document.caretRangeFromPoint?.(x, y)
    if (range && isValidBoundaryPoint(range.startContainer, range.startOffset)) {
        return {node: range.startContainer, offset: range.startOffset}
    }
    return null
}

function handlePointerMove(event){
    const position = getCaretPosition(event.clientX, event.clientY)
    if (!position) {
        hideTooltip()
        return
    }

    const patterns = new Set()
    highlightedRanges.forEach(({range, pattern}) => {
        if (range.comparePoint(position.node, position.offset) === 0) {
            patterns.add(pattern)
        }
    })

    if (patterns.size === 0) {
        hideTooltip()
        return
    }

    showTooltip(Array.from(patterns).join(", "), event.clientX, event.clientY)
}

function showTooltip(text, x, y){
    if (!tooltipHost?.isConnected) {
        tooltipHost = document.createElement("div")
        tooltipHost.setAttribute("data-nicetry-tooltip-host", "")
        tooltipHost.style.cssText = [
            "all: initial !important",
            "position: fixed !important",
            "display: block !important",
            "z-index: 2147483647 !important",
            "pointer-events: none !important",
            "visibility: hidden !important"
        ].join(";")

        const shadow = tooltipHost.attachShadow({mode: "closed"})
        tooltipLabel = document.createElement("div")
        tooltipLabel.style.cssText = [
            "max-width: 280px",
            "padding: 6px 8px",
            "border-radius: 4px",
            "background: #222",
            "color: #fff",
            "font: 12px/1.3 sans-serif",
            "box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3)",
            "white-space: normal"
        ].join(";")
        shadow.append(tooltipLabel)
        document.documentElement.append(tooltipHost)
    }

    tooltipLabel.textContent = text
    const bounds = tooltipHost.getBoundingClientRect()
    const left = Math.min(x + 12, window.innerWidth - bounds.width - 8)
    const top = Math.min(y + 16, window.innerHeight - bounds.height - 8)
    tooltipHost.style.setProperty("left", `${Math.max(8, left)}px`, "important")
    tooltipHost.style.setProperty("top", `${Math.max(8, top)}px`, "important")
    tooltipHost.style.setProperty("visibility", "visible", "important")
}

function hideTooltip(){
    tooltipHost?.style.setProperty("visibility", "hidden", "important")
}

document.addEventListener("pointermove", handlePointerMove, true)
document.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) hideTooltip()
}, true)
window.addEventListener("blur", hideTooltip)
window.addEventListener("scroll", hideTooltip, true)

OnPageLoads()