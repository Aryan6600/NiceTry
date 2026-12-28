const download_details_button = document.querySelector("#download_details_button")
const toast = document.querySelector("#toast")

function Toast(text){
    toast.textContent = text
    toast.classList.add('active')
    setTimeout(()=>toast.textContent="",5000)
}

download_details_button.addEventListener("click",()=>{
    Toast("Downloaded")
})

