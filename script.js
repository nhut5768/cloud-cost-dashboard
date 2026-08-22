const BUDGET = 5000000;
const ALERT_THRESHOLD = 4000000;
const CURRENT_MONTH_INDEX = 5;

const RESOURCES = [
  {
    name: 'Web Server 01',
    type: 'Compute/VM',
    runtime: '720 giờ',
    status: 'Đang chạy',
    statusClass: 'badge-green',
    costMin: 800000,
    costMax: 1500000,
    cost: 1200000
  },
  {
    name: 'Database MySQL',
    type: 'Database',
    runtime: '720 giờ',
    status: 'Đang chạy',
    statusClass: 'badge-green',
    costMin: 700000,
    costMax: 1200000,
    cost: 950000
  },
  {
    name: 'Storage Backup',
    type: 'Storage',
    runtime: '30 ngày',
    status: 'Cần tối ưu',
    statusClass: 'badge-yellow',
    costMin: 300000,
    costMax: 600000,
    cost: 450000
  },
  {
    name: 'Test Server',
    type: 'Compute/VM',
    runtime: '720 giờ',
    status: 'Chi phí cao',
    statusClass: 'badge-red',
    costMin: 600000,
    costMax: 1100000,
    cost: 850000
  },
  {
    name: 'Load Balancer',
    type: 'Network',
    runtime: '720 giờ',
    status: 'Đang chạy',
    statusClass: 'badge-green',
    costMin: 300000,
    costMax: 550000,
    cost: 400000
  }
];

let costChart = null;

document.addEventListener('DOMContentLoaded', function () {
  initCostChart();
  initUpdateButton();
});

function formatCost(amount) {
  return amount.toLocaleString('vi-VN') + ' VNĐ';
}

function randomCost(min, max) {
  const value = min + Math.random() * (max - min);
  return Math.round(value / 10000) * 10000;
}

function calculateTotal() {
  return RESOURCES.reduce(function (sum, resource) {
    return sum + resource.cost;
  }, 0);
}

function updateTable() {
  const rows = document.querySelectorAll('.resource-table tbody tr');

  RESOURCES.forEach(function (resource, index) {
    const row = rows[index];
    if (!row) return;

    const cells = row.querySelectorAll('td');
    cells[3].textContent = formatCost(resource.cost);
  });
}

function updateTotalStat(total) {
  const totalEl = document.querySelector('.stats-grid .stat-card:first-child .stat-value');
  if (totalEl) {
    totalEl.textContent = formatCost(total);
  }
}

function updateBudgetProgress(total) {
  const percent = Math.min(100, Math.round((total / BUDGET) * 100));
  const progressFill = document.querySelector('.stats-grid .stat-card:nth-child(2) .progress-fill');
  const progressText = document.querySelector('.stats-grid .stat-card:nth-child(2) .progress-text');

  if (progressFill) {
    progressFill.style.width = percent + '%';
  }

  if (progressText) {
    progressText.textContent = 'Đã dùng ' + percent + '%';
  }
}

function updateAlertStat(total) {
  const alertCard = document.querySelector('.stats-grid .stat-card:nth-child(4)');
  if (!alertCard) return;

  const alertValue = alertCard.querySelector('.stat-value');
  const alertIcon = alertCard.querySelector('.stat-icon');
  const count = total > ALERT_THRESHOLD ? 3 : 2;

  if (alertValue) {
    alertValue.textContent = String(count);
  }

  if (count === 3) {
    alertCard.style.borderColor = '#ef4444';
    alertCard.style.background = '#fffbeb';
    if (alertValue) alertValue.style.color = '#dc2626';
    if (alertIcon) {
      alertIcon.style.background = '#fee2e2';
      alertIcon.style.color = '#dc2626';
    }
  } else {
    alertCard.style.borderColor = '';
    alertCard.style.background = '';
    if (alertValue) alertValue.style.color = '';
    if (alertIcon) {
      alertIcon.style.background = '';
      alertIcon.style.color = '';
    }
  }
}

function updateChart(total) {
  if (!costChart) return;

  costChart.data.datasets[0].data[CURRENT_MONTH_INDEX] = total;
  costChart.update();
}

function showToast() {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.classList.add('show');

  setTimeout(function () {
    toast.classList.remove('show');
  }, 3000);
}

function refreshCosts() {
  RESOURCES.forEach(function (resource) {
    resource.cost = randomCost(resource.costMin, resource.costMax);
  });

  const total = calculateTotal();

  updateTable();
  updateTotalStat(total);
  updateBudgetProgress(total);
  updateAlertStat(total);
  updateChart(total);
  showToast();
}

function initCostChart() {
  const ctx = document.getElementById('costChart');
  if (!ctx) return;

  costChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8'],
      datasets: [{
        label: 'Chi phí (VNĐ)',
        data: [2800000, 3100000, 2950000, 3400000, 3600000, 3850000],
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)',
          'rgba(59, 130, 246, 0.7)',
          'rgba(59, 130, 246, 0.7)',
          'rgba(59, 130, 246, 0.7)',
          'rgba(59, 130, 246, 0.7)',
          'rgba(37, 99, 235, 0.9)'
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(37, 99, 235, 1)'
        ],
        borderWidth: 1,
        borderRadius: 6,
        borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              const value = context.parsed.y;
              return 'Chi phí: ' + value.toLocaleString('vi-VN') + ' VNĐ';
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            callback: function (value) {
              if (value >= 1000000) {
                return (value / 1000000).toFixed(1) + ' tr';
              }
              return value.toLocaleString('vi-VN');
            }
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  });
}

function initUpdateButton() {
  const btnUpdate = document.getElementById('btn-update');
  if (!btnUpdate) return;

  btnUpdate.addEventListener('click', refreshCosts);
}
