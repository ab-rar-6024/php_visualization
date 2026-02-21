let uploadedData = [];
let filteredData = [];
let chartInstance = null;
let currentPage = 1;
let rowsPerPage = 20;



/* ================= FILE UPLOAD ================= */

function uploadFile(){

    let fileInput = document.getElementById("excel_file");
    let file = fileInput.files[0];

    if(!file){
        alert("Please select a file");
        return;
    }

    let formData = new FormData();
    formData.append("file", file);

    let xhr = new XMLHttpRequest();

    // Show Loader
    document.getElementById("uploadLoader").style.display = "block";
    document.getElementById("uploadStatus").innerHTML = "";
    document.getElementById("uploadProgress").style.width = "0%";
    document.getElementById("uploadProgress").innerText = "0%";

    xhr.upload.onprogress = function(e){
        if(e.lengthComputable){
            let percent = Math.round((e.loaded / e.total) * 100);
            document.getElementById("uploadProgress").style.width = percent + "%";
            document.getElementById("uploadProgress").innerText = percent + "%";
        }
    };

xhr.onload = function(){

    document.getElementById("uploadLoader").style.display = "none";

    if(xhr.status === 200){

        let response = JSON.parse(xhr.responseText);

        if(response.status === "success"){

            uploadedData = response.data;
            filteredData = [...uploadedData];

            loadAllFieldOptions();

            document.getElementById("uploadStatus").innerHTML =
                "<div class='alert alert-success'>✅ File uploaded successfully</div>";

        } else {
            document.getElementById("uploadStatus").innerHTML =
                "<div class='alert alert-danger'>❌ Upload failed</div>";
        }

    } else {
        document.getElementById("uploadStatus").innerHTML =
            "<div class='alert alert-danger'>❌ Server error</div>";
    }
};


    xhr.open("POST", "upload.php", true);
    xhr.send(formData);
}


