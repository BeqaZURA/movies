const API_KEY = 'edcd4c6f';
const API_BASE_URL = 'https://www.omdbapi.com/';

const burger = document.getElementById('burger');
const navMenu = document.querySelector('.nav-menu');
const header = document.getElementById('header');
const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const moviesGrid = document.getElementById('moviesGrid');
const movieDetailsSection = document.getElementById('movieDetails');
const backBtn = document.getElementById('backBtn');

burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        burger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
});

async function searchMovies(query) {
    try {
        showLoading(searchResults);
        const response = await fetch(`${API_BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}`);
        const data = await response.json();
        
        if (data.Response === 'True') {
            displayMovies(data.Search, searchResults);
        } else {
            searchResults.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--gray-text); grid-column: 1/-1;">
                    <p>ფილმი ვერ მოიძებნა. სცადეთ სხვა სახელით.</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error fetching movies:', error);
        searchResults.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--primary-color); grid-column: 1/-1;">
                <p>შეცდომა მოხდა. გთხოვთ სცადოთ თავიდან.</p>
            </div>
        `;
    }
}

async function getMovieDetails(imdbID) {
    try {
        const response = await fetch(`${API_BASE_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`);
        const data = await response.json();
        
        if (data.Response === 'True') {
            displayMovieDetails(data);
        } else {
            console.error('Movie not found');
        }
    } catch (error) {
        console.error('Error fetching movie details:', error);
    }
}

async function loadTrendingMovies() {
    const trendingMovies = [
        'tt0111161',
        'tt0068646',
        'tt0468569',
        'tt0167260',
        'tt0110912',
        'tt0120737',
        'tt0109830',
        'tt0137523',
        'tt1375666',
        'tt0133093'
    ];
    
    try {
        showLoading(moviesGrid);
        
        const moviePromises = trendingMovies.map(id => 
            fetch(`${API_BASE_URL}?apikey=${API_KEY}&i=${id}`).then(res => res.json())
        );
        
        const movies = await Promise.all(moviePromises);
        const validMovies = movies.filter(movie => movie.Response === 'True');
        
        displayMovies(validMovies, moviesGrid);
    } catch (error) {
        console.error('Error loading trending movies:', error);
        moviesGrid.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--primary-color);">
                <p>შეცდომა ფილმების ჩატვირთვისას.</p>
            </div>
        `;
    }
}

function displayMovies(movies, container) {
    container.innerHTML = '';
    
    movies.forEach(movie => {
        const movieCard = document.createElement('div');
        movieCard.className = 'movie-card';
        movieCard.onclick = () => getMovieDetails(movie.imdbID);
        
        const posterUrl = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster';
        
        movieCard.innerHTML = `
            ${movie.imdbRating ? `<div class="movie-rating">⭐ ${movie.imdbRating}</div>` : ''}
            <img src="${posterUrl}" alt="${movie.Title}" class="movie-poster" loading="lazy">
            <div class="movie-info">
                <h3 class="movie-title">${movie.Title}</h3>
                <p class="movie-year">${movie.Year}</p>
            </div>
        `;
        
        container.appendChild(movieCard);
    });
}

function displayMovieDetails(movie) {
    document.getElementById('detailsPoster').src = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/400x600?text=No+Poster';
    document.getElementById('detailsTitle').textContent = movie.Title;
    document.getElementById('detailsYear').textContent = movie.Year;
    document.getElementById('detailsRated').textContent = movie.Rated;
    document.getElementById('detailsRuntime').textContent = movie.Runtime;
    document.getElementById('detailsRating').textContent = movie.imdbRating !== 'N/A' ? `⭐ ${movie.imdbRating}/10 (${movie.imdbVotes} votes)` : 'No rating';
    document.getElementById('detailsPlot').textContent = movie.Plot;
    document.getElementById('detailsDirector').textContent = movie.Director;
    document.getElementById('detailsActors').textContent = movie.Actors;
    document.getElementById('detailsGenre').textContent = movie.Genre;
    
    document.querySelector('.hero').style.display = 'none';
    document.querySelector('.search-section').style.display = 'none';
    document.querySelector('.trending-section').style.display = 'none';
    document.querySelector('.about-section').style.display = 'none';
    movieDetailsSection.style.display = 'block';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showLoading(container) {
    container.innerHTML = '<div class="loading-spinner"></div>';
}

searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
        searchMovies(query);
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
            searchMovies(query);
        }
    }
});

backBtn.addEventListener('click', () => {
    movieDetailsSection.style.display = 'none';
    document.querySelector('.hero').style.display = 'flex';
    document.querySelector('.search-section').style.display = 'block';
    document.querySelector('.trending-section').style.display = 'block';
    document.querySelector('.about-section').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

document.querySelector('.btn-primary').addEventListener('click', () => {
    document.getElementById('search').scrollIntoView({ behavior: 'smooth' });
});

document.addEventListener('DOMContentLoaded', () => {
    loadTrendingMovies();
    
    const heroTitle = document.querySelector('.hero-title');
    const heroDescription = document.querySelector('.hero-description');
    
    setTimeout(() => {
        heroTitle.style.opacity = '1';
        heroDescription.style.opacity = '1';
    }, 100);
});

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

const observeCards = () => {
    document.querySelectorAll('.movie-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(card);
    });
};

const originalDisplayMovies = displayMovies;
displayMovies = function(movies, container) {
    originalDisplayMovies(movies, container);
    setTimeout(observeCards, 100);
};
