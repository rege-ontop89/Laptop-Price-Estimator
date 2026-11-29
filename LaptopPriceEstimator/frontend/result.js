
const naira = n =>
  "\u20A6" + Number(n).toLocaleString("en-NG", {
    maximumFractionDigits: 2
  });

const esc = s =>
  String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

// Retrieve the saved prediction and laptop specifications
let stored = null;

try {
  stored = JSON.parse(sessionStorage.getItem("lpe_result"));
} catch (e) {
  console.error("Could not retrieve saved estimate:", e);
}

function renderResult() {
  const box = document.getElementById("resultBody");

  if (!box) return;

  // If the page is opened without a saved estimate
  if (
    !stored ||
    !stored.data ||
    !Number.isFinite(Number(stored.price))
  ) {
    box.innerHTML = `
      <div class="empty">
        <h1>No estimate yet</h1>
        <p>Enter your laptop specifications to get a price.</p>

        <div class="actions">
          <a class="btn primary" href="form.html">
            Estimate a Laptop
          </a>
        </div>
      </div>
    `;
    return;
  }

  const { price, data: d } = stored;

  // Prefer the dropdown text (e.g. "Intel Core i5") over the model value ("i5")
  const label = key => (stored.labels && stored.labels[key]) || d[key];

  // Display the nine ML features
  box.innerHTML = `
    <section class="price-box" aria-labelledby="priceTitle">

      <div class="tick">
        <img src="ImagesForWebsite/Icons/circle-check.svg" alt="">
      </div>

      <h1 id="priceTitle">Estimated Price</h1>

      <div class="price" aria-live="polite">
        ${naira(price)}
      </div>

      <p>Based on the specifications you provided.</p>

    </section>

    <section class="details" aria-labelledby="detailsTitle">

      <div class="pic">
        <img
          src="ImagesForWebsite/laptop-cropped.png"
          alt="Laptop"
        >
      </div>

      <div>

        <h2 id="detailsTitle">Your Laptop Details:</h2>

        <dl>
          <div>
            <dt>Brand</dt>
            <dd>${esc(label("brand"))}</dd>
          </div>

          <div>
            <dt>Processor</dt>
            <dd>${esc(label("cpu"))}</dd>
          </div>

          <div>
            <dt>RAM</dt>
            <dd>${esc(d.ram)} GB</dd>
          </div>

          <div>
            <dt>Storage</dt>
            <dd>${esc(d.storage_gb)} GB</dd>
          </div>

          <div>
            <dt>Storage Type</dt>
            <dd>${esc(label("storage_type"))}</dd>
          </div>

          <div>
            <dt>GPU</dt>
            <dd>${esc(label("gpu"))}</dd>
          </div>

          <div>
            <dt>Screen Size</dt>
            <dd>${esc(d.screen_in)} inches</dd>
          </div>

          <div>
            <dt>Manufacturing Year</dt>
            <dd>${esc(d.year)}</dd>
          </div>

          <div>
            <dt>Condition</dt>
            <dd>${esc(label("condition"))}</dd>
          </div>

        </dl>
      </div>
    </section>

    <div class="actions">

      <a class="btn primary" href="form.html">
        <img src="ImagesForWebsite/Icons/refresh-cw.svg" alt="">
        Estimate Another Laptop
      </a>

      <a class="btn outline" href="intro.html">
        <img src="ImagesForWebsite/Icons/house.svg" alt="">
        Back to Home
      </a>

    </div>
  `;
}

renderResult();
