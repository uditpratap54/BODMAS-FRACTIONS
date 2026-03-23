<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'ok' => false,
        'message' => 'Only POST is allowed.'
    ]);
    exit;
}

$rawInput = file_get_contents('php://input');
$payload = json_decode($rawInput ?: '{}', true);

$name = trim((string) ($payload['name'] ?? 'Player'));
$score = (int) ($payload['score'] ?? 0);
$level = (int) ($payload['level'] ?? 1);

if ($name === '') {
    $name = 'Player';
}

$name = function_exists('mb_substr') ? mb_substr($name, 0, 24) : substr($name, 0, 24);
$score = max(0, $score);
$level = max(1, $level);

$scoreFile = __DIR__ . DIRECTORY_SEPARATOR . 'scores.json';
$existing = [];

if (file_exists($scoreFile)) {
    $decoded = json_decode(file_get_contents($scoreFile) ?: '[]', true);
    if (is_array($decoded)) {
        $existing = $decoded;
    }
}

$existing[] = [
    'name' => $name,
    'score' => $score,
    'level' => $level,
    'savedAt' => date(DATE_ATOM)
];

usort($existing, static function ($left, $right) {
    return ($right['score'] ?? 0) <=> ($left['score'] ?? 0);
});

$existing = array_slice($existing, 0, 8);

$written = file_put_contents(
    $scoreFile,
    json_encode($existing, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
);

if ($written === false) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Failed to save score.'
    ]);
    exit;
}

echo json_encode([
    'ok' => true,
    'scores' => $existing
]);
