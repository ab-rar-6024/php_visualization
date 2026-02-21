<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

require 'vendor/autoload.php';
use PhpOffice\PhpSpreadsheet\IOFactory;

if(isset($_FILES['excel_file']) && $_FILES['excel_file']['error'] == 0){

    // Create uploads folder if not exists
    if(!is_dir("uploads")){
        mkdir("uploads",0777,true);
    }

    $file = $_FILES['excel_file']['tmp_name'];

    try{

        $spreadsheet = IOFactory::load($file);
        $sheetData = $spreadsheet->getActiveSheet()->toArray();

        $data = [];

        foreach($sheetData as $key => $row){

            if($key == 0) continue; // Skip header

            if(empty($row[1])) continue; // Skip empty rows

            $data[] = [
                "src"        => $row[1] ?? '',
                "doc"        => (int)($row[2] ?? 0),
                "m_doc"      => (int)($row[3] ?? 0),
                "m_wgt"      => (int)($row[4] ?? 0),
                "n_doc"      => (int)($row[5] ?? 0),
                "n_wgt"      => (int)($row[6] ?? 0),
                "src_total"  => (float)($row[7] ?? 0),
                "sector"     => $row[8] ?? '',
                "month"      => $row[9] ?? ''
            ];
        }
		if (file_exists("data.json")) {
			unlink("uploads/data.json"); // delete old file
			}
		file_put_contents("uploads/data.json", json_encode($data, JSON_PRETTY_PRINT));

        //file_put_contents("uploads/data.json", json_encode($data));

        echo "<script>alert('Upload Successful'); window.location='index.php';</script>";

    }catch(Exception $e){
        echo "Error: " . $e->getMessage();
    }
	echo "success";
}else{
    echo "No file uploaded.";
}
