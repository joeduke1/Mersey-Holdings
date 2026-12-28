<?php

const RECIPIENT = 'info@merseyholdings.com';

function respond($status, $text)
{
    http_response_code($status);
    header('Content-Type: text/plain; charset=utf-8');
    header('X-Robots-Tag: noindex');
    exit($text);
}

function field($name, $max)
{
    $value = $_POST[$name] ?? '';
    return is_string($value) ? substr(trim($value), 0, $max) : '';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, 'Method not allowed.');
}

if (field('website', 200) !== '') {
    respond(200, 'Your message has been sent.');
}

$name = preg_replace('/[\r\n\t]+/', ' ', field('name', 200));
$email = filter_var(field('email', 254), FILTER_VALIDATE_EMAIL);
$telephone = preg_replace('/[\r\n\t]+/', ' ', field('telephone', 60));
$message = field('message', 10000);

if ($name === '' || !$email || $message === '') {
    respond(422, 'Please enter your name, a valid email address and a message.');
}

$subject = '=?UTF-8?B?' . base64_encode("Website message from $name") . '?=';
$body = "Name: $name\nEmail: $email\nTelephone: " . ($telephone ?: 'Not given') . "\n\n$message\n";
$headers = [
    'From' => 'Mersey Holdings website <' . RECIPIENT . '>',
    'Reply-To' => $email,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=utf-8',
    'Content-Transfer-Encoding' => 'base64',
];

if (!mail(RECIPIENT, $subject, chunk_split(base64_encode($body)), $headers)) {
    respond(500, 'The message could not be sent.');
}

respond(200, 'Your message has been sent.');
