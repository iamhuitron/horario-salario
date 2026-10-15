# 📱 Mi Horario - 8 a 6 | Calculadora Semanal de Horas & Salario

<p align="left">
  <strong>Aplicación Móvil para Android (APK) y Web para Control de Asistencia, Cálculo de Horas Laboradas y Salario Semanal</strong><br>
  Diseñado y desarrollado por <a href="https://github.com/iamhuitron"><strong>Miguel Delgado Huitrón</strong></a> (<code>@iamhuitron</code>)
</p>

<p align="left">
  <img src="https://img.shields.io/badge/Plataforma-Android_APK-3DDC84?style=flat-square&logo=android&logoColor=white" alt="Android" />
  <img src="https://img.shields.io/badge/Java-JDK_17-ED8B00?style=flat-square&logo=openjdk&logoColor=white" alt="Java" />
  <img src="https://img.shields.io/badge/Gradle-8.7-02303A?style=flat-square&logo=gradle&logoColor=white" alt="Gradle" />
  <img src="https://img.shields.io/badge/Fórmulas-Excel_%2F_Sheets-217346?style=flat-square&logo=microsoftexcel&logoColor=white" alt="Excel" />
  <img src="https://img.shields.io/badge/Licencia-MIT-blue?style=flat-square" alt="MIT" />
</p>

---

## 📌 Descripción del Proyecto

Esta aplicación móvil (entregada en formato **APK instalable**) replica con máxima fidelidad visual el diseño pastel organizado de la plantilla semanal *"Mi Horario - 8 a 6"*, incorporando de manera interactiva las **2 columnas clave de compensación económica**:
- **Pago por Hora (Columna E)**
- **Pago del Día (Columna F)**

Permite registrar entradas y salidas diarias, calculando en tiempo real tanto la duración en formato humano legible (`10 h 26 min`) como en horas decimales (`10.43 hrs`), sumando las horas totales de la semana y el salario acumulado según la tarifa por hora asignada.

---

## 📊 Estructura de la Tabla (6 Columnas)

| Columna | Nombre de Campo | Descripción / Fórmula Aplicada | Ejemplo de Datos |
| :--- | :--- | :--- | :--- |
| **A** | **DÍA** | Nombre del día con indicador de jornada y color distintivo | `Miércoles` (Jornada larga) |
| **B** | **ENTRADA** | Hora de ingreso al centro de trabajo | `07:34` |
| **C** | **SALIDA** | Hora de salida del centro de trabajo | `18:00` |
| **D** | **DURACIÓN** | `=(C2 - B2) * 24` (Convierte la diferencia de tiempo en número decimal) | `10 h 26 min` *(10.43 hrs)* |
| **E** | **PAGO X HORA** | Tarifa horaria en pesos mexicanos | `$60.00` o `$80.00` |
| **F** | **PAGO DEL DÍA** | `=D2 * E2` (Duración decimal por pago de la hora) | `$625.80` |

### 🧮 Fórmulas de Totales al Pie de la Tabla:
- **Total de horas semanales:** `=SUMA(D2:D6)` &rarr; **44 h 39 min** *(44.65 horas)*
- **Total de salario semanal:** `=SUMA(F2:F6)`:
  - A **$60 / hora**: `44.65 × 60` = **$2,679.00 MXN**
  - A **$80 / hora**: `44.65 × 80` = **$3,572.00 MXN**

---

## 🎨 Paleta de Colores por Día (Insignias Pastel)

La interfaz incluye las mismas cápsulas de color pastel que la maqueta de referencia:
- 🔵 **Lunes:** Fondo `#D8E9F8` · Texto `#1E40AF` · Indicador `#60A5FA` *(Inicio de semana)*
- 🟢 **Martes:** Fondo `#D1F4E0` · Texto `#166534` · Indicador `#34D399` *(Jornada larga)*
- 🟣 **Miércoles:** Fondo `#E9D5FF` · Texto `#6B21A8` · Indicador `#C084FC` *(Jornada larga)*
- 🟠 **Jueves:** Fondo `#FFEDD5` · Texto `#9A3412` · Indicador `#FBBF24` *(Jornada larga)*
- 🔴 **Viernes:** Fondo `#FFE4E6` · Texto `#9F1239` · Indicador `#F87171` *(Jornada extendida)*
- 🩵 **Sábado:** Fondo `#CFFAFE` · Texto `#0E7490` · Indicador `#06B6D4` *(Media jornada / Fin de semana)*

---

## 🚀 Descarga e Instalación del APK en Android

1. Ve a la sección de **[Releases](https://github.com/iamhuitron/horario-salario/releases)** del repositorio.
2. Descarga el archivo compilado **`MiHorario-v1.0.2.apk`**.
3. En tu dispositivo Android, abre el archivo descargado.
4. Si el sistema te lo solicita, autoriza *"Instalar aplicaciones de fuentes desconocidas"*.
5. ¡Listo! Abre la aplicación **Mi Horario** desde tu cajón de aplicaciones.

---

## ⚡ Características Principales

1. **Edición Directa en Pantalla:** Modifica cualquier campo (hora de entrada, salida o tarifa) directamente desde la tabla de la app en tu celular.
2. **Botón Calcular:** Presiona el botón principal *"Calcular Horas y Salario"* para procesar las fórmulas matemáticas `(Salida - Entrada) * 24` y `Duración * Pago x Hora` con confirmación háptica y visual inmediata.
3. **Selector Rápido de Tarifas:** Botones de acceso rápido para `$60`, `$80`, `$100` y `$120` por hora, además de campo numérico libre.
4. **Botón Restablecer:** Regresa todos los datos a los valores exactos de la foto original en un solo toque.
5. **Persistencia Local:** Los horarios y tarifas que ingreses se guardan en el dispositivo para que no tengas que volver a capturarlos al abrir la app.

---

## 🛠️ Arquitectura Técnica

```
horario-salario/
├── .github/workflows/
│   └── build-apk.yml           # Pipeline CI/CD que compila el APK y genera la Release
├── app/
│   ├── build.gradle            # Configuración de compilación Android (SDK 34)
│   └── src/main/
│       ├── AndroidManifest.xml # Manifiesto Android y permisos
│       ├── java/               # Código Java Android (MainActivity y WebAppInterface)
│       ├── res/                # Recursos nativos (iconos vectoriales, colores, estilos)
│       └── assets/             # Interfaz web responsive embebida (HTML5, CSS3, JS)
├── build.gradle                # Build script raíz
├── settings.gradle             # Configuración de módulos Gradle
├── index.html                  # Versión para navegador / demo
├── style.css                   # Sistema de diseño y maquetación
├── app.js                      # Motor matemático y manejador de eventos
└── README.md
```

---

## 📄 Licencia

Este proyecto está bajo la licencia **MIT**. Desarrollado con esmero por [Miguel Delgado Huitrón](https://github.com/iamhuitron).
