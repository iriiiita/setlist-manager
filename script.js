document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('add-song-form');
    const songNameInput = document.getElementById('song-name');
    const songTimeInput = document.getElementById('song-time');
    const setlistContainer = document.getElementById('setlist-container');
    const emptyMessage = document.getElementById('empty-message');
    const totalTimeDisplay = document.getElementById('total-time-display');

    let setlist = [];

    // Load data from LocalStorage
    function loadFromLocalStorage() {
        const savedData = localStorage.getItem('setlistManager_data');
        if (savedData) {
            try {
                setlist = JSON.parse(savedData);
            } catch (e) {
                console.error('Error parsing local storage data:', e);
                setlist = [];
            }
        }
    }

    // Save data to LocalStorage
    function saveToLocalStorage() {
        localStorage.setItem('setlistManager_data', JSON.stringify(setlist));
    }

    // Convert MM:SS to total seconds
    function timeToSeconds(timeStr) {
        const parts = timeStr.split(':');
        const minutes = parseInt(parts[0], 10) || 0;
        const seconds = parseInt(parts[1], 10) || 0;
        return (minutes * 60) + seconds;
    }

    // Convert total seconds to MM:SS format
    function secondsToTime(totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    // Calculate and update total time
    function updateTotalTime() {
        let totalSeconds = 0;
        setlist.forEach(song => {
            totalSeconds += timeToSeconds(song.time);
        });
        totalTimeDisplay.textContent = secondsToTime(totalSeconds);
    }

    // Render the setlist to DOM
    function renderSetlist() {
        setlistContainer.innerHTML = '';
        
        if (setlist.length === 0) {
            emptyMessage.style.display = 'block';
            setlistContainer.style.display = 'none';
        } else {
            emptyMessage.style.display = 'none';
            setlistContainer.style.display = 'flex';
            
            setlist.forEach((song, index) => {
                const li = document.createElement('li');
                li.className = 'song-item';
                
                li.innerHTML = `
                    <div class="song-info">
                        <div class="song-title">${index + 1}. ${escapeHTML(song.title)}</div>
                        <div class="song-duration">🕒 ${escapeHTML(song.time)}</div>
                    </div>
                    <div class="song-actions">
                        <button class="btn-icon btn-up" data-index="${index}" title="上へ移動" ${index === 0 ? 'disabled' : ''}>
                            ↑
                        </button>
                        <button class="btn-icon btn-down" data-index="${index}" title="下へ移動" ${index === setlist.length - 1 ? 'disabled' : ''}>
                            ↓
                        </button>
                        <button class="btn-icon btn-delete" data-index="${index}" title="削除">
                            ✕
                        </button>
                    </div>
                `;
                setlistContainer.appendChild(li);
            });
            
            attachEventListenersToButtons();
        }
        
        updateTotalTime();
        saveToLocalStorage();
    }

    // Security: Escape HTML characters
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }

    // Handle add song submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = songNameInput.value.trim();
        const time = songTimeInput.value.trim();
        
        if (title && time) {
            // Check time format one more time just in case
            const timeRegex = /^\d+:[0-5]\d$/;
            if (!timeRegex.test(time)) {
                alert('演奏時間は 分:秒 の形式で入力してください。例: 03:45');
                return;
            }
            
            setlist.push({ title, time });
            
            // Clear inputs
            songNameInput.value = '';
            songTimeInput.value = '';
            songNameInput.focus();
            
            renderSetlist();
        }
    });

    // Attach click events to dynamic buttons
    function attachEventListenersToButtons() {
        const upButtons = document.querySelectorAll('.btn-up');
        const downButtons = document.querySelectorAll('.btn-down');
        const deleteButtons = document.querySelectorAll('.btn-delete');
        
        upButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
                if (index > 0) {
                    // Swap elements
                    [setlist[index - 1], setlist[index]] = [setlist[index], setlist[index - 1]];
                    renderSetlist();
                }
            });
        });
        
        downButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
                if (index < setlist.length - 1) {
                    // Swap elements
                    [setlist[index], setlist[index + 1]] = [setlist[index + 1], setlist[index]];
                    renderSetlist();
                }
            });
        });
        
        deleteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
                if (confirm('この曲を削除しますか？')) {
                    setlist.splice(index, 1);
                    renderSetlist();
                }
            });
        });
    }

    // Initial load
    loadFromLocalStorage();
    renderSetlist();
});
