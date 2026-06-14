'use strict';

/* ══════════════════════════════════════════
   GLOBAL CHART DEFAULTS
══════════════════════════════════════════ */
Chart.defaults.color = '#9CA3AF';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.plugins.legend.labels.boxWidth = 12;
Chart.defaults.plugins.legend.labels.padding  = 14;
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(17,24,39,0.95)';
Chart.defaults.plugins.tooltip.borderColor     = 'rgba(255,255,255,0.1)';
Chart.defaults.plugins.tooltip.borderWidth     = 1;
Chart.defaults.plugins.tooltip.padding         = 12;
Chart.defaults.plugins.tooltip.cornerRadius    = 8;

const RED    = '#E50914';
const PURPLE = '#6C63FF';
const GOLD   = '#FFD700';
const GREEN  = '#00E676';
const CYAN   = '#00BCD4';
const ORANGE = '#FF6B35';
const PINK   = '#FF4081';

const PALETTE = [RED, PURPLE, GOLD, GREEN, CYAN, ORANGE, PINK,
  '#A78BFA','#34D399','#60A5FA','#F472B6','#FBBF24'];

function pa(hex, a) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${a})`;
}

function makeGrad(ctx, c1, c2, v=true) {
  const g = v
    ? ctx.createLinearGradient(0,0,0,300)
    : ctx.createLinearGradient(0,0,300,0);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  return g;
}

/* ══════════════════════════════════════════
   MOCK DATA
══════════════════════════════════════════ */
const GENRES = ['Drama','Action','Comedy','Thriller','Sci-Fi','Romance','Horror','Animation','Documentary','Adventure'];
const DECADES = ['1970s','1980s','1990s','2000s','2010s','2020s'];
const YEARS   = Array.from({length:25},(_,i)=>2000+i);

const genreMovieCounts = [2847,2341,1980,1654,1423,1205,987,843,721,634];
const genreAvgRatings  = [7.2, 6.8, 6.5, 7.4, 7.1, 6.3, 5.9, 7.8, 7.6, 7.0];
const genrePopScores   = [91,  87,  79,  85,  83,  72,  78,  88,  75,  82];

const topMovies = [
  {title:'The Shawshank Redemption', rating:9.3},
  {title:'The Godfather',            rating:9.2},
  {title:'The Dark Knight',          rating:9.0},
  {title:'Schindler\'s List',        rating:8.9},
  {title:'Pulp Fiction',             rating:8.9},
  {title:'Forrest Gump',             rating:8.8},
  {title:'Inception',                rating:8.8},
  {title:'The Matrix',               rating:8.7},
  {title:'Goodfellas',               rating:8.7},
  {title:'Interstellar',             rating:8.6},
];

const bottomMovies = [
  {title:'Birdemic',           rating:1.8},
  {title:'The Room',           rating:2.1},
  {title:'Plan 9 from Outer Space', rating:2.3},
  {title:'Trolls 2',           rating:2.5},
  {title:'Manos: The Hands',   rating:2.6},
  {title:'Catwoman (2004)',     rating:2.7},
  {title:'Gigli',              rating:2.9},
  {title:'Disaster Movie',     rating:3.0},
  {title:'Movie 43',           rating:3.2},
  {title:'Jack & Jill',        rating:3.3},
];

const ratingHistBins   = ['1-2','2-3','3-4','4-5','5-6','6-7','7-8','8-9','9-10'];
const ratingHistCounts = [124, 287, 612, 1045, 1893, 2541, 2187, 1234, 324];

const ratingTrendData = YEARS.map(y => +(6.4 + Math.sin((y-2000)*0.3)*0.6 + (y-2000)*0.018 + (Math.random()-0.5)*0.15).toFixed(2));

/* ══════════════════════════════════════════
   MASTER MOVIE DATASET (for filter engine)
══════════════════════════════════════════ */
const MOVIES_DB = [
  // Drama
  {title:'The Shawshank Redemption',genre:'Drama',   year:1994,rating:9.3,votes:2400000,revenue:16000000,  lang:'English'},
  {title:'The Godfather',           genre:'Drama',   year:1972,rating:9.2,votes:1800000,revenue:246000000, lang:'English'},
  {title:'Schindler\'s List',       genre:'Drama',   year:1993,rating:8.9,votes:1300000,revenue:321000000, lang:'English'},
  {title:'Forrest Gump',            genre:'Drama',   year:1994,rating:8.8,votes:2100000,revenue:678000000, lang:'English'},
  {title:'Goodfellas',              genre:'Drama',   year:1990,rating:8.7,votes:1100000,revenue:46000000,  lang:'English'},
  {title:'Parasite',                genre:'Drama',   year:2019,rating:8.5,votes:820000, revenue:258000000, lang:'Korean'},
  {title:'Marriage Story',          genre:'Drama',   year:2019,rating:7.9,votes:290000, revenue:2000000,   lang:'English'},
  {title:'A Beautiful Mind',        genre:'Drama',   year:2001,rating:8.2,votes:950000, revenue:313000000, lang:'English'},
  // Action
  {title:'The Dark Knight',         genre:'Action',  year:2008,rating:9.0,votes:2300000,revenue:1005000000,lang:'English'},
  {title:'Inception',               genre:'Action',  year:2010,rating:8.8,votes:2100000,revenue:836000000, lang:'English'},
  {title:'The Matrix',              genre:'Action',  year:1999,rating:8.7,votes:1900000,revenue:467000000, lang:'English'},
  {title:'Interstellar',            genre:'Action',  year:2014,rating:8.6,votes:1800000,revenue:701000000, lang:'English'},
  {title:'Avengers: Endgame',       genre:'Action',  year:2019,rating:8.4,votes:1100000,revenue:2799000000,lang:'English'},
  {title:'Mad Max: Fury Road',      genre:'Action',  year:2015,rating:8.1,votes:990000, revenue:375000000, lang:'English'},
  {title:'John Wick',               genre:'Action',  year:2014,rating:7.4,votes:620000, revenue:88000000,  lang:'English'},
  // Comedy
  {title:'The Grand Budapest Hotel',genre:'Comedy',  year:2014,rating:8.1,votes:880000, revenue:174000000, lang:'English'},
  {title:'Superbad',                genre:'Comedy',  year:2007,rating:7.6,votes:620000, revenue:169000000, lang:'English'},
  {title:'The Hangover',            genre:'Comedy',  year:2009,rating:7.7,votes:700000, revenue:467000000, lang:'English'},
  {title:'Game Night',              genre:'Comedy',  year:2018,rating:7.0,votes:210000, revenue:117000000, lang:'English'},
  {title:'Intouchables',            genre:'Comedy',  year:2011,rating:8.5,votes:870000, revenue:426000000, lang:'French'},
  // Thriller
  {title:'The Silence of the Lambs',genre:'Thriller',year:1991,rating:8.6,votes:1500000,revenue:272000000, lang:'English'},
  {title:'Se7en',                   genre:'Thriller',year:1995,rating:8.6,votes:1500000,revenue:327000000, lang:'English'},
  {title:'Gone Girl',               genre:'Thriller',year:2014,rating:8.1,votes:880000, revenue:369000000, lang:'English'},
  {title:'Prisoners',               genre:'Thriller',year:2013,rating:8.1,votes:790000, revenue:122000000, lang:'English'},
  {title:'Zodiac',                  genre:'Thriller',year:2007,rating:7.7,votes:490000, revenue:84000000,  lang:'English'},
  // Sci-Fi
  {title:'2001: A Space Odyssey',   genre:'Sci-Fi',  year:1968,rating:8.3,votes:720000, revenue:60000000,  lang:'English'},
  {title:'Blade Runner 2049',       genre:'Sci-Fi',  year:2017,rating:8.0,votes:640000, revenue:260000000, lang:'English'},
  {title:'Arrival',                 genre:'Sci-Fi',  year:2016,rating:7.9,votes:680000, revenue:203000000, lang:'English'},
  {title:'Ex Machina',              genre:'Sci-Fi',  year:2014,rating:7.7,votes:620000, revenue:36000000,  lang:'English'},
  {title:'Dune',                    genre:'Sci-Fi',  year:2021,rating:8.0,votes:770000, revenue:401000000, lang:'English'},
  // Romance
  {title:'Titanic',                 genre:'Romance', year:1997,rating:7.9,votes:1200000,revenue:2201000000,lang:'English'},
  {title:'La La Land',              genre:'Romance', year:2016,rating:8.0,votes:750000, revenue:447000000, lang:'English'},
  {title:'Before Sunrise',          genre:'Romance', year:1995,rating:8.1,votes:280000, revenue:5000000,   lang:'English'},
  {title:'Her',                     genre:'Romance', year:2013,rating:8.0,votes:700000, revenue:47000000,  lang:'English'},
  {title:'Amélie',                  genre:'Romance', year:2001,rating:8.3,votes:800000, revenue:174000000, lang:'French'},
  // Horror
  {title:'Get Out',                 genre:'Horror',  year:2017,rating:7.7,votes:660000, revenue:255000000, lang:'English'},
  {title:'Hereditary',              genre:'Horror',  year:2018,rating:7.3,votes:370000, revenue:80000000,  lang:'English'},
  {title:'The Shining',             genre:'Horror',  year:1980,rating:8.4,votes:1000000,revenue:47000000,  lang:'English'},
  {title:'A Quiet Place',           genre:'Horror',  year:2018,rating:7.5,votes:540000, revenue:340000000, lang:'English'},
  {title:'It',                      genre:'Horror',  year:2017,rating:7.3,votes:590000, revenue:701000000, lang:'English'},
  // Animation
  {title:'Spirited Away',           genre:'Animation',year:2001,rating:8.6,votes:760000,revenue:395000000, lang:'Japanese'},
  {title:'The Lion King',           genre:'Animation',year:1994,rating:8.5,votes:1000000,revenue:968000000,lang:'English'},
  {title:'WALL-E',                  genre:'Animation',year:2008,rating:8.4,votes:1000000,revenue:532000000,lang:'English'},
  {title:'Up',                      genre:'Animation',year:2009,rating:8.2,votes:1100000,revenue:735000000,lang:'English'},
  {title:'Your Name',               genre:'Animation',year:2016,rating:8.4,votes:420000, revenue:358000000,lang:'Japanese'},
  // Documentary
  {title:'Free Solo',               genre:'Documentary',year:2018,rating:8.1,votes:100000,revenue:29000000,lang:'English'},
  {title:'13th',                    genre:'Documentary',year:2016,rating:8.2,votes:80000, revenue:0,        lang:'English'},
  {title:'Won\'t You Be My Neighbor?',genre:'Documentary',year:2018,rating:8.4,votes:40000,revenue:22000000,lang:'English'},
];

const mostVotedMovies = [
  {title:'The Shawshank Redemption', votes:2.4},
  {title:'The Dark Knight',          votes:2.3},
  {title:'Inception',                votes:2.1},
  {title:'Pulp Fiction',             votes:1.9},
  {title:'Interstellar',             votes:1.8},
  {title:'The Godfather',            votes:1.7},
  {title:'The Matrix',               votes:1.6},
  {title:'Fight Club',               votes:1.5},
  {title:'Forrest Gump',             votes:1.4},
  {title:'The Silence of the Lambs', votes:1.3},
];

const scatterData = Array.from({length:80},()=>({
  x: +(2 + Math.random()*8).toFixed(1),
  y: +(10 + Math.random()*490).toFixed(0),
}));

const highestGrossing = [
  {title:'Avatar',                  revenue:2.923},
  {title:'Avengers: Endgame',       revenue:2.799},
  {title:'Titanic',                 revenue:2.264},
  {title:'Star Wars: The Force Awakens', revenue:2.071},
  {title:'Avengers: Infinity War',  revenue:2.048},
  {title:'Spider-Man: No Way Home', revenue:1.916},
  {title:'Jurassic World',          revenue:1.671},
  {title:'The Lion King (2019)',     revenue:1.656},
  {title:'The Avengers',            revenue:1.519},
  {title:'Fast & Furious 7',        revenue:1.516},
];

const budgets  = [237,356,94,245,316,200,150,260,220,190];
const revenues = [2923,2799,642,2071,2048,1916,671,1656,519,1516].map(v=>v/1000);

const moviesByYear = YEARS.map(y=>Math.round(200+Math.sin((y-2000)*0.4)*80+(y-2000)*12+Math.random()*40));
const ratingOverTime = YEARS.map((_,i)=> +(6.5 + i*0.04 + Math.sin(i*0.5)*0.3).toFixed(2));

const engagementMetrics = {
  labels:['Review Rate','Watch Time','Repeat Views','Social Shares','Critic Score','Fan Score'],
  Drama:   [82,78,54,71,85,79],
  Action:  [74,88,67,91,72,86],
  Comedy:  [68,72,61,78,65,80],
  Sci_Fi:  [79,85,72,88,81,84],
  Horror:  [71,69,58,83,62,77],
  Animation:[88,92,76,85,89,93],
};

const decadeAvgRating  = [6.9, 7.1, 7.3, 7.0, 7.2, 7.4];
const decadeMovieCount = [580, 940, 1320, 1870, 2650, 887];

const directors = ['Christopher Nolan','Steven Spielberg','Martin Scorsese','Quentin Tarantino','James Cameron','Denis Villeneuve'];
const directorRatings = [8.4, 7.9, 8.1, 8.3, 7.7, 8.2];
const directorMovies  = [11,  34,  25,  9,   7,   8];

const castNames    = ['Tom Hanks','Leonardo DiCaprio','Meryl Streep','Robert De Niro','Cate Blanchett','Brad Pitt'];
const castRatings  = [7.8, 8.1, 7.9, 8.0, 7.7, 7.6];
const castPopularity=[92,  96,  88,  90,  85,  91];

const correlationVars = ['Rating','Votes','Revenue','Budget','Runtime','Popularity'];
const correlationMatrix = [
  [1.00, 0.73, 0.45, 0.38, 0.21, 0.68],
  [0.73, 1.00, 0.61, 0.42, 0.17, 0.82],
  [0.45, 0.61, 1.00, 0.79, 0.25, 0.57],
  [0.38, 0.42, 0.79, 1.00, 0.19, 0.43],
  [0.21, 0.17, 0.25, 0.19, 1.00, 0.14],
  [0.68, 0.82, 0.57, 0.43, 0.14, 1.00],
];

const runtimeBins = ['<60','60-90','90-120','120-150','150-180','>180'];
const runtimeRatings = [5.8, 6.4, 7.1, 7.6, 7.9, 7.3];

/* ══════════════════════════════════════════
   SIDEBAR TOGGLE
══════════════════════════════════════════ */
document.getElementById('sidebarToggle').addEventListener('click', () => {
  const sb = document.getElementById('sidebar');
  const mc = document.getElementById('main-content');
  sb.classList.toggle('collapsed');
  mc.classList.toggle('expanded');
});

/* ══════════════════════════════════════════
   CLOCK
══════════════════════════════════════════ */
function updateClock() {
  const now = new Date();
  document.getElementById('timeDisplay').textContent =
    now.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
}
setInterval(updateClock, 1000);
updateClock();

/* ══════════════════════════════════════════
   NAV ACTIVE STATE
══════════════════════════════════════════ */
const sections = document.querySelectorAll('.section, .filters-bar');
const navLinks  = document.querySelectorAll('.nav-item');
window.addEventListener('scroll', () => {
  let cur = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('data-section') === cur || a.getAttribute('href') === '#'+cur);
  });
}, {passive:true});

/* ══════════════════════════════════════════
   COUNTER ANIMATION
══════════════════════════════════════════ */
function animateCounter(el, target, decimals=0, prefix='', suffix='') {
  let start = 0;
  const dur  = 1800;
  const step = (ts) => {
    if (!start) start = ts;
    const prog = Math.min((ts - start)/dur, 1);
    const ease = 1 - Math.pow(1-prog, 3);
    const val  = ease * target;
    el.textContent = prefix + val.toFixed(decimals) + suffix;
    if (prog < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

window.addEventListener('load', () => {
  animateCounter(document.getElementById('heroMovies'), 10247, 0, '', '+');
  animateCounter(document.getElementById('heroRating'), 7.34, 2, '', '★');
  animateCounter(document.getElementById('heroVotes'), 2.1, 1, '', 'B');
  document.getElementById('heroRevenue').textContent = '$487B';
});

/* ══════════════════════════════════════════
   CHART REGISTRY — store refs for updates
══════════════════════════════════════════ */
const CHARTS = {};

function registerChart(id, instance) {
  CHARTS[id] = instance;
  return instance;
}

/* ══════════════════════════════════════════
   FILTER ENGINE
══════════════════════════════════════════ */
function getFilters() {
  return {
    genre:   document.getElementById('filterGenre').value,
    year:    document.getElementById('filterYear').value,
    minRating: parseFloat(document.getElementById('filterRating').value) || 0,
    lang:    document.getElementById('filterLang').value,
    revenue: document.getElementById('filterRevenue').value,
  };
}

function applyRevFilter(movie, rev) {
  const r = movie.revenue;
  if(rev === 'blockbuster') return r >= 500000000;
  if(rev === 'hit')         return r >= 100000000 && r < 500000000;
  if(rev === 'moderate')    return r >= 10000000  && r < 100000000;
  if(rev === 'low')         return r < 10000000;
  return true;
}

function applyYearFilter(movie, yr) {
  const y = movie.year;
  if(yr === '2020s') return y >= 2020;
  if(yr === '2010s') return y >= 2010 && y < 2020;
  if(yr === '2000s') return y >= 2000 && y < 2010;
  if(yr === '1990s') return y >= 1990 && y < 2000;
  if(yr === '1980s') return y >= 1980 && y < 1990;
  return true;
}

function getFilteredMovies() {
  const f = getFilters();
  return MOVIES_DB.filter(m =>
    (f.genre === 'all' || m.genre === f.genre) &&
    applyYearFilter(m, f.year) &&
    m.rating >= f.minRating &&
    (f.lang  === 'all' || m.lang  === f.lang) &&
    applyRevFilter(m, f.revenue)
  );
}

/* ── show a "no data" state on a chart ── */
function setNoData(chart, message='No data for selected filters') {
  chart.data.labels = [message];
  chart.data.datasets.forEach(ds => { ds.data = [0]; });
  chart.update('active');
}

/* ── update toast ── */
function showFilterToast(count) {
  let toast = document.getElementById('filterToast');
  if(!toast) {
    toast = document.createElement('div');
    toast.id = 'filterToast';
    toast.style.cssText = `position:fixed;bottom:28px;right:28px;z-index:9999;
      background:rgba(17,24,39,0.97);border:1px solid rgba(229,9,20,0.4);
      color:#fff;padding:12px 20px;border-radius:12px;font-size:13px;font-weight:600;
      box-shadow:0 8px 32px rgba(0,0,0,0.4);display:flex;align-items:center;gap:10px;
      animation:fadeInUp 0.3s ease;transition:opacity 0.4s;`;
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span style="color:#E50914;font-size:18px">🎬</span> <span>${count} movies match your filters</span>`;
  toast.style.opacity = '1';
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { toast.style.opacity = '0'; }, 2800);
}

