// Enter key support
document.getElementById('username').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        performSearch();
    }
});

async function performSearch() {
    const username = document.getElementById('username').value.trim();
    const resultsDiv = document.getElementById('results');
    const loadingDiv = document.getElementById('loading');

    if (!username) {
        resultsDiv.innerHTML = "<p class='not-found'>Please enter a username first!</p>";
        return;
    }

    // Reset UI
    resultsDiv.innerHTML = "";
    loadingDiv.classList.remove("hidden");
    loadingDiv.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        <span id="progress-text">Initializing scan...</span>
    `;

    try {
        const response = await fetch(`http://127.0.0.1:5000/search?username=${username}`);
        const data = await response.json();

        const totalPlatforms = data.length;
        let checked = 0;

        resultsDiv.innerHTML = "";

        data.forEach(item => {
            checked++;

            // Update progress text
            document.getElementById("progress-text").innerText =
                `Checking ${checked} / ${totalPlatforms} platforms`;

            const p = document.createElement('div');
            p.className = "result-item";

            p.innerHTML = `
                <span class="${item.status === "Found" ? "found" : "not-found"}">
                    ${item.platform}
                </span>
                <span>
                    ${item.status}
                    ${item.status === "Found"
                        ? ` - <a href="${item.url}" target="_blank" class="check-user">Check User</a>`
                        : ""
                    }
                </span>
            `;

            resultsDiv.appendChild(p);
        });

        // Scan finished
        document.getElementById("progress-text").innerText = "Scan completed ✔";
        setTimeout(() => loadingDiv.classList.add("hidden"), 800);

    } catch (error) {
        loadingDiv.classList.add("hidden");
        resultsDiv.innerHTML = "<p class='not-found'>Backend server is not running!</p>";
    }
}
