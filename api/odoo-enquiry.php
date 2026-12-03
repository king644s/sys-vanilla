<?php
/**
 * Receives the Contact-page enquiry (JSON) and creates a CRM lead in Odoo
 * through the JSON-2 API (Odoo 19+). The API key never reaches the browser.
 *
 *   POST /api/odoo-enquiry.php   { topic, audience, name, company, email,
 *                                  phone, location, message, website(honeypot) }
 *   -> 200 { ok: true }  |  4xx/5xx { ok: false, error: "..." }
 */

declare(strict_types=1);

// Never print PHP notices/warnings into the response (they would break the JSON);
// they still go to the server error log.
ini_set('display_errors', '0');
ob_start();

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $body): never
{
    while (ob_get_level() > 0) {
        ob_end_clean(); // drop any stray output before the JSON
    }
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(int $status, string $error, ?string $log = null): never
{
    if ($log !== null) {
        error_log('[odoo-enquiry] ' . $log);
    }
    respond($status, ['ok' => false, 'error' => $error]);
}

/** Calls Odoo's JSON-2 API: POST {url}/json/2/{model}/{method}. */
function odoo_call(array $cfg, string $model, string $method, array $params): mixed
{
    $ch = curl_init(rtrim($cfg['odoo_url'], '/') . "/json/2/$model/$method");
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($params, JSON_UNESCAPED_UNICODE),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT        => 20,
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json; charset=utf-8',
            'Authorization: bearer ' . $cfg['api_key'],
            'X-Odoo-Database: ' . $cfg['database'],
            'User-Agent: syslight-website-form/1.0',
        ],
    ]);
    $raw    = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $err    = curl_error($ch);
    // No curl_close(): deprecated since PHP 8.5 and a no-op since 8.0 (handle is freed automatically).

    if ($raw === false) {
        throw new RuntimeException("cURL error: $err");
    }
    $data = json_decode((string) $raw, true);
    if ($status < 200 || $status >= 300) {
        $msg = is_array($data) ? ($data['message'] ?? $data['name'] ?? '') : '';
        throw new RuntimeException("Odoo HTTP $status on $model/$method: " . substr((string) $msg, 0, 300));
    }
    return $data;
}

/**
 * Verifies a reCAPTCHA v3 token with Google (https://www.google.com/recaptcha/api/siteverify).
 * Returns null when the token is good, otherwise [kind, reason]:
 *   kind 'visitor' = the token was rejected / looks like a bot (they may retry),
 *   kind 'server'  = OUR setup or Google is at fault (wrong secret key, network...): log it,
 *                    never blame the visitor.
 */
function recaptcha_check(array $rc, string $token, string $ip, string $pageHost): ?array
{
    $ch = curl_init($rc['verify_url'] ?? 'https://www.google.com/recaptcha/api/siteverify');
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => http_build_query([
            'secret'   => $rc['secret_key'],
            'response' => $token,
            'remoteip' => $ip,
        ]),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 6,
        CURLOPT_TIMEOUT        => 10,
    ]);
    $raw    = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    if ($raw === false) {
        return ['server', 'cURL error: ' . curl_error($ch)];
    }
    $data = json_decode((string) $raw, true);
    if ($status !== 200 || !is_array($data)) {
        return ['server', "Google HTTP $status"];
    }

    if (empty($data['success'])) {
        $codes = array_map('strval', (array) ($data['error-codes'] ?? []));
        // These mean OUR keys are wrong (e.g. an Enterprise/Cloud key pasted as the v3 secret).
        $ours = array_intersect($codes, ['missing-input-secret', 'invalid-input-secret', 'bad-request']);
        if ($ours) {
            return ['server', 'Google rejected the secret key: ' . implode(',', $codes)
                . ' (check recaptcha.secret_key in odoo-config.php)'];
        }
        // missing/invalid-input-response, timeout-or-duplicate: bad, expired or reused token.
        return ['visitor', 'token rejected: ' . (implode(',', $codes) ?: 'unknown')];
    }
    if (($data['action'] ?? '') !== $rc['action']) {
        return ['visitor', 'action mismatch: ' . ($data['action'] ?? '(none)')];
    }
    // A token minted on another website must not unlock this form.
    $tokenHost = strtolower((string) ($data['hostname'] ?? ''));
    if ($tokenHost !== '' && $tokenHost !== strtolower($pageHost)) {
        return ['visitor', "hostname mismatch: token for '$tokenHost', page '$pageHost'"];
    }
    $score = $data['score'] ?? null;
    if (!is_numeric($score)) {
        return ['server', 'Google returned no score: this key is not a reCAPTCHA v3 key'];
    }
    if ((float) $score < (float) ($rc['min_score'] ?? 0.5)) {
        return ['visitor', "score too low: $score"];
    }
    return null;
}