function calculateTotalKPI(){

    let selectedKpis = Array.from(
        document.getElementById("multiKpiField").selectedOptions
    ).map(opt => opt.value);

    let container = document.getElementById("kpiContainer");

    if(selectedKpis.length === 0){
        container.innerHTML = "";
        return;
    }

    let html = "";

    selectedKpis.forEach(kpi => {

        let total = filteredData.reduce((sum, row)=>{
            return sum + (parseFloat(row[kpi]) || 0);
        }, 0);

        html += `
            <div class="col-md-3 mb-3">
                <div class="card shadow-sm border-0">
                    <div class="card-body text-center">
                        <h6 class="text-muted">${kpi}</h6>
                        <h4 class="fw-bold">${total.toLocaleString('en-IN')}</h4>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}



/* ================= LOAD FIELDS ================= */

function loadAllFieldOptions() {

    let columns = Object.keys(uploadedData[0]);

    ["xField","yField","multiKpiField","filterFields"]
        .forEach(id => {
            let select = document.getElementById(id);
            select.innerHTML = "";
            columns.forEach(col=>{
                select.innerHTML += `<option value="${col}">${col}</option>`;
            });
        });

    document.getElementById("filterFields")
        .addEventListener("change", buildDynamicFilters);
		
	// Populate Sort KPI dropdown
	let sortSelect = document.getElementById("sortKpi");
	sortSelect.innerHTML = "";

	let kpiSelect = document.getElementById("multiKpiField");

	Array.from(kpiSelect.options).forEach(opt=>{
		sortSelect.innerHTML += `<option value="${opt.value}">${opt.value}</option>`;
	});

}

/* ================= BUILD PAGE FILTERS ================= */

function buildDynamicFilters() {

    let selectedFields = getMultiValues("filterFields");
    let container = document.getElementById("dynamicFilters");
    container.innerHTML = "";

    selectedFields.forEach(field=>{

        let values = [...new Set(uploadedData.map(r=>r[field]))];

        let html = `
        <div class="col-md-4 mb-2">
            <label>${field}</label>
            <select class="form-select dynamicFilter" 
                    data-field="${field}" multiple>
                ${values.map(v=>`<option value="${v}">${v}</option>`).join("")}
            </select>
        </div>`;

        container.innerHTML += html;
    });
}

/* ================= APPLY DASHBOARD ================= */

function applyDashboard(){

    filteredData = [...uploadedData];

    /* ----- Apply Page Filters ----- */

    document.querySelectorAll(".dynamicFilter").forEach(select=>{

        let field = select.dataset.field;
        let selected = Array.from(select.selectedOptions).map(o=>o.value);

        if(selected.length){
            filteredData = filteredData.filter(row => selected.includes(row[field]));
        }
    });
	
	if(filteredData.length === 0){
		alert("No data found for selected filters");
		return;
	}
    /* ----- Y Axis Condition ----- */

    let yField = document.getElementById("yField").value;
    let condition = document.getElementById("condition").value;
    let value = document.getElementById("conditionValue").value;

    if(condition && value){
        filteredData = filteredData.filter(row=>{
            let y = parseFloat(row[yField]) || 0;

            switch(condition){
                case "=": return y == value;
                case ">": return y > value;
                case "<": return y < value;
                case "!=": return y != value;
                case "between":
                    let parts = value.split(",");
                    return y >= parseFloat(parts[0]) && y <= parseFloat(parts[1]);
                default: return true;
            }
        });
    }


	console.log("Filtered Count:", filteredData.length);

	currentPage = 1;

    renderChart();
    renderTable(filteredData);
	calculateTotalKPI();

	
	let datasetTab = new bootstrap.Tab(document.querySelector('[data-bs-target="#dataTab"]'));
datasetTab.show();

}

function renderChartold(){

    let xField = document.getElementById("xField").value;
    let type = document.getElementById("chartType").value;

    let selectedKpis = Array.from(
        document.getElementById("multiKpiField").selectedOptions
    ).map(opt => opt.value);

    if(selectedKpis.length === 0){
        alert("Please select at least one KPI");
        return;
    }

    let grouped = {};

    // Group Data
    filteredData.forEach(row=>{
        let key = row[xField];

        if(!grouped[key]) grouped[key] = {};

        selectedKpis.forEach(kpi=>{
            let val = parseFloat(row[kpi]) || 0;

            if(!grouped[key][kpi]) grouped[key][kpi] = 0;
            grouped[key][kpi] += val;
        });
    });

    // Convert to sortable array
    let sortableArray = Object.keys(grouped).map(key => {
        return {
            label: key,
            values: grouped[key]
        };
    });

    // Sorting Controls
    let sortKpi = document.getElementById("sortKpi").value || selectedKpis[0];
    let sortOrder = document.getElementById("sortOrder").value;
    let topN = document.getElementById("topN").value;

    // Smart Sort (only sort numeric charts)
    if(type !== "pie" && type !== "doughnut"){

        sortableArray.sort((a, b) => {
            let valA = a.values[sortKpi] || 0;
            let valB = b.values[sortKpi] || 0;

            return sortOrder === "asc" ? valA - valB : valB - valA;
        });
    }

    // Apply Top N
    if(topN !== "all"){
        sortableArray = sortableArray.slice(0, parseInt(topN));
    }

    // Rebuild Labels
    let labels = sortableArray.map(item => item.label);

    // Rebuild Datasets
    let datasets = selectedKpis.map(kpi=>{
        return {
            label: kpi,
            data: sortableArray.map(item => item.values[kpi] || 0)
        };
    });

    let ctx = document.getElementById("mainChart");

    if(chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx,{
        type:type,
        data:{
            labels:labels,
            datasets:datasets
        },
        options:{
            responsive:true,
            plugins:{
                legend:{display:true},
                datalabels:{
                    anchor:"end",
                    align:"top"
                }
            }
        },
        plugins:[ChartDataLabels]
    });

    buildHeading();
}



/* ================= CHART ================= */
function renderChartold1(){

    let xField = document.getElementById("xField").value;
    let type = document.getElementById("chartType").value;

    let selectedKpis = Array.from(
        document.getElementById("multiKpiField").selectedOptions
    ).map(opt => opt.value);

    if(selectedKpis.length === 0){
        alert("Please select at least one KPI");
        return;
    }

    let grouped = {};

    filteredData.forEach(row=>{
        let key = row[xField];

        if(!grouped[key]) grouped[key] = {};

        selectedKpis.forEach(kpi=>{
            let val = parseFloat(row[kpi]) || 0;

            if(!grouped[key][kpi]) grouped[key][kpi] = 0;
            grouped[key][kpi] += val;
        });
    });

    let sortableArray = Object.keys(grouped).map(key => {
        return {
            label: key,
            values: grouped[key]
        };
    });

    let sortKpi = document.getElementById("sortKpi").value || selectedKpis[0];
    let sortOrder = document.getElementById("sortOrder").value;
    let topN = document.getElementById("topN").value;
    let rankMode = document.getElementById("rankMode").value;

    // Sort logic
    sortableArray.sort((a, b) => {
        let valA = a.values[sortKpi] || 0;
        let valB = b.values[sortKpi] || 0;

        return sortOrder === "asc" ? valA - valB : valB - valA;
    });

    // Bottom Mode
    if(rankMode === "bottom" && topN !== "all"){
        sortableArray = sortableArray.reverse();
    }

    // Apply Top/Bottom N
    if(topN !== "all"){
        sortableArray = sortableArray.slice(0, parseInt(topN));
    }

    let labels = sortableArray.map(item => item.label);

    // AUTO SWITCH to horizontal if >10
    if(type === "bar" && labels.length > 10){
        type = "bar";
    }

    let datasets = selectedKpis.map(kpi=>{

        let data = sortableArray.map(item => item.values[kpi] || 0);

        // Dynamic color logic
        let maxVal = Math.max(...data);
        let minVal = Math.min(...data);

        let backgroundColors = data.map(val => {
            if(val === maxVal) return "rgba(40,167,69,0.8)";   // Green highest
            if(val === minVal) return "rgba(220,53,69,0.8)";  // Red lowest
            return "rgba(54,162,235,0.7)";                    // Default Blue
        });

        return {
            label: kpi,
            data: data,
            backgroundColor: backgroundColors
        };
    });

    let ctx = document.getElementById("mainChart");

    if(chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx,{
        type:type,
        data:{
            labels:labels,
            datasets:datasets
        },
        options:{
            indexAxis: labels.length > 10 ? 'y' : 'x', // Horizontal auto
            responsive:true,
            plugins:{
                legend:{display:true},
                datalabels:{
                    anchor:"end",
                    align:"right",
                    formatter: function(value, context){
                        return "#" + (context.dataIndex + 1) + "  " + value;
                    }
                }
            }
        },
        plugins:[ChartDataLabels]
    });

    buildHeading();
}

function renderChart(){

    let xField = document.getElementById("xField").value;
    let type   = document.getElementById("chartType").value;

    let selectedKpis = Array.from(
        document.getElementById("multiKpiField").selectedOptions
    ).map(opt => opt.value);

    if(selectedKpis.length === 0){
        alert("Please select at least one KPI");
        return;
    }

    let sortOrder = document.getElementById("sortOrder").value;
    let topN      = document.getElementById("topN").value;
    let rankMode  = document.getElementById("rankMode").value;

    // 🔑 PRIMARY KPI = first selected KPI (Y-axis base)
    let sortKpi = selectedKpis[0];

    /* ===============================
       GROUP DATA
    =============================== */
    let grouped = {};

    filteredData.forEach(row => {
        let key = row[xField];

        if(!grouped[key]) grouped[key] = {};

        selectedKpis.forEach(kpi => {
            let val = parseFloat(row[kpi]) || 0;
            grouped[key][kpi] = (grouped[key][kpi] || 0) + val;
        });
    });

    /* ===============================
       CONVERT TO SORTABLE ARRAY
    =============================== */
    let sortableArray = Object.keys(grouped).map(key => ({
        label: key,
        values: grouped[key]
    }));

    /* ===============================
       SORT BASED ON Y-AXIS KPI
    =============================== */
    sortableArray.sort((a, b) => {
        let valA = a.values[sortKpi] || 0;
        let valB = b.values[sortKpi] || 0;
        return sortOrder === "asc" ? valA - valB : valB - valA;
    });

    /* ===============================
       TOP / BOTTOM LOGIC
    =============================== */
    if(topN !== "all"){
        let n = parseInt(topN);

        if(rankMode === "top"){
            sortableArray = sortableArray.slice(0, n);
        } else {
            sortableArray = sortableArray.slice(-n).reverse();
        }
    }

    let labels = sortableArray.map(item => item.label);

    /* ===============================
       DATASETS
    =============================== 
    let datasets = selectedKpis.map(kpi => {

        let data = sortableArray.map(item => item.values[kpi] || 0);

        let maxVal = Math.max(...data);
        let minVal = Math.min(...data);

        let backgroundColors = data.map(val => {
            if(val === maxVal) return "rgba(40,167,69,0.85)";   // 🟢 Top 1
            if(val === minVal) return "rgba(220,53,69,0.85)";  // 🔴 Lowest
            return "rgba(54,162,235,0.75)";                    // 🔵 Normal
        });

        return {
            label: kpi,
            data: data,
            backgroundColor: backgroundColors
        };
    });*/
	
	let datasets = selectedKpis.map((kpi, index) => {

    let data = sortableArray.map(item => item.values[kpi] || 0);

    // 🎨 Bold Color Palette
    const colors = [
        "rgba(255,99,132,1)",    // Red
        "rgba(54,162,235,1)",    // Blue
        "rgba(255,206,86,1)",    // Yellow
        "rgba(75,192,192,1)",    // Teal
        "rgba(153,102,255,1)",   // Purple
        "rgba(255,159,64,1)"     // Orange
    ];

    return {
        label: kpi,
        data: data,

        // 🎯 If Line Chart → Make It Bold
        borderColor: type === "line" ? colors[index % colors.length] : undefined,
        backgroundColor: type === "line" ? colors[index % colors.length] : undefined,
        borderWidth: type === "line" ? 4 : 1,      // 🔥 Thicker Line
        tension: type === "line" ? 0.4 : 0,        // Smooth Curve
        fill: false,
        pointRadius: type === "line" ? 5 : 3,      // Bigger Points
        pointHoverRadius: 7
    };
});


    /* ===============================
       AUTO HORIZONTAL SWITCH
    =============================== */
    //let indexAxis = (type === "bar" && labels.length > 20) ? "y" : "x";

    let ctx = document.getElementById("mainChart");

    if(chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: type,
        data: {
            labels: labels,
            datasets: datasets
        },
        options: {
           // indexAxis: indexAxis,
            responsive: true,
            plugins: {
                legend: { display: true },
                datalabels: {
                    anchor: "end",
                    //align: indexAxis === "y" ? "right" : "top",
                    //formatter: (value, ctx) =>`#${ctx.dataIndex + 1}  ${value}`
                }
            }
        },
        plugins: [ChartDataLabels]
    });

    buildHeading();
}


