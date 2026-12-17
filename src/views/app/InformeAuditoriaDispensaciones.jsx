import React from "react";
import { Table } from "reactstrap";
import { Scrollbars } from "react-custom-scrollbars";
import { gsUrlApi } from "config/configServer";
import ReactHTMLTableToExcel from "react-html-table-to-excel";
import Button from "components/button/Button";
import { Ring } from "react-awesome-spinners";
import { Modal } from "reactstrap";
import Select from "react-select";
import { confirmAlert } from "react-confirm-alert";
import TablePagination from "@material-ui/core/TablePagination";
import { Bar } from "react-chartjs-2";

const arrayMeses = [
  { value: 1, label: "Enero" },
  { value: 2, label: "Febrero" },
  { value: 3, label: "Marzo" },
  { value: 4, label: "Abril" },
  { value: 5, label: "Mayo" },
  { value: 6, label: "Junio" },
  { value: 7, label: "Julio" },
  { value: 8, label: "Agosto" },
  { value: 9, label: "Septiembre" },
  { value: 10, label: "Octubre" },
  { value: 11, label: "Noviembre" },
  { value: 12, label: "Diciembre" },
];

const arrayAnos = [
  { value: 2023, label: "2023" },
  { value: 2024, label: "2024" },
  { value: 2025, label: "2025" },
  { value: 2026, label: "2026" },
  { value: 2027, label: "2027" },
  { value: 2028, label: "2028" },
  { value: 2029, label: "2029" },
  { value: 2030, label: "2030" },
  { value: 2030, label: "2030" },
  { value: 2031, label: "2031" },
  { value: 2032, label: "2032" },
  { value: 2033, label: "2033" },
];

