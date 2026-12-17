import React from "react";
import { Table } from "reactstrap";
import { Scrollbars } from "react-custom-scrollbars";
import { gsUrlApi } from "config/configServer";
import ReactHTMLTableToExcel from "react-html-table-to-excel";
import Button from "components/button/Button";
import { Ring } from "react-awesome-spinners";
import { Modal } from "reactstrap";
import Select from "react-select";

class InformePrescripciones extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      selected: [],
      ArrayDispensaciones: [],
      preload: false,
      arraySedes: [],
      Sede: null,
      IdentificacionPaciente: "",
      dueDate: null,
      startDate: new Date(),
      Aprovechamiento: true,
      InconsistenciaDispensacion: false
    };
  }

  componentDidMount = () => {
    this.ListarSedes();
    this.CargarUnidades();
  };
  CargarUnidades = async () => {
    fetch(gsUrlApi + "/empresa_unidades/listar/5cac12055d717e661ea7b95b", {
      method: "GET",
      body: JSON.stringify(),
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json"
      }
    })
      .then(res => res.json())
      .then(data => data)
      .then(data => {
        let items = [];
        let lstDatos = data.datos;
        for (let i = 0; i < lstDatos.length; i++) {
          let objUnidades = {};
          objUnidades.value = lstDatos[i].Codigo;
          objUnidades.label = lstDatos[i].Nombre;
          objUnidades.Codigo = lstDatos[i].Codigo;
          objUnidades.Empresa = lstDatos[i].Empresa;
          items.push(objUnidades);
        }
        this.setState(state => ({
          ...state,
          DataUnidades: items
        }));
      })
      .catch(err => console.log("err", err));
  };
  componentDidMount = () => {
    this.ListarSedes();
    this.CargarUnidades();
  };
  CargarUnidades = async () => {
    fetch(gsUrlApi + "/empresa_unidades/listar/5cac12055d717e661ea7b95b", {
      method: "GET",
      body: JSON.stringify(),
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json"
      }
    })
      .then(res => res.json())
      .then(data => data)
      .then(data => {
        let items = [];
        let lstDatos = data.datos;
        for (let i = 0; i < lstDatos.length; i++) {
          let objUnidades = {};
          objUnidades.value = lstDatos[i].Codigo;
          objUnidades.label = lstDatos[i].Nombre;
          objUnidades.Codigo = lstDatos[i].Codigo;
          objUnidades.Empresa = lstDatos[i].Empresa;
          items.push(objUnidades);
        }
        this.setState(state => ({
          ...state,
          DataUnidades: items
        }));
      })
      .catch(err => console.log("err", err));
  };

  ListarSedes = () => {
    fetch(gsUrlApi + "/empresa_sedes/listar/1", {
      method: "GET",
      body: JSON.stringify(),
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json"
      }
    })
      .then(res => res.json())
      .then(data => data)
      .then(data => {
        let items = [];
        let lstDatos = data.datos;
        for (let i = 0; i < lstDatos.length; i++) {
          let objAcciones = {};
          objAcciones.value = lstDatos[i].Codigo;
          objAcciones.label = lstDatos[i].Codigo + " - " + lstDatos[i].Nombre;
          items.push(objAcciones);
        }
        this.setState(state => ({
          ...state,
          arraySedes: items
        }));
      })
      .catch(err => {
      })
    }
  ListarSedes = () => {
    fetch(gsUrlApi + "/empresa_sedes/listar/1", {
      method: "GET",
      body: JSON.stringify(),
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json"
      }
    })
      .then(res => res.json())
      .then(data => data)
      .then(data => {
        let items = [];
        let lstDatos = data.datos;
        for (let i = 0; i < lstDatos.length; i++) {
          let objAcciones = {};
          objAcciones.value = lstDatos[i].Codigo;
          objAcciones.label = lstDatos[i].Codigo + " - " + lstDatos[i].Nombre;
          items.push(objAcciones);
        }
        this.setState(state => ({
          ...state,
          arraySedes: items
        }));
      })
      .catch(err => {
        this.setState(state => ({
          ...state,
          preload: false
        }));
      });
  };

  CambiarSelect = data => {
    this.setState(state => ({
      ...state,
      Sede: data
    }));
  };

  CambiarUnidad = data => {
    this.setState(state => ({
      ...state,
      UnidadFuncional: data
    }));
  };

  CambiarIdentificacionPaciente = data => {
    const valor = data.target.value;
    this.setState(state => ({
      ...state,
      IdentificacionPaciente: valor
    }));
  };

  CambiarInconsistencia = event => {
    const checked = event && event.target ?  event.target.checked : false
    this.setState(state => ({
      ...state,
      InconsistenciaDispensacion: checked
    }));
  };

  Filtrar = () => {
    this.setState(state => ({
      ...state,
      preload: true
    }));

    if (
      !this.state.fechaDay &&
      !this.state.fechaDay2 &&
      !this.state.Sede &&
      !this.state.UnidadFuncional &&
      !this.state.IdentificacionPaciente
    ) {
      this.setState(state => ({
        ...state,
        preload: false
      }));
      alert("Debe seleccionar al menos un filtro para realizar la consulta");
      return;
    }
    fetch(gsUrlApi + "/prescripcioneslogs/Informe", {
      method: "POST",
      body: JSON.stringify({
        FechaInicio: this.state.fechaDay,
        FechaFin: this.state.fechaDay2,
        Sede: this.state.Sede ? this.state.Sede.value : null,
        UnidadFuncional: this.state.UnidadFuncional
          ? this.state.UnidadFuncional.value
          : null,
        IdentificacionPaciente: this.state.IdentificacionPaciente
          ? this.state.IdentificacionPaciente.trim()
          : null,
        InconsistenciaDispensacion: this.state.InconsistenciaDispensacion
      }),
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json"
      }
    })
      .then(res => res.json())
      .then(data => data)
      .then(data => {
        let lstDatos = data.datos;
        this.setState(state => ({
          ...state,
          ArrayDispensaciones: lstDatos
        }));
        this.setState(state => ({
          ...state,
          preload: false
        }));
      })
      .catch(err => {
        this.setState(state => ({
          ...state,
          preload: false
        }));
      });
  };

  CambiarFecha = data => {
    let valor = data.target.value;
    if (valor) {
      this.setState(state => ({
        ...state,
        fechaDay: valor
      }));
    }
  };
  CambiarHora = data => {
    if (data) {
      this.setState(state => ({
        ...state,
        HoraDay: data
      }));
    }
  };

  CambiarHora2 = data => {
    if (data) {
      this.setState(state => ({
        ...state,
        HoraDay: data
      }));
    }
  };

  CambiarFecha2 = data => {
    let valor = data.target.value;
    if (valor) {
      this.setState(state => ({
        ...state,
        fechaDay2: valor
      }));
    }
  };

  handleChangeDueDate = data => {};

  Aprovechamiento = event => {
    if (event.target) {
      if (event.target.checked === true) {
        this.setState(state => ({
          ...state,
          Aprovechamiento: true
        }));
      } else {
        this.setState(state => ({
          ...state,
          Aprovechamiento: false
        }));
      }
    }
  };

  render() {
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
        <div className="row pb-3">
          <div className="col-md-2">
            <label>Fecha Inicio</label>
            <input
              type="datetime-local"
              value={this.state.fechaDay}
              onChange={this.CambiarFecha}
              className="form-control react-form-input"
              id="input_FechaFin"
              placeholder="Fecha Fin"
            />
            {/* <input className="form-control" type="datetime-local" /> */}
          </div>

          <div className="col-md-2">
            <label>Fecha Fin</label>
            <input
              type="datetime-local"
              value={this.state.fechaDay2}
              onChange={this.CambiarFecha2}
              className="form-control react-form-input"
              id="input_FechaFin"
              placeholder="Fecha Fin"
            />
          </div>

          <div className="col-md-3">
            <label>Sedes</label>
            <Select
              id="Sedes"
              onChange={this.CambiarSelect}
              placeholder="Sedes"
              className="react-form-search-input"
              value={this.state.Sede}
              options={this.state.arraySedes}
            />
          </div>
          <div className="col-md-3">
            <label>Unidades Funcionales</label>
            <Select
              id="UnidadFuncial"
              onChange={this.CambiarUnidad}
              placeholder="Unidades Funcionales"
              className="react-form-search-input"
              value={this.state.UnidadFuncional}
              options={this.state.DataUnidades}
            />
          </div>
          <div className="col-md-2">
            <label>Identificación Paciente</label>
            <input
              type="text"
              value={this.state.IdentificacionPaciente}
              onChange={this.CambiarIdentificacionPaciente}
              className="form-control react-form-input"
              id="input_IdentificacionPaciente"
              placeholder="Identificación"
            />
          </div>
          <div className=" col-md-2">
            <Button
              type="button"
              style={{ marginTop: "32px" }}
              onClick={() => this.Filtrar()}
              className="c-btn c-success"
            >
              Aplicar Filtros
            </Button>
          </div>
          <div className="col-md-3" style={{ marginTop: "32px" }}>
            <div className="pretty p-default p-round p-thick">
              <input
                type="checkbox"
                checked={this.state.InconsistenciaDispensacion}
                onChange={this.CambiarInconsistencia}
              />
              <div className="state p-success">
                <label>Solo prescripciones archivadas con inconsistencias</label>
              </div>
            </div>
          </div>
        </div>
        <div className="right-panel roe-box-shadow">
          <div className="contact-list-header row">
            <div className="ml-4">
              <h4>Informe Prescripciones Archivadas</h4>
            </div>
            <>
              <div style={{ marginLeft: "55%" }}>
                <button className="c-btn c-secundary">
                  <ReactHTMLTableToExcel
                    id="botonexportarexcel"
                    className="botontransparente"
                    table="Identificacion"
                    filename="reporte"
                    sheet="pagina 1"
                    buttonText="Exportar Excel"
                  ></ReactHTMLTableToExcel>
                </button>
              </div>
            </>
          </div>
          <div className="contact-table">
            <Scrollbars
              autoHide
              className="contact-scroll-height"
              style={{
                minHeight: "420px"
              }}
            >
              {this.state.ArrayDispensaciones &&
              this.state.ArrayDispensaciones.length ? (
                <Table
                  striped
                  bordered
                  hover
                  className="mb-0"
                  id={["Identificacion"]}
                >
                  <thead className="">
                    <tr className="border-bottom">
                      <th>FechaRegistro</th>
                      <th>Codigo Prescripcion</th>
                      <th>Paciente</th>
                      <th>Unidad Funcional</th>
                      <th>Administradora</th>
                      <th>Centro Atencion</th>
                      <th>Caso</th>
                      <th>Medicamento</th>
                      <th>Código Servicio</th>
                      <th>Pendiente</th>
                      <th>Cantidad</th>
                      <th>Entregado</th>
                      <th>Responsable</th>
                      <th>Motivo</th>
                      <th>Inconsistencia Disp.</th>
                      <th>Fecha Inconsistencia</th>
                      <th>Usuario Inconsistencia</th>
                      <th>Identificación Usuario</th>
                    </tr>
                  </thead>
                  <tbody>
                    {this.state.ArrayDispensaciones.map((e, i) => {
                      return (
                        <tr key={i} className="border-bottom">
                          <td>
                            {e.FechaRegistro
                              ? e.FechaRegistro.substr(0, 10) +
                                " " +
                                e.FechaRegistro.substr(11, 15)
                              : ""}
                          </td>
                          <td>{e.CodigoPrescripcion}</td>
                          <td>
                            {e.IdentificacionPaciente}
                            {" - "}
                            {e.NombreCompleto}
                          </td>
                          <td>{e.UnidadFuncional}</td>
                          <td>{e.NombreAdministradora}</td>
                          <td>{e.CentroAtencion}</td>
                          <td>{e.Caso}</td>
                          <td>{e.Medicamento}</td>
                          <td>{e.CodigoServicio}</td>
                          <td>{e.Pendiente}</td>
                          <td>{e.Cantidad}</td>
                          <td>{e.Entregado}</td>
                          <td>{e.UsuarioEliminacion}</td>
                          <td>{e.MotivoEliminacion}</td>
                          <td>
                            {e.InconsistenciaDispensacion === true
                              ? "Sí"
                              : "No"}
                          </td>
                          <td>
                            {e.FechaInconsistencia
                              ? e.FechaInconsistencia.substr(0, 10) +
                                " " +
                                e.FechaInconsistencia.substr(11, 15)
                              : ""}
                          </td>
                          <td>{e.UsuarioInconsistencia}</td>
                          <td>{e.IdentificacionUsuarioInconsistencia}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center no-found-message">
                  No se encontraron datos....
                </div>
              )}
            </Scrollbars>
          </div>
        </div>
      </>
    );
  }
}

export default InformePrescripciones;