/* ================= HEADING ================= */

function buildHeading(){

    let heading = "Filtered By: ";
    let hasFilter = false;

    document.querySelectorAll(".dynamicFilter").forEach(select=>{
        let field = select.dataset.field;
        let selected = Array.from(select.selectedOptions).map(o=>o.value);

        if(selected.length){
            hasFilter = true;
            heading += `${field} (${selected.join(", ")}) | `;
        }
    });

    let headingEl = document.getElementById("chartHeading");

    if(headingEl){
        headingEl.innerText = hasFilter ? heading : "All Data";
    }
}


/* ================= TABLE ================= */

function renderTable(data) {
	
	if (!data || data.length === 0) {
        document.getElementById("tableContainer").innerHTML =
            "<div class='alert alert-warning'>No data available</div>";

        document.getElementById("paginationContainer").innerHTML = "";
        return;
    }

    filteredData = data;
    const totalPages = Math.ceil(filteredData.length / rowsPerPage);

    if (currentPage > totalPages) currentPage = 1;

    let start = (currentPage - 1) * rowsPerPage;
    let end = start + rowsPerPage;

    let pageData = filteredData.slice(start, end);

    let html = `<div class="table-responsive">
    <table class="table table-bordered table-striped table-sm">
    <thead class="table-dark"><tr>`;

    Object.keys(pageData[0]).forEach(col => {
        html += `<th>${col}</th>`;
    });

    html += `</tr></thead><tbody>`;

    pageData.forEach(row => {
        html += `<tr>`;
        Object.values(row).forEach(val => {
            html += `<td>${val ?? ''}</td>`;
        });
        html += `</tr>`;
    });

    html += `</tbody></table></div>`;

    document.getElementById("tableContainer").innerHTML = html;

    renderPagination(totalPages);
}


