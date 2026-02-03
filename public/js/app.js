document.addEventListener("DOMContentLoaded", () => {   
  //tot s'executa després de DOMContentLoaded, quan ja s'ha carregat tot l'html, el que evita problemes de null

  //Es busca a la pàgina tots els elements pel seu ID I es guarda una referència
  //POP-UP
  const abrirBtn = document.getElementById("abrir-accesibilidad");
  const modal = document.getElementById("modal-accesibilidad");
  const modalContenido = modal ? modal.querySelector(".modal-contenido") : null;
  const cerrarBtn = document.getElementById("cerrar-modal");
  
  //BOTONS D'ACCESSIBILITAT
  const fontSizeInput = document.getElementById("font-size");
  const contrasteBtn = document.getElementById("toggle-contraste");
  const colorSelect = document.getElementById("color-theme");
  const resetBtn = document.getElementById("reset-preferencias") || document.getElementById("reset-accesibilidad");
  const espaciadoBtn = document.getElementById("toggle-espaciado");

  // MODOS DE ACCESIBILIDAD
  const daltonismoCheck = document.getElementById("modo-daltonismo");
  const dislexiaCheck = document.getElementById("modo-dislexia");
  const sensibilidadLuzCheck = document.getElementById("modo-sensibilidad-luz");

  // GUARDAR PREFERÈNCIES EN LA BD SI L'USUARI ESTÀ LOGGEJAT
  async function guardarPreferenciasDB(preferences) {
    try {
      const response = await fetch("/guardar-preferencias", {   //fa petició post al servidor per guardar les preferències d'usuari
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(preferences)   //converteix l'objecte preferences a format json
      });
      return await response.json();   //espera resposta del servidor i la converteix de JSON a objecte JavaScript
    } catch (err) {
      console.error("Error guardando preferencias:", err);
    }
  }

  //Funcions per l'accessibilitat del modal
  //OBRIR EL POP UP
  function openModal() {
    if (!modal) return;   //si el modal no existeix
    modal.hidden = false;   //treu l'atribut hidden del modal
    abrirBtn.setAttribute("aria-expanded", "true");

    if (modalContenido) modalContenido.focus();   //posa el focus al contingut del modal

    document.documentElement.style.overflow = "hidden";     //desactiva scroll de la pàgina principal quan està el modal obert

    //deshabilita tot l'alltre contingut perquè el lector de pantalla no es perdi
    document.querySelector("header")?.setAttribute("inert", "");
    document.querySelector("main")?.setAttribute("inert", "");
    document.querySelector("footer")?.setAttribute("inert", "");
  }

  //TANCAR EL POP UP
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;    //fica hidden a true per amagar el modal
    abrirBtn.setAttribute("aria-expanded", "false");

    if (abrirBtn) abrirBtn.focus();   //retorna el focus al botó que obre el modal

    document.documentElement.style.overflow = "";   //reactiva scroll de la pàgina

    //treu l'atribut "inert" de tots els elements que s'aplica al obrir el modal
    document.querySelectorAll("[inert]").forEach(el => el.removeAttribute("inert"));
  }

  // -- OBRIR I TANCAR EL POP UP
  if (abrirBtn && modal) {    //e: element
    abrirBtn.addEventListener("click", (e) => {   //escolta click al botó d'obrir
      e.preventDefault();   //evita que el navegador fagi cap scroll
      openModal();      
    });

    //escolta si es prem l'enter o l'Espai sobre el botó del modal
    abrirBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();      //evita que el navegador fagi cap scroll
        openModal();
      }
    });
  }

  if (cerrarBtn) {
    cerrarBtn.addEventListener("click", (e) => {    //escolta click al botó tancar
      e.preventDefault();
      closeModal();
    });
  }

  if (modal) {
    modal.addEventListener("click", (e) => {          //escolta clicks fora del modal
      if (e.target === modal) {     
        closeModal();
      }
    });
  }

  // Tancar clicant la tecla ESC + focus trap
  document.addEventListener("keydown", (e) => {     
    if (!modal || modal.hidden) return;

    if (e.key === "Escape" || e.key === "Esc") {    //tanca modal amb ESC
      closeModal();
    }

    //focus trap -> impedeix que el focus surti del modal amb el Tabulador
    if (e.key === "Tab") {
      const focusable = modal.querySelectorAll(     //Selecciona tots els elements interactius dins del modal
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;    //si no hi hagués elements no faria res

      //primer i ultim element interactiu
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {   //navegació enrere
        if (document.activeElement === first) {   //si està al primer element i prem Shift+TAb (tirar enrere)
          e.preventDefault();   
          last.focus();     //no surt del modal i salta a l'últim
        }
      } else {    //navegació endavant
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();    //Torna al primer element
        }
      }
    }
  });



  // es llegeixen les preferències d'usuari exportades des del header si existeixen
  const usuarioPrefs = (window.usuarioPreferencias && typeof window.usuarioPreferencias === "object")
    ? window.usuarioPreferencias : {};    //si no existeixen es retorna l'objecte buit  
    //Si és cert -> const usuarioPrefs = window.usuarioPreferencias;
    //Agafa les preferències de la BD

  // es comprova si l'usuari ha iniciat sessio
  const usuarioLogueado = window.usuarioLogueado === true || window.usuarioLogueado === "true";

  //APLICAR PREFERÈNCIES GUARDADES
  const savedSize = usuarioPrefs.fontSize ?? localStorage.getItem("fontSize");    
  //si l'usuari té la preferencia guardada l'agafa, si no agafa la que hi ha guardada a localstorage

  const savedContrast = (typeof usuarioPrefs.altoContraste !== "undefined")   //comprova is existeix a la BD
    ? usuarioPrefs.altoContraste : (localStorage.getItem("highContrast") === "true");   //si no comprova localstorage i converteix a boolean

  const savedEspaciado = (typeof usuarioPrefs.espaciadoAumentado !== "undefined")  
    ? usuarioPrefs.espaciadoAumentado : (localStorage.getItem("espaciadoAumentado") === "true");

  const savedTheme = usuarioPrefs.temaColor ?? localStorage.getItem("colorTheme");

  //Carregar els perfils
  const savedDaltonismo = usuarioPrefs.modoDaltonismo ?? (localStorage.getItem("modoDaltonismo") === "true");
  const savedDislexia = usuarioPrefs.modoDislexia ?? (localStorage.getItem("modoDislexia") === "true");
  const savedSensibilidadLuz = usuarioPrefs.modoSensibilidadLuz ?? (localStorage.getItem("modoSensibilidadLuz") === "true");

  
  // Establir el tema clar si no n'hi ha cap guardat
  if (!savedTheme && !savedSensibilidadLuz) {
    // Si no hi ha cap tema guardat i no està actiu el mode sensibilitat a la llum
    document.body.dataset.theme = "claro";
    localStorage.setItem("colorTheme", "claro");
    if (colorSelect) colorSelect.value = "claro";
  }


  //Aplicar la mida del text
  if (savedSize) {
    // Calcula l'escala: si savedSize = 20, scale = 20/16 = 1.25 (125%)
    // 16 és la mida base per defecte en navegadors
    const scale = parseInt(savedSize) / 16;

    // Aplica l'escala com a variable CSS global
    // Això permet que tots els texts que usin "var(--font-scale)" s'ajustin
    document.documentElement.style.setProperty("--font-scale", scale);

    if (fontSizeInput) {
      //actualitza el valor del slider
      fontSizeInput.value = savedSize;
      fontSizeInput.setAttribute("aria-valuenow", savedSize);
    }
  }

  //Aplicar mode d'alt contrast
  if (savedContrast) {
    document.body.classList.add("alto-contraste");    //afegeix la classe CSS que aplica l'alt contrast
    if (contrasteBtn) {
      contrasteBtn.setAttribute("aria-pressed", "true");
      contrasteBtn.textContent = "Desactivar";    //canvia el text del botó
    }
  }

  //Aplicar l'espaiat de text
  if (savedEspaciado) {
    document.body.classList.add("espaciado-aumentado");     // Afegeix classe CSS que augmenta l'espaiat entre línies i paraules
    if (espaciadoBtn) {
      espaciadoBtn.setAttribute("aria-pressed", "true");
      espaciadoBtn.textContent = "Reducir";     //canvia el text del botó
    }
  }

  //Aplicar el tema de color guardat
  if (savedTheme) {
    // Aplica el tema mitjançant un atribut data
    // CSS usa això: [data-theme="oscuro"] { background: #000; }
    document.body.dataset.theme = savedTheme;
    if (colorSelect) colorSelect.value = savedTheme;    //actualitza el valor del selector
  }

  //Aplicar perfils prestablerts
  if (savedDaltonismo) {
    document.body.classList.add("modo-daltonismo");       //afegeix classe CSS
    if (daltonismoCheck) daltonismoCheck.checked = true;
  }

  if (savedDislexia) {
    document.body.classList.add("modo-dislexia");         //afegeix classe CSS
    if (dislexiaCheck) dislexiaCheck.checked = true;
  }

  if (savedSensibilidadLuz) {
    document.body.classList.add("modo-sensibilidad-luz");     //afegeix classe CSS
    if (sensibilidadLuzCheck) sensibilidadLuzCheck.checked = true;
    document.body.dataset.theme = "oscuro";
    if (colorSelect) colorSelect.value = "oscuro";
  }


  //Actualitzar el selector de Tema
  function actualizarSelectorTema() {
    if (!colorSelect) return;
    
    //comprova si el mode sensibilitat està actiu
    const sensibilidadActiva = document.body.classList.contains("modo-sensibilidad-luz");
    
    if (sensibilidadActiva) {
      // si està actiu deshabilita el selector de tema i aplica el mode fosc
      colorSelect.disabled = true;
      colorSelect.value = "claro";
      colorSelect.style.opacity = "0.5";
      colorSelect.style.cursor = "not-allowed";
    } else {
      //habilita el selector
      colorSelect.disabled = false;
      colorSelect.style.opacity = "1";
      colorSelect.style.cursor = "pointer";
    }
  }

  //Es crida la funció al moment per posar bé l'estat del selector
  actualizarSelectorTema();



  //LISTENERS DELS CONTROLS D'ACCESSIBILITAT

  //FER ELS SWITCHS ACTIVABLES AMB TECLAT
  // Per defecte, els checkboxes es poden activar amb Espai, però no sempre amb Enter
  const switches = document.querySelectorAll('.switch input[type="checkbox"]');
  switches.forEach(switchInput => {       //Itera sobre cada switch per afegir l'event listener
    switchInput.addEventListener("keydown", (e) => {
      // Si es prem Enter o Espai
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault(); // Evitar scroll amb espai
        switchInput.checked = !switchInput.checked; // Toggle - canvia l'estat del switch
        
        // Disparar l'event 'change' manualment per activar els altres listeners
        switchInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  });
  

  // Control de Mida
  if (fontSizeInput) {    
    fontSizeInput.addEventListener("input", (e) => {    //quan l'usuari mou slider
      const size = parseInt(e.target.value);    //obté el valor actual del slider
      const scale = size / 16;

      document.documentElement.style.setProperty("--font-scale", scale);    //aplica a la variable CSS global
      fontSizeInput.setAttribute("aria-valuenow", size);
      localStorage.setItem("fontSize", size);   //guarda a localstorage

      if (usuarioLogueado) {
        guardarPreferenciasDB({ fontSize: size });    //si està loguejat guarda a les seves preferències
      }
    });
  }

  // Contrast
  if (contrasteBtn) {
    contrasteBtn.addEventListener("click", () => {    //click al botó de contrast
      // Toggle de la classe: si la té → la treu, si no la té → l'afegeix
      // classList.toggle() retorna true si l'ha afegit, false si l'ha tret
      const isHigh = document.body.classList.toggle("alto-contraste");
      contrasteBtn.setAttribute("aria-pressed", isHigh);
      contrasteBtn.textContent = isHigh ? "Desactivar" : "Activar";   //canvia el text del botó
      localStorage.setItem("highContrast", isHigh);

      if (usuarioLogueado) {
        guardarPreferenciasDB({ altoContraste: isHigh });
      }
    });
  }

  // Espaiat del text
  if (espaciadoBtn) {
    espaciadoBtn.addEventListener("click", () => {    //click al botó espaiat
      const isAumentado = document.body.classList.toggle("espaciado-aumentado");    //toggle de la classe CSS que augmenta line-height i letter-spacing
      espaciadoBtn.setAttribute("aria-pressed", isAumentado);
      espaciadoBtn.textContent = isAumentado ? "Reducir" : "Aumentar";    //canvia segons l'estat
      localStorage.setItem("espaciadoAumentado", isAumentado);

      if (usuarioLogueado) {
        guardarPreferenciasDB({ espaciadoAumentado: isAumentado });
      }
    });
  }

  // Tema clar/fosc
  if (colorSelect) {
    colorSelect.addEventListener("change", (e) => {     //escolta quan es canvia l'opció del selector
      const theme = e.target.value;     //obté valor
      document.body.dataset.theme = theme;      //aplica el tema mitjançant l'atribut data-theme
      localStorage.setItem("colorTheme", theme);

      if (usuarioLogueado) {
        guardarPreferenciasDB({ temaColor: theme });
      }
    });
  }



// ========================================
// FUNCIÓN HELPER: DESACTIVAR TODOS LOS MODOS
// ========================================
function desactivarTodosModos() {
  // Quitar todas las clases del body
  document.body.classList.remove("modo-daltonismo");
  document.body.classList.remove("modo-dislexia");
  document.body.classList.remove("modo-sensibilidad-luz");
  
  // Desmarcar todos los checkboxes
  if (daltonismoCheck) daltonismoCheck.checked = false;
  if (dislexiaCheck) dislexiaCheck.checked = false;
  if (sensibilidadLuzCheck) sensibilidadLuzCheck.checked = false;
  
  // Limpiar localStorage
  localStorage.removeItem("modoDaltonismo");
  localStorage.removeItem("modoDislexia");
  localStorage.removeItem("modoSensibilidadLuz");
}




//Listeners dels perfils
//PERFIL DALTONISME
if (daltonismoCheck) {
  daltonismoCheck.addEventListener("change", (e) => {   //quan es canvia l'estat del switch
    const isActive = e.target.checked;
    
    if (isActive) {     //si s'activa
      desactivarTodosModos(); // primer desactiva els altres modes (en realitat tots)
      document.body.classList.add("modo-daltonismo");     //afegeix la classe CSS de daltonisme
      daltonismoCheck.checked = true; // torna a marcar el check de daltonisme perquè just abans s'ha desmarcat
      localStorage.setItem("modoDaltonismo", true);
      
      if (usuarioLogueado) {
        guardarPreferenciasDB({ 
          modoDaltonismo: true,
          modoDislexia: false,
          modoSensibilidadLuz: false
        });
      }
    } else {    //si es desactiva
      document.body.classList.remove("modo-daltonismo");
      localStorage.removeItem("modoDaltonismo");    //treu l'item sense deixar residus
      
      if (usuarioLogueado) {
        guardarPreferenciasDB({ modoDaltonismo: false });  
      }
    }
  });
}

//PERFIL DISLEXIA
if (dislexiaCheck) {
  dislexiaCheck.addEventListener("change", (e) => {
    const isActive = e.target.checked;
    
    if (isActive) {        //si s'activa
      desactivarTodosModos();     // primer desactiva els altres modes (en realitat tots)
      document.body.classList.add("modo-dislexia");     //afegeix la classe CSS de dislexia
      dislexiaCheck.checked = true;       // torna a marcar el check de daltonisme perquè just abans s'ha desmarcat
      localStorage.setItem("modoDislexia", true);
      
      if (usuarioLogueado) {
        guardarPreferenciasDB({ 
          modoDaltonismo: false,
          modoDislexia: true,
          modoSensibilidadLuz: false
        });
      }
    } else {
      document.body.classList.remove("modo-dislexia");
      localStorage.removeItem("modoDislexia");
      
      if (usuarioLogueado) {
        guardarPreferenciasDB({ modoDislexia: false });
      }
    }
  });
}


//PERFIL SENSIBILITAT A LA LLUM
if (sensibilidadLuzCheck) {
  sensibilidadLuzCheck.addEventListener("change", (e) => {
    const isActive = e.target.checked;
    
    if (isActive) {     //si s'activa
      desactivarTodosModos();     // primer desactiva els altres modes (en realitat tots)
      document.body.classList.add("modo-sensibilidad-luz");       //afegeix la classe CSS de sensibilitat
      sensibilidadLuzCheck.checked = true;        // torna a marcar el check de daltonisme perquè just abans s'ha desmarcat
      localStorage.setItem("modoSensibilidadLuz", true);
      
      document.body.dataset.theme = "oscuro";
      localStorage.setItem("colorTheme", "oscuro");
      
      if (usuarioLogueado) {
        guardarPreferenciasDB({ 
          modoDaltonismo: false,
          modoDislexia: false,
          modoSensibilidadLuz: true,
          temaColor: "oscuro"
        });
      }
    } else {
      document.body.classList.remove("modo-sensibilidad-luz");
      localStorage.removeItem("modoSensibilidadLuz");
      
      // Mantener tema oscuro por defecto
      document.body.dataset.theme = "claro";
      localStorage.setItem("colorTheme", "claro");
      
      if (usuarioLogueado) {
        guardarPreferenciasDB({ 
          modoSensibilidadLuz: false,
          temaColor: "claro"
        });
      }
    }
    
    actualizarSelectorTema();
  });
}


//RESET DELS VALORS
if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    localStorage.clear();

    //elimina totes les classes
    document.documentElement.style.setProperty("--font-scale", 1);
    document.body.classList.remove("alto-contraste");
    document.body.classList.remove("espaciado-aumentado");
    document.body.classList.remove("modo-daltonismo");
    document.body.classList.remove("modo-dislexia");
    document.body.classList.remove("modo-sensibilidad-luz");
    document.body.dataset.theme = "claro"; 

    //restableix els valors per defecte
    if (fontSizeInput) {
      fontSizeInput.value = 16;
      fontSizeInput.setAttribute("aria-valuenow", "16");
    }
    if (contrasteBtn) {
      contrasteBtn.setAttribute("aria-pressed", "false");
      contrasteBtn.textContent = "Activar";
    }
    if (espaciadoBtn) {
      espaciadoBtn.setAttribute("aria-pressed", "false");
      espaciadoBtn.textContent = "Aumentar";
    }
    if (colorSelect) colorSelect.value = "claro";

    // Desmarca els switchs de cada mode
    if (daltonismoCheck) daltonismoCheck.checked = false;
    if (dislexiaCheck) dislexiaCheck.checked = false;
    if (sensibilidadLuzCheck) sensibilidadLuzCheck.checked = false;

    //actualitza l'estat del selector de tema a mode Clar
    actualizarSelectorTema();

    if (usuarioLogueado) {
      guardarPreferenciasDB({ 
        fontSize: 16, 
        altoContraste: false, 
        espaciadoAumentado: false,
        temaColor: "claro",
        modoDaltonismo: false,
        modoDislexia: false,
        modoSensibilidadLuz: false
      });
    }
  });
}

}); // fi DOMContentLoaded