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

// Web Audio API Beep Generator for AI Detection alerts
function playBeep(type = 'success') {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        if (type === 'warning') {
            // Play a warning alarm (two rapid beeps)
            const playTone = (time, freq) => {
                const osc = audioCtx.createOscillator();
                const gainNode = audioCtx.createGain();
                
                osc.connect(gainNode);
                gainNode.connect(audioCtx.destination);
                
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(660, time); // A5 note
                
                gainNode.gain.setValueAtTime(0, time);
                gainNode.gain.linearRampToValueAtTime(0.12, time + 0.02);
                gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
                
                osc.start(time);
                osc.stop(time + 0.25);
            };
            
            playTone(audioCtx.currentTime, 660);
            playTone(audioCtx.currentTime + 0.2, 660);
        } else if (type === 'success') {
            // High pitch positive confirmation beep
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
            
            gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.2);
        }
    } catch (e) {
        console.warn('Audio Context not allowed or supported yet.', e);
    }
}

// Interactive AI Vision Simulator
const demoButtons = document.querySelectorAll('.demo-btn');
const demoImage = document.getElementById('demo-image');
const demoScanLine = document.getElementById('demo-scan-line');
const demoOverlay = document.getElementById('demo-overlay');
const logFilename = document.getElementById('log-filename');
const logResults = document.getElementById('log-results');

const demoData = {
    'combined-all': {
        img: '7.jpg',
        filename: 'combined_dataset_test_07.jpg',
        status: 'warning',
        consoleMsg: 'DETECTED: Cap (98.5%) | Label (96.2%) | Water (93.1%) -> [REJECT] Liquid Present',
        boxes: [
            { class: 'cap', label: 'Cap 98%', top: '15%', left: '42%', width: '18%', height: '10%' },
            { class: 'label', label: 'Label 96%', top: '35%', left: '30%', width: '42%', height: '25%' },
            { class: 'water', label: 'Water 93%', top: '65%', left: '26%', width: '49%', height: '22%' }
        ]
    },
    'combined-water': {
        img: '8.jpg',
        filename: 'combined_dataset_test_08.jpg',
        status: 'warning',
        consoleMsg: 'DETECTED: Cap (97.1%) | Label (95.8%) | Water (94.5%) -> [REJECT] Liquid Present',
        boxes: [
            { class: 'cap', label: 'Cap 97%', top: '12%', left: '41%', width: '19%', height: '11%' },
            { class: 'label', label: 'Label 95%', top: '38%', left: '32%', width: '40%', height: '22%' },
            { class: 'water', label: 'Water 94%', top: '68%', left: '28%', width: '46%', height: '20%' }
        ]
    },
    'phase1-raw': {
        img: '1.png',
        filename: 'phase1_dataset_collection_01.png',
        status: 'success',
        consoleMsg: 'NO MODEL APPLIED: Raw dataset image. Visual validation for lightings/reflection.',
        boxes: []
    },
    'phase2-labeling': {
        img: '3.png',
        filename: 'phase2_roboflow_label_03.png',
        status: 'success',
        consoleMsg: 'ROBOFLOW WORKSPACE: Hand-labeled bounding boxes for training dataset.',
        boxes: []
    }
};

let currentDemoKey = 'combined-all';
let isScanning = false;

function runDetection(key) {
    if (isScanning) return;
    isScanning = true;
    
    const data = demoData[key];
    if (!data) return;
    
    // Clear old box overlays and set pending status
    if (demoOverlay) demoOverlay.innerHTML = '';
    if (logFilename) logFilename.textContent = `Analyzing: ${data.filename}...`;
    if (logResults) {
        logResults.textContent = 'RUNNING YOLOv11 INFERENCE...';
        logResults.style.color = 'var(--accent-cyan)';
    }
    
    // Start scan animation
    if (demoScanLine) {
        demoScanLine.classList.remove('scanning');
        void demoScanLine.offsetWidth; // Trigger reflow
        demoScanLine.classList.add('scanning');
    }
    
    // Scan animation duration is 1.5s
    setTimeout(() => {
        // Update image
        if (demoImage) demoImage.src = data.img;
        
        // Write console log
        if (logFilename) logFilename.textContent = data.filename;
        if (logResults) {
            logResults.textContent = data.consoleMsg;
            logResults.style.color = data.status === 'warning' ? 'var(--accent-red)' : 'var(--accent-green)';
        }
        
        // Draw Bounding Boxes dynamically
        if (demoOverlay && data.boxes.length > 0) {
            data.boxes.forEach(box => {
                const boxDiv = document.createElement('div');
                boxDiv.className = `sim-box box-${box.class}`;
                boxDiv.style.top = box.top;
                boxDiv.style.left = box.left;
                boxDiv.style.width = box.width;
                boxDiv.style.height = box.height;
                boxDiv.setAttribute('data-label', box.label);
                demoOverlay.appendChild(boxDiv);
            });
        }
        
        // Play corresponding audio warning beep
        playBeep(data.status);
        
        isScanning = false;
    }, 1500);
}