// ---- Method, config -------------------------------------------------------

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    fail(405, 'Method not allowed');
}

$configFile = __DIR__ . '/odoo-config.php';
if (!is_file($configFile)) {
    fail(500, 'The enquiry service is not configured yet.', 'odoo-config.php is missing');
}
$cfg = require $configFile;
if (!is_array($cfg) || empty($cfg['odoo_url']) || empty($cfg['database'])
    || empty($cfg['api_key']) || str_contains((string) $cfg['api_key'], 'PASTE_YOUR')) {
    fail(500, 'The enquiry service is not configured yet.', 'odoo-config.php is incomplete');
}
if (!function_exists('curl_init')) {
    fail(500, 'The enquiry service is unavailable.', 'PHP cURL extension is not enabled');
}
$rc = $cfg['recaptcha'] ?? [];
foreach (['site_key', 'secret_key', 'action'] as $k) {
    if (empty($rc[$k]) || str_contains((string) $rc[$k], 'PASTE_')) {
        // Fail closed: without this check the form would be open to bots.
        fail(500, 'The enquiry service is not configured yet.', "odoo-config.php: recaptcha.$k is missing");
    }
}

// ---- Encryption in transit: HTTPS only ------------------------------------
// Form data is personal data (name, phone, email). Never accept it over plain HTTP,
// where anyone on the network path could read it. Local development is exempt.

$host    = strtolower((string) parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST));
$isLocal = in_array($host, ['localhost', '127.0.0.1', '::1', '[::1]'], true)
        || str_ends_with($host, '.localhost') || str_ends_with($host, '.test');
