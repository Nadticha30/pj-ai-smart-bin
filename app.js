// Mobile Navigation Toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');

if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = navToggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-times');
        }
    });

    // Close menu when link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const icon = navToggle.querySelector('i');
            if (icon) {
                icon.classList.add('fa-bars');
                icon.classList.remove('fa-times');
            }
        });
    });
}

// Development Workflow Tabs Switcher
const tabBtns = document.querySelectorAll('.tab-btn');
const workflowContents = document.querySelectorAll('.workflow-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class and reset inline display styles
        tabBtns.forEach(b => b.classList.remove('active'));
        workflowContents.forEach(c => {
            c.classList.remove('active');
            c.style.display = ''; // Reset inline style so stylesheet applies
        });
        
        // Add active class to current button
        btn.classList.add('active');
        
        // Show corresponding content
        const targetId = btn.getAttribute('data-tab');
        const targetContent = document.getElementById(targetId);
        if (targetContent) {
            targetContent.classList.add('active');
        }
    });
});

// Lightbox for image zooming
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');

document.querySelectorAll('.wf-img-wrapper img').forEach(img => {
    img.addEventListener('click', () => {
        if (lightbox && lightboxImg) {
            lightboxImg.src = img.src;
            lightbox.style.display = 'flex';
        }
    });
});

if (lightboxClose) {
    lightboxClose.addEventListener('click', () => {
        if (lightbox) lightbox.style.display = 'none';
    });
}

if (lightbox) {
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.style.display = 'none';
        }
    });
}


