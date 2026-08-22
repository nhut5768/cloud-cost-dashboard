const DEFAULT_BUDGET = 5000000;
const BUDGET_STORAGE_KEY = 'cloudcost_budget';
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
let monthlyBudget = DEFAULT_BUDGET;

const dom = {};

document.addEventListener('DOMContentLoaded', function () {
  cacheDomElements();
  loadBudgetFromStorage();
  initCostChart();
  initNavigation();
  initUpdateButton();
  initBudgetSettings();
  updateDashboard(calculateTotal());
});

function cacheDomElements() {
  dom.totalCost = document.getElementById('stat-total-cost');
  dom.budgetValue = document.getElementById('stat-budget');
  dom.progressFill = document.getElementById('budget-progress-fill');
  dom.progressText = document.getElementById('budget-progress-text');
  dom.alertCount = document.getElementById('stat-alert-count');
  dom.alertCard = document.querySelector('.stats-grid .stat-card:nth-child(4)');
  dom.alertIcon = dom.alertCard ? dom.alertCard.querySelector('.stat-icon') : null;
  dom.alertNearMsg = document.getElementById('alert-near-budget-msg');
  dom.budgetBanner = document.getElementById('budget-exceeded-banner');
  dom.budgetExceededText = document.getElementById('budget-exceeded-text');
  dom.lastUpdated = document.getElementById('last-updated');
  dom.budgetInput = document.getElementById('budget-input');
  dom.btnSaveBudget = document.getElementById('btn-save-budget');
  dom.btnUpdate = document.getElementById('btn-update');
  dom.toast = document.getElementById('toast');
  dom.navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  dom.tableRows = document.querySelectorAll('.resource-table tbody tr');
}

function formatCost(amount) {
  return amount.toLocaleString('vi-VN') + ' VNĐ';
}

function formatDateTimeVi(date) {
  const time = date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const day = date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  return time + ' ' + day;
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

function loadBudgetFromStorage() {
  const stored = localStorage.getItem(BUDGET_STORAGE_KEY);
  if (stored === null) return;

  const parsed = parseInt(stored, 10);
  if (!isNaN(parsed) && parsed > 0) {
    monthlyBudget = parsed;
  }
}

function saveBudgetToStorage() {
  localStorage.setItem(BUDGET_STORAGE_KEY, String(monthlyBudget));
}

function updateTable() {
  RESOURCES.forEach(function (resource, index) {
    const row = dom.tableRows[index];
    if (!row) return;

    const cells = row.querySelectorAll('td');
    cells[3].textContent = formatCost(resource.cost);
  });
}

function updateTotalStat(total) {
  if (dom.totalCost) {
    dom.totalCost.textContent = formatCost(total);
  }
}

function updateBudgetDisplay(total) {
  if (dom.budgetValue) {
    dom.budgetValue.textContent = formatCost(monthlyBudget);
  }

  if (dom.budgetInput) {
    dom.budgetInput.value = monthlyBudget;
  }

  const percent = monthlyBudget > 0
    ? Math.min(100, Math.round((total / monthlyBudget) * 100))
    : 0;

  if (dom.progressFill) {
    dom.progressFill.style.width = percent + '%';
  }

  if (dom.progressText) {
    dom.progressText.textContent = 'Đã dùng ' + percent + '%';
  }
}

function updateAlerts(total) {
  const isOverBudget = total > monthlyBudget;
  const isNearBudget = total >= ALERT_THRESHOLD && !isOverBudget;
  const showAlertState = isNearBudget || isOverBudget;
  const alertCount = total >= ALERT_THRESHOLD || isOverBudget ? 3 : 2;

  if (dom.alertCount) {
    dom.alertCount.textContent = String(alertCount);
  }

  if (dom.alertNearMsg) {
    if (isNearBudget) {
      dom.alertNearMsg.hidden = false;
      dom.alertNearMsg.textContent = 'Chi phí đang gần vượt ngân sách';
    } else {
      dom.alertNearMsg.hidden = true;
    }
  }

  if (dom.alertCard) {
    if (showAlertState) {
      dom.alertCard.style.borderColor = '#ef4444';
      dom.alertCard.style.background = '#fffbeb';
      if (dom.alertCount) dom.alertCount.style.color = '#dc2626';
      if (dom.alertIcon) {
        dom.alertIcon.style.background = '#fee2e2';
        dom.alertIcon.style.color = '#dc2626';
      }
    } else {
      dom.alertCard.style.borderColor = '';
      dom.alertCard.style.background = '';
      if (dom.alertCount) dom.alertCount.style.color = '';
      if (dom.alertIcon) {
        dom.alertIcon.style.background = '';
        dom.alertIcon.style.color = '';
      }
    }
  }

  if (dom.budgetBanner) {
    if (isOverBudget) {
      dom.budgetBanner.hidden = false;
      if (dom.budgetExceededText) {
        dom.budgetExceededText.textContent =
          'Chi phí đã vượt ngân sách tháng! (' +
          formatCost(total) + ' / ' + formatCost(monthlyBudget) + ')';
      }
    } else {
      dom.budgetBanner.hidden = true;
    }
  }
}

function updateChart(total) {
  if (!costChart) return;

  costChart.data.datasets[0].data[CURRENT_MONTH_INDEX] = total;
  costChart.update();
}

function updateLastUpdated() {
  if (!dom.lastUpdated) return;

  dom.lastUpdated.textContent =
    'Cập nhật lần cuối: ' + formatDateTimeVi(new Date());
}

function updateDashboard(total) {
  updateTotalStat(total);
  updateBudgetDisplay(total);
  updateAlerts(total);
}

function showToast(message) {
  if (!dom.toast) return;

  const textEl = dom.toast.querySelector('span');
  if (textEl && message) {
    textEl.textContent = message;
  }

  dom.toast.classList.add('show');

  setTimeout(function () {
    dom.toast.classList.remove('show');
  }, 3000);
}

function refreshCosts() {
  RESOURCES.forEach(function (resource) {
    resource.cost = randomCost(resource.costMin, resource.costMax);
  });

  const total = calculateTotal();

  updateTable();
  updateDashboard(total);
  updateChart(total);
  updateLastUpdated();
  showToast('Đã cập nhật dữ liệu chi phí cloud!');
}

function initNavigation() {
  dom.navItems.forEach(function (navItem) {
    navItem.addEventListener('click', function (event) {
      event.preventDefault();

      const targetId = navItem.getAttribute('href');
      if (!targetId || targetId.charAt(0) !== '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      dom.navItems.forEach(function (item) {
        item.classList.remove('active');
      });
      navItem.classList.add('active');
    });
  });
}

function initUpdateButton() {
  if (!dom.btnUpdate) return;

  dom.btnUpdate.addEventListener('click', refreshCosts);
}

function initBudgetSettings() {
  if (!dom.btnSaveBudget || !dom.budgetInput) return;

  dom.btnSaveBudget.addEventListener('click', function () {
    const value = parseInt(dom.budgetInput.value, 10);

    if (isNaN(value) || value <= 0) {
      showToast('Vui lòng nhập ngân sách hợp lệ!');
      return;
    }

    monthlyBudget = value;
    saveBudgetToStorage();

    const total = calculateTotal();
    updateDashboard(total);
    showToast('Đã lưu ngân sách tháng!');
  });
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
        data: [2800000, 3100000, 2950000, 3400000, 3600000, calculateTotal()],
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
