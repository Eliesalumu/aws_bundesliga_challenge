const API_URL = "http://127.0.0.1:8000/api/events/";
const PREDICTION_API_URL = "http://127.0.0.1:8000/api/predictions/";

let lastEventsLength = 0;
let liveInterval = null;

/**
 * =========================
 * LOAD MATCH
 * =========================
 */
async function loadMatch() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        renderMatch(data.match);
        renderEvents(data.events);

        const matchInput = document.getElementById("match_name");

        if (matchInput && !matchInput.value.trim()) {
            matchInput.value =
                data.match.home_team + " vs " + data.match.away_team;
        }

        updateLiveStats(data.match, data.events);

    } catch (error) {
        console.error("Erreur API :", error);
    }
}

/**
 * MATCH RENDER
 */
function renderMatch(match) {
    const teams = document.getElementById("teams");
    const score = document.getElementById("score");
    const minute = document.getElementById("minute");

    if (!teams || !score || !minute) return;

    teams.innerText = match.home_team + " vs " + match.away_team;
    score.innerText = match.score[0] + " - " + match.score[1];
    minute.innerText = match.minute + "'";
}

/**
 * EVENTS
 */
function renderEvents(events) {
    const container = document.getElementById("events");
    if (!container) return;

    for (let i = lastEventsLength; i < events.length; i++) {
        const e = events[i];

        const div = document.createElement("div");
        div.classList.add("event");

        let text = "";

        if (e.type === "goal") {
            text = "GOAL - " + e.player + " (" + e.team + ")";
        } else if (e.type === "yellow_card") {
            text = "YELLOW CARD - " + e.player;
        } else if (e.type === "shot") {
            text = "SHOT - " + e.player;
        } else {
            text = e.type.toUpperCase() + " - " + (e.player || "");
        }

        div.innerHTML =
            "<span class='time'>" + e.minute + "'</span> - " + text;

        container.prepend(div);
    }

    lastEventsLength = events.length;
}

/**
 * LIVE STATS
 */
function updateLiveStats(match, events) {
    const el = document.getElementById("live-stats-text");
    if (!el) return;

    el.innerText =
        match.minute + "' • " + events.length + " live events tracked.";
}

/**
 * =========================
 * 🔥 FIX IMPORTANT USERNAME
 * =========================
 */
