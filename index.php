<!DOCTYPE html>
<html>
<head>
    <title>Enterprise Dynamic BI Dashboard</title>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

    <style>
        body{background:#f4f6f9;}
        .card{border-radius:15px;}
		canvas{
    filter: drop-shadow(3px 6px 4px rgba(0,0,0,0.3));
}

    </style>
</head>
<body>

<div class="container-fluid mt-4">

<h3>📊 Enterprise Dynamic BI Dashboard</h3>

<!-- Upload -->
<div class="card p-3 mb-4">
    <div class="row">
        <div class="col-md-4">
            <input type="file" id="excel_file" class="form-control">
        </div>
        <div class="col-md-2">
            <button class="btn btn-primary w-100" onclick="uploadFile()">Upload</button>
        </div>
    </div>
</div>
<!-- Progress Bar -->
<div class="progress mt-2" style="height:20px;">
    <div id="uploadProgress" 
         class="progress-bar progress-bar-striped progress-bar-animated"
         style="width:0%">0%</div>
</div>
<!-- Loader -->
<div id="uploadLoader" class="text-center mt-3" style="display:none;">
    <img src="assets/images/loading.gif" width="60">
    <div class="text-primary mt-2">Uploading file, please wait...</div>
</div>

<div id="uploadStatus" class="mt-2 text-success"></div>


<!-- Dynamic Filter Builder -->
<div class="card p-3 mb-4">
    <h5>📌 Dynamic Page Filter Builder</h5>

    <div class="row">

        <div class="col-md-3">
            <label>Select Page Filter Fields</label>
            <select id="filterFields" class="form-select" multiple></select>
        </div>

        <div class="col-md-9">
            <div id="dynamicFilters" class="row"></div>
        </div>

    </div>
</div>

<!-- Chart Controls -->
<div class="card p-3 mb-4">
    <div class="row">

        <div class="col-md-2">
            <label>X-Axis</label>
            <select id="xField" class="form-select"></select>
        </div>

        <div class="col-md-2">
            <label>Y-Axis</label>
            <select id="yField" class="form-select"></select>
        </div>

        <div class="col-md-2">
            <label>Condition</label>
            <select id="condition" class="form-select">
                <option value="">None</option>
                <option value="=">=</option>
                <option value=">">></option>
                <option value="<"><</option>
                <option value="!=">!=</option>
                <option value="between">Between</option>
            </select>
        </div>

        <div class="col-md-2">
            <label>Value</label>
            <input type="text" id="conditionValue" class="form-control">
        </div>

        <div class="col-md-2">
            <label>Chart Type</label>
            <select id="chartType" class="form-select">
                <option value="bar">Bar</option>
                <option value="line">Line</option>
                <option value="pie">Pie</option>
                <option value="doughnut">Doughnut</option>
	            </select>
        </div>
		<!--<select id="chartType" class="form-select">
    <option value="bar">Bar (2D)</option>
    <option value="horizontalBar">Horizontal Bar</option>
    <option value="stackedBar">Stacked Bar</option>
    <option value="line">Line Trend</option>
    <option value="area">Area Trend</option>
    <option value="pie">Pie</option>
    <option value="doughnut">Doughnut</option>
    <option value="combo">Combo (Bar + Line)</option>
</select>-->


		<div class="col-md-2">
			<label>Sort Order</label>
			<select id="sortOrder" class="form-select">
				<option value="desc">Descending (High → Low)</option>
				<option value="asc">Ascending (Low → High)</option>
			</select>
		</div>
		<div class="col-md-2">
				<label>Top / Bottom</label>
				<select id="rankMode" class="form-select">
					<option value="top">Top N</option>
					<option value="bottom">Bottom N</option>
				</select>
		</div>

		<!--<div class="col-md-2">
			<label>Sort By KPI</label>
			<select id="sortKpi" class="form-select">
	
			</select>
		</div>-->

		<div class="col-md-2">
			<label>Top N</label>
			<select id="topN" class="form-select">
				<option value="all">All</option>
				<option value="5">Top 5</option>
				<option value="10">Top 10</option>
				<option value="20">Top 20</option>
			</select>
		</div>
        <div class="col-md-2">
            <label>Multiple KPI</label>
            <select id="multiKpiField" class="form-select" multiple></select>
        </div>

    </div>

    <div class="mt-3">
        <button class="btn btn-success" onclick="applyDashboard()">Apply</button>
        <button class="btn btn-warning" onclick="exportFiltered()">Export Excel</button>
        <button class="btn btn-dark" onclick="toggleFullScreen()">Fullscreen</button>
    </div>
</div>

<div class="row mt-3" id="kpiContainer"></div>

<ul class="nav nav-tabs mt-4" id="dashboardTabs">
    <li class="nav-item">
        <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#graphTab">
            📊 Graph
        </button>
    </li>
    <li class="nav-item">
        <button class="nav-link" data-bs-toggle="tab" data-bs-target="#dataTab">
            📑 Dataset
        </button>
    </li>
</ul>

<div class="tab-content mt-3">

    <!-- GRAPH TAB -->
    <div class="tab-pane fade show active" id="graphTab">
        <div class="card p-3">
            <div class="text-end mb-2">
			<h5 id="chartHeading" class="mb-0"></h5>
                <!--<button class="btn btn-success btn-sm" onclick="exportFiltered()">
                    Export Excel
                </button>-->
				<button class="btn btn-success" onclick="downloadChartImage()">
					Download Chart Image
				</button>

            </div>
            <canvas id="mainChart"></canvas>
        </div>
    </div>

    <!-- DATASET TAB -->
    <div class="tab-pane fade" id="dataTab">
        <div class="card p-3">
            <div class="text-end mb-2">
                <button class="btn btn-warning btn-sm" onclick="exportFiltered()">
                    Export Excel
                </button>
            </div>
            <div id="tableContainer"></div>
            <div id="paginationContainer" class="mt-3 text-center"></div>
        </div>
    </div>

</div>



<!-- Dynamic Controls 
<div class="card p-3 mb-4">
    <div class="row">

        <div class="col-md-2">
            <label>X-Axis</label>
            <select id="xField" class="form-select"></select>
        </div>

        <div class="col-md-2">
            <label>Y-Axis</label>
            <select id="yField" class="form-select"></select>
        </div>

        <div class="col-md-2">
            <label>Condition</label>
            <select id="condition" class="form-select">
                <option value="">None</option>
                <option value="=">=</option>
                <option value=">">></option>
                <option value="<"><</option>
                <option value="!=">!=</option>
                <option value="between">Between</option>
            </select>
        </div>

        <div class="col-md-2">
            <label>Value</label>
            <input type="text" id="conditionValue" class="form-control">
        </div>

        <div class="col-md-2">
            <label>Chart Type</label>
            <select id="chartType" class="form-select">
                <option value="bar">Bar</option>
                <option value="line">Line</option>
                <option value="pie">Pie</option>
                <option value="doughnut">Doughnut</option>
            </select>
        </div>

        <div class="col-md-2">
            <label>KPI Column</label>
            <select id="kpiField" class="form-select"></select>
        </div>

    </div>

    <div class="mt-3">
        <button class="btn btn-success" onclick="applyDashboard()">Apply</button>
    </div>
</div>

<!-- KPI 
<div class="row mb-4">
    <div class="col-md-3">
        <div class="card p-3 text-center">
            <h6>KPI Total</h6>
            <h3 id="kpiValue">0</h3>
        </div>
    </div>
</div>

<!-- Chart
<div class="card p-4">
    <canvas id="mainChart"></canvas>
</div>-->

</div>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
	<script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
<script src="assets/js/dashboard.js?v=<?php echo time(); ?>"></script>
</body>
</html>
