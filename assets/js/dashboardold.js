let sectorChart = null;
let monthlyChart = null;


function loadColumnSelectors(columns) {

	const xField = document.getElementById("xField");
	const yField = document.getElementById("yField");

	xField.innerHTML = "";
	yField.innerHTML = "";

	columns.forEach(col => {
		xField.innerHTML += `<option value="${col}">${col}</option>`;
		yField.innerHTML += `<option value="${col}">${col}</option>`;
	});
}
/* ==============================
   MAIN LOAD FUNCTION
============================== */
function loadData(){

    let month  = document.getElementById("month").value;
    let sector = document.getElementById("sector").value;
    let ba     = document.getElementById("ba").value;

    fetch(`fetch_data.php?month=${encodeURIComponent(month)}&sector=${encodeURIComponent(sector)}&ba=${encodeURIComponent(ba)}`)
    .then(res => res.json())
    .then(data => {



		loadColumnSelectors(response.columns);

        /* ===== LOAD DROPDOWNS (ONLY FIRST TIME) ===== */
        loadDropdown("month", data.months);
        loadDropdown("sector", data.sectors);
        loadDropdown("ba", data.bas);

        /* ===== KPI SECTION ===== */
        //document.getElementById("totalSRC").innerText = data.totalAmount.toLocaleString();
        //document.getElementById("totalBA").innerText  = data.totalBA;

        //document.getElementById("strongSector").innerText = data.strong ?? "-";
        //document.getElementById("weakSector").innerText   = data.weak ?? "-";

        document.getElementById("kpiRevenue").innerHTML =
            "₹ " + data.totalAmount.toLocaleString();

        document.getElementById("kpiBA").innerHTML =
            data.totalBA;

        document.getElementById("kpiStrong").innerHTML =
            data.strong ?? "-";

        document.getElementById("kpiGrowth").innerHTML =
            (data.growth ?? 0).toFixed(2) + " %";

        /* ===== Growth Indicator ===== */
        let growth = parseFloat(data.growth) || 0;
        let growthHTML = "";

        if(growth > 0){
            growthHTML = `<span class="text-success">▲ ${growth.toFixed(2)}%</span>`;
        }else{
            growthHTML = `<span class="text-danger">▼ ${growth.toFixed(2)}%</span>`;
        }

       // document.getElementById("growthIndicator").innerHTML = growthHTML;

        /* ==============================
           MONTHLY TREND CHART
        ============================== */

        let mLabels = Object.keys(data.monthlyTotals || {});
        let mValues = Object.values(data.monthlyTotals || {});

        let mCtx = document.getElementById("monthlyChart");

        if(mCtx){

            if(monthlyChart) monthlyChart.destroy();

            monthlyChart = new Chart(mCtx,{
                type:'line',
                data:{
                    labels:mLabels,
                    datasets:[{
                        label:'Monthly SRC Total',
                        data:mValues,
                        borderColor:'#e74c3c',
                        backgroundColor:'rgba(231,76,60,0.2)',
                        fill:true,
                        tension:0.4
                    }]
                },
                options:{
                    responsive:true,
                    plugins:{
                        title:{
                            display:true,
                            text:'Monthly Comparison Trend',
                            font:{
                                size:22,
                                weight:'bold'
                            }
                        },
                        subtitle:{
                            display:true,
                            text:`Filtered For: ${month || "All Months"} | ${sector || "All Sectors"} | ${ba || "All BA"}`,
                            font:{
                                size:14,
                                style:'italic'
                            }
                        },
                        legend:{ position:'top' },
                        datalabels:{
                            align:'top',
                            formatter:value=>value.toLocaleString()
                        }
                    }
                },
                plugins:[ChartDataLabels]
            });
        }

        /* ==============================
           SECTOR BAR CHART
        ============================== */

        let labels = Object.keys(data.sectorTotals || {});
        let values = Object.values(data.sectorTotals || {});

        let sCtx = document.getElementById("sectorChart");

        if(sCtx){

            if(sectorChart) sectorChart.destroy();

            sectorChart = new Chart(sCtx,{
                type:'bar',
                data:{
                    labels:labels,
                    datasets:[{
                        label:'Sector Performance (SRC Total)',
                        data:values,
                        backgroundColor:[
                            '#1abc9c','#3498db','#9b59b6',
                            '#e67e22','#e74c3c'
                        ]
                    }]
                },
                options:{
                    responsive:true,
                    plugins:{
                        title:{
                            display:true,
                            text:'Sector Wise Performance',
                            font:{
                                size:18,
                                weight:'bold'
                            }
                        },
                        datalabels:{
                            anchor:'end',
                            align:'top',
                            font:{weight:'bold'},
                            formatter:value=>value.toLocaleString()
                        }
                    },
                    animation:{duration:1200}
                },
                plugins:[ChartDataLabels]
            });
        }

    });
}

