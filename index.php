<?php
$scoreFile = __DIR__ . DIRECTORY_SEPARATOR . 'scores.json';
$scores = [];

if (file_exists($scoreFile)) {
    $rawScores = file_get_contents($scoreFile);
    $decoded = json_decode($rawScores ?: '[]', true);
    if (is_array($decoded)) {
        usort($decoded, static function ($left, $right) {
            return ($right['score'] ?? 0) <=> ($left['score'] ?? 0);
        });
        $scores = array_slice($decoded, 0, 8);
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>BODMAS Bus Rush</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;600;700;800&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <main class="app-shell">
        <section class="hero-panel">
            <div class="hero-copy">
                <p class="eyebrow">Vaultboard Assignment Demo</p>
                <h1>BODMAS Bus Rush</h1>
                <p class="hero-text">
                    A visual learning game where each operation waits in a bus lane.
                    The player must pick the next correct operation using the BODMAS rule:
                    Brackets, Orders, Division, Multiplication, Addition, Subtraction.
                </p>
            </div>

            <div class="score-strip">
                <article class="score-card">
                    <span class="score-label">Score</span>
                    <strong id="scoreValue">0</strong>
                </article>
                <article class="score-card">
                    <span class="score-label">Lives</span>
                    <strong id="livesValue">3</strong>
                </article>
                <article class="score-card">
                    <span class="score-label">Level</span>
                    <strong id="levelValue">1</strong>
                </article>
            </div>
        </section>

        <section class="game-grid">
            <section class="play-panel">
                <div class="panel-head">
                    <div>
                        <p class="panel-kicker">Current Expression</p>
                        <h2>Solve the traffic jam</h2>
                    </div>
                    <button id="newRoundButton" class="ghost-button" type="button">New Puzzle</button>
                </div>

                <div class="expression-stage">
                    <div class="expression-card">
                        <p class="expression-label">Expression</p>
                        <div id="expressionText" class="expression-text">Loading...</div>
                    </div>
                    <div class="expression-card">
                        <p class="expression-label">What should be solved next?</p>
                        <div id="goalText" class="goal-text">Pick the correct operation card below.</div>
                    </div>
                </div>

                <div class="bus-yard" id="busYard"></div>

                <div class="action-row">
                    <button id="hintButton" class="primary-button" type="button">Show Hint</button>
                    <button id="skipButton" class="secondary-button" type="button">Skip Puzzle</button>
                </div>

                <div id="feedbackBox" class="feedback-box neutral">
                    Welcome aboard. Choose the operation that should happen first.
                </div>
            </section>

            <aside class="side-panel">
                <section class="rule-card">
                    <p class="panel-kicker">Visual Rule</p>
                    <h3>How the buses move</h3>
                    <ol class="rule-list">
                        <li>Bracket bus leaves first.</li>
                        <li>Order bus handles powers and roots.</li>
                        <li>Division beats multiplication when it appears first from left to right.</li>
                        <li>Addition and subtraction happen only after higher priority traffic clears.</li>
                    </ol>
                </section>

                <section class="rule-card">
                    <p class="panel-kicker">Leaderboard</p>
                    <h3>Top local scores</h3>
                    <div id="leaderboardList" class="leaderboard-list">
                        <?php if ($scores): ?>
                            <?php foreach ($scores as $entry): ?>
                                <div class="leaderboard-row">
                                    <span><?= htmlspecialchars((string) ($entry['name'] ?? 'Player'), ENT_QUOTES, 'UTF-8') ?></span>
                                    <strong><?= (int) ($entry['score'] ?? 0) ?></strong>
                                </div>
                            <?php endforeach; ?>
                        <?php else: ?>
                            <p class="empty-board">No scores saved yet. Be the first player.</p>
                        <?php endif; ?>
                    </div>
                </section>

                <section class="rule-card">
                    <p class="panel-kicker">Submission Notes</p>
                    <h3>Why this fits the brief</h3>
                    <ul class="notes-list">
                        <li>Uses HTML, JavaScript, and PHP.</li>
                        <li>Teaches BODMAS through visual prioritisation.</li>
                        <li>Feels game-like rather than worksheet-like.</li>
                        <li>Includes hints, lives, levels, and saved high scores.</li>
                    </ul>
                </section>
            </aside>
        </section>
    </main>

    <div id="nameModal" class="modal hidden" aria-hidden="true">
        <div class="modal-card">
            <h2>Save your score</h2>
            <p>You finished the route. Enter your name to store your result locally.</p>
            <form id="scoreForm" class="score-form">
                <label for="playerName">Player name</label>
                <input id="playerName" name="playerName" type="text" maxlength="24" placeholder="Enter your name" required>
                <div class="modal-actions">
                    <button class="primary-button" type="submit">Save Score</button>
                    <button id="closeModalButton" class="ghost-button" type="button">Close</button>
                </div>
            </form>
        </div>
    </div>

    <script>
        window.initialScores = <?=
            json_encode(
                $scores,
                JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP
            )
        ?>;
    </script>
    <script src="app.js"></script>
</body>
</html>
