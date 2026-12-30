const patternTotal = document.querySelector("#pattern_total")
const patternGrid = document.querySelector("#pattern_grid")
const scanToggle = document.querySelector("#scan_toggle")

chrome.tabs.query({active: true, currentWindow: true}, ([tab]) => {
    if (typeof tab?.id !== "number") {
        patternTotal.textContent = "0"
        scanToggle.disabled = true
        return
    }

    const storageKey = `nicetry:${tab.id}`
    const stoppedKey = `nicetry:stopped:${tab.id}`
    chrome.storage.session.get([storageKey, stoppedKey], (result) => {
        const patterns = result[storageKey] ?? {}
        const patternEntries = Object.values(patterns)
        const stopped = result[stoppedKey] === true

        patternTotal.textContent = patternEntries.length
        setToggleState(stopped)

        const counts = Object.fromEntries(
            Object.values(DARK_PATTERNS).map((pattern) => [pattern, 0])
        )
        patternEntries.forEach((pattern) => {
            if (Object.hasOwn(counts, pattern)) {
                counts[pattern] += 1
            }
        })

        patternGrid.replaceChildren()
        Object.entries(counts).forEach(([pattern, count]) => {
            const card = document.createElement("div")
            card.className = "pattern-card"

            const name = document.createElement("span")
            name.className = "pattern-name"
            name.textContent = pattern

            const amount = document.createElement("span")
            amount.className = "pattern-count"
            amount.textContent = count

            card.append(name, amount)
            patternGrid.appendChild(card)
        })

        scanToggle.addEventListener("click", async () => {
            scanToggle.disabled = true
            const shouldStop = scanToggle.getAttribute("aria-pressed") === "true"
            try {
                await chrome.storage.session.set({[stoppedKey]: shouldStop})
                // The content script keeps predictions locally; only send the toggle command.
                await chrome.tabs.sendMessage(tab.id, {
                    type: shouldStop ? "UNPAINT_DARK_PATTERNS" : "PAINT_DARK_PATTERNS"
                })
                setToggleState(shouldStop)
            } catch (error) {
                console.error("Could not toggle dark-pattern highlighting", error)
            } finally {
                scanToggle.disabled = false
            }
        })
    })
})

function setToggleState(stopped){
    scanToggle.textContent = stopped ? "Scan" : "Stop"
    scanToggle.setAttribute("aria-pressed", String(!stopped))
}