// Attach event listeners to demo selection buttons
demoButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        if (isScanning) return;
        
        demoButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const key = btn.getAttribute('data-demo');
        currentDemoKey = key;
        runDetection(key);
    });
});

// Trigger first detection automatically on scroll into view (optional) or just run on startup
window.addEventListener('load', () => {
    // Run initial demo setup
    const defaultData = demoData[currentDemoKey];
    if (demoImage) demoImage.src = defaultData.img;
    if (logFilename) logFilename.textContent = defaultData.filename;
    if (logResults) logResults.textContent = 'READY FOR YOLOv11 SCAN. CLICK BUTTON TO INITIATE.';
});

// Hero Simulator (Separate simplified simulator for the Hero section)
const heroOptions = document.querySelectorAll('.sim-opt-btn');
const heroImage = document.getElementById('hero-sim-image');
const heroAlert = document.getElementById('hero-sim-alert');
const heroOverlay = document.getElementById('hero-sim-overlay');

const heroData = {
    'clean': {
        img: '2.png', // Clean bottle representation from workflow
        alertClass: 'alert-clean',
        alertText: '✓ ผ่าน: ขวดสะอาดพร้อมรีไซเคิล',
        sound: 'success',
        boxes: []
    },
    'dirty': {
        img: '7.jpg', // Detections (cap, label, water)
        alertClass: 'alert-warning',
        alertText: '✗ ปฏิเสธ: ตรวจพบของเหลวตกค้าง / ฝาขวด',
        sound: 'warning',
        boxes: [
            { class: 'cap', label: 'Cap 98%', top: '15%', left: '42%', width: '18%', height: '10%' },
            { class: 'label', label: 'Label 96%', top: '35%', left: '30%', width: '42%', height: '25%' },
            { class: 'water', label: 'Water 93%', top: '65%', left: '26%', width: '49%', height: '22%' }
        ]
    }
};

let heroScanning = false;

function runHeroSim(key) {
    if (heroScanning) return;
    heroScanning = true;
    
    const hData = heroData[key];
    if (!hData) return;
    
    // Clear boxes and show scanning status
    if (heroOverlay) heroOverlay.innerHTML = '';
    if (heroAlert) {
        heroAlert.className = 'sim-alert-banner';
        heroAlert.style.background = 'rgba(255, 255, 255, 0.05)';
        heroAlert.style.color = '#fff';
        heroAlert.textContent = 'กำลังสแกนวิเคราะห์วัตถุ...';
    }
    
    // Laser line sweep
    const laser = document.querySelector('.sim-laser');
    if (laser) {
        laser.style.animation = 'none';
        void laser.offsetWidth;
        laser.style.animation = 'scan 1.5s linear forwards';
    }
    
    setTimeout(() => {
        // Change image
        if (heroImage) heroImage.src = hData.img;
        
        // Show boxes
        if (heroOverlay && hData.boxes.length > 0) {
            hData.boxes.forEach(box => {
                const boxDiv = document.createElement('div');
                boxDiv.className = `sim-box box-${box.class}`;
                boxDiv.style.top = box.top;
                boxDiv.style.left = box.left;
                boxDiv.style.width = box.width;
                boxDiv.style.height = box.height;
                boxDiv.setAttribute('data-label', box.label);
                heroOverlay.appendChild(boxDiv);
            });
        }
        
        // Show status banner
        if (heroAlert) {
            heroAlert.className = `sim-alert-banner ${hData.alertClass}`;
            heroAlert.textContent = hData.alertText;
        }
        
        // Play beep sound
        playBeep(hData.sound);
        
        // Reset laser
        if (laser) {
            laser.style.animation = 'scan 3s infinite linear';
        }
        
        heroScanning = false;
    }, 1500);
}

heroOptions.forEach(opt => {
    opt.addEventListener('click', () => {
        if (heroScanning) return;
        heroOptions.forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        
        const key = opt.getAttribute('data-status');
        runHeroSim(key);
    });
});
