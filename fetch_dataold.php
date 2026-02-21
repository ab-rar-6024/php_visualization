<?php
header('Content-Type: application/json');

$dataFile = "uploads/data.json";

if(!file_exists($dataFile)){
    echo json_encode([]);
    exit;
}

$data = json_decode(file_get_contents($dataFile), true);

if(!$data || !is_array($data)){
    echo json_encode([]);
    exit;
}

/* ==============================
   GET FILTER VALUES
============================== */
$month  = $_GET['month']  ?? '';
$sector = $_GET['sector'] ?? '';
$ba     = $_GET['ba']     ?? '';

/* ==============================
   DROPDOWN VALUES (ALL DATA)
============================== */
$months  = array_values(array_unique(array_column($data,'month')));
$sectors = array_values(array_unique(array_column($data,'sector')));
$bas     = array_values(array_unique(array_column($data,'src')));

sort($months);
sort($sectors);
sort($bas);

/* ==============================
   FILTER DATA
============================== */
$filtered = array_filter($data, function($row) use ($month,$sector,$ba){

    $rowMonth  = $row['month']  ?? $row['Month']  ?? '';
    $rowSector = $row['sector'] ?? $row['Sector'] ?? '';
    $rowBA     = $row['src']    ?? $row['SRC']    ?? '';
    $rowTotal  = $row['src_total'] ?? $row['SRC Total'] ?? 0;

    return (!$month  || $rowMonth  == $month) &&
           (!$sector || $rowSector == $sector) &&
           (!$ba     || $rowBA     == $ba);
});

/* ==============================
   KPI CALCULATIONS
============================== */
//$totalAmount = array_sum(array_column($filtered,'src_total'));
$totalBA     = count(array_unique(array_column($filtered,'src')));


$totalAmount = 0;

foreach($filtered as $row){
    $value = $row['src_total'] ?? $row['SRC Total'] ?? 0;
    $totalAmount += $value;
}

/* ==============================
   SECTOR PERFORMANCE
============================== */


$sectorTotals = [];

foreach($filtered as $row){
    $sectorName = $row['sector'] ?? $row['Sector'] ?? '';
    $value      = $row['src_total'] ?? $row['SRC Total'] ?? 0;

    $sectorTotals[$sectorName] =
        ($sectorTotals[$sectorName] ?? 0) + $value;
}


/*foreach($filtered as $row){
    $sectorName = $row['sector'];
    $sectorTotals[$sectorName] =
        ($sectorTotals[$sectorName] ?? 0) + $row['src_total'];
}*/

arsort($sectorTotals);

$strong = !empty($sectorTotals) ? array_key_first($sectorTotals) : "-";
$weak   = !empty($sectorTotals) ? array_key_last($sectorTotals)  : "-";

/* ==============================
   MONTHLY TOTALS (FOR CHART)
   IMPORTANT: Use FILTERED DATA
============================== */
$monthlyTotals = [];

foreach($filtered as $row){
    $monthName = $row['month'] ?? $row['Month'] ?? '';
    $value     = $row['src_total'] ?? $row['SRC Total'] ?? 0;

    $monthlyTotals[$monthName] =
        ($monthlyTotals[$monthName] ?? 0) + $value;
}


/*foreach($filtered as $row){
    $monthName = $row['month'];
    $monthlyTotals[$monthName] =
        ($monthlyTotals[$monthName] ?? 0) + $row['src_total'];
}*/

ksort($monthlyTotals);

/* ==============================
   GROWTH CALCULATION
   (Compare Latest 2 Months)
============================== */
$growth = 0;

if(count($monthlyTotals) >= 2){

    $values = array_values($monthlyTotals);

    $current  = $values[count($values)-1];
    $previous = $values[count($values)-2];

    if($previous > 0){
        $growth = (($current - $previous) / $previous) * 100;
    }
}

/* ==============================
   RETURN JSON
============================== */
echo json_encode([
    "months"        => $months,
    "sectors"       => $sectors,
    "bas"           => $bas,
    "totalAmount"   => $totalAmount,
    "totalBA"       => $totalBA,
    "sectorTotals"  => $sectorTotals,
    "monthlyTotals" => $monthlyTotals,
    "strong"        => $strong,
    "weak"          => $weak,
    "growth"        => round($growth,2)
]);