$isHttps = (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off')
        || (int) ($_SERVER['SERVER_PORT'] ?? 0) === 443
        || strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https'; // behind a proxy / CDN
if ($isHttps) {
    // Tell browsers to use HTTPS for this site for the next year.
    header('Strict-Transport-Security: max-age=31536000');
} elseif (($cfg['require_https'] ?? true) && !$isLocal) {
    fail(403, 'Please use the secure (https) version of this site to send your enquiry.', "refused insecure request from host '$host'");
}

// ---- Same-site check ------------------------------------------------------

$allowed = $cfg['allowed_hosts'] ?? [];
if (!$allowed) {
    $allowed = [$_SERVER['HTTP_HOST'] ?? ''];
}
$source = $_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '';
$sourceHost = $source !== '' ? (string) parse_url($source, PHP_URL_HOST) : '';
$sourcePort = $source !== '' ? parse_url($source, PHP_URL_PORT) : null;
$sourceFull = $sourceHost . ($sourcePort ? ':' . $sourcePort : '');
if ($sourceHost === '' || (!in_array($sourceHost, $allowed, true) && !in_array($sourceFull, $allowed, true))) {
    fail(403, 'Request not allowed.', "blocked source '$source'");
}

// ---- Input ----------------------------------------------------------------

// JSON only, and small: a legitimate enquiry is a few KB.
const MAX_BODY_BYTES = 32768;
if (stripos((string) ($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json') !== 0) {
    fail(415, 'Invalid request.');
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_BODY_BYTES) {
    fail(413, 'Your message is too long.');
}
$body = (string) file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
if (strlen($body) > MAX_BODY_BYTES) {
    fail(413, 'Your message is too long.');
}
$input = json_decode($body, true, 4);
if (!is_array($input)) {
    fail(400, 'Invalid request.');
}

// Honeypot: real visitors never fill this hidden field. Pretend success to bots.
if (($input['website'] ?? '') !== '') {
    respond(200, ['ok' => true]);
}

/** Strips control characters / invalid UTF-8. $multiline keeps line breaks (message only). */
$clean = static function (mixed $v, int $max, bool $multiline = false): string {
    $v = is_string($v) ? $v : '';
    if (!mb_check_encoding($v, 'UTF-8')) {
        return '';
    }
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\x{200B}-\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}\x{FEFF}]/u', '', $v) ?? '';
    if ($multiline) {
        $v = preg_replace("/\r\n?/", "\n", $v) ?? '';
        $v = preg_replace("/\n{3,}/", "\n\n", $v) ?? '';  // no walls of blank lines
    } else {
        $v = preg_replace('/\s+/u', ' ', $v) ?? '';       // one line: no newlines or tab runs
    }
    return mb_substr(trim($v), 0, $max);
};

$topics = [
    'quote'    => 'Request a quote',
    'spec'     => 'Spec sheet / IES file',
    'brochure' => 'Brochure',
    'visit'    => 'Visit experience centre',
    'dealer'   => 'Become a dealer',
    'general'  => 'Something else',
];
// Must match AUDIENCES in js/views/contact.js ('' = not chosen).
$audiences = ['Homeowner', 'Architect / interior designer', 'Contractor / electrical consultant', 'Dealer / distributor', 'Other'];

$topicId  = is_string($input['topic'] ?? null) ? $input['topic'] : '';
$audience = $clean($input['audience'] ?? '', 80);
$name     = $clean($input['name'] ?? '', 100);
$company  = $clean($input['company'] ?? '', 120);
$email    = strtolower($clean($input['email'] ?? '', 254));
$phone    = $clean($input['phone'] ?? '', 25);
$location = $clean($input['location'] ?? '', 120);
$message  = $clean($input['message'] ?? '', 4000, true);

$phoneDigits = strlen(preg_replace('/\D/', '', $phone) ?? '');
$invalid = match (true) {
    !isset($topics[$topicId])                                            => 'topic',
    $audience !== '' && !in_array($audience, $audiences, true)           => 'audience',
    mb_strlen($name) < 2 || !preg_match('/\p{L}/u', $name)               => 'name',
    !filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/\.[a-z0-9-]{2,}$/', $email) => 'email',
    !preg_match('/^\+?[0-9\s().\-]+$/', $phone) || $phoneDigits < 10 || $phoneDigits > 15 => 'phone',
    mb_strlen($location) < 2                                             => 'location',
    mb_strlen($message) < 5                                              => 'message',
    default                                                              => null,
};
if ($invalid !== null) {
    fail(422, 'Please check your details and try again.', "validation failed: $invalid");
}
$topic = $topics[$topicId];

// ---- Rate limit (per IP, file based, locked) ------------------------------
// Counts EVERY attempt that reaches this point (not just successes), so failed
// reCAPTCHA attempts can't be used to hammer Google or Odoo.

$ip     = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$max    = (int) ($cfg['rate_limit_max'] ?? 5);
$window = (int) ($cfg['rate_limit_seconds'] ?? 600);
$now    = time();
$rlDir  = sys_get_temp_dir();
$rlFile = $rlDir . '/syslight-enq-' . hash_hmac('sha256', $ip, (string) $cfg['api_key']) . '.json';

$fh = @fopen($rlFile, 'c+');
$limited = false;
if ($fh !== false && flock($fh, LOCK_EX)) {
    $hits = json_decode((string) stream_get_contents($fh), true);
    $hits = is_array($hits) ? array_values(array_filter($hits, static fn ($t) => is_int($t) && $t > $now - $window)) : [];
    if (count($hits) >= $max) {
        $limited = true;
    } else {
        $hits[] = $now;
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, json_encode($hits));
    }
    flock($fh, LOCK_UN);
}
if ($fh !== false) {
    fclose($fh);
}
if ($limited) {
    fail(429, 'Too many attempts from your connection. Please try again in a few minutes.');
}
// Housekeeping (~1 in 50 requests): delete limiter files older than the window.
if (random_int(1, 50) === 1) {
    foreach (glob($rlDir . '/syslight-enq-*.json') ?: [] as $old) {
        if (@filemtime($old) < $now - $window) {
            @unlink($old);
        }
    }
}

