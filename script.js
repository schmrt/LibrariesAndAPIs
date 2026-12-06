// Ryan Schmelter
// IS 5750
// Hunting log using jQuery, Axios, and localStorage

//   Function to get Location. Returns a promise that resolves into {lat, long}
      function getLocation() {
        // Create a new promise
        let locationPromise = new Promise((resolve, reject) => {
          // Access the current position of the user:
          navigator.geolocation.getCurrentPosition((pos) => {
            // Grab the lat and long
            let long = pos.coords.longitude;
            let lat = pos.coords.latitude;
            // If you can get those values: resolve with an object or reject if not
            resolve({ lat, long });
          }, reject);
        });
        //   return the promise
        return locationPromise;
      }



// TODO 1 - Handle form submission
$("#tripForm").on("submit", async function (event) {
  // Stop the page from reloading
  event.preventDefault();

  // Get the date and notes out of the form
  let formData = new FormData(event.target);
  let date = formData.get("tripDate");
  let notes = formData.get("notes");

  // Wait for the user's location
  let location = await getLocation();

  // Build the API URL with the user's coordinates and get the weather
  let url = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.long}&daily=sunrise,sunset&current=temperature_2m&timezone=auto&forecast_days=1&temperature_unit=fahrenheit`;
  let response = await axios.get(url);
  let weather = response.data;

  // Build the log entry object
  let logEntry = {
    latitude: location.lat,
    longitude: location.long,
    date: date,
    sunriseTime: weather.daily.sunrise[0],
    sunsetTime: weather.daily.sunset[0],
    notes: notes,
    temperature: weather.current.temperature_2m,
  };

  // Get the saved logs, or start a new array if there are none yet
  let savedLogs = localStorage.getItem("huntingLogs");
  let logs = [];
  if (savedLogs) {
    logs = JSON.parse(savedLogs);
  }

  // Add the new entry and save it back to localStorage
  logs.push(logEntry);
  localStorage.setItem("huntingLogs", JSON.stringify(logs));

  // Clear the form and refresh the list on screen
  event.target.reset();
  loadLogs();
});

// TODO 2 - Display the saved logs
function loadLogs() {
  // Read the saved logs from localStorage
  let savedLogs = localStorage.getItem("huntingLogs");
  let logs = [];
  if (savedLogs) {
    logs = JSON.parse(savedLogs);
  }

  // Show a message if there are no logs yet
  if (logs.length === 0) {
    $("#logContainer").html("<p>No hunting logs saved yet.</p>");
    return;
  }

  // Build the HTML for each log
  let html = "";
  for (let log of logs) {
    html += `
      <div class="entry">
        <p><strong>Date:</strong> ${log.date}</p>
        <p><strong>Coordinates:</strong> ${log.latitude}, ${log.longitude}</p>
        <p><strong>Sunrise:</strong> ${log.sunriseTime}</p>
        <p><strong>Sunset:</strong> ${log.sunsetTime}</p>
        <p><strong>Temperature:</strong> ${log.temperature} &deg;F</p>
        <p><strong>Notes:</strong> ${log.notes}</p>
      </div>
    `;
  }

  // Put the logs on the page
  $("#logContainer").html(html);
}

// Show any saved logs when the page loads
loadLogs();
