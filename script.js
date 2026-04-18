// ===================== ALGORITHM IMPLEMENTATIONS =====================

class DiskScheduler {
    constructor(requests, headPos, maxDisk, direction) {
        this.requests = [...requests].filter(r => r >= 0 && r <= maxDisk);
        this.headPos = Math.min(Math.max(headPos, 0), maxDisk);
        this.maxDisk = maxDisk;
        this.direction = direction;
    }

    /**
     * FCFS - First Come First Served
     * Services requests in the exact order they arrive
     */
    fcfs() {
        const sequence = [];
        const movements = [this.headPos];
        let currentPos = this.headPos;
        let totalSeek = 0;

        for (const request of this.requests) {
            const distance = Math.abs(currentPos - request);
            totalSeek += distance;
            sequence.push(request);
            movements.push(request);
            currentPos = request;
        }

        return {
            sequence,
            movements,
            totalSeek,
            name: 'FCFS (First Come First Served)',
            description: 'Services requests in arrival order. Simple but often inefficient.'
        };
    }

    /**
     * SSTF - Shortest Seek Time First
     * Always serves the request closest to current head position
     */
    sstf() {
        const sequence = [];
        const movements = [this.headPos];
        const remaining = [...this.requests];
        let currentPos = this.headPos;
        let totalSeek = 0;

        while (remaining.length > 0) {
            let closestIdx = 0;
            let minDistance = Math.abs(remaining[0] - currentPos);

            for (let i = 1; i < remaining.length; i++) {
                const distance = Math.abs(remaining[i] - currentPos);
                if (distance < minDistance) {
                    minDistance = distance;
                    closestIdx = i;
                }
            }

            const nextRequest = remaining.splice(closestIdx, 1)[0];
            totalSeek += minDistance;
            sequence.push(nextRequest);
            movements.push(nextRequest);
            currentPos = nextRequest;
        }

        return {
            sequence,
            movements,
            totalSeek,
            name: 'SSTF (Shortest Seek Time First)',
            description: 'Greedy approach: always serves the closest request. Minimizes seek time but can cause starvation.'
        };
    }

    /**
     * SCAN (Elevator Algorithm)
     * Moves in one direction, services all requests, then reverses
     */
    scan() {
        const sequence = [];
        const movements = [this.headPos];
        let currentPos = this.headPos;
        let totalSeek = 0;

        // Separate requests into left and right
        const left = this.requests.filter(r => r < currentPos).sort((a, b) => b - a);
        const right = this.requests.filter(r => r > currentPos).sort((a, b) => a - b);
        const atPosition = this.requests.filter(r => r === currentPos);

        if (atPosition.length > 0) {
            sequence.push(...atPosition);
        }

        let leftRequests, rightRequests;

        if (this.direction === 'right') {
            rightRequests = right;
            leftRequests = left;
        } else {
            rightRequests = right.reverse();
            leftRequests = left;
        }

        // Go in initial direction
        if (this.direction === 'right') {
            for (const request of rightRequests) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
            // Go to boundary
            totalSeek += Math.abs(currentPos - this.maxDisk);
            movements.push(this.maxDisk);
            currentPos = this.maxDisk;

            // Return and go left
            for (const request of leftRequests) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
        } else {
            for (const request of leftRequests) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
            // Go to boundary
            totalSeek += Math.abs(currentPos - 0);
            movements.push(0);
            currentPos = 0;

            // Return and go right
            for (const request of rightRequests) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
        }

        return {
            sequence,
            movements,
            totalSeek,
            name: 'SCAN (Elevator Algorithm)',
            description: 'Moves in one direction servicing all requests, then reverses. Eliminates starvation.'
        };
    }

    /**
     * C-SCAN (Circular SCAN)
     * Like SCAN but wraps around to opposite boundary instead of reversing
     */
    cscan() {
        const sequence = [];
        const movements = [this.headPos];
        let currentPos = this.headPos;
        let totalSeek = 0;

        const left = this.requests.filter(r => r < currentPos).sort((a, b) => a - b);
        const right = this.requests.filter(r => r > currentPos).sort((a, b) => a - b);
        const atPosition = this.requests.filter(r => r === currentPos);

        if (atPosition.length > 0) {
            sequence.push(...atPosition);
        }

        if (this.direction === 'right') {
            // Go right
            for (const request of right) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
            // Jump to left boundary
            totalSeek += Math.abs(currentPos - this.maxDisk) + this.maxDisk;
            movements.push(this.maxDisk);
            movements.push(0);
            currentPos = 0;

            // Go left to service remaining
            for (const request of left) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
        } else {
            // Go left
            for (const request of left) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
            // Jump to right boundary
            totalSeek += Math.abs(currentPos - 0) + this.maxDisk;
            movements.push(0);
            movements.push(this.maxDisk);
            currentPos = this.maxDisk;

            // Go right to service remaining
            for (const request of right) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
        }

        return {
            sequence,
            movements,
            totalSeek,
            name: 'C-SCAN (Circular SCAN)',
            description: 'Like SCAN but wraps around. Provides more uniform service times.'
        };
    }

