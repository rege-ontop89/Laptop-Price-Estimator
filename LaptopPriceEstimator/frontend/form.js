
/*
  Backend prediction endpoint. The site and the API are served from the same
  address, so a relative path works both on Vercel and on a local server.
  If this page is opened straight from a file, fall back to the local backend
  (see backend/README.md). Set this to "" to preview the data without a backend.
*/
const API_URL =
  location.protocol === "file:"
    ? "http://127.0.0.1:8000/api/predict"
    : "/api/predict";

const form = document.getElementById("form");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");

// Send laptop specifications to the backend
async function sendToModel(data) {
  if (!API_URL) {
    console.log("Data ready for the model:", data);
    return null;
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    throw new Error("Server returned an error.");
  }

  return await response.json();
}

// FORM SUBMISSION
form.addEventListener("submit", async function (event) {
  event.preventDefault();

  message.className = "message";
  message.textContent = "";

  // Collect form data
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  // Convert numeric fields into numbers
  data.ram = Number(data.ram);
  data.storage_gb = Number(data.storage_gb);
  data.screen_in = Number(data.screen_in);
  data.year = Number(data.year);

  // Check numeric values
  if (
    data.ram <= 0 ||
    data.storage_gb <= 0 ||
    data.screen_in <= 0 ||
    !Number.isInteger(data.year)
  ) {
    message.textContent = "Please enter valid laptop specifications.";
    message.className = "message bad";
    return;
  }

  // Show loading message
  submitBtn.disabled = true;
  message.textContent = "Getting your price estimate...";

  try {
    const result = await sendToModel(data);

    if (result === null) {
      message.textContent =
        "The backend is not connected yet.\n\n" +
        "Data ready to be sent:\n" +
        JSON.stringify(data, null, 2);

      return;
    }

    if (result.price === undefined) {
      throw new Error("The server did not return a price.");
    }

    // Save the result with readable labels for the dropdowns, then show the result page
    const labels = {};
    form.querySelectorAll("select").forEach(function (select) {
      labels[select.name] = select.options[select.selectedIndex].text;
    });

    sessionStorage.setItem(
      "lpe_result",
      JSON.stringify({ price: result.price, data: data, labels: labels })
    );
    window.location.href = "result.html";

  } catch (error) {
    console.error("Prediction error:", error);

    message.textContent =
      "Could not get an estimate. Please check the server connection and try again.";

    message.className = "message bad";

  } finally {
    submitBtn.disabled = false;
  }
});
