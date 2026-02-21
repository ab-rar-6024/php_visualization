<?php ?>
<!DOCTYPE html>
<html>
<head>
    <title>BA Performance Dashboard</title>

    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <!-- Bootstrap -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">

    <!-- Chart.js -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2"></script>

    <style>
        body{ background:#f4f6f9; }
        .card{ border:none; border-radius:15px; }
        .kpi-card:hover{ transform:translateY(-5px); transition:.3s; }
        canvas{ max-height:450px; }
    </style>
</head>

<body>

<div class="container-fluid mt-4">

    <h3 class="mb-4">📊 BA Performance Dashboard</h3>
		<!-- ================= UPLOAD ================= -->
		<div class="card shadow mb-4">
			<div class="card-body">

				<div class="row align-items-center">
					<div class="col-md-4">
						<input type="file" id="excel_file" class="form-control">
					</div>

					<div class="col-md-2">
						<button type="button" onclick="uploadFile()" class="btn btn-primary w-100">
							Upload
						</button>
					</div>
				</div>

				<!-- Progress Bar -->
				<div class="progress mt-3" style="height:25px; display:none;" id="uploadProgressWrapper">
					<div id="uploadProgress"
						 class="progress-bar progress-bar-striped progress-bar-animated bg-success"
						 role="progressbar"
						 style="width:0%">
						 0%
					</div>
				</div>

				<!-- Status Message -->
				<div id="uploadStatus" class="mt-2 fw-bold"></div>

			</div>
		</div>

    <!-- ================= FILTERS ================= -->
    <div class="card shadow mb-4">
        <div class="card-body">
            <div class="row">

                <div class="col-md-3">
                    <select id="month" class="form-select">
                        <option value="">All Months</option>
                    </select>
                </div>

                <div class="col-md-3">
                    <select id="sector" class="form-select">
                        <option value="">All Sector</option>
                    </select>
                </div>

                <div class="col-md-3">
                    <select id="ba" class="form-select">
                        <option value="">All BA</option>
                    </select>
                </div>

                <div class="col-md-3">
                    <button type="button" id="applyFilter" class="btn btn-success w-100">
                        Apply Filter
                    </button>
                </div>

            </div>
        </div>
    </div>
<div class="card shadow mb-4">
    <div class="card-body">
        <div class="row">

            <div class="col-md-3">
                <label>X-Axis Field</label>
                <select id="xField" class="form-select"></select>
            </div>

            <div class="col-md-3">
                <label>Y-Axis Field</label>
                <select id="yField" class="form-select"></select>
            </div>

            <div class="col-md-2">
                <label>Condition</label>
                <select id="condition" class="form-select">
                    <option value="=">=</option>
                    <option value=">">></option>
                    <option value="<"><</option>
                    <option value="!=">Not Equal</option>
                    <option value="between">Between</option>
                </select>
            </div>

            <div class="col-md-2">
                <label>Value</label>
                <input type="text" id="conditionValue" class="form-control">
            </div>

            <div class="col-md-2">
                <label>Graph Type</label>
                <select id="chartType" class="form-select">
                    <option value="bar">Bar</option>
                    <option value="line">Line</option>
                    <option value="pie">Pie</option>
                    <option value="doughnut">Doughnut</option>
                </select>
            </div>

        </div>
    </div>
</div>

<select id="kpiField" class="form-select"></select>

    <!-- ================= KPI CARDS ================= -->
    <div class="row mb-4 text-center">

        <div class="col-md-3">
            <div class="card shadow-sm p-3">
                <h6>Total Revenue</h6>
                <h4 id="kpiRevenue" class="fw-bold text-primary">0</h4>
            </div>
        </div>

        <div class="col-md-3">
            <div class="card shadow-sm p-3">
                <h6>Total BA</h6>
                <h4 id="kpiBA" class="fw-bold text-success">0</h4>
            </div>
        </div>

        <div class="col-md-3">
            <div class="card shadow-sm p-3">
                <h6>Strongest Sector</h6>
                <h4 id="kpiStrong" class="fw-bold">-</h4>
            </div>
        </div>

        <div class="col-md-3">
            <div class="card shadow-sm p-3">
                <h6>Growth %</h6>
                <h4 id="kpiGrowth" class="fw-bold text-danger">0%</h4>
            </div>
        </div>

    </div>

    <!-- ================= CHARTS ================= -->

    <div class="card shadow mb-4">
        <div class="card-body">
            <canvas id="monthlyChart"></canvas>
        </div>
    </div>

    <div class="card shadow mb-4">
        <div class="card-body">
            <canvas id="sectorChart"></canvas>
        </div>
    </div>

    <!-- ================= EXPORT ================= -->
    <div class="mb-5">
        <a href="export_excel.php" class="btn btn-warning">Export to Excel</a>
        <button class="btn btn-dark" onclick="exportChart()">Export Chart Image</button>
    </div>

</div>

<!-- ================= LOAD JS AFTER DOM ================= -->
<script>
document.addEventListener("DOMContentLoaded", function(){
    loadData();   // Initial load
});
</script>

<script src="assets/js/dashboard.js?v=<?php echo time(); ?>"></script>

</body>
</html>
