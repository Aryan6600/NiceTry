const patternTotal = document.querySelector("#pattern_total")
const patternGrid = document.querySelector("#pattern_grid")

chrome.tabs.query({active: true, currentWindow: true}, ([tab]) => {
    if (!tab?.id) {
        patternTotal.textContent = "0"
        return
    }

    const storageKey = `nicetry:${tab.id}`
    chrome.storage.session.get(storageKey, (result) => {
        const patterns = result[storageKey] ?? {}
        const patternEntries = Object.values(patterns)

        patternTotal.textContent = patternEntries.length

        const counts = {}
        patternEntries.forEach((pattern) => {
            counts[pattern] = (counts[pattern] ?? 0) + 1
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
    })
})

