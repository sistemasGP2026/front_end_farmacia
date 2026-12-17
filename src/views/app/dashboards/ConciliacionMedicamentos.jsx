import React from "react";
import { Bar } from "react-chartjs-2";
import ReactHTMLTableToExcel from "react-html-table-to-excel";
import { gsUrlApi } from "config/configServer";
import Select from "react-select";
import Button from "components/button/Button";
import { Ring } from "react-awesome-spinners";

class DashboardConciliacionMedicamentos extends React.Component {
  constructor(props) {
    super(props);
    const currentYear = new Date().getFullYear();
    this.state = {
      datos: [],
      countsByMonth: Array(12).fill(0),
      total: 0,
      preload: false,
      fechaInicio: null,
      fechaFin: null,
      arraySedes: [],
      Sede: null,
      year: currentYear,
      viewMode: "grafica",
    };
  }

  componentDidMount() {
    this.ListarSedes();
    this.loadData();
  }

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
        let lstDatos = data.datos || [];
        for (let i = 0; i < lstDatos.length; i++) {
          let obj = {
            value: lstDatos[i].Codigo,
            label: lstDatos[i].Codigo + " - " + lstDatos[i].Nombre,
          };
          items.push(obj);
        }
        this.setState({ arraySedes: items });
      })
      .catch((err) => console.log(err));
  };

  loadData = () => {
    this.setState({ preload: true });
    const ObjSesion = JSON.parse(localStorage.getItem("Usuario"));
    const currentSede = ObjSesion?.Usuario?.Sede;
    const CodigoSede = currentSede?.value;
    const labelSede = currentSede?.label || CodigoSede;
    const selectedYear = this.state.year || new Date().getFullYear();
    this.setState({ Sede: { value: CodigoSede, label: labelSede } });
    fetch(gsUrlApi + "/conciliacion_medicamentos/listar/" + CodigoSede, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    })
      .then((r) => r.json())
      .then((data) => {
        const lista = data.datos || [];
        const counts = Array(12).fill(0);
        const filtered = [];
        lista.forEach((item) => {
          const fecha = item.CreatedAt;
          if (fecha) {
            const d = new Date(fecha);
            if (!isNaN(d) && d.getFullYear() === selectedYear) {
              counts[d.getMonth()]++;
              filtered.push(item);
            }
          }
        });
        const total = counts.reduce((sum, value) => sum + value, 0);
        this.setState({
          datos: filtered,
          countsByMonth: counts,
          total,
          preload: false,
        });
      })
      .catch((err) => {
        console.error(err);
        this.setState({ preload: false });
      });
  };

  CambiarFechaInicio = (e) => this.setState({ fechaInicio: e.target.value });
  CambiarFechaFin = (e) => this.setState({ fechaFin: e.target.value });
  CambiarSede = (v) => this.setState({ Sede: v });

  handleYearChange = (e) => {
    this.setState({ year: Number(e.target.value) }, this.loadData);
  };

  formatPercentage = (value) => {
    const number = Number(value) || 0;
    return `${number.toFixed(2)}%`;
  };

  getMonthlyRows = () => {
    const meses = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];
    const meta = 80;
    return this.state.countsByMonth.map((count, index) => {
      const resultado = meta > 0 ? Math.min(100, (count / meta) * 100) : 0;
      return {
        mes: meses[index],
        numerador: count,
        denominador: meta,
        meta: "80%",
        resultado: `${resultado.toFixed(2)}%`,
      };
    });
  };

  formatFecha = (f) => {
    if (!f) return "";
    try {
      const d = new Date(f);
      if (!isNaN(d)) {
        const iso = d.toISOString();
        return iso.substr(0, 19).replace("T", " ");
      }
    } catch (e) {}
    if (typeof f === "string" && f.substr) return f.substr(0, 19);
    return "";
  };

  render() {
    const meses = [
      "Ene",
      "Feb",
      "Mar",
      "Abr",
      "May",
      "Jun",
      "Jul",
      "Ago",
      "Sep",
      "Oct",
      "Nov",
      "Dic",
    ];

    const monthlyRows = this.getMonthlyRows();
    const chartData = {
      labels: meses,
      datasets: [
        {
          label: "Resultado",
          backgroundColor: "rgba(24, 144, 255, 0.85)",
          borderColor: "rgba(24, 144, 255, 1)",
          borderWidth: 1,
          hoverBackgroundColor: "rgba(24, 144, 255, 0.9)",
          data: this.state.countsByMonth,
        },
      ],
    };

    const total = this.state.total;
    const overallPercentage = total > 0 ? Math.min(100, (total / (80 * 12)) * 100) : 0;
    const yearOptions = [
      new Date().getFullYear() - 1,
      new Date().getFullYear(),
      new Date().getFullYear() + 1,
    ];

    return (
      <>
        <div className="row align-items-center mb-4">
          <div className="col-md-8">
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  background: "#1f497d",
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: 28,
                }}
              >
                <span className="material-icons">arrow_back</span>
              </div>
              <div>
                <div
                  style={{
                    fontSize: 14,
                    color: "#0d325d",
                    fontWeight: 700,
                    letterSpacing: 0.5,
                    textTransform: "uppercase",
                  }}
                >
                  SEGUIMIENTO INDICADORES DE DESEMPEÑO
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 18,
                    color: "#273746",
                    fontWeight: 700,
                  }}
                >
                  Operación logística de Servicio Farmacéutico
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4 d-flex justify-content-end gap-2 flex-wrap">
            <div style={{ minWidth: 130 }}>
              <label className="form-label">AÑO</label>
              <select
                className="form-control"
                value={this.state.year}
                onChange={this.handleYearChange}
              >
                {yearOptions.map((year) => (
                  <option value={year} key={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ minWidth: 300 }} className="ml-3">
              <label className="form-label">SEDE</label>
              <Select
                options={this.state.arraySedes}
                value={this.state.Sede}
                onChange={this.CambiarSede}
              />
            </div>
          </div>
        </div>
 
        <div className="row mb-4">
          <div className="col-md-8 mb-3">
            <div
              style={{
                borderRadius: 14,
                background: "#ffffff",
                border: "1px solid #d9e2ec",
                padding: 22,
              }}
            >
              <div
                style={{
                  borderRadius: 8,
                  background: "#fff3cd",
                  padding: "10px 14px",
                  fontWeight: 700,
                  marginBottom: 18,
                }}
              >
                INDICADOR DE DESEMPEÑO: Cantidad de productos adecuados en dosis unitaria
              </div>
              <div className="row g-3"> 
                <div className="col-md-12">
                  <div
                    style={{
                      borderRadius: 14,
                      background: "#16243b",
                      color: "#fff",
                      padding: 20,
                      height: "100%",
                      display: "block",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                      <div style={{ flex: 1, minWidth: 260 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            marginBottom: 14,
                            fontSize: 15,
                          }}
                        >
                          Rangos
                        </div>
                        <div style={{ marginBottom: 8 }}>
                          <strong>Satisfactorio:</strong> ≥ 80%
                        </div>
                        <div style={{ marginBottom: 8 }}>
                          <strong>Aceptable:</strong> 65% - 79.9%
                        </div>
                        <div>
                          <strong>Crítico:</strong> &lt; 65%
                        </div>
                      </div>
                      <div
                        style={{
                          flex: 1,
                          minWidth: 260,
                          paddingLeft: 16,
                          borderLeft: "1px solid rgba(255,255,255,0.18)",
                        }}
                      >
                        <div style={{ marginBottom: 10, fontWeight: 700 }}>
                          Frecuencia de Medición
                        </div>
                        <div>Mensual</div>
                        <div style={{ marginTop: 14, fontWeight: 700 }}>
                          Frecuencia de Seguimiento
                        </div>
                        <div>Mensual</div>
                        <div
                          style={{
                            marginTop: 14,
                            fontWeight: 700,
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          Tendencia
                          <span style={{ color: "#7ed321" }}>▲</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-3">
            <div
              style={{
                borderRadius: 14,
                background: "#ffffff",
                border: "1px solid #d9e2ec",
                padding: 22,
                height: "100%",
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 15,
                  marginBottom: 12,
                  color: "#0d325d",
                }}
              >
                Indicador de desempeño
              </div>
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 700,
                  color: "#237804",
                }}
              >
                {this.formatPercentage(overallPercentage)}
              </div>
              <div style={{ marginTop: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div style={{ color: "#4b5563" }}>Total</div>
                  <div style={{ fontWeight: 700 }}>{total}</div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  <div style={{ color: "#4b5563" }}>Meta</div>
                  <div style={{ fontWeight: 700 }}>80%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="right-panel roe-box-shadow p-3">
          {this.state.preload && (
            <div style={{ position: "absolute", top: "40%", left: "50%" }}>
              <Ring size={80} />
            </div>
          )}
          <div className="row g-3">
            <div className="col-md-8">
              <div style={{ marginBottom: 18, fontWeight: 700, color: "#0d325d" }}>
                Comportamiento del indicador
              </div>
              <div style={{ height: 360 }}>
                <Bar
                  data={chartData}
                  options={{
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: { stepSize: 10 },
                      },
                    },
                  }}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div style={{ marginBottom: 18, fontWeight: 700, color: "#0d325d" }}>
                Detalle mensual
              </div>
              <div
                style={{
                  maxHeight: 410,
                  overflowY: "auto",
                  border: "1px solid #d9e2ec",
                  borderRadius: 12,
                }}
              >
                <table className="table table-sm mb-0">
                  <thead style={{ background: "#f5f7fb" }}>
                    <tr>
                      <th>Mes</th>
                      <th>Numerador</th>
                      <th>Denominador</th>
                      <th>Meta</th>
                      <th>Resultado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthlyRows.map((row, index) => (
                      <tr key={index}>
                        <td>{row.mes}</td>
                        <td>{row.numerador}</td>
                        <td>{row.denominador}</td>
                        <td>{row.meta}</td>
                        <td>{row.resultado}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ fontWeight: 700, background: "#f8fafc" }}>
                      <td>Año</td>
                      <td>{monthlyRows.reduce((sum, row) => sum + row.numerador, 0)}</td>
                      <td>{monthlyRows.reduce((sum, row) => sum + row.denominador, 0)}</td>
                      <td>80%</td>
                      <td>{this.formatPercentage(overallPercentage)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
}

export default DashboardConciliacionMedicamentos;
