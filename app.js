/**
 * Mi Horario y Salario - Core Logic
 * Author: Miguel Delgado Huitrón (@iamhuitron)
 * Implements formulas:
 *   Duration: =(C - B) * 24
 *   Daily Wage: = D * E
 *   Weekly Totals: =SUMA(D2:D6), =SUMA(F2:F6)
 */

const DEFAULT_SCHEDULE = [
  {
    id: "lunes",
    day: "Lunes",
    subtitle: "Inicio de semana",
    entrada: "07:00",
    salida: "09:00",
    rate: 60,
    colorClass: "lunes",
    pillLabel: "2 horas"
  },
  {
    id: "martes",
    day: "Martes",
    subtitle: "Jornada larga",
    entrada: "08:15",
    salida: "18:15",
    rate: 60,
    colorClass: "martes",
    pillLabel: "10 horas"
  },
  {
    id: "miercoles",
    day: "Miércoles",
    subtitle: "Jornada larga",
    entrada: "07:34",
    salida: "18:00",
    rate: 60,
    colorClass: "miercoles",
    pillLabel: "10 h 26 min"
  },
  {
    id: "jueves",
    day: "Jueves",
    subtitle: "Jornada larga",
    entrada: "08:17",
    salida: "18:35",
    rate: 60,
    colorClass: "jueves",
    pillLabel: "10 h 18 min"
  },
  {
    id: "viernes",
    day: "Viernes",
    subtitle: "Jornada extendida",
    entrada: "08:15",
    salida: "20:00",
    rate: 60,
    colorClass: "viernes",
    pillLabel: "11 h 45 min"
  }
];

class ScheduleManager {
  constructor() {
    this.schedule = this.loadSavedData() || JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
    this.globalRate = 60;
    this.init();
  }