    /**
     * LOOK (Look Ahead)
     * Like SCAN but stops at last request in each direction (no boundary travel)
     */
    look() {
        const sequence = [];
        const movements = [this.headPos];
        let currentPos = this.headPos;
        let totalSeek = 0;

        const left = this.requests.filter(r => r < currentPos).sort((a, b) => b - a);
        const right = this.requests.filter(r => r > currentPos).sort((a, b) => a - b);
        const atPosition = this.requests.filter(r => r === currentPos);

        if (atPosition.length > 0) {
            sequence.push(...atPosition);
        }

        if (this.direction === 'right') {
            for (const request of right) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
            for (const request of left) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
        } else {
            for (const request of left) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
            for (const request of right) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
        }

        return {
            sequence,
            movements,
            totalSeek,
            name: 'LOOK (Look Ahead)',
            description: 'Like SCAN but doesn\'t go to boundaries. More efficient in practice.'
        };
    }

    /**
     * C-LOOK (Circular LOOK)
     * Like C-SCAN but stops at last request instead of going to boundary
     */
    clook() {
        const sequence = [];
        const movements = [this.headPos];
        let currentPos = this.headPos;
        let totalSeek = 0;

        const left = this.requests.filter(r => r < currentPos).sort((a, b) => a - b);
        const right = this.requests.filter(r => r > currentPos).sort((a, b) => a - b);
        const atPosition = this.requests.filter(r => r === currentPos);

        if (atPosition.length > 0) {
            sequence.push(...atPosition);
        }

        if (this.direction === 'right') {
            for (const request of right) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
            if (left.length > 0) {
                const distance = Math.abs(currentPos - left[0]);
                totalSeek += distance;
                currentPos = left[0];
            }
            for (const request of left) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
        } else {
            for (const request of left) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
            if (right.length > 0) {
                const distance = Math.abs(currentPos - right[0]);
                totalSeek += distance;
                currentPos = right[0];
            }
            for (const request of right) {
                const distance = Math.abs(currentPos - request);
                totalSeek += distance;
                sequence.push(request);
                movements.push(request);
                currentPos = request;
            }
        }

        return {
            sequence,
            movements,
            totalSeek,
            name: 'C-LOOK (Circular LOOK)',
            description: 'Like C-SCAN but doesn\'t traverse to boundaries. Best practical performance.'
        };
    }
}

// ===================== ANIMATION AND VISUALIZATION =====================

let currentAnimation = null;

async function animateMovement(container, movements, requests, diskSize, speed) {
    const track = container.querySelector('.disk-track');
    const head = container.querySelector('.head-position');
    const sequenceItems = container.querySelectorAll('.sequence-item');
    const trackWidth = track.offsetWidth;
    const trackPadding = 30; // Space for boundaries

    currentAnimation = { running: true };

    for (let i = 0; i < movements.length; i++) {
        if (!currentAnimation.running) break;

        const position = movements[i];
        const percentage = (position / diskSize) * 100;
        const pixelPosition = (trackWidth - 2 * trackPadding) * (percentage / 100) + trackPadding;

        head.style.left = pixelPosition + 'px';

        // Update sequence items
        sequenceItems.forEach((item, idx) => {
            item.classList.remove('current', 'completed');
            if (idx < i) {
                item.classList.add('completed');
            } else if (idx === i) {
                item.classList.add('current');
            }
        });

        await new Promise(resolve => setTimeout(resolve, speed));
    }

    // Final state
    sequenceItems.forEach(item => {
        item.classList.remove('current');
        item.classList.add('completed');
    });

    currentAnimation = null;
}

function createVisualization(result, diskSize, speed = 500) {
    const section = document.getElementById('visualizationSection');
    const div = document.createElement('div');
    div.className = 'algorithm-result active';
    div.id = `result-${result.name.split(' ')[0].toLowerCase()}`;

    const trackWidth = 100; // percentage
    const requests = result.sequence;

    // Create request markers positions
    const requestsHTML = requests.map((req, idx) => {
        const percentage = (req / diskSize) * (trackWidth - 4) + 2;
        return `
        <div class="request-marker" style="left: ${percentage}%; transition: all 0.3s;">
            <div class="request-label" style="left: 0; top: -25px;">${req}</div>
        </div>
        `;
    }).join('');

    div.innerHTML = `
        <div class="algorithm-title">
            <span>📊</span>
            <span>${result.name}</span>
        </div>
        
        <p style="color: #666; margin-bottom: 15px;">${result.description}</p>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-label">Total Seek Time</div>
                <div class="stat-value">${result.totalSeek}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Requests Serviced</div>
                <div class="stat-value">${result.sequence.length}</div>
            </div>
            <div class="stat-card">
                <div class="stat-label">Average Seek</div>
                <div class="stat-value">${(result.totalSeek / result.sequence.length).toFixed(2)}</div>
            </div>
        </div>

        <div class="track-container">
            <div class="track-label">Disk Head Movement Animation</div>
            <div class="disk-track">
                <div class="disk-track-boundary left">0</div>
                <div class="disk-track-boundary right">${diskSize}</div>
                <div class="disk-requests">${requestsHTML}</div>
                <div class="head-position">
                    <div class="head-indicator"></div>
                </div>
            </div>
            
            <div class="animation-controls">
                <button class="btn-algorithm" onclick="animateAlgorithm(this, '${result.name.split(' ')[0]}', ${speed})">Play Animation</button>
                <button class="btn-reset" onclick="resetAnimation(this)">Reset</button>
                <div class="speed-control">
                    <label>Speed:</label>
                    <input type="range" min="100" max="1000" value="${speed}" 
                        onchange="updateSpeed(this, '${result.name.split(' ')[0]}')">
                </div>
            </div>
        </div>

        <div class="sequence-list">
            <div class="sequence-list-title">Servicing Sequence</div>
            <div class="sequence-items">
                ${result.sequence.map(req => `<div class="sequence-item">${req}</div>`).join('')}
            </div>
        </div>
    `;

    section.appendChild(div);
    return div;
}

