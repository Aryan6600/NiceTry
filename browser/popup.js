const patternTotal = document.querySelector("#pattern_total")
const patternGrid = document.querySelector("#pattern_grid")
const scanToggle = document.querySelector("#scan_toggle")

chrome.tabs.query({active: true, currentWindow: true}, ([tab]) => { // use the tabs api to get the tab id.
    if (typeof tab?.id !== "number") {
        patternTotal.textContent = "0"
        scanToggle.disabled = true
        return
    }

    const storageKey = `nicetry:${tab.id}` // key to get the data to be displayed from the local storage.
    const stoppedKey = `nicetry:stopped:${tab.id}` // this key decides weather to paint the patterns onto DOM or not. 
    chrome.storage.session.get([storageKey, stoppedKey], (result) => { // get the values of these key from the local storage
        const patterns = result[storageKey] ?? {}
        const patternEntries = Object.values(patterns)
        const stopped = result[stoppedKey] === true

        patternTotal.textContent = patternEntries.length // set the total patterns identified.
        setToggleState(stopped) // set the button state to stop/scan

        const counts = Object.fromEntries(
            Object.values(DARK_PATTERNS).map((pattern) => [pattern, 0]) // this creates an object of the form {"Sneaking":0,...}
        )
        patternEntries.forEach((pattern) => { // loop through all patterns and count for each pattern type.
            if (Object.hasOwn(counts, pattern)) {
                counts[pattern] += 1
            }
        })

        patternGrid.replaceChildren()
        Object.entries(counts).forEach(([pattern, count]) => { // populates the popup with the details about total patterns and
            // patterns per pattern type.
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
        // this code listens for the click of the scan/stop button and decides weather to unpaint or repaint the DOM with the patterns.
        scanToggle.addEventListener("click", async () => {
            scanToggle.disabled = true
            const shouldStop = scanToggle.getAttribute("aria-pressed") === "true"
            try {
                await chrome.storage.session.set({[stoppedKey]: shouldStop})
                // The content script keeps predictions locally; only send the toggle command.
                await chrome.tabs.sendMessage(tab.id, { //send message to the content script to paint/unpaint the DOM.
                    type: shouldStop ? "UNPAINT_DARK_PATTERNS" : "PAINT_DARK_PATTERNS"
                })
                setToggleState(shouldStop) // toggle the button state.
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

