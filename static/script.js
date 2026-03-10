document.addEventListener('DOMContentLoaded', () => {
    const textInput = document.getElementById('text-input');
    const speakBtn = document.getElementById('speak-btn');
    const audioContainer = document.getElementById('audio-container');
    const audioPlayer = document.getElementById('audio-player');
    const errorMessage = document.getElementById('error-message');
    const btnText = speakBtn.querySelector('.btn-text');
    const loader = speakBtn.querySelector('.loader');

    // Focus input on load
    textInput.focus();

    // Auto-resize textarea
    textInput.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';

        // Enable/disable button based on content
        if (this.value.trim().length > 0) {
            speakBtn.disabled = false;
        } else {
            speakBtn.disabled = true;
        }
    });

    // Check initial state
    speakBtn.disabled = textInput.value.trim().length === 0;

    speakBtn.addEventListener('click', async () => {
        const text = textInput.value.trim();
        if (!text) return;

        // UI Loading state
        speakBtn.disabled = true;
        btnText.textContent = 'Generating...';
        loader.classList.remove('hidden');
        audioContainer.classList.add('hidden');
        errorMessage.classList.add('hidden');

        try {
            const response = await fetch('/api/tts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: text })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `Server error: ${response.status}`);
            }

            if (data.success && data.audio_url) {
                // Add timestamp to prevent caching
                audioPlayer.src = `${data.audio_url}?t=${new Date().getTime()}`;
                audioContainer.classList.remove('hidden');

                // Play automatically
                audioPlayer.play().catch(e => console.log('Auto-play blocked:', e));
            } else {
                throw new Error("Invalid response format");
            }
        } catch (error) {
            console.error('Error generating speech:', error);
            errorMessage.textContent = `Error: ${error.message}`;
            errorMessage.classList.remove('hidden');
        } finally {
            // Restore UI state
            speakBtn.disabled = false;
            btnText.textContent = 'Generate Speech';
            loader.classList.add('hidden');

            // Refocus text area for next input
            textInput.focus();
        }
    });

    // Add Ctrl+Enter shortcut
    textInput.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            if (!speakBtn.disabled) {
                speakBtn.click();
            }
        }
    });
});
