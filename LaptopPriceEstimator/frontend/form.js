// Put the model's address here when your ML teammate has it ready,
// e.g. "http://localhost:5000/predict". Leave it empty for now.
const API_URL = "";

const form = document.getElementById("form");
const processor = document.getElementById("processor");
const generation = document.getElementById("generation");
const message = document.getElementById("message");

// Generation options depend on the processor you choose
const generations = {
  intel: ["6th Gen", "7th Gen", "8th Gen", "9th Gen", "10th Gen", "11th Gen", "12th Gen", "13th Gen", "14th Gen"],
  amd: ["3000 Series", "4000 Series", "5000 Series", "6000 Series", "7000 Series", "8000 Series"],
  apple: ["M1", "M2", "M3", "M4"],
};

processor.addEventListener("change", function () {
  let list = [];
  if (processor.value.includes("Intel")) list = generations.intel;
  if (processor.value.includes("AMD")) list = generations.amd;
  if (processor.value.includes("Apple")) list = generations.apple;

  generation.innerHTML = '<option value="">Select Generation</option>';
  list.forEach(function (g) {
    generation.innerHTML += "<option>" + g + "</option>";
  });
  generation.disabled = list.length === 0;
});

// Sends the specs to the model and returns its answer
async function sendToModel(data) {
  if (API_URL === "") {
    console.log("Specs ready for the model:", data);
    return null; // model not connected yet
  }
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return await response.json(); // e.g. { price: 450000 }
}

form.addEventListener("submit", async function (event) {
  event.preventDefault(); // stops the page from reloading
  message.className = "message";

  // 1. Check that every dropdown has been chosen
  let allFilled = true;
  form.querySelectorAll("select").forEach(function (select) {
    if (select.value === "") {
      select.classList.add("error");
      allFilled = false;
    } else {
      select.classList.remove("error");
    }
  });

  if (!allFilled) {
    message.textContent = "Please fill in all the fields.";
    message.className = "message bad";
    return;
  }

  // 2. Collect everything into one object
  const data = Object.fromEntries(new FormData(form));
  data.ram_gb = Number(data.ram_gb);
  data.storage_gb = Number(data.storage_gb);
  data.age_years = Number(data.age_years);

  // 3. Send it to the model
  message.textContent = "Getting estimate...";
  try {
    const result = await sendToModel(data);
    if (result === null) {
      message.textContent = "Model not connected yet. This is what will be sent:\n" + JSON.stringify(data, null, 2);
    } else {
      message.textContent = "Estimated price: " + result.price;
    }
  } catch (error) {
    message.textContent = "Could not get an estimate. Please try again.";
    message.className = "message bad";
  }
});