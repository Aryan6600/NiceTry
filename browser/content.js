function OnPageLoads(){
    if(document.readyState=="complete"){
        extractPageText();
    }else{
        window.addEventListener('load',extractPageText,{once:true})
    }
}

function extractPageText(){
    const extracted = {}
    const all_elements = document.querySelectorAll('*')
    all_elements.forEach((element,index)=>{
        element.setAttribute('data-nicetry-id',index)
        const text_content = (element.innerText ?? element.textContent ?? "").trim()
        if (text_content != "") extracted[index] = text_content
    })
    chrome.runtime.sendMessage({
        type: "PAGE_TEXT_EXTRACTED",
        data: extracted
    });
    console.log(extracted)
}
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "PAINT_DARK_PATTERNS") {
        paintDarkPatterns(message.data)
    } else if (message.type === "UNPAINT_DARK_PATTERNS") {
        unpaintDarkPatterns()
    }
});

function paintDarkPatterns(dictionary){
    for(const [id,type] of Object.entries(dictionary)) {
        const tag = document.querySelector(`[data-nicetry-id="${id}"]`)
        if (!tag) continue
        tag.setAttribute("data-nicetry-pattern",type)
    }
}

function unpaintDarkPatterns(){
    document.querySelectorAll("[data-nicetry-pattern]").forEach((tag) => {
        tag.removeAttribute("data-nicetry-pattern")
    })
}

OnPageLoads()