/* ── MAIN UPDATE FUNCTION ── */
function updateAllCharts() {
  const movies = getFilteredMovies();
  const f = getFilters();
  showFilterToast(movies.length);

  if(movies.length === 0) {
    Object.values(CHARTS).forEach(c => setNoData(c));
    updateKPIs(movies);
    return;
  }

  updateKPIs(movies);
  updateRatingHistogram(movies);
  updateTopRated(movies);
  updateBottomRated(movies);
  updateRatingTrendChart(movies, f);
  updateGenreCharts(movies);
  updateMostVoted(movies);
  updateScatter(movies);
  updateHighestGrossing(movies);
  updateMoviesByYear(movies, f);
  updateRatingOverTime(movies, f);
}

/* ── KPI UPDATE ── */
function updateKPIs(movies) {
  const total = movies.length;
  const avgR = total ? (movies.reduce((s,m)=>s+m.rating,0)/total).toFixed(2) : '0.00';
  const totalVotes = movies.reduce((s,m)=>s+m.votes,0);
  const totalRev   = movies.reduce((s,m)=>s+m.revenue,0);
  const best = total ? movies.reduce((a,b)=>a.rating>b.rating?a:b) : null;
  const genreCounts = {};
  movies.forEach(m=>{ genreCounts[m.genre]=(genreCounts[m.genre]||0)+1; });
  const topGenre = Object.keys(genreCounts).sort((a,b)=>genreCounts[b]-genreCounts[a])[0] || '—';

  document.getElementById('kpiMovies').textContent  = total.toLocaleString();
  document.getElementById('kpiRating').textContent  = avgR;
  document.getElementById('kpiVotes').textContent   = totalVotes >= 1e9 ? (totalVotes/1e9).toFixed(1)+'B' : (totalVotes/1e6).toFixed(1)+'M';
  document.getElementById('kpiHighest').textContent = best ? `${best.rating}/10` : '—';
  document.getElementById('kpiGenre').textContent   = topGenre;
  document.getElementById('kpiRevenue').textContent = '$'+(totalRev/1e9).toFixed(1)+'B';
}

