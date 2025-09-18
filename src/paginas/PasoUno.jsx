import { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ContextoApp } from "../contextos/contextoAppSolo";
import parami from "../png/parami.png";
import alguienmas from "../png/alquienmas.png";
import Header from "../componentes/Header";
import BarraPasos from "../componentes/BarraPasos";
import VolverBoton from "../componentes/VolverBoton";
import "../estilos/pasouno.scss";
import iconCasa from "../png/iconocasa.png";
import iconClinica from "../png/iconohospital.png";


const calcularEdad = (fecha) => {
  if (!fecha) return null;
  const [dia, mes, anio] = fecha.split("-").map(Number);
  const hoy = new Date();
  let edad = hoy.getFullYear() - anio;
  const m = hoy.getMonth() + 1;
  const d = hoy.getDate();
  if (m < mes || (m === mes && d < dia)) {
    edad--;
  }
  return edad;
};

function PasoUno() {
  const { usuario, setUsuario, setPlanSeleccionado } = useContext(ContextoApp);
  const [cargando, setCargando] = useState(true);
  const [tipoSeleccionado, setTipoSeleccionado] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [planesApi, setPlanesApi] = useState([]);
  const [descripcionesApi, setDescripcionesApi] = useState([]);
  const [edadUsuario, setEdadUsuario] = useState(null);
  const navegar = useNavigate();
  const planesRef = useRef(null);
  const isProgrammaticRef = useRef(false);


  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);


  useEffect(() => {
    const obtenerUsuario = async () => {
      try {
        const respuesta = await fetch(
          "https://rimac-front-end-challenge.netlify.app/api/user.json"
        );
        const data = await respuesta.json();
        setUsuario((prev) => ({
          ...prev,
          name: data.name,
          lastName: data.lastName,
          birthDay: data.birthDay,
        }));
        setEdadUsuario(calcularEdad(data.birthDay));
        setCargando(false);
      } catch (error) {
        console.error("Error al obtener usuario:", error);
        setCargando(false);
      }
    };

    if (!usuario?.name) {
      obtenerUsuario();
    } else {
      setEdadUsuario(calcularEdad(usuario.birthDay));
      setCargando(false);
    }
  }, [usuario, setUsuario]);


  useEffect(() => {
    const obtenerPlanes = async () => {
      try {
        const respuesta = await fetch(
          "https://rimac-front-end-challenge.netlify.app/api/plans.json"
        );
        const data = await respuesta.json();


        const planesFiltrados = data.list.filter((p) => edadUsuario <= p.age);

        const planes = planesFiltrados.map((p, idx) => ({
          titulo: p.name,
          precio: `S/${p.price} al mes`,
          detalles: p.description,
          icon: idx % 2 === 0 ? iconCasa : iconClinica,
          recomendado: idx === 1,
        }));

        setPlanesApi(planes);
        setDescripcionesApi(data.list.map((p) => p.description));
      } catch (error) {
        console.error("Error al obtener planes:", error);
      }
    };

    if (edadUsuario !== null) {
      obtenerPlanes();
    }
  }, [edadUsuario]);

  const seleccionarPlan = (titulo, precio) => {
    setPlanSeleccionado({ plan: titulo, precio });
    navegar("/resumen");
  };

  const seleccionarTipo = (tipo) => {
    setTipoSeleccionado(tipo);
    setCurrentIndex(0);
  };

  const manejarKey = (e, tipo) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      seleccionarTipo(tipo);
    }
  };


  const planesParaOtro = [
    {
      titulo: "Plan en Casa",
      precio: "S/37.05 al mes",
      detalles: descripcionesApi[0] || [],
      icon: iconCasa,
      recomendado: false,
    },
    {
      titulo: "Plan en Casa y Clínica",
      precio: "S/94.05 al mes",
      detalles: descripcionesApi[1] || [],
      icon: iconClinica,
      recomendado: true,
    },
    {
      titulo: "Plan en Casa + Chequeo",
      precio: "S/46.55 al mes",
      detalles: descripcionesApi[3] || [],
      icon: iconCasa,
      recomendado: false,
    },
  ];

  const displayedPlans =
    tipoSeleccionado === "mio"
      ? planesApi
      : tipoSeleccionado === "otro"
      ? planesParaOtro
      : [];

  const total = displayedPlans.length;

  const next = () => {
    if (currentIndex < total - 1) setCurrentIndex((prev) => prev + 1);
  };
  const prev = () => {
    if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
  };

  useEffect(() => {
    if (!tipoSeleccionado || isMobile) return;
    const el = planesRef.current;
    if (!el) return;
    const onScroll = () => {
      if (isProgrammaticRef.current) return;
      const children = Array.from(el.children);
      const scrollLeft = el.scrollLeft;
      const containerCenter = scrollLeft + el.clientWidth / 2;
      let bestIndex = 0;
      let minDiff = Infinity;
      children.forEach((child, idx) => {
        const childCenter = child.offsetLeft + child.clientWidth / 2;
        const diff = Math.abs(containerCenter - childCenter);
        if (diff < minDiff) {
          minDiff = diff;
          bestIndex = idx;
        }
      });
      setCurrentIndex(bestIndex);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [tipoSeleccionado, isMobile]);

  if (cargando || !usuario) return null;

  return (
    <>
      <div className="inicio-pagina">
        <Header />
        <BarraPasos actual={1} />
        <div className="paso-uno">
          <div className="volver-wrapper">
            <VolverBoton to="/">Volver</VolverBoton>
          </div>
          <h1>{usuario.name}, ¿para quién deseas cotizar?</h1>
          <p>Selecciona la opción que se ajuste más a tus necesidades.</p>

          <div className="opciones">
            <div
              className={`tarjeta ${tipoSeleccionado === "mio" ? "seleccionada" : ""}`}
              onClick={() => seleccionarTipo("mio")}
              onKeyDown={(e) => manejarKey(e, "mio")}
              role="button"
              tabIndex={0}
              aria-pressed={tipoSeleccionado === "mio"}
            >
              <div className="radio-wrapper">
                <input
                  type="radio"
                  name="tipo"
                  checked={tipoSeleccionado === "mio"}
                  readOnly
                  aria-label="Seleccionar Para mí"
                />
                <div className="fake-circle" />
              </div>
              <img src={parami} alt="Para mí" />
              <h3>Para mí</h3>
              <p>Cotiza tu seguro de salud y agrega familiares si así lo deseas.</p>
            </div>

            <div
              className={`tarjeta ${tipoSeleccionado === "otro" ? "seleccionada" : ""}`}
              onClick={() => seleccionarTipo("otro")}
              onKeyDown={(e) => manejarKey(e, "otro")}
              role="button"
              tabIndex={0}
              aria-pressed={tipoSeleccionado === "otro"}
            >
              <div className="radio-wrapper">
                <input
                  type="radio"
                  name="tipo"
                  checked={tipoSeleccionado === "otro"}
                  readOnly
                  aria-label="Seleccionar Para alguien más"
                />
                <div className="fake-circle" />
              </div>
              <img src={alguienmas} alt="Para alguien más" />
              <h3>Para alguien más</h3>
              <p>Realiza una cotización para alguien diferente a ti.</p>
            </div>
          </div>

          {tipoSeleccionado && total > 0 && (
            <div className="planes-wrapper">
              {isMobile ? (
                <>
                  <ComponentePlan
                    key={displayedPlans[currentIndex].titulo}
                    titulo={displayedPlans[currentIndex].titulo}
                    precio={displayedPlans[currentIndex].precio}
                    detalles={displayedPlans[currentIndex].detalles}
                    recomendado={displayedPlans[currentIndex].recomendado}
                    icon={displayedPlans[currentIndex].icon}
                    onSeleccionar={seleccionarPlan}
                  />
                  <div className="carousel-controls">
                    <button
                      onClick={prev}
                      aria-label="Anterior"
                      disabled={currentIndex === 0}
                      className="arrow left"
                    >
                      ←
                    </button>
                    <span className="counter">
                      {currentIndex + 1} / {total}
                    </span>
                    <button
                      onClick={next}
                      aria-label="Siguiente"
                      disabled={currentIndex === total - 1}
                      className="arrow right"
                    >
                      →
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="planes" ref={planesRef}>
                    {displayedPlans.map(({ titulo, precio, detalles, icon, recomendado }) => (
                      <ComponentePlan
                        key={titulo}
                        titulo={titulo}
                        precio={precio}
                        detalles={detalles}
                        recomendado={recomendado}
                        icon={icon}
                        onSeleccionar={seleccionarPlan}
                      />
                    ))}
                  </div>
                  <div className="carousel-controls">
                    <button
                      onClick={prev}
                      aria-label="Anterior"
                      disabled={currentIndex === 0}
                      className="arrow left"
                    >
                      ←
                    </button>
                    <span className="counter">
                      {total > 0 ? currentIndex + 1 : 0} / {total}
                    </span>
                    <button
                      onClick={next}
                      aria-label="Siguiente"
                      disabled={currentIndex === total - 1}
                      className="arrow right"
                    >
                      →
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function ComponentePlan({ titulo, precio, detalles, recomendado, onSeleccionar, icon }) {
  return (
    <div className="tarjeta-plan">
      {recomendado && <span className="badge-recomendado">Plan recomendado</span>}

      <div className="header">
        <div className="titulo-wrapper">
          <h4>{titulo}</h4>
          <div className="subtitulo-plan">COSTO DEL PLAN</div>
          <div className="precio">{precio}</div>
        </div>
        {icon && (
          <div className="icono-plan">
            <img src={icon} alt={`${titulo} icono`} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="divisor" />

      <ul className="detalles">
        {detalles.map((linea, i) => (
          <li key={i}>{linea}</li>
        ))}
      </ul>

      <button onClick={() => onSeleccionar(titulo, precio)} aria-label={`Seleccionar ${titulo}`}>
        Seleccionar Plan
      </button>
    </div>
  );
}

export default PasoUno;
