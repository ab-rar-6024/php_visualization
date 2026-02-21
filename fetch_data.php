<?php
header('Content-Type: application/json');

$file = "uploads/data.json";

if(!file_exists($file)){
    echo json_encode([]);
    exit;
}

$json = json_decode(file_get_contents($file), true);

echo json_encode($json);
