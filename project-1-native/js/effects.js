// Muncul halus sekali saat bagian pertama kali terlihat
if("IntersectionObserver" in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:0.05});
  document.querySelectorAll("main > section:not(:first-child)").forEach(s=>{s.classList.add("js-reveal");io.observe(s);});
}
const pilih=document.getElementById("cekTarif");
if(pilih){const tampil=()=>{const o=pilih.selectedOptions[0];document.getElementById("hargaTarif").textContent=o.value;document.getElementById("catatanTarif").textContent=o.dataset.note;};pilih.addEventListener("change",tampil);tampil();}
