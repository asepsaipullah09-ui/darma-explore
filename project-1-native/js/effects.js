// Muncul halus sekali saat bagian pertama kali terlihat
if("IntersectionObserver" in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:0.05});
  document.querySelectorAll("main > section:not(:first-child)").forEach(s=>{s.classList.add("js-reveal");io.observe(s);});
}
const pilih=document.getElementById("cekTarif");
if(pilih){const tampil=()=>{const o=pilih.selectedOptions[0];document.getElementById("hargaTarif").textContent=o.value;document.getElementById("catatanTarif").textContent=o.dataset.note;};pilih.addEventListener("change",tampil);tampil();}

// Foto wahana dari profil destinasi (wadukdarma.sisparnas.com). Izin pemakaian belum dikonfirmasi.
const FOTO={"Banana Boat & Rolling Boat":161,"Perahu Wisata":162,"ATV":163};
function pasangFoto(){
  document.querySelectorAll(".attraction-card h3").forEach(h=>{
    const id=FOTO[h.textContent.trim()], card=h.closest(".attraction-card");
    if(!id||card.querySelector(".foto-wahana"))return;
    const fig=document.createElement("figure");fig.className="foto-wahana";
    const img=new Image();img.alt=h.textContent.trim()+" di Waduk Darma";img.loading="lazy";
    img.onerror=()=>fig.remove();img.src="https://wadukdarma.sisparnas.com/imgatraksi/"+id+".jpg";
    const cap=document.createElement("figcaption");cap.textContent="Foto: wadukdarma.sisparnas.com";
    fig.append(img,cap);card.prepend(fig);
  });
}
pasangFoto();
new MutationObserver(pasangFoto).observe(document.body,{childList:true,subtree:true});
