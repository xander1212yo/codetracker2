document.addEventListener("DOMContentLoaded", function () {
    const newButton = document.querySelector(".btn");
    const userContainer = document.querySelector("#input-user");
    const easyChart = document.querySelector(".easyprogress");
    const mediumChart = document.querySelector(".mediumprogress");
    const hardChart = document.querySelector(".hardprogress");
    const statsContainer = document.querySelector(".stats");
    const cardContainer = document.querySelector(".card");

    function validateUserName(username) {
        if (username.trim() === "") {
            alert("Username should not be empty");
            return false;
        }
        const regex = /^[a-zA-Z0-9_]{3,16}$/;
        const isMatching = regex.test(username);
        if (!isMatching) {
            alert("Invalid username");
        }
        return isMatching;
    }

    function setProgress(chartElement, solved, total, labelText) {
        const percent = total === 0 ? 0 : Math.round((solved / total) * 100);
        chartElement.style.setProperty('--progress-degree', `${percent}%`);
        chartElement.querySelector('span').textContent = `${labelText}: ${solved}`;
    }

    async function fetchUserDetails(username) {
        const url = `https://leetcode-stats-api.herokuapp.com/${username}`;
        try {
            newButton.textContent = "Searching...";
            newButton.disabled = true;

            const response = await fetch(url);
            const data = await response.json();

          
            if (
                data.status === "error" ||
                data.message === "User not found" ||
                !data.totalSolved ||
                data.totalSolved === 0 && (!data.ranking || data.ranking === null)
            ) {
                throw new Error("User not found");
            }

            const total = data.totalSolved || 1;

            setProgress(easyChart, data.easySolved, total, "Easy");
            setProgress(mediumChart, data.mediumSolved, total, "Medium");
            setProgress(hardChart, data.hardSolved, total, "Hard");

            cardContainer.innerHTML = `
                <p><strong>Username:</strong> ${username}</p>
                <p><strong>Total Solved:</strong> ${data.totalSolved}</p>
                <p><strong>Ranking:</strong> ${data.ranking}</p>
                <p><strong>Acceptance Rate:</strong> ${data.acceptanceRate}%</p>
            `;
        } catch (error) {
            console.error("Error fetching data:", error);
            cardContainer.innerHTML = `<p style="color:red;">User not found or error fetching data.</p>`;
      
            setProgress(easyChart, 0, 1, "Easy");
            setProgress(mediumChart, 0, 1, "Medium");
            setProgress(hardChart, 0, 1, "Hard");
        } finally {
            newButton.textContent = "Search";
            newButton.disabled = false;
        }
    }

    newButton.addEventListener("click", function () {
        const username = userContainer.value;
        if (validateUserName(username)) {
            fetchUserDetails(username);
        }
    });
});