<?php
/**
 * Copy this file to  odoo-config.php  (same folder) and fill in the values.
 * odoo-config.php is blocked from web access by api/.htaccess and must never
 * be committed or shared. The API key lives ONLY here, on the server.
 */
return [
    // Your Odoo address, no trailing slash.
    'odoo_url'   => 'https://systems-creator.odoo.com',

    // Database name.
    'database'   => 'systems-creator',

    // Odoo API key: avatar -> My Profile -> Account Security -> New API Key.
    'api_key'    => 'PASTE_YOUR_ODOO_API_KEY_HERE',

    // Tag added to every website lead (created automatically if missing and
    // if the API user is allowed to; skipped silently otherwise). '' = no tag.
    'lead_tag'   => 'Website',

    // Optional: sales team id to assign leads to (CRM -> Configuration ->
    // Sales Teams, the number in the URL). null = leave unassigned.
    'team_id'    => null,

    // Optional: salesperson user id. null = Odoo assigns the API key's owner.
    // Use false to leave leads unassigned.
    'user_id'    => null,

    // Hosts allowed to post to this endpoint (checked against Origin/Referer).
    // Leave empty to allow only the host the PHP file is served from.
    'allowed_hosts' => [],

    // Refuse enquiries sent over plain http:// (localhost is always allowed). Keep true in production.
    'require_https' => true,

    // Anti-spam: max submissions per IP in the window below.
    'rate_limit_max'     => 5,
    'rate_limit_seconds' => 600,

    // reCAPTCHA v3 (invisible). Keys come from https://www.google.com/recaptcha/admin
    // (type: reCAPTCHA v3). The secret key must never appear in the website's JS.
    'recaptcha'  => [
        'site_key'   => 'PASTE_RECAPTCHA_V3_SITE_KEY',
        'secret_key' => 'PASTE_RECAPTCHA_V3_SECRET_KEY',
        'action'     => 'contact_enquiry', // must match RECAPTCHA.action in js/lib/site.js
        'min_score'  => 0.5,               // 1.0 = human, 0.0 = bot. Lower it if real visitors get blocked.
    ],
];