  loadSavedData() {
    try {
      const data = localStorage.getItem("horario_salario_data");
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  saveData() {
    try {
      localStorage.setItem("horario_salario_data", JSON.stringify(this.schedule));
    } catch (e) {
      console.warn("Storage not available", e);
    }
  }

  resetToDefault() {
    this.schedule = JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
    this.globalRate = 60;
    document.getElementById("globalRateInput").value = "60";
    this.updateActivePresetBtn(60);
    this.saveData();
    this.render();
    this.triggerHaptic();
    this.showFeedback("Restablecido a los valores originales de la imagen");
  }

  timeToMinutes(timeStr) {
    if (!timeStr || !timeStr.includes(":")) return 0;
    const [h, m] = timeStr.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  calculateDuration(entrada, salida) {
    const startMin = this.timeToMinutes(entrada);
    let endMin = this.timeToMinutes(salida);
    
    // Support overnight shifts
    if (endMin < startMin) {
      endMin += 24 * 60;
    }

    const totalMinutes = endMin - startMin;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const decimalHours = totalMinutes / 60; // Equivalent to =(C2 - B2) * 24

    let formattedText = "";
    if (minutes === 0) {
      formattedText = `${hours} horas`;
    } else {
      formattedText = `${hours} h ${String(minutes).padStart(2, "0")} min`;
    }

    return {
      minutes: totalMinutes,
      hours,
      remainingMinutes: minutes,
      decimal: decimalHours,
      formattedText
    };
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 2
    }).format(amount);
  }

  render() {
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    let totalMinutes = 0;
    let totalDecimalHours = 0;
    let totalSalary = 0;

    this.schedule.forEach((item, index) => {
      const duration = this.calculateDuration(item.entrada, item.salida);
      const dayWage = duration.decimal * item.rate;

      totalMinutes += duration.minutes;
      totalDecimalHours += duration.decimal;
      totalSalary += dayWage;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="col-day">
          <div class="day-cell">
            <div class="day-header-row">
              <span class="day-name">${item.day}</span>
              <span class="status-dot ${item.colorClass}"></span>
            </div>
            <span class="day-subtitle">${item.subtitle}</span>
          </div>
        </td>
        <td class="col-time">
          <div class="time-input-wrap">
            <input type="time" class="time-input entrada-input" data-index="${index}" value="${item.entrada}">
          </div>
        </td>
        <td class="col-time">
          <div class="time-input-wrap">
            <input type="time" class="time-input salida-input" data-index="${index}" value="${item.salida}">
          </div>
        </td>
        <td class="col-duration">
          <div class="duration-cell">
            <span class="duration-pill ${item.colorClass}">
              ${duration.formattedText}
            </span>
            <span class="decimal-hint">${duration.decimal.toFixed(2)} hrs</span>
          </div>
        </td>
        <td class="col-rate">
          <div class="rate-cell-input">
            <span>$</span>
            <input type="number" min="0" step="5" class="row-rate-input" data-index="${index}" value="${item.rate}">
          </div>
        </td>
        <td class="col-pay">
          <div class="daily-pay-cell">
            <span class="daily-pay-amount">${this.formatCurrency(dayWage)}</span>
            <span class="daily-formula-note">${duration.decimal.toFixed(2)}h × $${item.rate}</span>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Update Totals
    const totHours = Math.floor(totalMinutes / 60);
    const totRemainingMin = totalMinutes % 60;
    const weeklyDurationText = `${totHours} h ${totRemainingMin} min`;

    // Totals Dashboard
    document.getElementById("totalSalaryDisplay").textContent = this.formatCurrency(totalSalary);
    document.getElementById("calculationBreakdown").textContent = 
      `${totalDecimalHours.toFixed(2)} horas × $${this.globalRate.toFixed(2)}/h = ${this.formatCurrency(totalSalary)} MXN`;
    
    document.getElementById("totalHoursText").textContent = weeklyDurationText;
    document.getElementById("totalHoursDecimal").textContent = `${totalDecimalHours.toFixed(2)} horas decimales`;
    document.getElementById("footerHoursSummary").textContent = `Total semanal: ${weeklyDurationText}`;

    // Averages
    const daysCount = this.schedule.length || 1;
    const avgMin = Math.round(totalMinutes / daysCount);
    const avgH = Math.floor(avgMin / 60);
    const avgM = avgMin % 60;
    document.getElementById("avgDailyHours").textContent = `${avgH} h ${avgM} min / día`;
    document.getElementById("avgDailyPay").textContent = `${this.formatCurrency(totalSalary / daysCount)} / día`;

    this.attachEventListeners();
  }

  setGlobalRate(rate) {
    this.globalRate = Number(rate);
    this.schedule.forEach(item => {
      item.rate = this.globalRate;
    });
    this.updateActivePresetBtn(this.globalRate);
    this.saveData();
    this.render();
  }

  updateActivePresetBtn(rate) {
    document.querySelectorAll(".preset-btn").forEach(btn => {
      if (Number(btn.dataset.rate) === Number(rate)) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
  }

  attachEventListeners() {
    // Time & Rate Inputs in Table
    document.querySelectorAll(".entrada-input").forEach(input => {
      input.onchange = (e) => {
        const idx = Number(e.target.dataset.index);
        this.schedule[idx].entrada = e.target.value;
        this.saveData();
        this.render();
      };
    });

    document.querySelectorAll(".salida-input").forEach(input => {
      input.onchange = (e) => {
        const idx = Number(e.target.dataset.index);
        this.schedule[idx].salida = e.target.value;
        this.saveData();
        this.render();
      };
    });

    document.querySelectorAll(".row-rate-input").forEach(input => {
      input.onchange = (e) => {
        const idx = Number(e.target.dataset.index);
        this.schedule[idx].rate = Number(e.target.value) || 0;
        this.saveData();
        this.render();
      };
    });
  }

  generateReportText() {
    let report = `📅 *MI HORARIO Y SALARIO SEMANAL*\n`;
    report += `Horario: 8 a 6 | 5 días trabajados\n`;
    report += `--------------------------------------\n`;

    let totalHrs = 0;
    let totalSal = 0;

    this.schedule.forEach(item => {
      const dur = this.calculateDuration(item.entrada, item.salida);
      const wage = dur.decimal * item.rate;
      totalHrs += dur.decimal;
      totalSal += wage;

      report += `• *${item.day}*: ${item.entrada} a ${item.salida} (${dur.formattedText} / ${dur.decimal.toFixed(2)}h) -> ${this.formatCurrency(wage)}\n`;
    });

    report += `--------------------------------------\n`;
    report += `⏱️ *Total Horas*: ${totalHrs.toFixed(2)} hrs\n`;
    report += `💵 *Tarifa Promedio*: $${this.globalRate}/h\n`;
    report += `💰 *SALARIO TOTAL*: ${this.formatCurrency(totalSal)} MXN\n`;
    report += `\n_Generado automáticamente con Mi Horario (App APK)_`;

    return report;
  }

  shareWhatsApp() {
    const text = this.generateReportText();
    this.triggerHaptic();

    if (window.Android && typeof window.Android.shareText === "function") {
      window.Android.shareText(text);
    } else if (navigator.share) {
      navigator.share({
        title: "Mi Horario y Salario",
        text: text
      }).catch(() => {
        this.openWhatsAppWeb(text);
      });
    } else {
      this.openWhatsAppWeb(text);
    }
  }

  openWhatsAppWeb(text) {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
    this.showFeedback("Reporte listo para WhatsApp");
  }

  exportExcelCSV() {
    let csv = "DÍA,ENTRADA,SALIDA,DURACIÓN_HORAS,FORMATO_HORAS,PAGO_X_HORA,PAGO_DEL_DÍA\n";
    
    let totalHrs = 0;
    let totalPay = 0;

    this.schedule.forEach(item => {
      const dur = this.calculateDuration(item.entrada, item.salida);
      const pay = dur.decimal * item.rate;
      totalHrs += dur.decimal;
      totalPay += pay;
      csv += `"${item.day}","${item.entrada}","${item.salida}",${dur.decimal.toFixed(2)},"${dur.formattedText}",${item.rate},${pay.toFixed(2)}\n`;
    });

    csv += `\n"TOTALES","","","${totalHrs.toFixed(2)}","","","${totalPay.toFixed(2)}"\n`;
    csv += `"FORMULAS EXCEL:","D2=(C2-B2)*24","F2=D2*E2","TOTAL_HORAS==SUMA(D2:D6)","","TOTAL_SALARIO==SUMA(F2:F6)",""\n`;

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Mi_Horario_Salario_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.triggerHaptic();
    this.showFeedback("Archivo CSV exportado (abrir en Excel o Sheets)");
  }

  triggerHaptic() {
    if (window.Android && typeof window.Android.vibrate === "function") {
      window.Android.vibrate(35);
    } else if (navigator.vibrate) {
      navigator.vibrate(35);
    }
  }

  showFeedback(msg) {
    if (window.Android && typeof window.Android.showToast === "function") {
      window.Android.showToast(msg);
      return;
    }

    const toast = document.createElement("div");
    toast.textContent = msg;
    toast.style.position = "fixed";
    toast.style.bottom = "24px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.background = "#1E293B";
    toast.style.color = "#FFFFFF";
    toast.style.padding = "10px 18px";
    toast.style.borderRadius = "9999px";
    toast.style.fontSize = "13px";
    toast.style.fontWeight = "600";
    toast.style.boxShadow = "0 6px 18px rgba(0,0,0,0.2)";
    toast.style.zIndex = "9999";
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.2s, transform 0.2s";

    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateX(-50%) translateY(-6px)";
    }, 10);

    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => document.body.removeChild(toast), 200);
    }, 2200);
  }

  init() {
    // Global Rate Input
    const globalRateInput = document.getElementById("globalRateInput");
    globalRateInput.value = this.globalRate;
    globalRateInput.addEventListener("input", (e) => {
      const val = Number(e.target.value) || 0;
      this.setGlobalRate(val);
    });

    // Preset Buttons
    document.querySelectorAll(".preset-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const rate = Number(btn.dataset.rate);
        globalRateInput.value = rate;
        this.setGlobalRate(rate);
        this.triggerHaptic();
      });
    });

    // Actions
    document.getElementById("btnShareWhatsApp").addEventListener("click", () => this.shareWhatsApp());
    document.getElementById("btnExportExcel").addEventListener("click", () => this.exportExcelCSV());
    document.getElementById("btnResetData").addEventListener("click", () => this.resetToDefault());

    this.render();
  }
}

// Start app
window.addEventListener("DOMContentLoaded", () => {
  new ScheduleManager();
});
