const el=id=>document.getElementById(id);
const movies=PREVIEW_CATALOG.movies, foodItems=PREVIEW_CATALOG.food;
const serverToday=PREVIEW_CATALOG.today;
let selectedCategory="All";
const movieContainer=el('movie-container'), upcomingContainer=el('upcoming-container'), foodContainer=el('food-container');

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&":"&amp;", "<":"&lt;", ">":"&gt;",
        '"':"&quot;", "'":"&#039;"
    })[char]);
}

function formatPrice(amount){return Number(amount||0).toLocaleString('en-PK',{maximumFractionDigits:2});}
function renderMovies() {

    renderUpcomingMovies();
    const searchInput = document.getElementById("movie-search");
    const searchText = searchInput.value.toLowerCase().trim();

    const availableMovies = movies.filter(movie => {
        const matchesCategory =
            selectedCategory === "All" ||
            movie.category === selectedCategory;

        const matchesSearch =
            movie.name.toLowerCase().includes(searchText);

        return movie.status === "Now Showing" &&
               matchesCategory &&
               matchesSearch;
    });

    const recent=availableMovies.filter(movie=>movie.releaseDate&&serverToday&&movie.releaseDate<=serverToday&&((Date.parse(serverToday)-Date.parse(movie.releaseDate))/86400000)<=30);
    el('recent-section').hidden=!recent.length;
    el('recent-container').innerHTML=recent.map(movie=>movieCard(movie,true)).join('');
    const others=availableMovies.filter(movie=>!recent.includes(movie));
    movieContainer.innerHTML=others.map(movie=>movieCard(movie,false)).join('')||(!recent.length?'<p>No movies found.</p>':'');
}
function posterFallback(img){
    const source=img.parentElement.querySelector('source');
    if(source){source.remove();return;}
    img.onerror=null;img.src='poster-placeholder.svg';
}
function posterMarkup(movie,featured=false){
    const banner=featured&&movie.desktopImage;
    const desktopUrl=banner?banner.split('/').map(encodeURIComponent).join('/'):'';
    return `<picture class="movie-picture ${banner?'has-desktop-poster':''}">${banner?`<source media="(min-width: 601px)" srcset="${escapeHTML(desktopUrl)}">`:''}<img src="${escapeHTML(movie.image||'poster-placeholder.svg')}" alt="${escapeHTML(movie.name)}" loading="lazy" onerror="posterFallback(this)"></picture>`;
}
function movieRuntime(movie){
    const n=Number(movie.runtime);
    if(!Number.isInteger(n)||n<=0)return '';
    return ' · '+(Math.floor(n/60)?Math.floor(n/60)+'h ':'')+(n%60?n%60+'m':'');
}
function movieCard(movie,featured=false){
    return `<div class="movie-card">
        <button type="button" class="poster-link" aria-label="View details for ${escapeHTML(movie.name)}" onclick="openSchedule('${escapeHTML(movie.id)}')">
            ${posterMarkup(movie,featured)}
        </button>
        <div class="movie-info">
            <h3><button type="button" class="movie-title-btn" onclick="openSchedule('${escapeHTML(movie.id)}')">${escapeHTML(movie.name)}</button></h3>
            <p>${escapeHTML(movie.category)}${movieRuntime(movie)}</p>
            <p class="movie-price">Rs. ${formatPrice(movie.price)}</p>
            <button type="button" class="gold-button" onclick="openSchedule('${escapeHTML(movie.id)}')">View Details</button>
        </div>
    </div>`;
}
function displayDay(day){return new Date(day+'T12:00:00').toLocaleDateString('en-PK',{weekday:'short',day:'numeric',month:'short',year:'numeric'});}

function openSchedule(movieId) {
 const movie=movies.find(x=>String(x.id)===String(movieId)); if(!movie)return;
 el('schedule-title').textContent=movie.name;
 el('schedule-summary').textContent='Static catalogue preview';
 el('movie-schedule').innerHTML='<div class="preview-details"><p>'+escapeHTML(movie.category)+escapeHTML(movieRuntime(movie))+'</p><p><strong>Ticket price:</strong> Rs. '+formatPrice(movie.price)+'</p>'+(movie.releaseDate?'<p>Demo release date: '+escapeHTML(displayDay(movie.releaseDate))+'</p>':'')+'<p>Live showtimes, seat selection and payments are available in the local CineSphere application, not this public preview.</p></div>';
 el('schedule-modal').classList.add('show');document.body.style.overflow='hidden';el('close-schedule').focus();
}
function closeSchedule(){el('schedule-modal').classList.remove('show');document.body.style.overflow='';}
el('close-schedule').addEventListener('click',closeSchedule);
el('schedule-modal').addEventListener('click',e=>{if(e.target===el('schedule-modal'))closeSchedule();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&el('schedule-modal').classList.contains('show'))closeSchedule();});

function renderUpcomingMovies() {

    const upcomingMovies = movies.filter(
        movie => movie.status === "Upcoming"
    );

    if (!upcomingMovies.length) {
        upcomingContainer.innerHTML =
            "<p>No upcoming movies in the saved catalogue.</p>";
        return;
    }

    upcomingContainer.innerHTML = upcomingMovies.map(movie => `
        <div class="upcoming-card">

            <button type="button" class="poster-link" aria-label="View details for ${escapeHTML(movie.name)}" onclick="openSchedule('${escapeHTML(movie.id)}')">${posterMarkup(movie,true)}</button>

            <div class="upcoming-info">

                <span class="upcoming-badge">
                    ${movie.releaseDate?'Releases '+escapeHTML(displayDay(movie.releaseDate)):'Coming Soon'}
                </span>

                <h3><button type="button" class="movie-title-btn" onclick="openSchedule('${escapeHTML(movie.id)}')">${escapeHTML(movie.name)}</button></h3>

                <p>${escapeHTML(movie.category)}${movieRuntime(movie)}</p>

                <p class="movie-price">
                    Rs. ${formatPrice(movie.price)}
                </p>
                <button type="button" class="gold-button" onclick="openSchedule('${escapeHTML(movie.id)}')">View Details</button>
            </div>
        </div>
    `).join("");
}


function renderFood() {

    if (!foodItems.length) {
        foodContainer.innerHTML =
            "<p>No food items available.</p>";
        return;
    }

    foodContainer.innerHTML = foodItems.map(item => `
        <div class="food-card">

            <h3>${escapeHTML(item.name)}</h3>

            <p>Rs. ${formatPrice(item.price)}</p>

        </div>
    `).join("");
}



document.getElementById("category-buttons").addEventListener("click", event => {
    if (!event.target.classList.contains("category-btn")) return;

    document.querySelectorAll(".category-btn").forEach(button =>
        button.classList.remove("active")
    );

    event.target.classList.add("active");
    selectedCategory = event.target.dataset.category;
    renderMovies();
});

document.getElementById("movie-search").addEventListener("input", renderMovies);


el('category-buttons').innerHTML=['All',...PREVIEW_CATALOG.categories.filter(c=>movies.some(m=>m.category===c))].map(c=>`<button type="button" class="category-btn ${c==='All'?'active':''}" data-category="${escapeHTML(c)}">${escapeHTML(c==='All'?'All Movies':c)}</button>`).join('');
renderMovies();renderFood();
