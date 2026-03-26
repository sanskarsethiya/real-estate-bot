document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const generateBtn = document.getElementById('generate-btn');
    const difficultySelect = document.getElementById('difficulty');
    const loadingSpinner = document.getElementById('loading-spinner');
    
    const questionArea = document.getElementById('question-area');
    const contextText = document.getElementById('context-text');
    const questionText = document.getElementById('question-text');
    const userAnswer = document.getElementById('user-answer');
    const submitBtn = document.getElementById('submit-btn');
    
    const feedbackArea = document.getElementById('feedback-area');
    const scoreText = document.getElementById('score-text');
    const scoreCircle = document.querySelector('.score-circle');
    const idealAnswer = document.getElementById('ideal-answer');
    const explanation = document.getElementById('explanation');
    const mistakes = document.getElementById('mistakes');
    const suggestion = document.getElementById('suggestion');
    const nextBtn = document.getElementById('next-btn');

    const historyList = document.getElementById('history-list');
    const refreshHistoryBtn = document.getElementById('refresh-history-btn');
    const historyLoading = document.getElementById('history-loading');

    // State
    let currentQuestionData = null;

    // Fetch Question
    generateBtn.addEventListener('click', async () => {
        const difficulty = difficultySelect.value;
        
        // UI Updates
        generateBtn.disabled = true;
        questionArea.classList.add('hidden');
        feedbackArea.classList.add('hidden');
        loadingSpinner.classList.remove('hidden');
        userAnswer.value = '';

        try {
            const res = await fetch(`/api/generate-question?difficulty=${difficulty}`);
            const data = await res.json();
            
            if (data.status === 'success') {
                currentQuestionData = data.data;
                contextText.textContent = currentQuestionData.context;
                questionText.textContent = currentQuestionData.question;
                
                loadingSpinner.classList.add('hidden');
                questionArea.classList.remove('hidden');
            } else {
                alert('Failed to generate question: ' + data.message);
                loadingSpinner.classList.add('hidden');
            }
        } catch (error) {
            alert('Error generating question.');
            console.error(error);
            loadingSpinner.classList.add('hidden');
        } finally {
            generateBtn.disabled = false;
        }
    });

    // Submit Answer
    submitBtn.addEventListener('click', async () => {
        const answer = userAnswer.value.trim();
        if (!answer) {
            alert('Please type an answer before submitting.');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Evaluating...';

        try {
            const res = await fetch('/api/evaluate-answer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question_data: currentQuestionData,
                    user_answer: answer
                })
            });
            const data = await res.json();

            if (data.status === 'success') {
                const feedback = data.data;
                
                // Animate Score
                animateScore(feedback.score);
                
                // Populate feedback
                idealAnswer.textContent = feedback.ideal_answer;
                explanation.textContent = feedback.explanation;
                mistakes.textContent = feedback.mistakes;
                suggestion.textContent = feedback.suggestion;

                questionArea.classList.add('hidden');
                feedbackArea.classList.remove('hidden');
                
                // Refresh History
                loadHistory();

            } else {
                alert('Evaluation failed: ' + data.message);
            }
        } catch (error) {
            alert('Error submitting answer.');
            console.error(error);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Answer';
        }
    });

    // Next Question
    nextBtn.addEventListener('click', () => {
        generateBtn.click(); // Auto-trigger generate
    });

    // History
    refreshHistoryBtn.addEventListener('click', loadHistory);

    async function loadHistory() {
        historyLoading.classList.remove('hidden');
        historyList.innerHTML = ''; // clear

        try {
            const res = await fetch('/api/history');
            const data = await res.json();

            if (data.status === 'success' && data.data.length > 0) {
                data.data.forEach(item => {
                    const date = new Date(item.timestamp).toLocaleString();
                    const scoreClass = item.score >= 8 ? 'score-high' : (item.score >= 5 ? 'score-med' : 'score-low');
                    
                    const el = document.createElement('div');
                    el.className = 'history-card fade-in';
                    el.innerHTML = `
                        <div class="history-score ${scoreClass}">Score: ${item.score}/10</div>
                        <p class="history-q">${item.question}</p>
                        <div class="history-date">${date}</div>
                    `;
                    historyList.appendChild(el);
                });
            } else {
                historyList.innerHTML = '<p class="empty-state">No history yet. Start a quiz!</p>';
            }
        } catch (error) {
            console.error('Error loading history:', error);
            historyList.innerHTML = `<p class="empty-state" style="color:var(--danger)">Failed to load history.</p>`;
        } finally {
            historyLoading.classList.add('hidden');
        }
    }

    function animateScore(targetScore) {
        let current = 0;
        scoreText.textContent = '0';
        
        // Determine border styling
        let color = 'var(--danger)'; // 0-4
        if (targetScore >= 8) color = 'var(--success)';
        else if (targetScore >= 5) color = 'var(--warning)';

        const interval = setInterval(() => {
            if (current >= targetScore) {
                clearInterval(interval);
                scoreText.textContent = targetScore;
                
                // Update conic gradient and border to reflect actual score percentage
                const percentage = (targetScore / 10) * 100;
                scoreCircle.style.background = `conic-gradient(${color} ${percentage}%, transparent 0)`;
                scoreCircle.style.borderColor = color;
                scoreCircle.style.boxShadow = `0 0 20px ${color}40`; // Add glow
                return;
            }
            current++;
            scoreText.textContent = current;
        }, 100);
    }

    // Initial Load
    loadHistory();
});