class InformePrescripciones extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      selected: [],
      ArrayDispensaciones: [],
      preload: false,
      arraySedes: [],
      Sede: null,
      dueDate: null,
      startDate: new Date(),
      Aprovechamiento: true,
      rowsPerPage: 25,
      page: 0,
      Ano: { value: new Date().getFullYear(), label: new Date().getFullYear() },
      mesesSeleccionado: [new Date().getMonth() + 1],
      fechaDay:
        new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          .toISOString()
          .slice(0, 10) + "T00:00",
      fechaDay2: new Date().toISOString().slice(0, 10) + "T23:59",
      vistaActiva: "detalle",
      vistaGraficaModo: "card",
    };
  }

  componentDidMount = () => {
    this.ListarSedes();
    this.CargarUnidades();
  };
  CargarUnidades = async () => {
    const arrayBodegas = JSON.parse(localStorage.getItem("Bodegas")) || [];

    this.setState((state) => ({
      ...state,
      arrayBodegas: arrayBodegas,
    }));
  };

  ListarSedes = () => {
    fetch(gsUrlApi + "/empresa_sedes/listar/1", {
      method: "GET",
      body: JSON.stringify(),
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => data)
      .then((data) => {
        let items = [];
        let lstDatos = data.datos;
        for (let i = 0; i < lstDatos.length; i++) {
          let objAcciones = {};
          objAcciones.value = lstDatos[i].Codigo;
          objAcciones.label = lstDatos[i].Codigo + " - " + lstDatos[i].Nombre;
          items.push(objAcciones);
        }
        this.setState((state) => ({
          ...state,
          arraySedes: items,
        }));
      })
      .catch((err) => {
        this.setState((state) => ({
          ...state,
          preload: false,
        }));
      });
  };

  CambiarSelect = (data) => {
    this.setState((state) => ({
      ...state,
      Sede: data,
    }));
  };

  CambiarAnos = (data) => {
    this.setState((state) => ({
      ...state,
      Ano: data,
    }));
    const menorMes = this.state.mesesSeleccionado.reduce((menor, actual) =>
      actual.value < menor.value ? actual : menor,
    );
    const mayorMes = this.state.mesesSeleccionado.reduce((mayor, actual) =>
      actual.value > mayor.value ? actual : mayor,
    );
    this.setState((state) => ({
      ...state,
      fechaDay:
        new Date(data.value, menorMes.value - 1, 1).toISOString().slice(0, 10) +
        "T00:00",
    }));
    this.setState((state) => ({
      ...state,
      fechaDay2:
        new Date(data.value, mayorMes.value, 0).toISOString().slice(0, 10) +
        "T23:59",
    }));
  };

  CambiarBodega = (data) => {
    this.setState((state) => ({
      ...state,
      CodigoBodega: data,
    }));
  };

  Filtrar = () => {
    if (!this.state.fechaDay || !this.state.fechaDay2) {
      confirmAlert({
        title: "Aviso!",
        message: "Debe seleccionar un rango de fechas",
        buttons: [
          {
            label: "Aceptar",
            onClick: () => {},
          },
        ],
      });
      return;
    }
    this.setState((state) => ({
      ...state,
      preload: true,
    }));
    fetch(gsUrlApi + "/prescripciones/informeAuditoria", {
      method: "POST",
      body: JSON.stringify({
        FechaInicio: this.state.fechaDay,
        FechaFin: this.state.fechaDay2,
        Sede: this.state.Sede ? this.state.Sede.value : null,
        CodigoBodega: this.state.CodigoBodega
          ? this.state.CodigoBodega.value
          : null,
        EstadoArchivadas: this.state.EstadoArchivadas
          ? this.state.EstadoArchivadas
          : null,
      }),
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json",
      },
    })
      .then((res) => res.json())
      .then((data) => data)
      .then((data) => {
        let lstDatos = data.datos;
        this.setState((state) => ({
          ...state,
          ArrayDispensaciones: lstDatos,
          page: 0,
        }));
        this.setState((state) => ({
          ...state,
          preload: false,
        }));
      })
      .catch((err) => {
        this.setState((state) => ({
          ...state,
          preload: false,
        }));
      });
  };

  CambiarFecha = (data) => {
    let valor = data.target.value;
    if (valor) {
      this.setState((state) => ({
        ...state,
        fechaDay: valor,
      }));
    }
  };
  CambiarHora = (data) => {
    if (data) {
      this.setState((state) => ({
        ...state,
        HoraDay: data,
      }));
    }
  };

  CambiarHora2 = (data) => {
    if (data) {
      this.setState((state) => ({
        ...state,
        HoraDay: data,
      }));
    }
  };

  CambiarFecha2 = (data) => {
    let valor = data.target.value;
    if (valor) {
      this.setState((state) => ({
        ...state,
        fechaDay2: valor,
      }));
    }
  };

  handleChangeDueDate = (data) => {};

  Archivadas = (event) => {
    if (event.target) {
      if (event.target.checked === true) {
        this.setState((state) => ({
          ...state,
          EstadoArchivadas: true,
        }));
      } else {
        this.setState((state) => ({
          ...state,
          EstadoArchivadas: false,
        }));
      }
    }
  };

  handleChangePage = (event, newPage) => {
    this.setState((state) => ({
      ...state,
      page: newPage,
    }));
  };

  handleChangeRowsPerPage = (event) => {
    this.setState((state) => ({
      ...state,
      rowsPerPage: parseInt(event.target.value, 10),
      page: 0,
    }));
  };

  cambiarVista = (vistaActiva) => {
    this.setState((state) => ({
      ...state,
      vistaActiva,
    }));
  };

  render() {
    const totalRegistros = this.state.ArrayDispensaciones.length;
    const inicio =
      totalRegistros === 0 ? 0 : this.state.page * this.state.rowsPerPage + 1;
    const fin = Math.min(
      totalRegistros,
      (this.state.page + 1) * this.state.rowsPerPage,
    );

    const registrosPaginados = this.state.ArrayDispensaciones.slice(
      this.state.page * this.state.rowsPerPage,
      this.state.page * this.state.rowsPerPage + this.state.rowsPerPage,
    );
    var consolidadoMedicamentos = {};
    var totalCantidadSolicitada = 0;
    var rankingMedicamentos = [];
    var paginacionRankingMedicamentos = [];
    var medicamentoMasPedido = null;
    var resumenMensualGrafica = [];
    var dataGraficaMensual = null;
    var optionsGraficaMensual = null;

    const obtenerCantidadNumerica = (cantidad) => {
      const valor = Number(cantidad);
      return Number.isFinite(valor) && valor > 0 ? valor : 0;
    };

    const obtenerAnioMesRegistro = (item) => {
      const posiblesFechas = [
        item.FechaRegistro,
        item.FechaPrescripcion,
        item.FechaCreacion,
        item.Fecha,
        item.createdAt,
      ];

      for (let i = 0; i < posiblesFechas.length; i++) {
        const valorFecha = posiblesFechas[i];
        if (!valorFecha) {
          continue;
        }

        const textoFecha = String(valorFecha).trim();
        const matchIso = textoFecha.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (matchIso) {
          return {
            anio: Number(matchIso[1]),
            mes: Number(matchIso[2]),
          };
        }

        const fecha = new Date(valorFecha);
        if (!Number.isNaN(fecha.getTime())) {
          return {
            anio: fecha.getUTCFullYear(),
            mes: fecha.getUTCMonth() + 1,
          };
        }
      }

      return null;
    };

    if (this.state.vistaActiva === "consolidado") {
      consolidadoMedicamentos = this.state.ArrayDispensaciones.reduce(
        (acc, item) => {
          const nombreMedicamento =
            item.Medicamento && item.Medicamento.trim()
              ? item.Medicamento.trim()
              : "Medicamento no especificado";

          const cantidadItem = Number(item.Cantidad);
          const cantidadNormalizada =
            Number.isFinite(cantidadItem) && cantidadItem > 0
              ? cantidadItem
              : 0;

          if (!acc[nombreMedicamento]) {
            acc[nombreMedicamento] = {
              medicamento: nombreMedicamento,
              cantidadTotal: 0,
              registros: 0,
              archivados: 0,
              totalPendientesPorDispensar: 0,
              porcentajeArchivado: 0,
              totalArchivados: 0,
              totalDispensados: 0,
            };
          }

          const estadoRegistro = (item.Estado || "")
            .toString()
            .trim()
            .toLowerCase();
          const esArchivado = estadoRegistro.includes("archivad");
          const esDispensado = estadoRegistro.includes("dispensad");
          const esPendiente = estadoRegistro.includes("pendient");
          if (esDispensado) {
            acc[nombreMedicamento].totalDispensados =
              (acc[nombreMedicamento].totalDispensados || 0) +
              cantidadNormalizada;
          }
          if (esPendiente) {
            acc[nombreMedicamento].totalPendientes =
              (acc[nombreMedicamento].totalPendientes || 0) +
              cantidadNormalizada;
          }

          if (esArchivado) {
            acc[nombreMedicamento].totalArchivados =
              (acc[nombreMedicamento].totalArchivados || 0) +
              cantidadNormalizada;
            acc[nombreMedicamento].archivados += esArchivado ? 1 : 0;
          }
          acc[nombreMedicamento].cantidadTotal += cantidadNormalizada;
          acc[nombreMedicamento].registros += 1;
          acc[nombreMedicamento].Aprovechamiento = (acc[nombreMedicamento].Aprovechamiento || 0) + (Number(item.Aprovechamiento) || 0);
          acc[nombreMedicamento].totalPendientesPorDispensar = (acc[nombreMedicamento].totalPendientesPorDispensar || 0) + (Number(item.totalPendientesPorDispensar) || 0);
          return acc;
        },
        {},
      );

      totalCantidadSolicitada = Object.values(consolidadoMedicamentos).reduce(
        (suma, item) => suma + item.cantidadTotal,
        0,
      );

      rankingMedicamentos = Object.values(consolidadoMedicamentos)
        .map((item) => ({
          ...item,
          porcentaje:
            totalCantidadSolicitada > 0
              ? (item.cantidadTotal / totalCantidadSolicitada) * 100
              : 0,
          porcentajeArchivado:
            item.cantidadTotal > 0
              ? (item.totalArchivados / item.cantidadTotal) * 100
              : 0,
        }))
        .sort((a, b) => b.cantidadTotal - a.cantidadTotal);

      paginacionRankingMedicamentos =
        rankingMedicamentos?.slice(
          this.state.page * this.state.rowsPerPage,
          this.state.page * this.state.rowsPerPage + this.state.rowsPerPage,
        ) || [];

      medicamentoMasPedido = rankingMedicamentos.length
        ? rankingMedicamentos[0]
        : null;
    }

    if (this.state.vistaActiva === "grafica") {
      const agrupadoPorMes = this.state.ArrayDispensaciones.reduce((acc, item) => {
        const anioMesRegistro = obtenerAnioMesRegistro(item);
        let llaveMes = "sin-fecha";
        let nombreMes = "Sin fecha";
        let ordenMes = Number.MAX_SAFE_INTEGER;

        if (anioMesRegistro) {
          const anio = anioMesRegistro.anio;
          const mes = anioMesRegistro.mes;

          const mesEncontrado = arrayMeses.find((itemMes) => itemMes.value === mes);

          llaveMes = `${anio}-${String(mes).padStart(2, "0")}`;
          nombreMes = `${mesEncontrado ? mesEncontrado.label : mes} ${anio}`;
          ordenMes = anio * 100 + mes;
        }

        if (!acc[llaveMes]) {
          acc[llaveMes] = {
            llaveMes,
            mes: nombreMes,
            orden: ordenMes,
            registros: 0,
            totalSolicitados: 0,
            totalDispensados: 0,
            totalArchivados: 0,
            totalPendientes: 0,
            totalPendientesPorDispensar: 0,
          };
        }

        const cantidad = obtenerCantidadNumerica(item.Cantidad);
        
        const estadoRegistro = (item.Estado || "")
          .toString()
          .trim()
          .toLowerCase();

        acc[llaveMes].registros += 1;
        acc[llaveMes].totalSolicitados += cantidad;

        if (estadoRegistro.includes("dispensad")) {
          acc[llaveMes].totalDispensados += cantidad;
        }

        if (estadoRegistro.includes("archivad")) {
          acc[llaveMes].totalArchivados += cantidad;
        }

        if (estadoRegistro.includes("pendient")) {
          const cantidadPorDispensar = obtenerCantidadNumerica(item.totalPendientesPorDispensar);

          acc[llaveMes].totalPendientes += cantidad;
          acc[llaveMes].totalPendientesPorDispensar += cantidadPorDispensar;
        }

        return acc;
      }, {});

      resumenMensualGrafica = Object.values(agrupadoPorMes).sort(
        (a, b) => a.orden - b.orden,
      );

      const labelsGrafica = resumenMensualGrafica.map((item) => item.mes);
      const dataSolicitados = resumenMensualGrafica.map(
        (item) => item.totalSolicitados,
      );
      const dataDispensados = resumenMensualGrafica.map(
        (item) => item.totalDispensados,
      );
      const dataArchivados = resumenMensualGrafica.map(
        (item) => item.totalArchivados,
      );

      dataGraficaMensual = {
        labels: labelsGrafica,
        datasets: [
          {
            type: "bar",
            label: "Solicitados",
            backgroundColor: "#2563eb",
            borderColor: "#1d4ed8",
            borderWidth: 1,
            data: dataSolicitados,
          },
          {
            type: "bar",
            label: "Dispensados",
            backgroundColor: "#10b981",
            borderColor: "#059669",
            borderWidth: 1,
            data: dataDispensados,
          },
          {
            type: "line",
            label: "Archivados",
            borderColor: "#8b5cf6",
            backgroundColor: "#8b5cf6",
            borderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 5,
            fill: false,
            lineTension: 0.25,
            data: dataArchivados,
          },
        ],
      };

      optionsGraficaMensual = {
        responsive: true,
        maintainAspectRatio: false,
        tooltips: {
          mode: "index",
          intersect: false,
          callbacks: {
            label: (tooltipItem, data) => {
              const nombreSerie =
                data.datasets[tooltipItem.datasetIndex].label || "";
              const valor = Number(tooltipItem.yLabel || 0).toLocaleString("es-CO");
              return `${nombreSerie}: ${valor}`;
            },
          },
        },
        hover: {
          mode: "index",
          intersect: false,
        },
        legend: {
          display: true,
          position: "bottom",
        },
        scales: {
          xAxes: [
            {
              gridLines: {
                display: false,
              },
            },
          ],
          yAxes: [
            {
              ticks: {
                beginAtZero: true,
                callback: (value) => {
                  if (value >= 1000) {
                    return `${Math.round(value / 1000)}k`;
                  }
                  return value;
                },
              },
            },
          ],
        },
      };
    }

    const renderTabla = (datos, tableId) => (
      <Table striped bordered hover className="mb-0" id={tableId}>
        <thead className="">
          <tr className="border-bottom">
             <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Fecha Registro
            </th>
            <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Unidad Funcional
            </th>
            <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Administradora
            </th>
            <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Centro Atencion
            </th>
             <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Paciente
            </th>
            <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Medicamento
            </th>
            <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Código Servicio
            </th>
            <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Cantidad
            </th>
            <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Usuario Prescripción
            </th>
            <th
              style={{
                position: "sticky",
                top: 0,
                background: "#f8fafc",
                zIndex: 1,
              }}
            >
              Estado
            </th>
          </tr>
        </thead>
        <tbody>
          {datos.map((e, i) => {
            return (
              <tr key={i} className="border-bottom">
                <td>{e.FechaRegistro?.substring(0, 10) + " Hora: " + e.FechaRegistro?.substring(11, 16)}</td>
                <td>{e.UnidadFuncional}</td>
                <td>{e.NombreAdministradora}</td>
                <td>{e.CentroAtencion}</td>
                <td>{e.NombrePaciente}</td>
                <td>{e.Medicamento}</td>
                <td>{e.CodigoServicio}</td>
                <td>{e.Cantidad}</td>
                <td>{e.NombreUsuario}</td>
                <td>{e.Estado}</td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    );

    const renderTablaConsolidado = (datos, tableId, indiceInicial = 0) => (
      <Table striped bordered hover className="mb-0" id={tableId}>
        <thead>
          <tr className="border-bottom">
            <th>#</th>
            <th>Medicamento</th>
            <th>Cantidad total solicitada</th>
            <th>% Participación</th>
            <th>N° Registros</th>
            <th>Cantidad solicitada Pendiente</th>
            <th>Cantidad Pendiente por dispensar</th>
            <th>Cantidad total dispensada</th>
            <th>Cantidad total Aprovechamiento</th>
            <th>Registros archivados</th>
            <th>Cantidad total archivados</th>
            <th>% Archivados</th>
          </tr>
        </thead>
        <tbody>
          {datos.length ? (
            datos.map((item, index) => (
              <tr
                key={item.medicamento}
                className={indiceInicial + index === 0 ? "table-success" : ""}
              >
                <td>{indiceInicial + index + 1}</td>
                <td>{item.medicamento}</td>
                <td>{item.cantidadTotal?.toLocaleString("es-CO")}</td>
                <td>{item.porcentaje.toFixed(2)}%</td>
                <td>{item.registros}</td>
                <td>{item.totalPendientes?.toLocaleString("es-CO")}</td>
                <td>
                  {item.totalPendientesPorDispensar?.toLocaleString("es-CO")}
                </td>
                <td>{item.totalDispensados?.toLocaleString("es-CO")}</td>
                <td>{item.Aprovechamiento?.toLocaleString("es-CO")}</td>
                <td>{item.archivados}</td>
                <td>{item.totalArchivados?.toLocaleString("es-CO")}</td>
                <td>{item.porcentajeArchivado?.toFixed(2)}%</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="12" className="text-center" style={{ padding: "25px" }}>
                No hay información consolidada para mostrar.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    );

    return (
      <>
        <Modal
          centered
          isOpen={this.state.preload}
          fade={false}
          className={this.props.className}
          style={{ maxWidth: "300px" }}
        >
          <div style={{ position: "absolute", top: "50%", left: "50%" }}>
            {" "}
            <Ring className="bm-2" size="124" />
            <h3 className="mt-5 pt-3 text-white">Cargando...</h3>
          </div>
        </Modal>
        <div
          className="right-panel roe-box-shadow"
          style={{ padding: "18px 18px 10px 18px" }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
            <div>
              <div
                style={{
                  fontSize: "12px",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "#5f6b7a",
                  fontWeight: 700,
                }}
              >
                Reporte clínico
              </div>
              <h4 className="mb-1" style={{ color: "#1f2a37" }}>
                Informe Auditoria Dispensaciones
              </h4>
              <div style={{ color: "#6b7280", fontSize: "13px" }}>
                Consulta por rango de fechas, sede y estado de archivado.
              </div>
            </div>
            <div className="d-flex align-items-center mt-2 mt-md-0">
              <div className="mr-3 text-right">
                <div style={{ fontSize: "12px", color: "#6b7280" }}>
                  Registros
                </div>
                <div
                  style={{
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#111827",
                  }}
                >
                  {totalRegistros}
                </div>
              </div>
              <button className="c-btn c-secundary">
                <ReactHTMLTableToExcel
                  id="botonexportarexcel"
                  className="botontransparente"
                  table={
                    this.state.vistaActiva === "consolidado"
                      ? "ConsolidadoMedicamentosCompleto"
                      : "IdentificacionCompleta"
                  }
                  filename="reporte"
                  sheet="pagina 1"
                  buttonText="Exportar Excel"
                ></ReactHTMLTableToExcel>
              </button>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center">
              <button
                type="button"
                onClick={() => this.cambiarVista("detalle")}
                className={
                  this.state.vistaActiva === "detalle"
                    ? "c-btn c-primary mr-2"
                    : "c-btn c-secundary mr-2"
                }
              >
                Vista detalle
                <i className="ml-2 fa fa-list" aria-hidden="true"></i>
              </button>
              <button
                type="button"
                onClick={() => this.cambiarVista("consolidado")}
                className={
                  this.state.vistaActiva === "consolidado"
                    ? "c-btn c-primary mr-2"
                    : "c-btn c-secundary mr-2"
                }
              >
                Vista consolidado por medicamento
                <i className="ml-2 fa fa-pie-chart" aria-hidden="true"></i>
              </button>
              <button
                type="button"
                onClick={() => this.cambiarVista("grafica")}
                className={
                  this.state.vistaActiva === "grafica"
                    ? "c-btn c-primary mr-2"
                    : "c-btn c-secundary mr-2"
                }
              >
                Vista grafica
                <i className="ml-2 fa fa-bar-chart" aria-hidden="true"></i>
              </button>
            </div>

            {this.state.vistaActiva === "consolidado" &&
            medicamentoMasPedido ? (
                <div
                  style={{
                    background: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    borderRadius: "10px",
                    padding: "8px 12px",
                    color: "#1e3a8a",
                    fontSize: "13px",
                  }}
                >
                  Más pedido: <strong>{medicamentoMasPedido.medicamento}</strong>{" "}
                  ({medicamentoMasPedido.porcentaje.toFixed(2)}%)
                </div>
            ) : null}

            {this.state.vistaActiva === "grafica" ? (
              <div className="d-flex align-items-center">
                <button
                  type="button"
                  onClick={() => this.setState({ vistaGraficaModo: "card" })}
                  className={
                    this.state.vistaGraficaModo === "card"
                      ? "c-btn c-primary mr-2"
                      : "c-btn c-secundary mr-2"
                  }
                >
                  Ver cards
                </button>
                <button
                  type="button"
                  onClick={() => this.setState({ vistaGraficaModo: "grafica" })}
                  className={
                    this.state.vistaGraficaModo === "grafica"
                      ? "c-btn c-primary mr-2"
                      : "c-btn c-secundary mr-2"
                  }
                >
                  Ver gráfica
                </button>
              </div>
            ) : null}
          </div>
          <div className="d-flex flex-wrap align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center">
              <label
                className="mb-1 mr-2"
                style={{ fontWeight: 600, color: "#374151" }}
              >
                Años
              </label>
              <Select
                id="Anos"
                onChange={this.CambiarAnos}
                styles={{ control: (base) => ({ ...base, minWidth: "150px" }) }}
                placeholder="Año"
                className="mr-4"
                value={this.state.Ano}
                options={arrayAnos}
              />
              {arrayMeses.map((mes) => (
                <button
                  key={mes.value}
                  type="button"
                  onClick={() => {
                    this.setState((prevState) => {
                      const mesesSeleccionado = prevState.mesesSeleccionado.includes(
                        mes.value,
                      )
                        ? prevState.mesesSeleccionado.filter(
                            (m) => m !== mes.value,
                          )
                        : [...prevState.mesesSeleccionado, mes.value];

                      const menorMes = Math.min(...mesesSeleccionado);
                      const mayorMes = Math.max(...mesesSeleccionado);

                      return {
                        mesesSeleccionado,
                        fechaDay:
                          new Date(prevState.Ano.value, menorMes - 1, 1)
                            .toISOString()
                            .slice(0, 10) + "T00:00",

                        fechaDay2:
                          new Date(prevState.Ano.value, mayorMes, 0)
                            .toISOString()
                            .slice(0, 10) + "T23:59",
                      };
                    });
                  }}
                  className={
                    this.state.mesesSeleccionado.includes(mes.value)
                      ? "c-btn c-primary mr-2"
                      : "c-btn c-secundary mr-2"
                  }
                >
                  {mes.label}
                </button>
              ))}
            </div>
          </div>
          <div
            className="mb-3"
            style={{
              background: "#f8fafc",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "14px",
            }}
          >
            <div className="row">
              <div className="col-md-2 mb-2 mb-md-0">
                <label
                  className="mb-1"
                  style={{ fontWeight: 600, color: "#374151" }}
                >
                  Fecha inicio
                </label>
                <input
                  type="datetime-local"
                  value={this.state.fechaDay}
                  onChange={this.CambiarFecha}
                  className="form-control react-form-input"
                  id="input_FechaFin"
                  placeholder="Fecha Fin"
                />
              </div>
              <div className="col-md-2 mb-2 mb-md-0">
                <label
                  className="mb-1"
                  style={{ fontWeight: 600, color: "#374151" }}
                >
                  Fecha fin
                </label>
                <input
                  type="datetime-local"
                  value={this.state.fechaDay2}
                  onChange={this.CambiarFecha2}
                  className="form-control react-form-input"
                  id="input_FechaFin"
                  placeholder="Fecha Fin"
                />
              </div>
              <div className="col-md-3 mb-2 mb-md-0">
                <label
                  className="mb-1"
                  style={{ fontWeight: 600, color: "#374151" }}
                >
                  Sedes
                </label>
                <Select
                  id="Sedes"
                  onChange={this.CambiarSelect}
                  placeholder="Sedes"
                  className="react-form-search-input"
                  value={this.state.Sede}
                  options={this.state.arraySedes}
                />
              </div>
              <div className="col-md-3 mb-2 mb-md-0">
                <label
                  className="mb-1"
                  style={{ fontWeight: 600, color: "#374151" }}
                >
                  Bodega
                </label>
                <Select
                  id="Bodega"
                  onChange={this.CambiarBodega}
                  placeholder="Bodega"
                  className="react-form-search-input"
                  value={this.state.CodigoBodega}
                  options={this.state.arrayBodegas}
                />
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <Button
                  type="button"
                  onClick={() => this.Filtrar()}
                  className="c-btn c-success w-100"
                >
                  Aplicar filtros
                </Button>
              </div>
            </div>
          </div>

          <div className="contact-table">
            {this.state.vistaActiva === "detalle" && (
              <>
                <Scrollbars
                  autoHide
                  className="contact-scroll-height"
                  style={{
                    minHeight: "380px",
                  }}
                >
                  {this.state.ArrayDispensaciones &&
                  this.state.ArrayDispensaciones.length ? (
                    <div
                      className="table-responsive"
                      style={{
                        border: "1px solid #e5e7eb",
                        borderRadius: "12px",
                        overflow: "hidden",
                      }}
                    >
                      {renderTabla(registrosPaginados, "Identificacion")}
                      <div style={{ display: "none" }}>
                        {renderTabla(
                          this.state.ArrayDispensaciones,
                          "IdentificacionCompleta",
                        )}
                      </div>
                    </div>
                  ) : (
                    <div
                      className="text-center no-found-message"
                      style={{
                        padding: "50px 20px",
                        border: "1px dashed #cbd5e1",
                        borderRadius: "12px",
                        background: "#f8fafc",
                        color: "#64748b",
                      }}
                    >
                      No se encontraron datos. Ajusta el rango de fechas o la
                      sede para ver resultados.
                    </div>
                  )}
                </Scrollbars>
                <div className="d-flex flex-wrap align-items-center justify-content-between mt-2">
                  <div style={{ color: "#6b7280", fontSize: "13px" }}>
                    {totalRegistros
                      ? `Mostrando ${inicio}-${fin} de ${totalRegistros} registros`
                      : "Sin registros para mostrar"}
                  </div>
                  {this.state.ArrayDispensaciones &&
                  this.state.ArrayDispensaciones.length ? (
                    <TablePagination
                      className="overflow-hidden"
                      component="div"
                      count={this.state.ArrayDispensaciones.length}
                      rowsPerPage={this.state.rowsPerPage}
                      page={this.state.page}
                      backIconButtonProps={{
                        "aria-label": "Previous Page",
                      }}
                      nextIconButtonProps={{
                        "aria-label": "Next Page",
                      }}
                      onChangePage={this.handleChangePage}
                      onChangeRowsPerPage={this.handleChangeRowsPerPage}
                    />
                  ) : null}
                </div>
              </>
            )} 
            {this.state.vistaActiva === "consolidado" && (
              <div
                className="table-responsive"
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  overflow: "hidden",
                }}
              >
                <Scrollbars
                  autoHide
                  className="contact-scroll-height"
                  style={{
                    minHeight: "380px",
                  }}
                >
                  {renderTablaConsolidado(
                    paginacionRankingMedicamentos,
                    "ConsolidadoMedicamentos",
                    this.state.page * this.state.rowsPerPage,
                  )}
                </Scrollbars>
                <div style={{ display: "none" }}>
                  {renderTablaConsolidado(
                    rankingMedicamentos,
                    "ConsolidadoMedicamentosCompleto",
                  )}
                </div>
                {rankingMedicamentos && rankingMedicamentos?.length ? (
                  <TablePagination
                    className="overflow-hidden"
                    component="div"
                    count={rankingMedicamentos.length}
                    rowsPerPage={this.state.rowsPerPage}
                    page={this.state.page}
                    backIconButtonProps={{
                      "aria-label": "Previous Page",
                    }}
                    nextIconButtonProps={{
                      "aria-label": "Next Page",
                    }}
                    onChangePage={this.handleChangePage}
                    onChangeRowsPerPage={this.handleChangeRowsPerPage}
                  />
                ) : null}
              </div>
            )}
            {this.state.vistaActiva === "grafica" && (
              <div
                className="table-responsive"
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  overflow: "hidden",
                }}
              > 
                {resumenMensualGrafica.length ? (
                  this.state.vistaGraficaModo === "card" ? (
                    <div style={{ padding: "14px", background: "#f8fafc" }}>
                      <div className="row">
                        {resumenMensualGrafica.map((itemMes) => (
                          <div className="col-12 col-md-6 col-xl-4 mb-3" key={itemMes.llaveMes}>
                            <div
                              style={{
                                border: "1px solid #dbe3ef",
                                borderRadius: "12px",
                                background: "#ffffff",
                                padding: "14px",
                                height: "100%",
                                boxShadow: "0 1px 2px rgba(15, 23, 42, 0.06)",
                              }}
                            >
                              <div className="d-flex align-items-center justify-content-between mb-2">
                                <h6 className="mb-0" style={{ color: "#1f2937", fontWeight: 700 }}>
                                  {itemMes.mes}
                                </h6>
                                <h6 className="mb-0" style={{ color: "#1f2937", fontWeight: 700 }}>
                                  Registros: {itemMes.registros?.toLocaleString("es-CO")}
                                </h6>
                              </div>
                              <div className="row">
                                <div className="col-6 mb-2">
                                  <div style={{ fontSize: "12px", color: "#6b7280" }}>Solicitados</div>
                                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#111827" }}>
                                    {itemMes.totalSolicitados.toLocaleString("es-CO")}
                                  </div>
                                </div>
                                <div className="col-6 mb-2">
                                  <div style={{ fontSize: "12px", color: "#6b7280" }}>Dispensados</div>
                                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#065f46" }}>
                                    {itemMes.totalDispensados.toLocaleString("es-CO")}
                                  </div>
                                </div>
                                <div className="col-6 mb-2">
                                  <div style={{ fontSize: "12px", color: "#6b7280" }}>Archivados</div>
                                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#1d4ed8" }}>
                                    {itemMes.totalArchivados.toLocaleString("es-CO")}
                                  </div>
                                </div>
                                <div className="col-6 mb-2">
                                  <div style={{ fontSize: "12px", color: "#6b7280" }}>Pendientes</div>
                                  <div style={{ fontSize: "18px", fontWeight: 700, color: "#92400e" }}>
                                    {itemMes.totalPendientes.toLocaleString("es-CO")}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        padding: "14px",
                        background: "#ffffff",
                        minHeight: "420px",
                      }}
                    >
                      <div
                        style={{
                          color: "#1f2937",
                          fontWeight: 700,
                          marginBottom: "10px",
                          fontSize: "16px",
                        }}
                      >
                        Solicitados, Dispensados y Archivados por Mes
                      </div>
                      <div style={{ height: "350px" }}>
                        <Bar data={dataGraficaMensual} options={optionsGraficaMensual} />
                      </div>
                    </div>
                  )
                ) : (
                  <div
                    className="text-center"
                    style={{
                      padding: "50px 20px",
                      border: "1px dashed #cbd5e1",
                      borderRadius: "12px",
                      background: "#f8fafc",
                      color: "#64748b",
                      margin: "14px",
                    }}
                  >
                    No hay información para construir la vista gráfica con los filtros actuales.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </>
    );
  }
}

export default InformePrescripciones;