function renderPagination(totalPages) {

    let container = document.getElementById("paginationContainer");

    if (totalPages <= 1) {
        container.innerHTML = "";
        return;
    }

    let html = `<nav><ul class="pagination justify-content-center">`;

    // Prev button
    html += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <button class="page-link" onclick="changePage(${currentPage - 1})">Prev</button>
        </li>`;

    // Page numbers (limit to 5 visible)
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    for (let i = startPage; i <= endPage; i++) {
        html += `
        <li class="page-item ${i === currentPage ? 'active' : ''}">
            <button class="page-link" onclick="changePage(${i})">${i}</button>
        </li>`;
    }

    // Next button
    html += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <button class="page-link" onclick="changePage(${currentPage + 1})">Next</button>
        </li>`;

    html += `</ul></nav>`;

    container.innerHTML = html;
}

function changePage(page) {
    if (page < 1) return;

    let totalPages = Math.ceil(filteredData.length / rowsPerPage);
    if (page > totalPages) return;

    currentPage = page;
    renderTable(filteredData);
}


/* ================= EXPORT ================= 

function exportFiltered(){

    if(!filteredData.length){
        alert("No data");
        return;
    }

    // 1️⃣ Create workbook
    let wb = XLSX.utils.book_new();

    // 2️⃣ Add Filtered Data Sheet
    let wsData = XLSX.utils.json_to_sheet(filteredData);
    XLSX.utils.book_append_sheet(wb, wsData, "Filtered Data");


    // 3️⃣ Convert Chart to Image
    let chartCanvas = document.getElementById("mainChart");
    let chartImage = chartCanvas.toDataURL("image/png");

    // 4️⃣ Create Sheet for Chart
    let wsChart = XLSX.utils.aoa_to_sheet([["Dashboard Chart"]]);

    // Required to insert image (SheetJS format)
    if(!wb.Workbook) wb.Workbook = {};
    if(!wb.Workbook.Sheets) wb.Workbook.Sheets = [];

    XLSX.utils.book_append_sheet(wb, wsChart, "Chart");

    if(!wb.Workbook.Media) wb.Workbook.Media = [];

    wb.Workbook.Media.push({
        name: "chart.png",
        data: chartImage.replace(/^data:image\/png;base64,/, ""),
        type: "image/png"
    });

    if(!wb.Workbook.Sheets[1].!images)
        wb.Workbook.Sheets[1].!images = [];

    wb.Workbook.Sheets[1].!images.push({
        name: "chart.png",
        data: chartImage,
        opts: { base64: true },
        position: {
            type: 'twoCellAnchor',
            from: { col: 0, row: 2 },
            to: { col: 8, row: 25 }
        }
    });

    // 5️⃣ Download
    XLSX.writeFile(wb, "Filtered_Dashboard_Report.xlsx");
}*/
function exportFiltered(){

    if(!filteredData.length){
        alert("No data");
        return;
    }

    // Create workbook
    let wb = XLSX.utils.book_new();

    // Add filtered data
    let ws = XLSX.utils.json_to_sheet(filteredData);
    XLSX.utils.book_append_sheet(wb, ws, "Filtered Data");

    // Download Excel
    XLSX.writeFile(wb, "Filtered_Dashboard_Report.xlsx");
}

/* ================= download chart image ================= */
function downloadChartImage(){

    let chartCanvas = document.getElementById("mainChart");
    let link = document.createElement("a");
    link.download = "Dashboard_Chart.png";
    link.href = chartCanvas.toDataURL("image/png");
    link.click();
}

/* ================= FULLSCREEN ================= */

function toggleFullScreen(){
    let elem = document.documentElement;

    if (!document.fullscreenElement) {
        elem.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}


/* ================= UTIL ================= */

function getMultiValues(id){
    return Array.from(document.getElementById(id).selectedOptions)
        .map(o=>o.value);
}
