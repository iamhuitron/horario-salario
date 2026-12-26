/**
 * Mi Horario - 8 a 6 | Control y Calculadora de Horas y Salario
 * Autor: Miguel Delgado Huitrón (@iamhuitron)
 * Fórmulas:
 *   - Duración: =(C2 - B2) * 24
 *   - Pago del Día: = D2 * E2
 *   - Totales: =SUMA(D2:D6), =SUMA(F2:F6)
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
  },
  {
    id: "sabado",
    day: "Sábado",
    subtitle: "Media jornada",
    entrada: "08:00",
    salida: "14:00",
    rate: 60,
    colorClass: "sabado",
    pillLabel: "6 horas"
  }
];

class ScheduleManager {
  constructor() {
    this.schedule = this.loadSavedData() || JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
    const firstRate = this.schedule[0]?.rate ?? 60;
    const allSame = this.schedule.every((item) => Number(item.rate) === Number(firstRate));
    this.globalRate = allSame ? Number(firstRate) : null;
    this.init();
  }

  loadSavedData() {
    try {
      const data = localStorage.getItem("horario_salario_data_v2");
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  saveData() {
    try {
      localStorage.setItem("horario_salario_data_v2", JSON.stringify(this.schedule));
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
    this.showFeedback("Restablecido a los valores predeterminados");
  }

  timeToMinutes(timeStr) {
    if (!timeStr || !timeStr.includes(":")) return 0;
    const [h, m] = timeStr.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  calculateDuration(entrada, salida) {
    const startMin = this.timeToMinutes(entrada);
    let endMin = this.timeToMinutes(salida);
    
    // Soporte para turnos que pasan de medianoche
    if (endMin < startMin) {
      endMin += 24 * 60;
    }

    const totalMinutes = endMin - startMin;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const decimalHours = totalMinutes / 60; // Equivalente a =(C2 - B2) * 24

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

    // Actualizar Totales
    const totHours = Math.floor(totalMinutes / 60);
    const totRemainingMin = totalMinutes % 60;
    const weeklyDurationText = `${totHours} h ${totRemainingMin} min`;

    // Dashboard de Totales
    document.getElementById("totalSalaryDisplay").textContent = this.formatCurrency(totalSalary);
    const uniqueRates = new Set(this.schedule.map((item) => Number(item.rate)));
    const rateLabel = uniqueRates.size === 1
      ? `$${Number([...uniqueRates][0]).toFixed(2)}/h`
      : "tarifa variable";
    document.getElementById("calculationBreakdown").textContent =
      `${totalDecimalHours.toFixed(2)} horas × ${rateLabel} = ${this.formatCurrency(totalSalary)} MXN`;
    
    document.getElementById("totalHoursText").textContent = weeklyDurationText;
    document.getElementById("totalHoursDecimal").textContent = `${totalDecimalHours.toFixed(2)} horas decimales`;
    document.getElementById("footerHoursSummary").textContent = `Total semanal: ${weeklyDurationText}`;

    // Promedios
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
    // Escucha cambios directos en los inputs
    document.querySelectorAll(".entrada-input").forEach(input => {
      input.oninput = (e) => {
        const idx = Number(e.target.dataset.index);
        this.schedule[idx].entrada = e.target.value;
        this.saveData();
      };
      input.onchange = () => {
        this.render();
      };
    });

    document.querySelectorAll(".salida-input").forEach(input => {
      input.oninput = (e) => {
        const idx = Number(e.target.dataset.index);
        this.schedule[idx].salida = e.target.value;
        this.saveData();
      };
      input.onchange = () => {
        this.render();
      };
    });

    document.querySelectorAll(".row-rate-input").forEach(input => {
      input.oninput = (e) => {
        const idx = Number(e.target.dataset.index);
        this.schedule[idx].rate = Math.max(0, Number(e.target.value) || 0);
        const firstRate = this.schedule[0]?.rate ?? 0;
        this.globalRate = this.schedule.every((item) => Number(item.rate) === Number(firstRate))
          ? Number(firstRate)
          : null;
        this.saveData();
      };
      input.onchange = () => {
        this.render();
      };
    });
  }

  calculateAndNotify() {
    // Sincronizar cualquier cambio pendiente en pantalla
    document.querySelectorAll(".entrada-input").forEach(input => {
      const idx = Number(input.dataset.index);
      if (this.schedule[idx]) this.schedule[idx].entrada = input.value;
    });

    document.querySelectorAll(".salida-input").forEach(input => {
      const idx = Number(input.dataset.index);
      if (this.schedule[idx]) this.schedule[idx].salida = input.value;
    });

    document.querySelectorAll(".row-rate-input").forEach(input => {
      const idx = Number(input.dataset.index);
      if (this.schedule[idx]) this.schedule[idx].rate = Number(input.value) || 0;
    });

    const globalRateInput = document.getElementById("globalRateInput");
    if (globalRateInput && globalRateInput.value !== "") {
      this.globalRate = Math.max(0, Number(globalRateInput.value) || 0);
    }

    this.saveData();
    this.render();
    this.triggerHaptic();
    this.showFeedback("✓ ¡Horas y salario calculados con éxito!");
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
      setTimeout(() => toast.remove(), 200);
    }, 2200);
  }

  init() {
    // Input de Pago por Hora Global
    const globalRateInput = document.getElementById("globalRateInput");
    if (this.globalRate !== null) {
      globalRateInput.value = this.globalRate;
      this.updateActivePresetBtn(this.globalRate);
    } else {
      globalRateInput.value = "";
      this.updateActivePresetBtn(-1);
    }
    globalRateInput.addEventListener("input", (e) => {
      const val = Math.max(0, Number(e.target.value) || 0);
      this.setGlobalRate(val);
    });

    // Presets rápidos
    document.querySelectorAll(".preset-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const rate = Number(btn.dataset.rate);
        globalRateInput.value = rate;
        this.setGlobalRate(rate);
        this.triggerHaptic();
      });
    });

    // Botones de acción: Solo Calcular y Restablecer
    const btnCalc = document.getElementById("btnCalculate");
    if (btnCalc) {
      btnCalc.addEventListener("click", () => this.calculateAndNotify());
    }

    const btnReset = document.getElementById("btnResetData");
    if (btnReset) {
      btnReset.addEventListener("click", () => this.resetToDefault());
    }

    this.render();
  }
}

// Iniciar aplicación
window.addEventListener("DOMContentLoaded", () => {
  new ScheduleManager();
});