/* ── RATING HISTOGRAM ── */
function updateRatingHistogram(movies) {
  const c = CHARTS['ratingHistogram']; if(!c) return;
  const bins = [0,0,0,0,0,0,0,0,0];
  movies.forEach(m => {
    const idx = Math.min(Math.floor(m.rating)-1, 8);
    if(idx>=0) bins[idx]++;
  });
  c.data.datasets[0].data = bins;
  c.update('active');
}

/* ── TOP RATED ── */
function updateTopRated(movies) {
  const c = CHARTS['topRated']; if(!c) return;
  const sorted = [...movies].sort((a,b)=>b.rating-a.rating).slice(0,10);
  c.data.labels = sorted.map(m=>m.title.length>22?m.title.slice(0,20)+'…':m.title);
  c.data.datasets[0].data = sorted.map(m=>m.rating);
  c.options.scales.x.min = sorted.length ? Math.max(0, Math.floor(sorted[sorted.length-1]?.rating||0)-1) : 0;
  c.update('active');
}

/* ── BOTTOM RATED ── */
function updateBottomRated(movies) {
  const c = CHARTS['bottomRated']; if(!c) return;
  const sorted = [...movies].sort((a,b)=>a.rating-b.rating).slice(0,10);
  c.data.labels = sorted.map(m=>m.title.length>22?m.title.slice(0,20)+'…':m.title);
  c.data.datasets[0].data = sorted.map(m=>m.rating);
  c.update('active');
}

