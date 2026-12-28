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
    if (message.type !== "PAINT_DARK_PATTERNS") {
        return;
    }

    const dictionary = message.data
    paintDarkPatterns(dictionary)
    console.log("Painting Dark Patterns")
});

function paintDarkPatterns(dictionary){
    for(const [id,type] of Object.entries(dictionary)) {
        const tag = document.querySelector(`[data-nicetry-id="${id}"]`)
        if (!tag) continue
        console.log(id, type);
        tag.setAttribute("data-nicetry-pattern",type)
        tag.style.outline = "3px solid orange";
        tag.style.backgroundColor = "rgba(255, 165, 0, 0.25)";
        
    }
}

OnPageLoads()