// ---- reCAPTCHA ------------------------------------------------------------

$captchaToken = is_string($input['recaptcha_token'] ?? null) ? $input['recaptcha_token'] : '';
if ($captchaToken === '' || strlen($captchaToken) > 20000) {
    fail(400, 'Security check missing. Please refresh the page and try again.');
}
$captchaProblem = recaptcha_check($rc, $captchaToken, $ip, $sourceHost);
if ($captchaProblem !== null) {
    [$kind, $reason] = $captchaProblem;
    if ($kind === 'server') {
        // Our configuration / Google outage: don't tell the visitor to retry the checkbox.
        fail(503, "We couldn't verify your submission right now.", "recaptcha: $reason");
    }
    fail(400, 'Security check failed. Please try again.', "recaptcha: $reason");
}

// ---- Create the lead in Odoo ---------------------------------------------

$lines = ["Topic: $topic"];
if ($audience !== '') $lines[] = "I am a: $audience";
$lines[] = "Name: $name";
if ($company !== '') $lines[] = "Company: $company";
$lines[] = "Email: $email";
$lines[] = "Phone: $phone";
$lines[] = "Location: $location";
$lines[] = '';
$lines[] = $message;
$descriptionHtml = '<p>' . nl2br(htmlspecialchars(implode("\n", $lines), ENT_QUOTES, 'UTF-8')) . '</p>';

$vals = [
    'name'         => "$topic — $name",
    'contact_name' => $name,
    'partner_name' => $company !== '' ? $company : false,
    'email_from'   => $email,
    'phone'        => $phone,
    'city'         => $location,
    'description'  => $descriptionHtml,
];
if (!empty($cfg['team_id'])) {
    $vals['team_id'] = (int) $cfg['team_id'];
}
if (array_key_exists('user_id', $cfg) && $cfg['user_id'] !== null) {
    $vals['user_id'] = $cfg['user_id'] === false ? false : (int) $cfg['user_id'];
}

try {
    // Optional tag: find it, create it if allowed, otherwise carry on without it.
    $tag = trim((string) ($cfg['lead_tag'] ?? ''));
    if ($tag !== '') {
        try {
            $ids = odoo_call($cfg, 'crm.tag', 'search', ['domain' => [['name', '=', $tag]], 'limit' => 1]);
            if (!is_array($ids) || !$ids) {
                $ids = odoo_call($cfg, 'crm.tag', 'create', ['vals_list' => [['name' => $tag]]]);
            }
            if (is_array($ids) && $ids) {
                $vals['tag_ids'] = [[4, (int) $ids[0]]];
            }
        } catch (Throwable $e) {
            error_log('[odoo-enquiry] tag skipped: ' . $e->getMessage());
        }
    }

    $created = odoo_call($cfg, 'crm.lead', 'create', ['vals_list' => [$vals]]);
    if (!is_array($created) || !$created) {
        throw new RuntimeException('Odoo returned no lead id');
    }
} catch (Throwable $e) {
    fail(502, "We couldn't send your enquiry right now.", $e->getMessage());
}

respond(200, ['ok' => true]);
