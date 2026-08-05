// =====================================================
// SMART DRAIN GUARDIAN
// SCRIPT.JS - PART 1
// =====================================================

// ---------- Firebase Configuration ----------

const firebaseConfig = {
  apiKey: "AIzaSyDgKCd7GDwzrbYgRMjh6OhEnZgJ_bxKyFI",
  authDomain: "smart-drain-alert.firebaseapp.com",
  databaseURL: "https://smart-drain-alert-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smart-drain-alert",
  storageBucket: "smart-drain-alert.firebasestorage.app",
  messagingSenderId: "466573950776",
  appId: "1:466573950776:web:a2fa3bd2b79b39ba914bcd"
};

// ---------- Initialize Firebase ----------

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

// ---------- HTML Elements ----------

const water = document.getElementById("water");
const plastic = document.getElementById("plastic");
const rain = document.getElementById("rain");
const drainStatus = document.getElementById("drainStatus");

const health = document.getElementById("health");
const ai = document.getElementById("ai");
const risk = document.getElementById("risk");

const status = document.getElementById("status");
const suggestion = document.getElementById("suggestion");

const gauge = document.querySelector(".gauge");
const gaugeValue = document.getElementById("gaugeValue");

const emergencySection = document.getElementById("emergencySection");
const emergencyStatus = document.getElementById("emergencyStatus");
const emergencyMessage = document.getElementById("emergencyMessage");

const lastUpdate = document.getElementById("lastUpdate");
const firebaseStatus = document.getElementById("firebaseStatus");
const nodeStatus = document.getElementById("nodeStatus");

const notificationList = document.getElementById("notificationList");

const totalAlerts = document.getElementById("totalAlerts");
const dangerCount = document.getElementById("dangerCount");
const normalCount = document.getElementById("normalCount");

// ---------- Chart ----------

const ctx = document.getElementById("waterChart").getContext("2d");

let labels = [];
let values = [];

let alertCount = 0;
let dangerEvents = 0;
let normalEvents = 0;

const chart = new Chart(ctx, {
    type: "line",
    data: {
        labels: labels,
        datasets: [{
            label: "Water Level (cm)",
            data: values,
            borderColor: "#0077ff",
            backgroundColor: "rgba(0,119,255,0.2)",
            fill: true,
            tension: 0.4
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false
    }
});
// =====================================================
// SCRIPT.JS - PART 2
// Read Live Data from Firebase
// =====================================================

db.ref("Drain").on("value", function(snapshot) {

    const data = snapshot.val();

    if (!data) return;

    // -------- Live Data --------

    water.innerText = data.waterLevel + " cm";
    plastic.innerText = data.plasticLevel + " cm";

    drainStatus.innerText = data.status;

    rain.innerText = data.rainStatus;

    firebaseStatus.innerText = "🟢 Connected";

    nodeStatus.innerText = "🟢 Online";

    lastUpdate.innerText = new Date().toLocaleString();

    // -------- Water Level Chart --------

    labels.push(new Date().toLocaleTimeString());

    values.push(parseFloat(data.waterLevel));

    if(labels.length > 10){

        labels.shift();

        values.shift();

    }

    chart.update();

    // -------- Notification --------

    notificationList.innerHTML =
    "<li>✔ Data Received Successfully</li>";

});
// =====================================================
// SCRIPT.JS - PART 3
// AI Analysis, Gauge & Emergency Mode
// =====================================================

    let waterValue = parseFloat(data.waterLevel);

    if(data.status == "NORMAL")
    {
        health.innerText = "95%";
        ai.innerText = "Normal";
        risk.innerText = "Low";

        status.innerText = "🟢 Excellent";
        suggestion.innerText =
        "Drain is operating normally.";

        gaugeValue.innerText = "95%";

        gauge.style.background =
        "conic-gradient(#4CAF50 95%, #dddddd 95%)";

        emergencySection.classList.remove("emergency");

        emergencyStatus.innerText = "✅ NORMAL";

        emergencyStatus.style.color = "green";

        emergencyMessage.innerText =
        "Water level is safe. No flood risk.";

        normalEvents++;

    }
    else if(data.status == "WARNING")
    {
        health.innerText = "70%";
        ai.innerText = "Possible Blockage";
        risk.innerText = "Medium";

        status.innerText = "🟡 Warning";
        suggestion.innerText =
        "Plastic accumulation detected.";

        gaugeValue.innerText = "70%";

        gauge.style.background =
        "conic-gradient(orange 70%, #dddddd 70%)";

        emergencySection.classList.remove("emergency");

        emergencyStatus.innerText = "⚠ WARNING";

        emergencyStatus.style.color = "orange";

        emergencyMessage.innerText =
        "Drain requires cleaning soon.";
        // =====================================================
// SCRIPT.JS - PART 4
// Notifications & Error Handling
// =====================================================

// -------- Add Notification --------

function addNotification(message)
{
    let li = document.createElement("li");

    li.innerHTML =
    new Date().toLocaleTimeString() +
    " - " +
    message;

    notificationList.prepend(li);

    while(notificationList.children.length > 10)
    {
        notificationList.removeChild(notificationList.lastChild);
    }
}

// -------- Add Notifications --------

db.ref("Drain/status").on("value", function(snapshot){

    let s = snapshot.val();

    if(s=="NORMAL")
    {
        addNotification("🟢 Drain is Normal");
    }
    else if(s=="WARNING")
    {
        addNotification("🟡 Warning! Plastic accumulation detected.");
    }
    else if(s=="DANGER")
    {
        addNotification("🔴 Emergency! Flood Risk High.");
    }

});

// -------- Firebase Connection --------

firebase.database().ref(".info/connected").on("value", function(snapshot){

    if(snapshot.val()===true)
    {
        firebaseStatus.innerText="🟢 Firebase Connected";
    }
    else
    {
        firebaseStatus.innerText="🔴 Firebase Disconnected";
    }

});

// -------- NodeMCU Offline Detection --------

let lastReceiveTime = Date.now();

db.ref("Drain").on("value", function(){

    lastReceiveTime = Date.now();

});

setInterval(function(){

    if(Date.now()-lastReceiveTime>10000)
    {
        nodeStatus.innerText="🔴 NodeMCU Offline";
    }
    else
    {
        nodeStatus.innerText="🟢 NodeMCU Online";
    }

},2000);

// =====================================================
// END OF SCRIPT
// =====================================================