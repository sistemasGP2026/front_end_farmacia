import React from "react";
import { Bar } from "react-chartjs-2";
import ReactHTMLTableToExcel from "react-html-table-to-excel";
import { gsUrlApi } from "config/configServer";
import Select from "react-select";
import Button from "components/button/Button";
import { Ring } from "react-awesome-spinners";

class MedicamentoPendientes extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      datos: [],
      countsByMonth: Array(12).fill(0),
      total: 0,
      preload: false,
      fechaInicio: null,
      fechaFin: null,
      arraySedes: [],
      Sede: null,
      viewMode: "grafica", // or 'tabla'
      graphBy: "meses"
    };
  }

  componentDidMount() {
    this.ListarSedes();
    this.loadData();
  }

  ListarSedes = () => {
    fetch(gsUrlApi + '/empresa_sedes/listar/1', {
      method: 'GET',
      body: JSON.stringify(),
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        'Accept': 'application/json',
      }
    }).then(res => res.json())
      .then(data => data)
      .then((data) => {
        let items = [];
        let lstDatos = data.datos || [];
        for (let i = 0; i < lstDatos.length; i++) {
          let obj = { value: lstDatos[i].Codigo, label: lstDatos[i].Codigo + ' - ' + lstDatos[i].Nombre };
          items.push(obj);
        }
        this.setState({ arraySedes: items });
      })
      .catch(err => console.log(err));
  }

  loadData = () => {
    this.setState({ preload: true });
    const body = {
      FechaInicio: this.state.fechaInicio,
      FechaFin: this.state.fechaFin,
      Sede: this.state.Sede ? this.state.Sede.value : null
    };

    fetch(gsUrlApi + "/prescripciones/medicamentoPendientes", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json", Accept: "application/json" }
    })
      .then((r) => r.json())
      .then((data) => {
        const lista = data.datos || [];
        const counts = Array(12).fill(0);
        lista.forEach((item) => {
          const fecha = item.FechaRegistro || item.FechaInconsistencia || item.FechaPrescripcion;
          if (fecha) {
            const d = new Date(fecha);
            if (!isNaN(d)) counts[d.getMonth()]++;
          }
        });
        const total = lista.length;
        this.setState({ datos: lista, countsByMonth: counts, total, preload: false });
      })
      .catch((err) => {
        console.error(err);
        this.setState({ preload: false });
      });
  };

  CambiarFechaInicio = (e) => this.setState({ fechaInicio: e.target.value });
  CambiarFechaFin = (e) => this.setState({ fechaFin: e.target.value });
  CambiarSede = (v) => this.setState({ Sede: v });
  CambiarView = (mode) => {
    this.setState({ viewMode: mode });
    if (mode === 'tabla' && (!this.state.datos || this.state.datos.length === 0)) {
      this.loadData();
    }
  }
  CambiarAgrupacionGrafica = (value) => this.setState({ graphBy: value });

  getValorCantidad = () => 1;

  getEtiquetaAgrupacion = (item, groupBy) => {
    switch (groupBy) {
      case "centroatencion":
        return item?.NombreCentroAtencion || item?.CentroAtencion || "Sin centro de atención";
      case "administradora":
        return item?.NombreAdministradora || item?.Administradora || item?.NombreERP || "Sin administradora";
      case "unidadfuncional":
        return item?.NombreUnidadFuncional || item?.UnidadFuncional || "Sin unidad funcional";
      default:
        return null;
    }
  };

  getChartData = (groupBy) => {
    const { datos } = this.state;
    const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    if (groupBy === "meses") {
      return {
        labels: meses,
        datasets: [{
          label: "Prescripciones con inconsistencia",
          backgroundColor: "rgba(75,192,192,0.6)",
          borderColor: "rgba(75,192,192,1)",
          borderWidth: 1,
          hoverBackgroundColor: "rgba(75,192,192,0.8)",
          data: this.state.countsByMonth
        }]
      };
    }

    const aggregados = {};

    datos.forEach((item) => {
      const key = this.getEtiquetaAgrupacion(item, groupBy);
      if (!key) return;
      aggregados[key] = (aggregados[key] || 0) + this.getValorCantidad();
    });

    return {
      labels: Object.keys(aggregados),
      datasets: [{
        label: `Registros por ${groupBy === "centroatencion" ? "centro de atención" : groupBy === "administradora" ? "administradora" : "unidad funcional"}`,
        backgroundColor: "rgba(75,192,192,0.6)",
        borderColor: "rgba(75,192,192,1)",
        borderWidth: 1,
        hoverBackgroundColor: "rgba(75,192,192,0.8)",
        data: Object.values(aggregados)
      }]
    };
  };

  formatFecha = (f) => {
    if (!f) return '';
    try {
      const d = new Date(f);
      if (!isNaN(d)) {
        const iso = d.toISOString();
        return iso.substr(0, 19).replace('T', ' ');
      }
    } catch (e) { }
    if (typeof f === 'string' && f.substr) return f.substr(0, 19);
    return '';
  }

  render() {
    const data = this.getChartData(this.state.graphBy);

    return (
      <>
        <div className="row pb-1">
          <div className="col-md-3">
            <label>Fecha Inicio</label>
            <input type="datetime-local" value={this.state.fechaInicio || ""} onChange={this.CambiarFechaInicio} className="form-control react-form-input" />
          </div>
          <div className="col-md-3">
            <label>Fecha Fin</label>
            <input type="datetime-local" value={this.state.fechaFin || ""} onChange={this.CambiarFechaFin} className="form-control react-form-input" />
          </div>
          <div className="col-md-4">
            <label>Sede</label>
            <Select options={this.state.arraySedes} value={this.state.Sede} onChange={this.CambiarSede} />
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <Button type="button" onClick={this.loadData} className="c-btn c-success">Aplicar</Button>
          </div>
        </div>

        <div className="mt-2 mb-2  align-items-center">
        <div className="mt-2 mb-2 mb-2 d-flex flex-wrap align-items-center">
          <Button type="button" onClick={() => this.CambiarView('grafica')} className={this.state.viewMode === 'grafica' ? 'c-btn c-primary mr-1' : 'c-btn c-secundary mr-1'}>Gráfica</Button>
          <Button type="button" onClick={() => this.CambiarView('tabla')} className={this.state.viewMode === 'tabla' ? 'c-btn c-primary mr-3' : 'c-btn c-secundary mr-3'}>Tabla</Button>
            </div>
          {this.state.viewMode === 'grafica' ? (
            <div className="d-flex flex-wrap align-items-center ml-2">
              <span className="mr-2"><strong>Agrupar por:</strong></span>
              <Button type="button" onClick={() => this.CambiarAgrupacionGrafica('meses')} className={this.state.graphBy === 'meses' ? 'c-btn c-primary mr-1' : 'c-btn c-secundary mr-1'}>Meses</Button>
              <Button type="button" onClick={() => this.CambiarAgrupacionGrafica('centroatencion')} className={this.state.graphBy === 'centroatencion' ? 'c-btn c-primary mr-1' : 'c-btn c-secundary mr-1'}>Centro atención</Button>
              <Button type="button" onClick={() => this.CambiarAgrupacionGrafica('administradora')} className={this.state.graphBy === 'administradora' ? 'c-btn c-primary mr-1' : 'c-btn c-secundary mr-1'}>Administradora</Button>
              <Button type="button" onClick={() => this.CambiarAgrupacionGrafica('unidadfuncional')} className={this.state.graphBy === 'unidadfuncional' ? 'c-btn c-primary' : 'c-btn c-secundary'}>Unidad funcional</Button>
            </div>
          ) : null}
          {this.state.viewMode === 'tabla' ? (
            <div style={{ marginLeft: 'auto' }}>
              <ReactHTMLTableToExcel
                id="botonexportarexcel"
                className="c-btn c-secundary"
                table="tablaMedicamentoPendientes"
                filename="MedicamentoPendientes"
                sheet="Sheet1"
                buttonText="Exportar Excel"
              />
            </div>
          ) : null}
        </div>

        <div className="right-panel roe-box-shadow p-3">
          {this.state.preload && (
            <div style={{ position: 'absolute', top: '40%', left: '50%' }}><Ring size={80} /></div>
          )}

          {this.state.viewMode === 'grafica' ? (
            <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
              <Bar data={data} />
              <div className="mt-3"><strong>Total:</strong> {this.state.total}</div>
            </div>
          ) : (
            <div>
              <h5>Listado de prescripciones con inconsistencia</h5>
              <div style={{ maxHeight: '500px', overflowY: 'auto', overflowX: 'auto', border: '1px solid #ccc' }}> 
                <table id="tablaMedicamentoPendientes" className="table table-striped table-sm mb-0">
                  <thead className="sticky-top" style={{ top: 0, backgroundColor: '#f5f5f5' }}>
                    <tr>
                      <th>FechaRegistro</th>
                      <th>Codigo Prescripcion</th>
                      <th>Paciente</th>
                      <th>Unidad Funcional</th>
                      <th>Centro Atencion</th> 
                      <th>Medicamento</th>
                      <th>Pendiente</th> 
                      <th>Usuario</th>
                      <th>Origen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {this.state.datos?.length ? this.state.datos.map((e, i) => (
                      <tr key={i}>
                        <td>{this.formatFecha(e.FechaRegistro || e.FechaInconsistencia || e.FechaPrescripcion)}</td>
                        <td>{e.CodigoPrescripcion}</td>
                        <td>{(e.TipoID ? e.TipoID + ' - ' : '') + (e.IdentificacionPaciente || '') + (e.NombrePaciente ? ' - ' + e.NombrePaciente : '')}</td>
                        <td>{e.NombreUnidadFuncional || e.UnidadFuncional}</td>
                        <td>{e.NombreCentroAtencion || e.CentroAtencion}</td> 
                        <td>{e.Medicamento || e.DescripDiagnostico}</td>
                        <td>{e.Pendiente}</td> 
                        <td>{e.NombreUsuario || e.Usuario}</td>
                        <td>{e._source === 'prescripciones' ? 'Prescripciones' : 'Archivadas'}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={11} className="text-center">No se encontraron registros para los filtros aplicados.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }
}

export default MedicamentoPendientes;
