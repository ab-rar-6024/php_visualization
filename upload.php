<?php
header('Content-Type: application/json');

if (!isset($_FILES['file'])) {
    echo json_encode([
        "status" => "error",
        "message" => "No file uploaded"
    ]);
    exit;
}

$file = $_FILES['file']['tmp_name'];

if (!$file) {
    echo json_encode([
        "status" => "error",
        "message" => "Invalid file"
    ]);
    exit;
}

require 'vendor/autoload.php';

use PhpOffice\PhpSpreadsheet\IOFactory;

try {

    $spreadsheet = IOFactory::load($file);
    $sheet = $spreadsheet->getActiveSheet();
    $data = $sheet->toArray(null, true, true, true);

    $header = array_shift($data);

    $formatted = [];

    foreach ($data as $row) {
        $rowData = [];
        foreach ($header as $colKey => $colName) {
            $rowData[$colName] = $row[$colKey];
        }
        $formatted[] = $rowData;
    }

    echo json_encode([
        "status" => "success",
        "data" => $formatted
    ]);

} catch (Exception $e) {
    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);
}
