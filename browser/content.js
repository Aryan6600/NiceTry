const blockRanges = new Map()
const API_REEXTRACT_DELAY_MS = 250
const BLOCK_SELECTOR = [
    "p", "h1", "h2", "h3", "h4", "h5", "h6", "li", "button", "a", "label",
    "blockquote", "figcaption", "summary", "dt", "dd", "div", "section", "article"
].join(", ")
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
    const uniqueBlocksByText = new Map()
    const blockContent = new Map()
    blockRanges.clear()

    if (!document.body) return

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let node
    while ((node = walker.nextNode())) {
        const element = node.parentElement
        if (!element || element.closest("script, style, noscript, template") || !isVisibleText(element)) continue

        // Keep each text node with its nearest block instead of flattening the whole page.
        const block = element.closest(BLOCK_SELECTOR) ?? (element === document.body ? null : element)
        if (!block) continue

        let content = blockContent.get(block)
        if (!content) {
            content = { words: [], ranges: [] }
            blockContent.set(block, content)
        }

        const wordPattern = /\S+/g
        let match
        while ((match = wordPattern.exec(node.textContent)) !== null) {
            content.words.push(match[0])

            const range = document.createRange()
            range.setStart(node, match.index)
            range.setEnd(node, match.index + match[0].length)
            content.ranges.push(range)
        }
    }

    for (const content of blockContent.values()) {
        const text = content.words.join(" ")
        const normalizedText = text.toLowerCase()
        let blockId = uniqueBlocksByText.get(normalizedText)

        if (blockId === undefined) {
            blockId = `block-${uniqueBlocksByText.size}`
            uniqueBlocksByText.set(normalizedText, blockId)
            extracted[blockId] = text
            blockRanges.set(blockId, [])
        }

        blockRanges.get(blockId).push(...content.ranges)
    }

    chrome.runtime.sendMessage({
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

        // Keep the latest results locally so the popup only needs to request a repaint.
        paintData = response.data
        // The background's response avoids a separate paint-message round trip.
        if (response.paint) paintDarkPatterns()
    }).catch((error) => {
        console.error("Could not request page text classification", error)
    })
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "UNPAINT_DARK_PATTERNS") {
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

    for(const [blockId,type] of Object.entries(paintData)) {
        if (!Object.hasOwn(rangesByPattern, type)) continue
        rangesByPattern[type].push(...(blockRanges.get(blockId) ?? []))
    }

    for (const [pattern, ranges] of Object.entries(rangesByPattern)) {
        if (ranges.length > 0) {
            window.CSS.highlights.set(getHighlightName(pattern), new Highlight(...ranges))
        }
    }

    highlightedRanges = Object.entries(paintData).flatMap(([blockId, pattern]) => {
        if (!Object.hasOwn(rangesByPattern, pattern)) return []
        return (blockRanges.get(blockId) ?? []).map((range) => ({range, pattern}))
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
        if (position) return {node: position.offsetNode, offset: position.offset}
    }

    const range = document.caretRangeFromPoint?.(x, y)
    if (range) return {node: range.startContainer, offset: range.startOffset}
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