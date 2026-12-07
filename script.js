document.addEventListener("DOMContentLoaded", () => {
  const SEGMENT_DATA = {
    "con-vehiculo": {
      vehicles: [
        { id: "auto-eco", label: "Auto híbrido / eléctrico", icon: "🚙" },
        { id: "scooter", label: "Scooter eléctrico", icon: "🛴" },
        { id: "bici-elec", label: "Bicicleta eléctrica", icon: "⚡" }
      ],
      recommendedId: "scooter",
      recommendedText: "Recomendado: Scooter eléctrico",
      reason: "Para trayectos ágiles en zona urbana con tráfico moderado, ahorra tiempo y evita congestión.",
      goldPath: "M 110 375 L 365 375 L 365 238 L 585 238 L 585 85 L 680 85",
      invalidRoutes: [
        {
          street: "Av. Principal (cdras. 4 a 8)",
          reason: "Mantenimiento vial y repavimentación en carril central hasta las 18:00."
        },
        {
          street: "Calle Los Robles",
          reason: "Choque vehicular leve bloquea un carril con presencia policial."
        },
        {
          street: "Av. del Parque",
          reason: "Trabajos de drenaje pluvial y desvío señalizado."
        }
      ]
    },
    "sin-vehiculo": {
      vehicles: [
        { id: "bici-comp", label: "Bicicleta pública", icon: "🚲" },
        { id: "scooter-comp", label: "Scooter compartido", icon: "🛴" },
        { id: "bus-sost", label: "Bus sostenible", icon: "🚌" }
      ],
      recommendedId: "bici-comp",
      recommendedText: "Recomendado: Bicicleta pública",
      reason: "Ruta conectada a ciclovías seguras, cero emisiones y tiempo estimado muy competitivo.",
      goldPath: "M 110 375 L 110 165 L 240 165 L 240 85 L 465 85 L 680 85",
      invalidRoutes: [
        {
          street: "Ciclovía Av. Universitaria",
          reason: "Mantenimiento de bolardos y limpieza de calzada en tramo norte."
        },
        {
          street: "Paradero Jr. Unión",
          reason: "Choque de dos unidades cerca del cruce; embarque movido 60 m."
        },
        {
          street: "Pasaje Las Flores",
          reason: "Obra de veredas en ejecución; usa ruta alterna señalizada."
        }
      ]
    },
    "delivery": {
      vehicles: [
        { id: "moto-elec", label: "Moto eléctrica de reparto", icon: "🛵" },
        { id: "cargo-bike", label: "Bicicleta de carga", icon: "🚴" },
        { id: "furgon-elec", label: "Furgón eléctrico ligero", icon: "🚐" }
      ],
      recommendedId: "cargo-bike",
      recommendedText: "Recomendado: Bicicleta de carga",
      reason: "Entrega más rápida en zonas comerciales peatonales y calles con restricción vehicular.",
      goldPath: "M 110 375 L 240 375 L 240 165 L 465 165 L 585 165 L 585 85 L 680 85",
      invalidRoutes: [
        {
          street: "Av. Comercio",
          reason: "Mantenimiento de alumbrado y descarga restringida en horario punta."
        },
        {
          street: "Calle San Martín",
          reason: "Choque de repartidor detenido; vía temporalmente congestionada."
        },
        {
          street: "Av. Circunvalación Sur",
          reason: "Mantenimiento de asfalto con cierre parcial de carril."
        }
      ]
    }
  };

  let currentSegment = "con-vehiculo";
  let selectedVehicleId = SEGMENT_DATA["con-vehiculo"].recommendedId;
  let ignoreSuggestions = false;
  let singleUseActive = false;

  const appShell = document.querySelector(".app-shell");
  const viewButtons = document.querySelectorAll(".view-btn");
  const searchTrigger = document.getElementById("searchTrigger");
  const searchRouteBox = document.getElementById("searchRouteBox");
  const btnCollapseRoute = document.getElementById("btnCollapseRoute");
  const btnApplyRoute = document.getElementById("btnApplyRoute");
  const inputOrigin = document.getElementById("inputOrigin");
  const inputDestination = document.getElementById("inputDestination");

  const segmentCards = document.querySelectorAll(".segment-card");
  const vehiclesList = document.getElementById("vehiclesList");
  const recommendedVehicleText = document.getElementById("recommendedVehicleText");
  const recommendationReason = document.getElementById("recommendationReason");
  const routeGold = document.getElementById("routeGold");
  const invalidRoutesList = document.getElementById("invalidRoutesList");
  const statusBanner = document.getElementById("statusBanner");

  const loadingModal = document.getElementById("loadingModal");
  const loadingTitle = document.getElementById("loadingTitle");
  const loadingMessage = document.getElementById("loadingMessage");

  const inclusiveModal = document.getElementById("inclusiveModal");
  const inclusiveDestinationLabel = document.getElementById("inclusiveDestinationLabel");
  const btnInclusiveInfo = document.getElementById("btnInclusiveInfo");

  const voiceModal = document.getElementById("voiceModal");
  const btnVoice = document.getElementById("btnVoice");
  const voiceFeedback = document.getElementById("voiceFeedback");
  const voiceCmdChips = document.querySelectorAll(".voice-cmd-chip");

  const singleUseModal = document.getElementById("singleUseModal");
  const btnSingleUse = document.getElementById("btnSingleUse");
  const btnConfirmSingleUse = document.getElementById("btnConfirmSingleUse");

  const btnStartJourney = document.getElementById("btnStartJourney");
  const btnIgnoreSuggestions = document.getElementById("btnIgnoreSuggestions");

  function showLoading(title = "Cargando...", message = "Actualizando información de tu ruta.", duration = 650, callback = null) {
    loadingTitle.textContent = title;
    loadingMessage.textContent = message;
    loadingModal.hidden = false;

    window.setTimeout(() => {
      loadingModal.hidden = true;
      if (typeof callback === "function") {
        callback();
      }
    }, duration);
  }

  function renderVehicles() {
    const data = SEGMENT_DATA[currentSegment];
    recommendedVehicleText.textContent = data.recommendedText;
    recommendationReason.textContent = data.reason;
    routeGold.setAttribute("d", data.goldPath);

    vehiclesList.innerHTML = "";
    data.vehicles.forEach((veh) => {
      const isRecommended = veh.id === data.recommendedId;
      const isSelected = veh.id === selectedVehicleId;

      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "vehicle-chip";
      if (isSelected) chip.classList.add("selected");
      if (isRecommended) chip.classList.add("recommended-chip");
      chip.setAttribute("role", "radio");
      chip.setAttribute("aria-checked", String(isSelected));

      chip.innerHTML = `
        <span>${veh.icon}</span>
        <span>${veh.label}</span>
        ${isRecommended ? '<span aria-label="Vehículo recomendado">⭐</span>' : ""}
      `;

      chip.addEventListener("click", () => {
        selectedVehicleId = veh.id;
        renderVehicles();
        showLoading(
          "Cargando vehículo...",
          `Ajustando ruta para ${veh.label}.`,
          500,
          () => {
            statusBanner.textContent = `Seleccionaste: ${veh.label}${isRecommended ? " (opción recomendada ⭐)" : ""}.`;
          }
        );
      });

      vehiclesList.appendChild(chip);
    });
  }

  function renderInvalidRoutes() {
    const data = SEGMENT_DATA[currentSegment];
    invalidRoutesList.innerHTML = "";

    data.invalidRoutes.forEach((item) => {
      const li = document.createElement("li");
      li.className = "invalid-route-item";
      li.innerHTML = `
        <span class="invalid-street-name">${item.street}</span>
        <span class="invalid-reason">${item.reason}</span>
      `;
      invalidRoutesList.appendChild(li);
    });
  }

  viewButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      viewButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.getAttribute("data-view");

      appShell.classList.remove("force-mobile", "force-desktop");
      if (mode === "mobile") {
        appShell.classList.add("force-mobile");
      } else if (mode === "desktop") {
        appShell.classList.add("force-desktop");
      }

      showLoading("Cambiando vista...", "Adaptando la interfaz a tu pantalla.", 450);
    });
  });

  searchTrigger.addEventListener("click", () => {
    const isExpanded = searchTrigger.getAttribute("aria-expanded") === "true";
    const nextState = !isExpanded;
    searchTrigger.setAttribute("aria-expanded", String(nextState));
    searchRouteBox.hidden = !nextState;
    if (nextState) {
      inputDestination.focus();
    }
  });

  btnCollapseRoute.addEventListener("click", () => {
    searchTrigger.setAttribute("aria-expanded", "false");
    searchRouteBox.hidden = true;
  });

  btnApplyRoute.addEventListener("click", () => {
    const originVal = inputOrigin.value.trim() || "Tu ubicación actual";
    const destVal = inputDestination.value.trim() || "Destino seleccionado";
    showLoading("Buscando ruta...", `Calculando trayecto desde ${originVal} hacia ${destVal}.`, 750, () => {
      inclusiveDestinationLabel.textContent = `Destino: ${destVal}`;
      statusBanner.textContent = `Trayecto: ${originVal} → ${destVal}. Ruta recomendada en dorado.`;
    });
  });

  segmentCards.forEach((card) => {
    card.addEventListener("click", () => {
      segmentCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");

      currentSegment = card.getAttribute("data-segment");
      selectedVehicleId = SEGMENT_DATA[currentSegment].recommendedId;

      showLoading("Actualizando segmento...", "Cargando vehículos, ruta recomendada y alertas de tu zona.", 600, () => {
        renderVehicles();
        renderInvalidRoutes();
        statusBanner.textContent = `Segmento activo: ${card.querySelector(".segment-title").textContent}.`;
      });
    });
  });

  btnIgnoreSuggestions.addEventListener("click", () => {
    showLoading("Actualizando viaje...", "Configurando recorrido libre sin sugerencias automáticas.", 550, () => {
      ignoreSuggestions = !ignoreSuggestions;
      btnIgnoreSuggestions.classList.toggle("active-bypass", ignoreSuggestions);
      statusBanner.textContent = ignoreSuggestions
        ? "Modo libre activo: continuarás el viaje sin seguir las sugerencias de la app."
        : "Sugerencias de la app reactivadas para tu viaje.";
    });
  });

  btnStartJourney.addEventListener("click", () => {
    const destVal = inputDestination.value.trim() || "tu destino";
    showLoading("Iniciando viaje...", `Preparando guía hacia ${destVal}.`, 750, () => {
      statusBanner.textContent = `Viaje en marcha hacia ${destVal}. ¡Buen trayecto!`;
    });
  });

  btnInclusiveInfo.addEventListener("click", () => {
    showLoading("Consultando accesibilidad...", "Revisando ascensores, escaleras mecánicas y rampas.", 500, () => {
      inclusiveModal.hidden = false;
    });
  });

  btnVoice.addEventListener("click", () => {
    showLoading("Activando voz...", "Preparando modo manos ocupadas.", 450, () => {
      voiceFeedback.textContent = "Listo: toca un comando de ejemplo o habla para controlar la app.";
      voiceModal.hidden = false;
    });
  });

  voiceCmdChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.getAttribute("data-cmd");
      if (cmd === "buscar") {
        voiceModal.hidden = true;
        searchTrigger.setAttribute("aria-expanded", "true");
        searchRouteBox.hidden = false;
        inputDestination.focus();
        statusBanner.textContent = "Comando por voz: campos 'De dónde' y 'Hacia dónde' abiertos.";
      } else if (cmd === "seguir") {
        voiceModal.hidden = true;
        ignoreSuggestions = true;
        btnIgnoreSuggestions.classList.add("active-bypass");
        statusBanner.textContent = "Comando por voz: siguiendo viaje sin sugerencias.";
      } else if (cmd === "inclusivo") {
        voiceModal.hidden = true;
        inclusiveModal.hidden = false;
      }
    });
  });

  btnSingleUse.addEventListener("click", () => {
    singleUseModal.hidden = false;
  });

  btnConfirmSingleUse.addEventListener("click", () => {
    singleUseModal.hidden = true;
    showLoading("Borrando datos...", "Eliminando ubicación y datos sensibles de pago.", 750, () => {
      singleUseActive = true;
      btnSingleUse.classList.add("active-mode");
      inputOrigin.value = "";
      inputDestination.value = "";
      statusBanner.textContent = "Modo de un solo uso activado: datos de ubicación y pago borrados.";
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modalId = btn.getAttribute("data-close-modal");
      const target = document.getElementById(modalId);
      if (target) target.hidden = true;
    });
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.hidden = true;
      }
    });
  });

  renderVehicles();
  renderInvalidRoutes();
});