/* ── RATING TREND (year-based avg) ── */
function updateRatingTrendChart(movies, f) {
  const c = CHARTS['ratingTrend']; if(!c) return;
  const yearMap = {};
  movies.forEach(m => { if(!yearMap[m.year]) yearMap[m.year]=[]; yearMap[m.year].push(m.rating); });
  const filteredYears = Object.keys(yearMap).sort();
  const avgs = filteredYears.map(y => +(yearMap[y].reduce((a,b)=>a+b,0)/yearMap[y].length).toFixed(2));
  c.data.labels = filteredYears;
  c.data.datasets[0].data = avgs;
  c.update('active');
}

/* ── GENRE CHARTS ── */
function updateGenreCharts(movies) {
  const genreCountMap = {}; const genreRatingMap = {};
  GENRES.forEach(g => { genreCountMap[g]=0; genreRatingMap[g]=[]; });
  movies.forEach(m => {
    if(genreCountMap[m.genre]!==undefined) {
      genreCountMap[m.genre]++;
      genreRatingMap[m.genre].push(m.rating);
    }
  });
  const counts  = GENRES.map(g=>genreCountMap[g]);
  const ratings = GENRES.map(g=> genreRatingMap[g].length ? +(genreRatingMap[g].reduce((a,b)=>a+b,0)/genreRatingMap[g].length).toFixed(2) : 0);

  const gc = CHARTS['genreCount']; if(gc){ gc.data.datasets[0].data=counts; gc.update('active'); }
  const gr = CHARTS['genreRating']; if(gr){
    gr.data.datasets[0].data=ratings;
    gr.data.datasets[0].backgroundColor=ratings.map(r=>r>=7.5?pa(GREEN,0.8):r>=7?pa(GOLD,0.75):pa(ORANGE,0.7));
    gr.data.datasets[0].borderColor=ratings.map(r=>r>=7.5?GREEN:r>=7?GOLD:ORANGE);
    gr.update('active');
  }
  const gd = CHARTS['genreDonut']; if(gd){ gd.data.datasets[0].data=counts; gd.update('active'); }
  const gp = CHARTS['genrePopularity']; if(gp){
    const popAdj = GENRES.map((g,i)=>{
      const base = genrePopScores[i];
      const adj  = Math.round(base * (genreCountMap[g]/Math.max(1,genreMovieCounts[i])));
      return Math.max(0, Math.min(100, adj));
    });
    gp.data.datasets[0].data=popAdj; gp.update('active');
  }
  const hd = CHARTS['heroDonut']; if(hd){ hd.data.datasets[0].data=counts; hd.update('active'); }
}

/* ── MOST VOTED ── */
function updateMostVoted(movies) {
  const c = CHARTS['mostVoted']; if(!c) return;
  const sorted = [...movies].sort((a,b)=>b.votes-a.votes).slice(0,10);
  c.data.labels = sorted.map(m=>m.title.length>20?m.title.slice(0,18)+'…':m.title);
  c.data.datasets[0].data = sorted.map(m=>m.votes/1000);
  c.update('active');
}

/* ── POPULARITY SCATTER ── */
function updateScatter(movies) {
  const c = CHARTS['popularityScatter']; if(!c) return;
  c.data.datasets[0].data = movies.map(m=>({ x:m.rating, y:Math.round(m.votes/5000) }));
  c.data.datasets[0].backgroundColor = movies.map(m=>m.rating>=8?pa(GREEN,0.7):m.rating>=6?pa(GOLD,0.65):pa(RED,0.6));
  c.update('active');
}

/* ── HIGHEST GROSSING ── */
function updateHighestGrossing(movies) {
  const c = CHARTS['highestGrossing']; if(!c) return;
  const sorted = [...movies].sort((a,b)=>b.revenue-a.revenue).slice(0,10);
  c.data.labels = sorted.map(m=>m.title.length>20?m.title.slice(0,18)+'…':m.title);
  c.data.datasets[0].data = sorted.map(m=>+(m.revenue/1e9).toFixed(3));
  c.update('active');
}

/* ── MOVIES BY YEAR ── */
function updateMoviesByYear(movies, f) {
  const c = CHARTS['moviesByYear']; if(!c) return;
  const yearMap = {};
  movies.forEach(m => { yearMap[m.year]=(yearMap[m.year]||0)+1; });
  const years = Object.keys(yearMap).sort();
  c.data.labels = years;
  c.data.datasets[0].data = years.map(y=>yearMap[y]);
  c.update('active');
}

/* ── RATING OVER TIME ── */
function updateRatingOverTime(movies) {
  const c = CHARTS['ratingOverTime']; if(!c) return;
  const yearMap = {};
  movies.forEach(m => { if(!yearMap[m.year]) yearMap[m.year]=[]; yearMap[m.year].push(m.rating); });
  const years = Object.keys(yearMap).sort();
  const avgs  = years.map(y => +(yearMap[y].reduce((a,b)=>a+b,0)/yearMap[y].length).toFixed(2));
  c.data.labels = years;
  c.data.datasets[0].data = avgs;
  c.update('active');
}

/* ── BIND ALL FILTER INPUTS ── */
document.getElementById('filterRating').addEventListener('input', function() {
  document.getElementById('ratingVal').textContent = this.value;
  updateAllCharts();
});
['filterGenre','filterYear','filterLang','filterRevenue'].forEach(id => {
  document.getElementById(id).addEventListener('change', updateAllCharts);
});
document.getElementById('resetFilters').addEventListener('click', () => {
  document.getElementById('filterGenre').value    = 'all';
  document.getElementById('filterYear').value     = 'all';
  document.getElementById('filterRating').value   = '0';
  document.getElementById('ratingVal').textContent = '0';
  document.getElementById('filterLang').value     = 'all';
  document.getElementById('filterRevenue').value  = 'all';
  updateAllCharts();
});