async function sendPrediction(matchName, homeScore, awayScore) {
    try {

        const usernameInput = document.getElementById("username");
        const username = usernameInput ? usernameInput.value.trim() : null;

        console.log("[DEBUG username]:", username);

        // ⚠️ FIX IMPORTANT
        if (!username || username.length === 0) {
            showPredictionError("Username is required.");
            return;
        }

        const payload = {
            username: username,
            match_name: matchName,
            home_score: homeScore,
            away_score: awayScore
        };

        console.log("[DEBUG payload]:", payload);

        const response = await fetch(PREDICTION_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        console.log("[DEBUG response]:", data);

        if (!response.ok) {
            showPredictionError(data.error || "Backend error.");
            return;
        }

        showPredictionSuccess(data);

        const hs = document.getElementById("home_score");
        const as = document.getElementById("away_score");

        if (hs) hs.value = "";
        if (as) as.value = "";

        loadCommunityPredictions();

    } catch (error) {
        console.error("NETWORK ERROR:", error);
        showPredictionError("Network error.");
    }
}

/**
 * SUCCESS
 */
function showPredictionSuccess(data) {
    const box = document.getElementById("prediction-result");
    if (!box) return;

    const p = data.prediction || data;

    box.innerHTML =
        "✅ Prediction saved: " +
        p.match_name +
        " (" +
        p.home_score +
        " - " +
        p.away_score +
        ")";
}

/**
 * ERROR
 */
function showPredictionError(message) {
    const box = document.getElementById("prediction-result");
    if (!box) return;

    box.innerHTML = "❌ " + message;
}

/**
 * =========================
 * FORM HANDLER
 * =========================
 */
function handlePredictionSubmit() {
    const matchName = document.getElementById("match_name")?.value.trim();
    const homeScore = parseInt(document.getElementById("home_score")?.value);
    const awayScore = parseInt(document.getElementById("away_score")?.value);

    if (!matchName) return showPredictionError("Match required");
    if (isNaN(homeScore) || isNaN(awayScore))
        return showPredictionError("Invalid score");

    sendPrediction(matchName, homeScore, awayScore);
}

/**
 * =========================
 * COMMUNITY PREDICTIONS
 * =========================
 */
async function loadCommunityPredictions() {
    const container = document.getElementById("predictions-list");
    if (!container) return;

    try {
        const response = await fetch(PREDICTION_API_URL);
        const data = await response.json();

        const predictions = data.predictions || data || [];

        container.innerHTML = "";

        if (!Array.isArray(predictions) || predictions.length === 0) {
            container.innerHTML =
                "<p class='no-predictions'>No predictions yet.</p>";
            return;
        }

        predictions.sort((a, b) => b.id - a.id);

        predictions.slice(0, 20).forEach(p => {
            const div = document.createElement("div");
            div.classList.add("prediction-item");

            div.innerHTML =
                "<div class='prediction-user'>" +
                    "<i class='fa-solid fa-user-circle'></i>" +
                    "<span>" + (p.username || "Unknown") + "</span>" +
                "</div>" +
                "<div class='prediction-score'>" +
                    p.home_score + " - " + p.away_score +
                "</div>" +
                "<div class='prediction-time'>Just now</div>";

            container.appendChild(div);
        });

    } catch (error) {
        console.error("Prediction load error:", error);
        container.innerHTML =
            "<p class='no-predictions'>Unable to load predictions.</p>";
    }
}

/**
 * FEATURES
 */
function updatePredictionFeatureCount(total) {
    const el = document.getElementById("predictions-feature-text");
    if (el) el.innerText = total + " predictions submitted.";
}

function updateFanCommunityCount(total) {
    const el = document.getElementById("fan-community-text");
    if (el) el.innerText = total + " fans participating.";
}

function updateRankingPreview(total) {
    const el = document.getElementById("ranking-preview-text");
    if (!el) return;

    el.innerText =
        total === 0
            ? "No predictions yet. Be the first!"
            : total + " predictions in leaderboard.";
}

/**
 * NAVIGATION
 */
function showLive() {
    document.querySelector(".live-wrapper")?.classList.remove("hidden");
    document.querySelector(".prediction-banner")?.classList.remove("hidden");
    document.querySelector(".events-section")?.classList.remove("hidden");
    document.querySelector(".features")?.classList.remove("hidden");

    document.getElementById("predictions-page")?.classList.add("hidden");
    document.getElementById("ranking-page")?.classList.add("hidden");
}

function showPredictions() {
    document.querySelector(".live-wrapper")?.classList.add("hidden");
    document.querySelector(".prediction-banner")?.classList.add("hidden");
    document.querySelector(".events-section")?.classList.add("hidden");
    document.querySelector(".features")?.classList.add("hidden");

    document.getElementById("predictions-page")?.classList.remove("hidden");

    loadCommunityPredictions();
}

function showRanking() {
    document.querySelector(".live-wrapper")?.classList.add("hidden");
    document.querySelector(".prediction-banner")?.classList.add("hidden");
    document.querySelector(".events-section")?.classList.add("hidden");
    document.querySelector(".features")?.classList.add("hidden");

    document.getElementById("ranking-page")?.classList.remove("hidden");

    loadCommunityPredictions();
}

/**
 * START
 */
function startLive() {
    loadMatch();
    loadCommunityPredictions();

    if (!liveInterval) {
        liveInterval = setInterval(loadMatch, 1000);
    }
}

document.addEventListener("DOMContentLoaded", startLive);