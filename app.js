// Via Francigena Cycling Trip PWA - Main App JavaScript

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Via Francigena PWA Loading...');
    initializeApp();
});

function initializeApp() {
    setupNavigation();
    setupRouteButtons();
    setupInstallBanner();
    loadSavedRoutes();
    registerServiceWorker();
    console.log('Via Francigena PWA Ready!');
}

// Navigation System
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    console.log('Setting up navigation - found', navButtons.length, 'buttons');
    
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');
            showSection(sectionId);
        });
    });
}

function showSection(sectionId) {
    console.log('Showing section:', sectionId);
    
    // Hide all sections
    const sections = ['overview', 'itinerary', 'packing', 'tips'];
    sections.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.classList.add('hidden');
        }
    });
    
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.remove('hidden');
        console.log('Section', sectionId, 'is now visible');
    } else {
        console.error('Section', sectionId, 'not found');
    }
    
    // Add active class to corresponding nav button
    const activeButton = document.querySelector(`[data-section="${sectionId}"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

// Route Management System
function setupRouteButtons() {
    const routeButtons = document.querySelectorAll('.add-route');
    console.log('Setting up route buttons - found', routeButtons.length, 'buttons');
    
    routeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const dayId = this.getAttribute('data-day');
            const routeType = this.getAttribute('data-type');
            addRoute(dayId, routeType, this);
        });
    });
}

function addRoute(dayId, routeType, buttonElement) {
    const routeTypeDisplay = routeType.toUpperCase();
    const url = prompt(`Enter ${routeTypeDisplay} URL for ${dayId}:`);
    
    if (url && url.trim()) {
        console.log('Adding route:', dayId, routeType, url);
        
        // Create new route link
        const routeLink = document.createElement('a');
        routeLink.href = url.trim();
        routeLink.className = 'route-link';
        routeLink.target = '_blank';
        routeLink.innerHTML = `📍 ${routeTypeDisplay} Route`;
        
        // Insert before the button
        buttonElement.parentNode.insertBefore(routeLink, buttonElement);
        
        // Store in localStorage
        saveRoute(dayId, routeType, url.trim());
        
        // Show success feedback
        showNotification(`${routeTypeDisplay} route added for ${dayId}!`);
    }
}

function saveRoute(dayId, routeType, url) {
    try {
        const routes = JSON.parse(localStorage.getItem('viaFrancigenaRoutes') || '{}');
        routes[dayId + '-' + routeType] = url;
        localStorage.setItem('viaFrancigenaRoutes', JSON.stringify(routes));
        console.log('Route saved to localStorage');
    } catch (error) {
        console.error('Error saving route:', error);
    }
}

function loadSavedRoutes() {
    try {
        const routes = JSON.parse(localStorage.getItem('viaFrancigenaRoutes') || '{}');
        const routeCount = Object.keys(routes).length;
        console.log('Loading', routeCount, 'saved routes');
        
        Object.keys(routes).forEach(routeKey => {
            const [dayId, routeType] = routeKey.split('-');
            const url = routes[routeKey];
            
            // Find the corresponding add button
            const button = document.querySelector(`[data-day="${dayId}"][data-type="${routeType}"]`);
            
            if (button && url) {
                // Create route link
                const routeLink = document.createElement('a');
                routeLink.href = url;
                routeLink.className = 'route-link';
                routeLink.target = '_blank';
                routeLink.innerHTML = `📍 ${routeType.toUpperCase()} Route`;
                
                // Insert before the button
                button.parentNode.insertBefore(routeLink, button);
            }
        });
        
        if (routeCount > 0) {
            console.log('Successfully loaded', routeCount, 'saved routes');
        }
    } catch (error) {
        console.error('Error loading saved routes:', error);
    }
}

// PWA Installation
let deferredPrompt;

function setupInstallBanner() {
    const installBanner = document.getElementById('installBanner');
    const installBtn = document.getElementById('installBtn');
    const closeBanner = document.getElementById('closeBanner');
    
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
        console.log('App is already installed');
        return;
    }
    
    // Listen for install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
        console.log('Install prompt available');
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install banner
        installBanner.classList.add('show');
    });
    
    // Install button click
    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log('Install prompt result:', outcome);
            
            if (outcome === 'accepted') {
                showNotification('App installed successfully! 🎉');
            }
            
            deferredPrompt = null;
            installBanner.classList.remove('show');
        }
    });
    
    // Close banner button
    closeBanner.addEventListener('click', () => {
        installBanner.classList.remove('show');
    });
    
    // Listen for successful installation
    window.addEventListener('appinstalled', () => {
        console.log('PWA was installed');
        showNotification('Via Francigena app installed! 🚴‍♂️');
        installBanner.classList.remove('show');
    });
}

// Service Worker Registration
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then((registration) => {
                console.log('Service Worker registered successfully:', registration.scope);
            })
            .catch((error) => {
                console.log('Service Worker registration failed:', error);
            });
    } else {
        console.log('Service Worker not supported');
    }
}

// Utility Functions
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 1001;
        font-weight: 500;
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Debug function for testing
function debugApp() {
    console.log('=== Via Francigena PWA Debug Info ===');
    
    // Check sections
    const sections = ['overview', 'itinerary', 'packing', 'tips'];
    sections.forEach(id => {
        const element = document.getElementById(id);
        console.log(`Section ${id}:`, element ? 'Found' : 'Missing');
    });
    
    // Check day cards
    const dayCards = document.querySelectorAll('.day-card');
    console.log('Day cards found:', dayCards.length);
    
    dayCards.forEach((card, index) => {
        const title = card.querySelector('.day-title');
        console.log(`Day ${index + 1}:`, title ? title.textContent : 'No title');
    });
    
    // Check routes
    const routes = JSON.parse(localStorage.getItem('viaFrancigenaRoutes') || '{}');
    console.log('Saved routes:', Object.keys(routes).length);
    
    // Check PWA features
    console.log('Service Worker supported:', 'serviceWorker' in navigator);
    console.log('Install prompt available:', !!deferredPrompt);
    console.log('Standalone mode:', window.matchMedia('(display-mode: standalone)').matches);
    
    console.log('=== End Debug Info ===');
}

// Make debug function available globally
window.debugApp = debugApp;

// Auto-run debug in development
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    setTimeout(debugApp, 2000);
}