/* ══════════════════════════════════════════
   SPARKLINES
══════════════════════════════════════════ */
function sparkline(id, data, color) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  new Chart(ctx, {
    type:'line',
    data:{ labels: data.map((_,i)=>i),
      datasets:[{data, borderColor:color, borderWidth:2, pointRadius:0, fill:true,
        backgroundColor: pa(color, 0.15), tension:0.4}]},
    options:{responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}, tooltip:{enabled:false}},
      scales:{x:{display:false}, y:{display:false}}},
  });
}
sparkline('sparkline1',[80,95,105,115,128,142,150,162,175,180],RED);
sparkline('sparkline2',[6.8,6.9,7.0,7.1,7.15,7.2,7.25,7.3,7.32,7.34],GOLD);
sparkline('sparkline3',[1.1,1.3,1.5,1.6,1.7,1.8,1.9,1.95,2.05,2.1],PURPLE);
sparkline('sparkline4',[9.0,9.1,9.1,9.2,9.2,9.3,9.3,9.3,9.3,9.3],GREEN);
sparkline('sparkline5',[2100,2250,2400,2550,2650,2720,2780,2810,2830,2847],ORANGE);
sparkline('sparkline6',[280,310,340,370,400,420,450,465,478,487],CYAN);

/* ══════════════════════════════════════════
   HERO DONUT
══════════════════════════════════════════ */
registerChart('heroDonut', new Chart(document.getElementById('heroDonut'), {
  type:'doughnut',
  data:{
    labels: GENRES,
    datasets:[{
      data: genreMovieCounts,
      backgroundColor: PALETTE.map(c=>pa(c,0.85)),
      borderColor: PALETTE.map(c=>pa(c,0.3)),
      borderWidth:2,
      hoverOffset:8,
    }],
  },
  options:{
    responsive:true, maintainAspectRatio:false,
    cutout:'70%',
    plugins:{
      legend:{display:false},
      tooltip:{callbacks:{label:ctx=>`${ctx.label}: ${ctx.raw.toLocaleString()}`}},
    },
  },
}));

