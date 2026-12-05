

async function pageload(){
    try{
        let response = await fetch("http://localhost:3000/products?isApproved=true")
if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
        let products = await response.json();

        let container = document.getElementById("product_container")
        container.innerHTML = ""





        products.forEach(element => {
                
                let card = document.createElement("article")
                card.className="card"

                let img = document.createElement("img")
                img.src = (element.image || "").replace(/^(\.\/|\/)?Assets\//i, "../../Assets/")
                img.alt = element.title

                let div = document.createElement("div")
                div.className="info"
                
                let span = document.createElement("span")
                span.className= "tag"
                span.textContent=element.category

                let h3 = document.createElement("h3")
                h3.textContent = element.title


                let div2 = document.createElement("div")
                div2.className = "row"

                 let b = document.createElement("b")
                 b.textContent = `$${Number(element.price).toFixed(2)}`

                let span2 = document.createElement("span")
                span2.className = "stock"
                span2.textContent = `${element.stock} left in stock`
                

                let div3 = document.createElement("div")
                div3.className = "row"
                
                let btn1 = document.createElement("button")
                btn1.className = "details"
                btn1.textContent = "Details"

                let btn2 = document.createElement("button")
                btn2.className = "primary"
                btn2.textContent = "+ Add to Cart"
                btn2.disabled = element.stock === 0
                btn2.textContent = "+ Add to Cart"
                
                
                  div2.append(b, span2)
            div3.append(btn1, btn2)
            div.append(span, h3, div2, div3)
            card.append(img, div)
            container.append(card)



                });





}
catch(error){
    console.error("Failed to load products:", error);
}



}




window.addEventListener("DOMContentLoaded", pageload);

