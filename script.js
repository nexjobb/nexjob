function loadTheme() {
    const savedTheme = localStorage.getItem("theme");
    const btn = document.getElementById("themeToggle");
    if (savedTheme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        if (btn) btn.innerText = "☀️";
    }
}

const jobContainer = document.getElementById("jobs");
const paginationContainer = document.getElementById("pagination");

let allFetchedJobs = [];
let currentPage = 1;
const jobsPerPage = 4;

// --- VIEW CONTROLLERS ---

function showResultsView(title) {
    // Itago ang Home at Career Tips
    document.getElementById("home-view").style.display = "none";
    // Ipakita ang Results View
    document.getElementById("results-view").style.display = "block";
    document.getElementById("results-title").innerText = title;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToMain() {
    // Itago ang Results
    document.getElementById("results-view").style.display = "none";
    // Ipakita ulit ang Home
    document.getElementById("home-view").style.display = "block";
    // I-reset ang search input
    document.getElementById("searchInput").value = "";
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- THEME TOGGLE ---

function toggleTheme() {
    const body = document.documentElement;
    const btn = document.getElementById("themeToggle");
    
    if (body.getAttribute("data-theme") === "dark") {
        body.removeAttribute("data-theme");
        btn.innerText = "🌙"; 
        localStorage.setItem("theme", "light");
    } else {
        body.setAttribute("data-theme", "dark");
        btn.innerText = "☀️"; 
        localStorage.setItem("theme", "dark");
    }
}

// --- JOB FETCHING ---

async function getJobs(keyword = "", isAll = false) {
    if (!isAll && !keyword.trim()) {
        alert("Please enter a keyword");
        return;
    }

    // Loader state
    jobContainer.innerHTML = "<p style='text-align:center; font-size: 1.2rem; padding: 20px; color: white;'>Searching for opportunities...</p>";
    paginationContainer.innerHTML = "";
    
    // Lipat agad sa Results View para makita ang loader
    const viewTitle = isAll ? "All Available Jobs" : `Results for "${keyword}"`;
    showResultsView(viewTitle);

    try {
        const [remotiveRes, arbeitRes] = await Promise.all([
            fetch("https://remotive.com/api/remote-jobs"),
            fetch("https://www.arbeitnow.com/api/job-board-api")
        ]);

        const remotiveData = await remotiveRes.json();
        const arbeitData = await arbeitRes.json();

        const remotiveJobs = remotiveData.jobs.map(job => ({
            title: job.title,
            company: job.company_name,
            location: job.candidate_required_location,
            url: job.url,
            category: job.category
        }));

        const arbeitJobs = arbeitData.data.map(job => ({
            title: job.title,
            company: job.company_name,
            location: job.location || "Remote",
            url: job.url,
            category: job.tags ? job.tags.join(", ") : "General"
        }));

        const combined = [...remotiveJobs, ...arbeitJobs];
        
        allFetchedJobs = isAll ? combined : combined.filter(job =>
            job.title.toLowerCase().includes(keyword.toLowerCase()) ||
            job.category.toLowerCase().includes(keyword.toLowerCase())
        );

        currentPage = 1;
        displayJobs();

    } catch (error) {
        jobContainer.innerHTML = "<p style='text-align:center; padding: 20px; color: white;'>Connection error. Please try again later.</p>";
    }
}

// --- DISPLAY LOGIC ---

function displayJobs() {
    jobContainer.innerHTML = "";
    if (allFetchedJobs.length === 0) {
        jobContainer.innerHTML = "<p style='text-align:center; font-size: 1.1rem; padding: 20px; color: white;'>No results found. Try a different keyword.</p>";
        return;
    }

    const startIndex = (currentPage - 1) * jobsPerPage;
    const endIndex = startIndex + jobsPerPage;
    const paginatedJobs = allFetchedJobs.slice(startIndex, endIndex);

    paginatedJobs.forEach(job => {
        const jobCard = document.createElement("div");
        jobCard.classList.add("job-card");
        jobCard.innerHTML = `
            <h3>${job.title}</h3>
            <p><b>Company:</b> <span>${job.company}</span></p>
            <p><b>Location:</b> <span>${job.location}</span></p>
            <p><b>Category:</b> <span>${job.category}</span></p>
            <a href="${job.url}" target="_blank">View details →</a>
        `;
        jobContainer.appendChild(jobCard);
    });

    setupPagination();
}

function setupPagination() {
    paginationContainer.innerHTML = "";
    const pageCount = Math.ceil(allFetchedJobs.length / jobsPerPage);
    if (pageCount <= 1) return;

    const createBtn = (text, page, isAction = false) => {
        const btn = document.createElement("button");
        btn.innerText = text;
        btn.classList.add("page-btn");
        if (page === currentPage && !isAction) btn.classList.add("active");
        btn.onclick = () => { 
            currentPage = page; 
            displayJobs(); 
            window.scrollTo({ top: 0, behavior: 'smooth' }); 
        };
        return btn;
    };

    if (currentPage > 1) paginationContainer.appendChild(createBtn("« First", 1, true));

    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(pageCount, startPage + maxButtons - 1);
    if (endPage - startPage < maxButtons - 1) startPage = Math.max(1, endPage - maxButtons + 1);

    for (let i = startPage; i <= endPage; i++) {
        if (i >= 1) paginationContainer.appendChild(createBtn(i, i));
    }

    if (currentPage < pageCount) paginationContainer.appendChild(createBtn("Last »", pageCount, true));
}

function searchJobs() {
    const keyword = document.getElementById("searchInput").value;
    getJobs(keyword, false);
}

function getAllJobs() {
    getJobs("", true);
}

window.addEventListener("DOMContentLoaded", loadTheme);