function OnPageLoads(){
    if(document.readyState=="complete"){
        extractPageText();
    }else{
        window.addEventListener('load',extractPageText)
    }
}

function extractPageText(){
    const extracted = {}
    const all_elements = document.querySelectorAll('*')
    all_elements.forEach((element,index)=>{
        unique_id = `nicetry-${index}`
        element.setAttribute('data-nicetry-id',unique_id)
        extracted[unique_id] = (element.innerText ?? element.textContent ?? "").trim()
    })
    chrome.runtime.sendMessage({
        type: "PAGE_TEXT_EXTRACTED",
        data: extracted
    });
    classifyDarkPatterns(extracted)
}

function classifyDarkPatterns(extracted){
    return 
}