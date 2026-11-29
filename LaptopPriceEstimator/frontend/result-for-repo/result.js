const naira = n => "\u20A6" + Math.round(n).toLocaleString("en-NG");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let stored = null;
try { stored = JSON.parse(sessionStorage.getItem("lpe_result")); } catch (e) {}

function renderResult() {
  const box = document.getElementById("resultBody");

  // Nothing stored (page opened directly)
  if (!stored || !stored.data || !isFinite(stored.price)) {
    box.innerHTML = `
      <div class="empty">
        <h1>No estimate yet</h1>
        <p>Enter your laptop's specifications to get a price.</p>
        <div class="actions">
          <a class="btn primary" href="form.html">Estimate a Laptop</a>
        </div>
      </div>`;
    return;
  }

  const { price, data: d } = stored;
  const age = Math.max(0, new Date().getFullYear() - Number(d.year));
  const ageText = age + (age === 1 ? " Year" : " Years");
  const gpu = d.gpuType + (d.gpuName ? " (" + d.gpuName + ")" : "");

  box.innerHTML = `
    <section class="price-box" aria-labelledby="priceTitle">
      <div class="tick"><img src="ImagesForWebsite/Icons/circle-check.svg" alt=""></div>
      <h1 id="priceTitle">Estimated Price</h1>
      <div class="price" aria-live="polite">${naira(price)}</div>
      <p>Based on the specifications you provided.</p>
    </section>

    <section class="details" aria-labelledby="detailsTitle">
      <div class="pic"><img src="ImagesForWebsite/laptop-cropped.png" alt="Laptop"></div>
      <div>
        <h2 id="detailsTitle">Your Laptop Details:</h2>
        <dl>
          <div><dt>Brand</dt><dd>${esc(d.brand)}</dd></div>
          <div><dt>Storage</dt><dd>${esc(d.storage)} GB (${esc(d.storageType)})</dd></div>
          <div><dt>Model</dt><dd>${esc(d.model)}</dd></div>
          <div><dt>Age</dt><dd>${esc(ageText)}</dd></div>
          <div><dt>Processor</dt><dd>${esc(d.processor)}</dd></div>
          <div><dt>Condition</dt><dd>${esc(d.condition)}</dd></div>
          <div><dt>RAM</dt><dd>${esc(d.ram)} GB</dd></div>
          <div><dt>GPU</dt><dd>${esc(gpu)}</dd></div>
        </dl>
      </div>
    </section>

    <div class="actions">
      <a class="btn primary" href="form.html"><img src="ImagesForWebsite/Icons/refresh-cw.svg" alt="">Estimate Another Laptop</a>
      <a class="btn outline" href="intro.html"><img src="ImagesForWebsite/Icons/house.svg" alt="">Back to Home</a>
    </div>`;
}
renderResult();