/* ══════════════════════════════════════════
   RATING HISTOGRAM
══════════════════════════════════════════ */
(function(){
  const ctx = document.getElementById('ratingHistogram');
  const grad = makeGrad(ctx.getContext('2d'), pa(RED,0.9), pa(PURPLE,0.5));
  registerChart('ratingHistogram', new Chart(ctx, {
    type:'bar',
    data:{
      labels: ratingHistBins,
      datasets:[{
        label:'Movie Count',
        data: ratingHistCounts,
        backgroundColor: ratingHistBins.map((_,i)=> PALETTE[i % PALETTE.length] + 'cc'),
        borderColor: ratingHistBins.map((_,i)=> PALETTE[i % PALETTE.length]),
        borderWidth:1, borderRadius:6, borderSkipped:false,
      }],
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.05)'}, ticks:{color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'}, ticks:{color:'#9CA3AF'}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   RATING TREND
══════════════════════════════════════════ */
(function(){
  const ctx = document.getElementById('ratingTrend');
  const g   = ctx.getContext('2d');
  const grad = g.createLinearGradient(0,0,0,250);
  grad.addColorStop(0, pa(GOLD,0.4));
  grad.addColorStop(1, pa(GOLD,0.01));
  registerChart('ratingTrend', new Chart(ctx, {
    type:'line',
    data:{
      labels: YEARS,
      datasets:[{
        label:'Avg Rating', data: ratingTrendData,
        borderColor:GOLD, borderWidth:2.5,
        backgroundColor:grad, fill:true,
        tension:0.4, pointRadius:3, pointBackgroundColor:GOLD,
        pointHoverRadius:6,
      }],
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.05)'}, ticks:{maxTicksLimit:8,color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'}, min:5.5, max:9, ticks:{color:'#9CA3AF'}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   TOP 10 HIGHEST RATED
══════════════════════════════════════════ */
(function(){
  const labels = topMovies.map(m=>m.title.length>22?m.title.slice(0,20)+'…':m.title);
  const ctx    = document.getElementById('topRated');
  registerChart('topRated', new Chart(ctx, {
    type:'bar',
    data:{
      labels,
      datasets:[{
        label:'Rating',
        data: topMovies.map(m=>m.rating),
        backgroundColor: topMovies.map((_,i)=>pa(GOLD, 0.7+i*0.03)),
        borderColor: GOLD, borderWidth:1,
        borderRadius:5, borderSkipped:false,
      }],
    },
    options:{
      indexAxis:'y', responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false},
        tooltip:{callbacks:{label:c=>`Rating: ${c.raw}`}}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.05)'}, min:8, max:10, ticks:{color:'#9CA3AF'}},
        y:{grid:{display:false}, ticks:{color:'#e5e7eb', font:{size:10}}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   BOTTOM 10 LOWEST RATED
══════════════════════════════════════════ */
(function(){
  const labels = bottomMovies.map(m=>m.title.length>22?m.title.slice(0,20)+'…':m.title);
  const ctx    = document.getElementById('bottomRated');
  registerChart('bottomRated', new Chart(ctx, {
    type:'bar',
    data:{
      labels,
      datasets:[{
        label:'Rating',
        data: bottomMovies.map(m=>m.rating),
        backgroundColor: bottomMovies.map(()=>pa(RED,0.65)),
        borderColor:RED, borderWidth:1,
        borderRadius:5, borderSkipped:false,
      }],
    },
    options:{
      indexAxis:'y', responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.05)'}, min:0, max:5, ticks:{color:'#9CA3AF'}},
        y:{grid:{display:false}, ticks:{color:'#e5e7eb', font:{size:10}}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   GENRE COUNT
══════════════════════════════════════════ */
(function(){
  const ctx = document.getElementById('genreCount');
  registerChart('genreCount', new Chart(ctx, {
    type:'bar',
    data:{
      labels: GENRES,
      datasets:[{
        label:'Movies',
        data: genreMovieCounts,
        backgroundColor: PALETTE.map(c=>pa(c,0.75)),
        borderColor: PALETTE, borderWidth:1,
        borderRadius:5, borderSkipped:false,
      }],
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{display:false}, ticks:{color:'#9CA3AF', maxRotation:45, font:{size:10}}},
        y:{grid:{color:'rgba(255,255,255,0.05)'}, ticks:{color:'#9CA3AF'}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   GENRE AVG RATING
══════════════════════════════════════════ */
(function(){
  const ctx = document.getElementById('genreRating');
  registerChart('genreRating', new Chart(ctx, {
    type:'bar',
    data:{
      labels: GENRES,
      datasets:[{
        label:'Avg Rating',
        data: genreAvgRatings,
        backgroundColor: genreAvgRatings.map(r=> r>=7.5?pa(GREEN,0.8):r>=7?pa(GOLD,0.75):pa(ORANGE,0.7)),
        borderColor: genreAvgRatings.map(r=> r>=7.5?GREEN:r>=7?GOLD:ORANGE),
        borderWidth:1, borderRadius:5, borderSkipped:false,
      }],
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{display:false}, ticks:{color:'#9CA3AF', maxRotation:45, font:{size:10}}},
        y:{grid:{color:'rgba(255,255,255,0.05)'}, min:5, max:9, ticks:{color:'#9CA3AF'}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   GENRE DONUT
══════════════════════════════════════════ */
(function(){
  const ctx = document.getElementById('genreDonut');
  registerChart('genreDonut', new Chart(ctx, {
    type:'doughnut',
    data:{
      labels: GENRES,
      datasets:[{
        data: genreMovieCounts,
        backgroundColor: PALETTE.map(c=>pa(c,0.85)),
        borderColor: PALETTE.map(c=>pa(c,0.2)),
        borderWidth:2, hoverOffset:10,
      }],
    },
    options:{
      responsive:true, maintainAspectRatio:false, cutout:'60%',
      plugins:{
        legend:{position:'right', labels:{color:'#9CA3AF', font:{size:10}}},
        tooltip:{callbacks:{label:c=>`${c.label}: ${((c.raw/genreMovieCounts.reduce((a,b)=>a+b,0))*100).toFixed(1)}%`}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   GENRE POPULARITY RADAR-STYLE BAR
══════════════════════════════════════════ */
(function(){
  const ctx = document.getElementById('genrePopularity');
  registerChart('genrePopularity', new Chart(ctx, {
    type:'bar',
    data:{
      labels: GENRES,
      datasets:[{
        label:'Popularity Score',
        data: genrePopScores,
        backgroundColor: PALETTE.map(c=>pa(c,0.7)),
        borderColor: PALETTE, borderWidth:1,
        borderRadius:8, borderSkipped:false,
      }],
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        x:{grid:{display:false}, ticks:{color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'}, min:60, max:100, ticks:{color:'#9CA3AF'}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   GENRE TREEMAP (Custom HTML)
══════════════════════════════════════════ */
(function(){
  const container = document.getElementById('genreTreemap');
  const total     = genreMovieCounts.reduce((a,b)=>a+b,0);
  GENRES.forEach((g,i) => {
    const cell = document.createElement('div');
    cell.className = 'treemap-cell';
    const pct = ((genreMovieCounts[i]/total)*100).toFixed(1);
    cell.style.background = pa(PALETTE[i], 0.75);
    cell.style.fontSize   = `${Math.max(10, 11 + genreMovieCounts[i]/800)}px`;
    cell.innerHTML = `<strong>${g}</strong><span>${pct}%</span>`;
    cell.title = `${g}: ${genreMovieCounts[i].toLocaleString()} movies (${pct}%)`;
    container.appendChild(cell);
  });
})();

/* ══════════════════════════════════════════
   MOST VOTED MOVIES
══════════════════════════════════════════ */
(function(){
  const ctx = document.getElementById('mostVoted');
  registerChart('mostVoted', new Chart(ctx, {
    type:'bar',
    data:{
      labels: mostVotedMovies.map(m=>m.title.length>20?m.title.slice(0,18)+'…':m.title),
      datasets:[{
        label:'Votes (Millions)',
        data: mostVotedMovies.map(m=>m.votes*1000),
        backgroundColor: mostVotedMovies.map((_,i)=>pa(PALETTE[i%PALETTE.length],0.75)),
        borderColor: mostVotedMovies.map((_,i)=>PALETTE[i%PALETTE.length]),
        borderWidth:1, borderRadius:5, borderSkipped:false,
      }],
    },
    options:{
      indexAxis:'y', responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`${(c.raw/1000).toFixed(1)}M votes`}}},
      scales:{
        x:{grid:{color:'rgba(255,255,255,0.05)'}, ticks:{color:'#9CA3AF'}},
        y:{grid:{display:false}, ticks:{color:'#e5e7eb', font:{size:10}}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   POPULARITY vs RATING SCATTER
══════════════════════════════════════════ */
(function(){
  const ctx = document.getElementById('popularityScatter');
  registerChart('popularityScatter', new Chart(ctx, {
    type:'scatter',
    data:{datasets:[{
      label:'Movies', data:scatterData,
      backgroundColor: scatterData.map(d=>d.x>=8?pa(GREEN,0.7):d.x>=6?pa(GOLD,0.65):pa(RED,0.6)),
      borderColor:'transparent', pointRadius:5, pointHoverRadius:8,
    }]},
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>`Rating: ${c.raw.x} | Pop: ${c.raw.y}`}}},
      scales:{
        x:{title:{display:true,text:'IMDb Rating',color:'#9CA3AF'},grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF'}},
        y:{title:{display:true,text:'Popularity Score',color:'#9CA3AF'},grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF'}},
      },
    },
  }));
})();

/* ══════════════════════════════════════════
   ENGAGEMENT RADAR
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('engagementRadar');
  const g3=['Drama','Action','Animation'], colors=[RED,CYAN,GREEN];
  new Chart(ctx,{
    type:'radar',
    data:{
      labels:engagementMetrics.labels,
      datasets:g3.map((g,i)=>({
        label:g, data:engagementMetrics[g],
        borderColor:colors[i], borderWidth:2, backgroundColor:pa(colors[i],0.12),
        pointBackgroundColor:colors[i], pointRadius:4, pointHoverRadius:6,
      })),
    },
    options:{responsive:true,maintainAspectRatio:false,
      plugins:{legend:{labels:{color:'#9CA3AF'}}},
      scales:{r:{grid:{color:'rgba(255,255,255,0.07)'},angleLines:{color:'rgba(255,255,255,0.07)'},
        ticks:{display:false,backdropColor:'transparent'},pointLabels:{color:'#9CA3AF',font:{size:11}},min:40,max:100}},
    },
  });
})();

/* ══════════════════════════════════════════
   TRENDING MOVIES
══════════════════════════════════════════ */
(function(){
  const movies=['Top Gun: Maverick','Oppenheimer','Barbie','Dune: Part Two','Poor Things','Past Lives','Zone of Interest','Saltburn'];
  const scores=[88,94,79,91,83,87,85,76];
  const ctx=document.getElementById('trendingMovies');
  new Chart(ctx,{
    type:'bar',
    data:{labels:movies.map(m=>m.length>16?m.slice(0,14)+'…':m),
      datasets:[{label:'Trend Score',data:scores,
        backgroundColor:scores.map(s=>s>=90?pa(GREEN,0.8):s>=80?pa(GOLD,0.75):pa(PURPLE,0.7)),
        borderColor:scores.map(s=>s>=90?GREEN:s>=80?GOLD:PURPLE),
        borderWidth:1,borderRadius:6,borderSkipped:false}]},
    options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
      scales:{x:{grid:{color:'rgba(255,255,255,0.05)'},min:60,max:100,ticks:{color:'#9CA3AF'}},
        y:{grid:{display:false},ticks:{color:'#e5e7eb',font:{size:10}}}}},
  });
})();

/* ══════════════════════════════════════════
   REVENUE vs RATING SCATTER
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('revenueRating');
  const data=Array.from({length:60},()=>({x:+(3+Math.random()*7).toFixed(1),y:+(10+Math.pow(Math.random(),1.5)*2500).toFixed(0)}));
  new Chart(ctx,{type:'scatter',
    data:{datasets:[{label:'Movies',data,
      backgroundColor:data.map(d=>d.x>=7?pa(GREEN,0.7):d.x>=5?pa(GOLD,0.65):pa(RED,0.6)),
      pointRadius:5,pointHoverRadius:8,borderColor:'transparent'}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},
      tooltip:{callbacks:{label:c=>`Rating:${c.raw.x} | Rev:$${c.raw.y}M`}}},
      scales:{x:{title:{display:true,text:'Rating',color:'#9CA3AF'},grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF'}},
        y:{title:{display:true,text:'Revenue ($M)',color:'#9CA3AF'},grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF'}}}},
  });
})();

/* ══════════════════════════════════════════
   BUDGET vs REVENUE
══════════════════════════════════════════ */
(function(){
  const labels=highestGrossing.map(m=>m.title.length>14?m.title.slice(0,12)+'…':m.title);
  const ctx=document.getElementById('budgetRevenue');
  new Chart(ctx,{type:'bar',
    data:{labels,datasets:[
      {label:'Budget ($M)',data:budgets,backgroundColor:pa(PURPLE,0.7),borderColor:PURPLE,borderWidth:1,borderRadius:4},
      {label:'Revenue ($M)',data:revenues.map(v=>v*1000),backgroundColor:pa(GREEN,0.7),borderColor:GREEN,borderWidth:1,borderRadius:4},
    ]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#9CA3AF'}}},
      scales:{x:{grid:{display:false},ticks:{color:'#9CA3AF',maxRotation:45,font:{size:9}}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF'}}}},
  });
})();

/* ══════════════════════════════════════════
   HIGHEST GROSSING
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('highestGrossing');
  registerChart('highestGrossing', new Chart(ctx,{type:'bar',
    data:{labels:highestGrossing.map(m=>m.title.length>20?m.title.slice(0,18)+'…':m.title),
      datasets:[{label:'Revenue ($B)',data:highestGrossing.map(m=>m.revenue),
        backgroundColor:highestGrossing.map((_,i)=>PALETTE[i%PALETTE.length]+'cc'),
        borderColor:highestGrossing.map((_,i)=>PALETTE[i%PALETTE.length]),
        borderWidth:1,borderRadius:6,borderSkipped:false}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},
      tooltip:{callbacks:{label:c=>`$${c.raw}B`}}},
      scales:{x:{grid:{display:false},ticks:{color:'#9CA3AF',maxRotation:45,font:{size:9}}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF',callback:v=>`$${v}B`}}}},
  }));
})();

/* ══════════════════════════════════════════
   ROI CHART
══════════════════════════════════════════ */
(function(){
  const roiData=revenues.map((r,i)=>+(((r*1000-budgets[i])/budgets[i])*100).toFixed(1));
  const ctx=document.getElementById('roiChart');
  new Chart(ctx,{type:'bar',
    data:{labels:highestGrossing.map(m=>m.title.length>14?m.title.slice(0,12)+'…':m.title),
      datasets:[{label:'ROI (%)',data:roiData,
        backgroundColor:roiData.map(v=>v>=500?pa(GREEN,0.8):v>=200?pa(GOLD,0.75):pa(ORANGE,0.7)),
        borderColor:roiData.map(v=>v>=500?GREEN:v>=200?GOLD:ORANGE),
        borderWidth:1,borderRadius:5,borderSkipped:false}]},
    options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},
      tooltip:{callbacks:{label:c=>`ROI: ${c.raw}%`}}},
      scales:{x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF',callback:v=>`${v}%`}},
        y:{grid:{display:false},ticks:{color:'#e5e7eb',font:{size:9}}}}},
  });
})();

/* ══════════════════════════════════════════
   MOVIES BY YEAR
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('moviesByYear');
  const g=ctx.getContext('2d');
  const grad=g.createLinearGradient(0,0,0,250);
  grad.addColorStop(0,pa(PURPLE,0.55));grad.addColorStop(1,pa(PURPLE,0.03));
  registerChart('moviesByYear', new Chart(ctx,{type:'bar',
    data:{labels:YEARS,datasets:[{label:'Movies Released',data:moviesByYear,
      backgroundColor:grad,borderColor:PURPLE,borderWidth:1,borderRadius:4,borderSkipped:false}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
      scales:{x:{grid:{display:false},ticks:{color:'#9CA3AF',maxTicksLimit:10}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF'}}}},
  }));
})();

/* ══════════════════════════════════════════
   RATING OVER TIME
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('ratingOverTime');
  const g=ctx.getContext('2d');
  const grad=g.createLinearGradient(0,0,0,250);
  grad.addColorStop(0,pa(CYAN,0.4));grad.addColorStop(1,pa(CYAN,0.01));
  registerChart('ratingOverTime', new Chart(ctx,{type:'line',
    data:{labels:YEARS,datasets:[{label:'Avg Rating',data:ratingOverTime,
      borderColor:CYAN,borderWidth:2.5,backgroundColor:grad,fill:true,
      tension:0.45,pointRadius:3,pointBackgroundColor:CYAN,pointHoverRadius:6}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
      scales:{x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{maxTicksLimit:8,color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},min:6,max:9,ticks:{color:'#9CA3AF'}}}},
  }));
})();

/* ══════════════════════════════════════════
   GENRE EVOLUTION (Stacked Area)
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('genreEvolution');
  const decYrs=[1990,1995,2000,2005,2010,2015,2020,2024];
  const base=[[80,110,150,200,280,320,360,290],[50,70,100,140,190,230,270,240],
    [40,60,80,110,160,200,240,210],[30,45,60,90,140,180,220,200]];
  new Chart(ctx,{type:'line',
    data:{labels:decYrs,datasets:GENRES.slice(0,4).map((g,i)=>({
      label:g,data:base[i],borderColor:PALETTE[i],borderWidth:2,
      backgroundColor:pa(PALETTE[i],0.15),fill:true,tension:0.4,
      pointRadius:3,pointBackgroundColor:PALETTE[i]}))},
    options:{responsive:true,maintainAspectRatio:false,
      plugins:{legend:{labels:{color:'#9CA3AF',font:{size:10}}}},
      scales:{x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#9CA3AF'}}}},
  });
})();

/* ══════════════════════════════════════════
   DECADE-WISE PERFORMANCE
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('decadePerf');
  new Chart(ctx,{type:'bar',
    data:{labels:DECADES,datasets:[
      {label:'Avg Rating',data:decadeAvgRating,backgroundColor:PALETTE.map(c=>pa(c,0.75)),
       borderColor:PALETTE,borderWidth:1,borderRadius:6,borderSkipped:false,yAxisID:'y'},
      {label:'Movie Count',data:decadeMovieCount,type:'line',borderColor:GOLD,borderWidth:2.5,
       backgroundColor:pa(GOLD,0.1),fill:true,tension:0.4,pointRadius:4,pointBackgroundColor:GOLD,yAxisID:'y1'},
    ]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#9CA3AF'}}},
      scales:{x:{grid:{display:false},ticks:{color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},min:6,max:8,ticks:{color:'#9CA3AF'},position:'left'},
        y1:{grid:{display:false},ticks:{color:GOLD},position:'right'}}},
  });
})();

/* ══════════════════════════════════════════
   CORRELATION HEATMAP
══════════════════════════════════════════ */
(function(){
  const container=document.getElementById('correlationHeatmap');
  const colLabels=document.createElement('div');
  colLabels.className='heatmap-col-labels';
  correlationVars.forEach(v=>{const lbl=document.createElement('div');lbl.className='heatmap-col-label';lbl.textContent=v.slice(0,4);colLabels.appendChild(lbl);});
  container.appendChild(colLabels);
  const grid=document.createElement('div');grid.className='heatmap-grid';
  correlationVars.forEach((row,ri)=>{
    const rowEl=document.createElement('div');rowEl.className='heatmap-row';
    const lbl=document.createElement('div');lbl.className='heatmap-label';lbl.textContent=row;rowEl.appendChild(lbl);
    correlationVars.forEach((_,ci)=>{
      const val=correlationMatrix[ri][ci];
      const cell=document.createElement('div');cell.className='heatmap-cell';
      const abs=Math.abs(val);
      let r,g,b;
      if(val>=0){r=Math.round(229*abs);g=Math.round(230*(1-abs));b=Math.round(118*(1-abs));}
      else{r=Math.round(108*abs);g=Math.round(99*abs);b=Math.round(255*abs);}
      cell.style.background=`rgba(${r},${g},${b},0.85)`;
      cell.style.color=abs>0.5?'#fff':'rgba(255,255,255,0.6)';
      cell.textContent=val.toFixed(2);
      cell.title=`${row} vs ${correlationVars[ci]}: ${val.toFixed(2)}`;
      rowEl.appendChild(cell);
    });
    grid.appendChild(rowEl);
  });
  container.appendChild(grid);
})();

/* ══════════════════════════════════════════
   RUNTIME vs RATING
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('runtimeRating');
  new Chart(ctx,{type:'bar',
    data:{labels:runtimeBins,datasets:[{label:'Avg Rating',data:runtimeRatings,
      backgroundColor:runtimeRatings.map(r=>r>=7.5?pa(GREEN,0.8):r>=7?pa(GOLD,0.75):pa(ORANGE,0.7)),
      borderColor:runtimeRatings.map(r=>r>=7.5?GREEN:r>=7?GOLD:ORANGE),
      borderWidth:1,borderRadius:6,borderSkipped:false}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},
      tooltip:{callbacks:{label:c=>`Avg Rating: ${c.raw}`}}},
      scales:{x:{title:{display:true,text:'Runtime (min)',color:'#9CA3AF'},grid:{display:false},ticks:{color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},min:4.5,max:9,ticks:{color:'#9CA3AF'}}}},
  });
})();

/* ══════════════════════════════════════════
   DIRECTOR IMPACT
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('directorImpact');
  new Chart(ctx,{type:'bar',
    data:{labels:directors.map(d=>d.split(' ').slice(-1)[0]),datasets:[
      {label:'Avg Rating',data:directorRatings,backgroundColor:PALETTE.map(c=>pa(c,0.7)),
       borderColor:PALETTE,borderWidth:1,borderRadius:5,borderSkipped:false,yAxisID:'y'},
      {label:'Movies',data:directorMovies,type:'line',borderColor:GOLD,borderWidth:2,
       backgroundColor:pa(GOLD,0.1),fill:false,tension:0.4,pointRadius:5,pointBackgroundColor:GOLD,yAxisID:'y1'},
    ]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#9CA3AF',font:{size:10}}}},
      scales:{x:{grid:{display:false},ticks:{color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},min:7,max:9,ticks:{color:'#9CA3AF'},position:'left'},
        y1:{grid:{display:false},ticks:{color:GOLD},position:'right'}}},
  });
})();

/* ══════════════════════════════════════════
   CAST POPULARITY
══════════════════════════════════════════ */
(function(){
  const ctx=document.getElementById('castPopularity');
  new Chart(ctx,{type:'bar',
    data:{labels:castNames.map(n=>n.split(' ').slice(-1)[0]),datasets:[
      {label:'Popularity',data:castPopularity,backgroundColor:PALETTE.map(c=>pa(c,0.7)),
       borderColor:PALETTE,borderWidth:1,borderRadius:5,borderSkipped:false,yAxisID:'y'},
      {label:'Avg Rating',data:castRatings,type:'line',borderColor:PINK,borderWidth:2.5,
       backgroundColor:pa(PINK,0.08),fill:false,tension:0.4,pointRadius:5,pointBackgroundColor:PINK,yAxisID:'y1'},
    ]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#9CA3AF',font:{size:10}}}},
      scales:{x:{grid:{display:false},ticks:{color:'#9CA3AF'}},
        y:{grid:{color:'rgba(255,255,255,0.05)'},min:80,max:100,ticks:{color:'#9CA3AF'},position:'left'},
        y1:{grid:{display:false},min:7,max:9,ticks:{color:PINK},position:'right'}}},
  });
})();

/* ══════════════════════════════════════════
   AI INSIGHTS
══════════════════════════════════════════ */
const aiData={
  findings:[
    'Drama leads with 2,847 titles — highest genre saturation in the dataset.',
    'Movies rated 7–8 form the largest cluster (2,541 films — 24.8% of all titles).',
    'Votes and Popularity show a strong positive correlation (r = 0.82).',
    'Revenue and Budget exhibit high correlation (r = 0.79), indicating ROI scaling.',
    'Animation genre achieves the highest fan engagement score (93/100).',
  ],
  preferences:[
    'Audiences prefer movies with 90–150 min runtime — optimal engagement window.',
    'Drama and Sci-Fi genres achieve the highest critic-to-fan score alignment.',
    'Social sharing peaks for Action blockbusters with $200M+ production budgets.',
    'International co-productions show 18% higher average ratings than solo productions.',
    'Movies with ensemble casts score 0.4 pts higher on average than solo leads.',
  ],
  recommendations:[
    'Invest in Drama-Thriller hybrids — highest combined rating & engagement metrics.',
    'Animation is underrepresented relative to its audience satisfaction score.',
    'Sci-Fi films released Q4 (Oct–Dec) generate 23% higher opening weekend revenue.',
    'Documentary revival: 7.6 avg rating with lowest production cost per title.',
    'Horror genre shows highest ROI efficiency — low budget, high viral potential.',
  ],
  trends:[
    'Streaming-first releases have grown 340% since 2019, reshaping theatrical windows.',
    'South Korean and Japanese cinema saw 67% global viewership increase post-2020.',
    'Female-directed films averaged 0.3 pts higher ratings in 2020–2024 period.',
    'Franchise films dominate top grossers but show declining per-sequel ratings.',
    'IMAX & premium formats now contribute 28% of total blockbuster revenue.',
  ],
  strategic:[
    'Focus on mid-budget ($50M–$150M) originals — highest ROI with lower risk exposure.',
    'Genre-blending (Horror-Comedy, Sci-Fi-Romance) delivers 15% higher long-tail engagement.',
    'Data-driven casting: Lead actors with 90+ popularity scores boost opening weekend +$30M on avg.',
    'Optimal release window: Summer blockbusters peak in July; awards contenders peak in November.',
    'Leverage director brand equity: Nolan, Villeneuve films achieve 3.2× industry pre-sale average.',
    'International market expansion (India, SE Asia) shows fastest CAGR at 22% — prioritize local content.',
  ],
};

function populateAIList(id,items){
  const el=document.getElementById(id);
  if(!el)return;
  items.forEach((item,i)=>{
    const li=document.createElement('li');
    li.textContent=item;
    li.style.animationDelay=`${i*0.12}s`;
    li.style.animation='fadeInUp 0.4s ease both';
    el.appendChild(li);
  });
}
populateAIList('aiFindings',aiData.findings);
populateAIList('aiPreferences',aiData.preferences);
populateAIList('aiRecommendations',aiData.recommendations);
populateAIList('aiTrends',aiData.trends);
populateAIList('aiStrategic',aiData.strategic);

console.log('%c🎬 CineMetrics Dashboard Loaded','color:#E50914;font-size:16px;font-weight:bold;');