/* ==============================
   FILTER BUTTON CLICK
============================== */
document.getElementById("applyFilter")
.addEventListener("click", function(){
    loadData();
});


/* ==============================
   EXPORT FUNCTION
============================== */
function exportChart(){

    if(!monthlyChart) return;

    let month  = document.getElementById("month").value || "All";
    let sector = document.getElementById("sector").value || "All";
    let ba     = document.getElementById("ba").value || "All";

    let fileName = `Monthly_Trend_${month}_${sector}_${ba}.png`;

    let link = document.createElement('a');
    link.download = fileName;
    link.href = monthlyChart.toBase64Image();
    link.click();
}


/* ==============================
   DROPDOWN LOADER
============================== */
function loadDropdown(id, values){

    let select = document.getElementById(id);

    if(!select || select.options.length > 1) return;

    values.forEach(val=>{
        let opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
    });
}

function uploadFile(){

    let fileInput = document.getElementById("excel_file");
    let file = fileInput.files[0];

    if(!file){
        alert("Please select a file first.");
        return;
    }

    let formData = new FormData();
    formData.append("excel_file", file);

    let xhr = new XMLHttpRequest();
    xhr.open("POST", "upload.php", true);

    let progressWrapper = document.getElementById("uploadProgressWrapper");
    let progressBar = document.getElementById("uploadProgress");
    let status = document.getElementById("uploadStatus");

    progressWrapper.style.display = "block";
    status.innerHTML = "";

    /* ===== Upload Progress ===== */
    xhr.upload.onprogress = function(e){
        if(e.lengthComputable){
            let percent = Math.round((e.loaded / e.total) * 100);
            progressBar.style.width = percent + "%";
            progressBar.innerHTML = percent + "%";
        }
    };

    /* ===== Upload Complete ===== */
    xhr.onload = function(){

        if(xhr.status === 200){

            progressBar.classList.remove("progress-bar-animated");
            status.innerHTML = "✅ Upload Completed Successfully!";
            status.classList.add("text-success");

            // Reload dashboard data
            setTimeout(()=>{
                loadData();
            },1000);

        }else{
            status.innerHTML = "❌ Upload Failed!";
            status.classList.add("text-danger");
        }
    };

    xhr.send(formData);
}

function applyFilter() {
    const month = document.getElementById("monthFilter").value;
    const sector = document.getElementById("sectorFilter").value;
    const source = document.getElementById("sourceFilter").value;

    const filteredData = window.allData.filter(d =>
        (!month || d.month === month) &&
        (!sector || d.sector === sector) &&
        (!source || d.src === source)
    );

    console.log(filteredData);

    updateDashboard(filteredData);
}

function populateFilters(data) {
    const months = [...new Set(data.map(d => d.month))];
    const sectors = [...new Set(data.map(d => d.sector))];
    const sources = [...new Set(data.map(d => d.src))];

    const monthSelect = document.getElementById("monthFilter");
    const sectorSelect = document.getElementById("sectorFilter");
    const sourceSelect = document.getElementById("sourceFilter");

    monthSelect.innerHTML = '<option value="">All Months</option>';
    sectorSelect.innerHTML = '<option value="">All Sectors</option>';
    sourceSelect.innerHTML = '<option value="">All Sources</option>';

    months.forEach(m => monthSelect.innerHTML += `<option value="${m}">${m}</option>`);
    sectors.forEach(s => sectorSelect.innerHTML += `<option value="${s}">${s}</option>`);
    sources.forEach(s => sourceSelect.innerHTML += `<option value="${s}">${s}</option>`);
}

function applyCondition(data, field, condition, value) {

    return data.filter(row => {

        const cellValue = row[field];

        switch(condition) {
            case "=": return cellValue == value;
            case ">": return cellValue > value;
            case "<": return cellValue < value;
            case "!=": return cellValue != value;
            case "between":
                let [min, max] = value.split(",");
                return cellValue >= min && cellValue <= max;
            default: return true;
        }
    });
}
function generateChart(data) {

    const xField = document.getElementById("xField").value;
    const yField = document.getElementById("yField").value;
    const chartType = document.getElementById("chartType").value;

    let labels = data.map(d => d[xField]);
    let values = data.map(d => parseFloat(d[yField]));

    if(window.dynamicChart) window.dynamicChart.destroy();

    window.dynamicChart = new Chart(
        document.getElementById("monthlyChart"),
        {
            type: chartType,
            data: {
                labels: labels,
                datasets: [{
                    label: yField,
                    data: values,
                    backgroundColor: "#3498db"
                }]
            }
        }
    );
}
function updateKPI(data, field) {
    const total = data.reduce((sum, row) =>
        sum + (parseFloat(row[field]) || 0), 0);

    document.getElementById("kpiRevenue").innerText = total.toLocaleString();
}

/* ==============================
   INITIAL LOAD
============================== */
loadData();