function animateAlgorithm(button, algoName, speed) {
    const resultDiv = document.getElementById(`result-${algoName.toLowerCase()}`);
    const result = resultDiv.dataset.result ? JSON.parse(resultDiv.dataset.result) : null;

    if (!result) return;

    button.disabled = true;
    button.textContent = 'Animating...';

    animateMovement(resultDiv, result.movements, result.sequence, 
                  parseInt(document.getElementById('diskSize').value), speed).then(() => {
        button.disabled = false;
        button.textContent = 'Play Animation';
    });
}

function resetAnimation(button) {
    const track = button.closest('.track-container').querySelector('.disk-track');
    const head = track.querySelector('.head-position');
    const headPos = parseInt(document.getElementById('headPosition').value);
    const diskSize = parseInt(document.getElementById('diskSize').value);
    const percentage = (headPos / diskSize) * 100;
    const trackWidth = track.offsetWidth;
    const trackPadding = 30;
    const pixelPosition = (trackWidth - 2 * trackPadding) * (percentage / 100) + trackPadding;

    if (currentAnimation) {
        currentAnimation.running = false;
    }

    head.style.left = pixelPosition + 'px';

    button.closest('.track-container').querySelectorAll('.sequence-item').forEach(item => {
        item.classList.remove('current', 'completed');
    });
}

function updateSpeed(slider, algoName) {
    // Speed is updated in the next animation
}

function getInputs() {
    const diskSize = parseInt(document.getElementById('diskSize').value);
    const headPos = parseInt(document.getElementById('headPosition').value);
    const direction = document.getElementById('direction').value;
    const requestsStr = document.getElementById('requests').value;

    // Parse requests
    const requests = requestsStr
        .split(',')
        .map(r => parseInt(r.trim()))
        .filter(r => !isNaN(r));

    return { diskSize, headPos, direction, requests };
}

function validateInputs(inputs) {
    if (inputs.diskSize < 100 || inputs.diskSize > 500) {
        return 'Disk size must be between 100 and 500';
    }
    if (inputs.headPos < 0 || inputs.headPos > inputs.diskSize) {
        return `Head position must be between 0 and ${inputs.diskSize}`;
    }
    if (inputs.requests.length === 0) {
        return 'Please enter at least one request';
    }
    for (const req of inputs.requests) {
        if (req < 0 || req > inputs.diskSize) {
            return `All requests must be between 0 and ${inputs.diskSize}`;
        }
    }
    return null;
}

function showMessage(msg, type = 'error') {
    const msgDiv = document.getElementById('message');
    msgDiv.innerHTML = `<div class="${type === 'error' ? 'error-message' : 'success-message'}">${msg}</div>`;
    setTimeout(() => { msgDiv.innerHTML = ''; }, 4000);
}

function runAlgorithm(algoName) {
    const inputs = getInputs();
    const error = validateInputs(inputs);

    if (error) {
        showMessage(error, 'error');
        return;
    }

    const scheduler = new DiskScheduler(inputs.requests, inputs.headPos, inputs.diskSize, inputs.direction);
    let result;

    switch (algoName) {
        case 'fcfs':
            result = scheduler.fcfs();
            break;
        case 'sstf':
            result = scheduler.sstf();
            break;
        case 'scan':
            result = scheduler.scan();
            break;
        case 'cscan':
            result = scheduler.cscan();
            break;
        case 'look':
            result = scheduler.look();
            break;
        case 'clook':
            result = scheduler.clook();
            break;
        default:
            showMessage('Unknown algorithm', 'error');
            return;
    }

    // Remove existing result for this algorithm
    const existingResult = document.getElementById(`result-${algoName.toUpperCase()}`);
    if (existingResult) {
        existingResult.remove();
    }

    const div = createVisualization(result, inputs.diskSize, 500);
    div.dataset.result = JSON.stringify(result);

    showMessage(`${result.name} executed successfully!`, 'success');
}

function resetAll() {
    const section = document.getElementById('visualizationSection');
    section.innerHTML = '';
    document.getElementById('message').innerHTML = '';
    if (currentAnimation) {
        currentAnimation.running = false;
    }
    showMessage('All results cleared', 'success');
}

// Initialize with default values
window.addEventListener('load', () => {
    // Pre-populate and ready
});
