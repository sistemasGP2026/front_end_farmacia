import React from "react";
import PageTitle from "components/common/PageTitle";
import Button from "components/button/Button";
import cogoToast from "cogo-toast";
import { confirmAlert } from "react-confirm-alert";
import { gsUrlApi } from "config/configServer";

const initialRow = {
  medicamento: "",
  lote: "",
  fv: "",
  cantidad: "",
  numero: "",
  vigente: "",
  fvMayor3Meses: "",
  sinTurbidez: "",
  sinParticulasExtrañas: "",
  sinSedimento: "",
  rotulaCompleta: "",
  rotulacionLegible: "",
  conservarFrio: "",
  colorCaracteristico: "",
  aspectoCaracteristico: "",
  resultado: "",
};

const initialSeguimiento = {
  cambioMedicacion: false,
  interrupcionTratamiento: false,
  cambioDosis: false,
  duracionInsuficiente: false,
  tratamientoNoRequerido: false,
  omissionMedicamentos: false,
  dosis: false,
  via: false,
  frecuencia: false,
  otros: false,
};

const initialPaciente = {
  identificacion: "",
  nombre: "",
  historiaClinica: "",
  fechaIngreso: "",
  edad: "",
  sexo: "",
  servicio: "",
  cama: "",
  sexoDetalle: "",
  profesionalCargo: "",
  nombreQuienEmite: "",
};

class ConciliacionMedicamentos extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      showForm: false,
      records: [],
      editRecordId: null,
      paciente: { ...initialPaciente },
      rows: Array(2)
        .fill()
        .map(() => ({ ...initialRow })),
      seguimiento: { ...initialSeguimiento },
      observaciones: "",
    };
  }

  componentDidMount = async () => {
    let ObjSesion = JSON.parse(localStorage.getItem("Usuario"));
    const CodigoSede = ObjSesion?.Usuario?.Sede?.value;
    const res = await fetch(gsUrlApi + "/conciliacion_medicamentos/listar/"+CodigoSede, {
      method: "GET",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json",
      },
    });
    const json = await res.json();
    const datos = Array.isArray(json?.datos) ? json.datos : [];
    if (datos.length) {
      try {
        this.setState({ records: datos ?? []});
      } catch (err) {
        console.error(err);
      }
    }
  }

  saveRecords = (records) => {
    localStorage.setItem(
      "conciliacionMedicamentosRecords",
      JSON.stringify(records),
    );
  };

  resetForm = () => {
    this.setState({
      editRecordId: null,
      paciente: { ...initialPaciente },
      rows: Array(6)
        .fill()
        .map(() => ({ ...initialRow })),
      seguimiento: { ...initialSeguimiento },
      observaciones: "",
    });
  };

  toggleForm = (show) => {
    if (!show) {
      this.resetForm();
    }
    this.setState({ showForm: show });
  };

  handlePacienteChange = (field, value) => {
    this.setState((prevState) => ({
      paciente: { ...prevState.paciente, [field]: value },
    }));
  };

  handleRowChange = (index, field, value) => {
    this.setState((prevState) => {
      const rows = [...prevState.rows];
      rows[index] = { ...rows[index], [field]: value };
      return { rows };
    });
  };

  handleSeguimientoChange = (field, value) => {
    this.setState((prevState) => ({
      seguimiento: { ...prevState.seguimiento, [field]: value },
    }));
  };

  normalizeSeguimiento = (seguimiento = {}) => ({
    ...initialSeguimiento,
    ...seguimiento,
    dosis: Boolean(seguimiento.dosis),
    via: Boolean(seguimiento.via),
    frecuencia: Boolean(seguimiento.frecuencia),
    otros: Boolean(seguimiento.otros),
  });

  addRow = () => {
    this.setState((prevState) => ({
      rows: [...prevState.rows, { ...initialRow }],
    }));
  };

  removeRow = (indexToRemove) => {
    this.setState((prevState) => {
      if (prevState.rows.length <= 1) {
        return { rows: prevState.rows };
      }

      const targetIndex =
        typeof indexToRemove === "number"
          ? indexToRemove
          : prevState.rows.length - 1;

      return {
        rows: prevState.rows.filter((_, index) => index !== targetIndex),
      };
    });
  };

  formatoSummary = (record) => {
    const cantidad = record.rows ? record.rows.length : 0;
    const resultados = record.rows ? record.rows.map((r) => r.resultado) : [];
    const pendientes = resultados.some((item) => item === "RECHAZADO")
      ? "REVISAR"
      : "APROBADO";
    return { cantidad, pendientes };
  };

  consultarPaciente = async (Identificacion) => {
      fetch(
        "https://gestionsaludcartagena.arcm.com.co/ArmadoCuentas/api/ArmadoCuentas/obtenerDatosSios",
        {
          method: "POST",
          body: JSON.stringify({
            Parametro1: Identificacion,
            Consulta: "Consultar_paciente"
          }),
          headers: {
            "Content-Type": "application/json; charset=UTF-8",
            Accept: "application/json",
            Authorization: "Basic " + btoa("caminosips" + ":" + "caminos1_xxxx")
          }
        }
      )
        .then(res => res.json())
        .then(data => data)
        .then(data => {
          if (data?.Datos?.length > 0) { 
            this.setState((prevState) => ({
              paciente: { ...prevState.paciente,nombre: data.Datos[0].Nombre, 
                historiaClinica: data.Datos[0].HistoriaClinica, 
                fechaIngreso: data.Datos[0].FechaIngreso, 
                edad: data.Datos[0].Edad, 
                sexo: data.Datos[0].Sexo, 
                servicio: data.Datos[0].Servicio, 
                cama: data.Datos[0].Cama, 
                sexoDetalle: data.Datos[0].SexoDetalle, 
                profesionalCargo: data.Datos[0].ProfesionalCargo, 
                nombreQuienEmite: data.Datos[0].NombreQuienEmite },
            }));
            console.log("data", data);
          }else{
            confirmAlert({
              title: "Información",
              message: "No se encontró información del paciente en SIOS. Por favor, verifique la identificación ingresada.",
              buttons: [
                {
                  label: "Aceptar",
                  onClick: ""
                }
              ]
            });
          }
        })
        .catch(err => {
          confirmAlert({
              title: "Información",
              message: "Error al consultar información del paciente en SIOS. Por favor, intente nuevamente más tarde.",
              buttons: [
                {
                  label: "Aceptar",
                  onClick: ""
                }
              ]
            }); 
        });
    };

  guardarFormato = async () => {

    let ObjSesion = JSON.parse(localStorage.getItem("Usuario"));
    const CodigoSede = ObjSesion?.Usuario?.Sede?.value;

    const newRecord = {
      id: this.state.editRecordId || Date.now(),
      createdAt: new Date().toISOString(),
      paciente: { ...this.state.paciente },
      rows: this.state.rows.map((row) => ({ ...row })),
      seguimiento: { ...this.state.seguimiento },
      observaciones: this.state.observaciones,
      CodigoSede: CodigoSede,
    };

    const isEdit = !!this.state.editing?._id;
    const url = isEdit
      ? gsUrlApi + "/conciliacion_medicamentos/actualizar"
      : gsUrlApi + "/conciliacion_medicamentos/insertar";

    const res = await fetch(url, {
      method: "POST",
      body: JSON.stringify(newRecord),
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
        Accept: "application/json",
      },
    });

    const data = await res.json();
    if (!res.ok || data?.error) {
      cogoToast.error("No fue posible guardar", {
        position: "bottom-right",
        heading: "Error",
      });
    } else {
      this.setState(
        (prevState) => {
          const records = prevState.editRecordId
            ? prevState.records.map((item) =>
                item.id === prevState.editRecordId ? newRecord : item,
              )
            : [newRecord, ...prevState.records];

          this.saveRecords(records);
          return {
            records,
            showForm: false,
            editRecordId: null,
          };
        },
        () => {
          cogoToast.success("Guardado", {
            position: "bottom-right",
            heading: "OK",
          });
        },
      );
    }
  };

  viewRecord = (record) => {
    this.setState({
      showForm: true,
      editRecordId: record.id,
      paciente: { ...record.paciente },
      rows: record.rows.map((row) => ({ ...row })),
      seguimiento: this.normalizeSeguimiento(record.seguimiento),
      observaciones: record.observaciones || "",
    });
  };

  deleteRecord = (id) => {
    confirmAlert({
      title: "Eliminar registro",
      message: "¿Desea eliminar esta conciliación? Esta acción no se puede deshacer.",
      buttons: [
        {
          label: "Sí",
          onClick: () => this.deleteRecordConfirmed(id),
        },
        {
          label: "No",
          onClick: () => {},
        },
      ],
    });
  };

  deleteRecordConfirmed = async (id) => {
    try {
      const ObjSesion = JSON.parse(localStorage.getItem("Usuario") || "null");
      const usuarioEliminacion = ObjSesion?.Usuario?.NombreCompleto || ObjSesion?.Usuario?.Usuario || "Usuario desconocido";
      const usuarioEliminacionId = ObjSesion?.Usuario?.Identificacion || ObjSesion?.Usuario?.Id || "";

      const res = await fetch(gsUrlApi + "/conciliacion_medicamentos/eliminar", {
        method: "POST",
        body: JSON.stringify({
          _id: id,
          UsuarioEliminacion: usuarioEliminacion,
          UsuarioEliminacionId: usuarioEliminacionId,
          FechaEliminacion: new Date(),
          MotivoEliminacion: "Eliminado por usuario",
        }),
        headers: {
          "Content-Type": "application/json; charset=UTF-8",
          Accept: "application/json",
        },
      });

      const data = await res.json();
      if (!res.ok || data?.error) {
        throw new Error(data?.error?.message || "Error al eliminar");
      }

      this.setState(
        (prevState) => ({
          records: prevState.records.filter((record) => record.id !== id),
        }),
        () => {
          this.saveRecords(this.state.records);
          cogoToast.success("Registro eliminado", {
            position: "bottom-right",
            heading: "OK",
          });
        },
      );
    } catch (err) {
      cogoToast.error(err.message || "No fue posible eliminar el registro", {
        position: "bottom-right",
        heading: "Error",
      });
      console.error(err);
    }
  };

  formatFecha = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString();
  };

  render() {
    const { records, showForm } = this.state;

    return (
      <div>
        <PageTitle
          title="Formato de Conciliación Medicamentosa"
          className="plr-15"
          breadCrumb={[{ name: "Formatos - Conciliación Medicamentosa" }]}
        />

        <div className="p-15">
          {!showForm ? (
            <div className="card p-15 mb-3">
              <div className="d-flex align-items-center mb-3">
                <div className="font-weight-bold mt-2 mx-2">
                  Listado de conciliaciones realizadas
                </div>
                <div className="ml-auto">
                  <Button
                    color="primary"
                    className="c-btn c-success mt-2"
                    onClick={() => this.toggleForm(true)}
                  >
                    Nueva Conciliación
                  </Button>
                </div>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table className="table table-striped table-sm mb-0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Fecha</th>
                      <th>Paciente</th>
                      <th>Historia clínica</th>
                      <th>Servicio</th>
                      <th>N° medicamentos</th>
                      <th>Estado</th>
                      <th className="text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center">
                          No se han registrado formatos aún.
                        </td>
                      </tr>
                    ) : (
                      records.map((record, index) => {
                        const summary = this.formatoSummary(record);
                        return (
                          <tr key={record.id}>
                            <td>{index + 1}</td>
                            <td>{this.formatFecha(record.createdAt)}</td>
                            <td>{record.paciente.nombre || "-"}</td>
                            <td>{record.paciente.historiaClinica || "-"}</td>
                            <td>{record.paciente.servicio || "-"}</td>
                            <td>{summary.cantidad}</td>
                            <td>{summary.pendientes}</td>
                            <td align="center">
                              <Button
                                color="secondary"
                                onClick={() => this.viewRecord(record)}
                                className="mr-2 c-btn c-info"
                              >
                                Ver
                              </Button>
                              <Button
                                color="danger"
                                className="c-btn c-danger"
                                onClick={() => this.deleteRecord(record.id)}
                              >
                                Eliminar
                              </Button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <>
              <div className="d-flex align-items-center mb-3">
                <div className="font-weight-bold">
                  Formulario de conciliación
                </div>
                <div className="ml-auto">
                  <Button
                    color="secondary"
                    className="c-btn c-danger"
                    onClick={() => this.toggleForm(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>

              <div className="card p-15 mb-3">
                <div className="row mx-2">
                  <div className="col-md-2">
                    <label>Identificación</label>
                    <input
                      type="text"
                      className="form-control"
                      value={this.state.paciente.identificacion}
                      onChange={(e) =>
                        this.handlePacienteChange("identificacion", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-1">
                  <button style={{maxHeight: "100px"}} className="c-btn mt-32 c-success" onClick={() => this.consultarPaciente(this.state.paciente.identificacion)}>
                    Consultar
                  </button>
                  </div>
                  <div className="col-md-3">
                    <label>Nombre del paciente</label>
                    <input
                      type="text"
                      className="form-control"
                      value={this.state.paciente.nombre}
                      onChange={(e) =>
                        this.handlePacienteChange("nombre", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label>Historia clínica</label>
                    <input
                      type="text"
                      className="form-control"
                      value={this.state.paciente.historiaClinica}
                      onChange={(e) =>
                        this.handlePacienteChange(
                          "historiaClinica",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                  <div className="col-md-2">
                    <label>Fecha de ingreso</label>
                    <input
                      type="date"
                      className="form-control"
                      value={this.state.paciente.fechaIngreso}
                      onChange={(e) =>
                        this.handlePacienteChange(
                          "fechaIngreso",
                          e.target.value,
                        )
                      }
                    />
                  </div> 
                </div>

                <div className="row mx-2 mb-2 mt-3">
                   <div className="col-md-1">
                    <label>Edad</label>
                    <input
                      type="text"
                      className="form-control"
                      value={this.state.paciente.edad}
                      onChange={(e) =>
                        this.handlePacienteChange("edad", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-1">
                    <label>Sexo</label>
                    <select
                      className="form-control"
                      value={this.state.paciente.sexo}
                      onChange={(e) =>
                        this.handlePacienteChange("sexo", e.target.value)
                      }
                    >
                      <option value="">-</option>
                      <option value="M">M</option>
                      <option value="F">F</option>
                    </select>
                  </div>
                  <div className="col-md-1">
                    <label>Cama</label>
                    <input
                      type="text"
                      className="form-control"
                      value={this.state.paciente.cama}
                      onChange={(e) =>
                        this.handlePacienteChange("cama", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-3">
                    <label>Servicio</label>
                    <input
                      type="text"
                      className="form-control"
                      value={this.state.paciente.servicio}
                      onChange={(e) =>
                        this.handlePacienteChange("servicio", e.target.value)
                      }
                    />
                  </div>
                  <div className="col-md-3">
                    <label>Profesional a cargo</label>
                    <input
                      type="text"
                      className="form-control"
                      value={this.state.paciente.profesionalCargo}
                      onChange={(e) =>
                        this.handlePacienteChange(
                          "profesionalCargo",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                  <div className="col-md-3">
                    <label>Nombre quien emite el concepto</label>
                    <input
                      type="text"
                      className="form-control"
                      value={this.state.paciente.nombreQuienEmite}
                      onChange={(e) =>
                        this.handlePacienteChange(
                          "nombreQuienEmite",
                          e.target.value,
                        )
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="card p-15 mb-3">
                <div className="d-flex m-3 align-items-center mb-3">
                  <div className="font-weight-bold">
                    Medicamentos y verificación técnica
                  </div>
                  <div className="ml-auto">
                    <Button
                      color="primary"
                      className="c-btn c-success"
                      onClick={this.addRow}
                    >
                      + Agregar medicamento
                    </Button>
                  </div>
                </div>
                <div className="row g-3">
                  {this.state.rows.map((row, index) => (
                    <div key={index} className="col-12 col-md-6 col-lg-4">
                      <div
                        className="card border h-100"
                        style={{
                          backgroundColor: "#ffffff",
                          borderLeft: "5px solid #007bff",
                          borderColor: "#e3f2fd",
                          boxShadow: "0 4px 12px rgba(0, 123, 255, 0.15), 0 2px 4px rgba(0, 0, 0, 0.08)",
                          borderRadius: "8px",
                          transition: "all 0.3s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.boxShadow = "0 8px 20px rgba(0, 123, 255, 0.25), 0 4px 8px rgba(0, 0, 0, 0.12)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 123, 255, 0.15), 0 2px 4px rgba(0, 0, 0, 0.08)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        <div className="card-body p-3">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div className="font-weight-bold text-primary" style={{ fontSize: "0.95rem" }}>
                              Med. #{index + 1}
                            </div>
                            <Button
                              color="secondary"
                              className="c-btn c-danger"
                              style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}
                              onClick={() => this.removeRow(index)}
                            >
                              X
                            </Button>
                          </div>

                          <div className="mb-2">
                            <label className="font-weight-bold small d-block mb-1">
                              Medicamento
                            </label>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Nombre"
                              value={row.medicamento}
                              onChange={(e) =>
                                this.handleRowChange(
                                  index,
                                  "medicamento",
                                  e.target.value,
                                )
                              }
                              style={{ fontSize: "0.85rem" }}
                            />
                          </div>

                          <div className="row g-2 mb-2">
                            <div className="col-6">
                              <label className="small d-block mb-1">Lote</label>
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Lote"
                                value={row.lote}
                                onChange={(e) =>
                                  this.handleRowChange(index, "lote", e.target.value)
                                }
                                style={{ fontSize: "0.8rem" }}
                              />
                            </div>
                            <div className="col-6">
                              <label className="small d-block mb-1">Fecha de Vencimiento</label>
                              <input
                                type="date"
                                className="form-control form-control-sm"
                                value={row.fv}
                                onChange={(e) =>
                                  this.handleRowChange(index, "fv", e.target.value)
                                }
                                style={{ fontSize: "0.8rem" }}
                              />
                            </div>
                          </div>

                          <div className="row g-2 mb-2">
                            <div className="col-6">
                              <label className="small d-block mb-1">Cant</label>
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="0"
                                value={row.cantidad}
                                onChange={(e) =>
                                  this.handleRowChange(
                                    index,
                                    "cantidad",
                                    e.target.value,
                                  )
                                }
                                style={{ fontSize: "0.8rem" }}
                              />
                            </div>
                            <div className="col-6">
                              <label className="small d-block mb-1">Vigente</label>
                              <select
                                className="form-control form-control-sm"
                                value={row.vigente}
                                onChange={(e) =>
                                  this.handleRowChange(
                                    index,
                                    "vigente",
                                    e.target.value,
                                  )
                                }
                                style={{ fontSize: "0.8rem" }}
                              >
                                <option value="">Seleccione</option>
                                <option value="SI">SI</option>
                                <option value="NO">NO</option>
                              </select>
                            </div>
                          </div>

                          <div className="mb-2">
                            <label className="small d-block mb-1">Registro invima</label>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Número"
                              value={row.numero}
                              onChange={(e) =>
                                this.handleRowChange(
                                  index,
                                  "numero",
                                  e.target.value,
                                )
                              }
                              style={{ fontSize: "0.8rem" }}
                            />
                          </div>

                          <hr style={{ margin: "0.5rem 0" }} />

                          <div className="mb-2">
                            <div className="d-flex align-items-center mb-1">
                              <span style={{ fontSize: "0.75rem", color: "#0066cc" }}>
                                👁️
                              </span>
                              <span className="font-weight-bold small ms-1">
                                Visuales
                              </span>
                            </div>
                            <div className="row g-1">
                              <div className="col-6">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>F.V. &gt; 3m</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.fvMayor3Meses}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "fvMayor3Meses",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="F.V. mayor 3 meses"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C</option>
                                  <option value="NC">NC</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                              <div className="col-6">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>Sin turbidez</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.sinTurbidez}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "sinTurbidez",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="Sin turbidez"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C</option>
                                  <option value="NC">NC</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                              <div className="col-6">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>Sin partículas</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.sinParticulasExtrañas}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "sinParticulasExtrañas",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="Sin partículas"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C</option>
                                  <option value="NC">NC</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                              <div className="col-6">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>Sin sedimento</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.sinSedimento}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "sinSedimento",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="Sin sedimento"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C</option>
                                  <option value="NC">NC</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          <div className="mb-2">
                            <div className="d-flex align-items-center mb-1">
                              <span style={{ fontSize: "0.75rem", color: "#0066cc" }}>
                                📋
                              </span>
                              <span className="font-weight-bold small ms-1">
                                Rotulación
                              </span>
                            </div>
                            <div className="row g-1">
                              <div className="col-6">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>Rótula completa</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.rotulaCompleta}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "rotulaCompleta",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="Rótula completa"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C</option>
                                  <option value="NC">NC</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                              <div className="col-6">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>Legible</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.rotulacionLegible}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "rotulacionLegible",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="Rotulación legible"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C</option>
                                  <option value="NC">NC</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                              <div className="col-12">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>Conservación</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.conservarFrio}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "conservarFrio",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="Conservar a cámara frío"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C - Frío</option>
                                  <option value="NC">NC - No Frío</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          <div className="mb-2">
                            <div className="d-flex align-items-center mb-1">
                              <span style={{ fontSize: "0.75rem", color: "#0066cc" }}>
                                🎨
                              </span>
                              <span className="font-weight-bold small ms-1">
                                Características
                              </span>
                            </div>
                            <div className="row g-1">
                              <div className="col-6">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>Color</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.colorCaracteristico}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "colorCaracteristico",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="Color"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C</option>
                                  <option value="NC">NC</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                              <div className="col-6">
                                <small className="text-muted d-block mb-1" style={{ fontSize: "0.7rem" }}>Aspecto</small>
                                <select
                                  className="form-control form-control-sm"
                                  value={row.aspectoCaracteristico}
                                  onChange={(e) =>
                                    this.handleRowChange(
                                      index,
                                      "aspectoCaracteristico",
                                      e.target.value,
                                    )
                                  }
                                  style={{ fontSize: "0.75rem" }}
                                  title="Aspecto"
                                >
                                  <option value="">Seleccione</option>
                                  <option value="C">C</option>
                                  <option value="NC">NC</option>
                                  <option value="NA">NA</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          <hr style={{ margin: "0.5rem 0" }} />

                          <div>
                            <div className="d-flex align-items-center mb-1">
                              <span style={{ fontSize: "0.75rem", color: "#28a745" }}>
                                ✓
                              </span>
                              <span className="font-weight-bold small ms-1">
                                Resultado
                              </span>
                            </div>
                            <select
                              className="form-control form-control-sm"
                              value={row.resultado}
                              onChange={(e) =>
                                this.handleRowChange(
                                  index,
                                  "resultado",
                                  e.target.value,
                                )
                              }
                              style={{
                                fontSize: "0.8rem",
                                backgroundColor:
                                  row.resultado === "APROBADO"
                                    ? "#d4edda"
                                    : row.resultado === "RECHAZADO"
                                    ? "#f8d7da"
                                    : "#ffffff",
                              }}
                            >
                              <option value="">Seleccione</option>
                              <option value="APROBADO">APROBADO</option>
                              <option value="RECHAZADO">RECHAZADO</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-15 mb-3">
                <div className="font-weight-bold mb-2 mt-2 text-center">
                  Seguimiento y detección de errores
                </div>
                <div className="row">
                  <div className="col-md-4">
                    <div className="form-check ml-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={this.state.seguimiento.cambioMedicacion}
                        onChange={(e) =>
                          this.handleSeguimientoChange(
                            "cambioMedicacion",
                            e.target.checked,
                          )
                        }
                        id="cambioMedicacion"
                      />
                      <label
                        className="form-check-label"
                        htmlFor="cambioMedicacion"
                      >
                        Cambios de Medicación
                      </label>
                    </div>
                    <div className="form-check ml-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={this.state.seguimiento.duracionInsuficiente}
                        onChange={(e) =>
                          this.handleSeguimientoChange(
                            "duracionInsuficiente",
                            e.target.checked,
                          )
                        }
                        id="duracionInsuficiente"
                      />
                      <label
                        className="form-check-label"
                        htmlFor="duracionInsuficiente"
                      >
                        Duración insuficiente del tratamiento instaurado
                      </label>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="row">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={
                            this.state.seguimiento.interrupcionTratamiento
                          }
                          onChange={(e) =>
                            this.handleSeguimientoChange(
                              "interrupcionTratamiento",
                              e.target.checked,
                            )
                          }
                          id="interrupcionTratamiento"
                        />
                        <label
                          className="form-check-label"
                          htmlFor="interrupcionTratamiento"
                        >
                          Interrupción del tratamiento
                        </label>
                      </div>
                    </div>
                    <div className="row">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={
                            this.state.seguimiento.tratamientoNoRequerido
                          }
                          onChange={(e) =>
                            this.handleSeguimientoChange(
                              "tratamientoNoRequerido",
                              e.target.checked,
                            )
                          }
                          id="tratamientoNoRequerido"
                        />
                        <label
                          className="form-check-label"
                          htmlFor="tratamientoNoRequerido"
                        >
                          Tratamiento no requerido para la condición del
                          paciente
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="row">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={this.state.seguimiento.cambioDosis}
                          onChange={(e) =>
                            this.handleSeguimientoChange(
                              "cambioDosis",
                              e.target.checked,
                            )
                          }
                          id="cambioDosis"
                        />
                        <label
                          className="form-check-label"
                          htmlFor="cambioDosis"
                        >
                          Cambio de dosis
                        </label>
                      </div>
                    </div>
                    <div className="row">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={this.state.seguimiento.omissionMedicamentos}
                          onChange={(e) =>
                            this.handleSeguimientoChange(
                              "omissionMedicamentos",
                              e.target.checked,
                            )
                          }
                          id="omissionMedicamentos"
                        />
                        <label
                          className="form-check-label"
                          htmlFor="omissionMedicamentos"
                        >
                          Omisión de Medicamentos
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="row mt-3">
                  <div className="col-md-2">
                    <div className="font-weight-bold mb-2 mt-2 text-center">
                      Diferencia en:
                    </div>
                  </div>
                  <div className="col-md-2 mt-2">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={this.state.seguimiento.dosis}
                        onChange={(e) =>
                          this.handleSeguimientoChange(
                            "dosis",
                            e.target.checked,
                          )
                        }
                        id="dosis"
                      />
                      <label className="form-check-label" htmlFor="dosis">
                        Dosis
                      </label>
                    </div>
                  </div>
                  <div className="col-md-2 mt-2">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={this.state.seguimiento.via}
                        onChange={(e) =>
                          this.handleSeguimientoChange("via", e.target.checked)
                        }
                        id="via"
                      />
                      <label className="form-check-label" htmlFor="via">
                        Vía
                      </label>
                    </div>
                  </div>

                  <div className="col-md-2 mt-2">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={this.state.seguimiento.frecuencia}
                        onChange={(e) =>
                          this.handleSeguimientoChange(
                            "frecuencia",
                            e.target.checked,
                          )
                        }
                        id="frecuencia"
                      />
                      <label className="form-check-label" htmlFor="frecuencia">
                        Frecuencia
                      </label>
                    </div>
                  </div>
                  <div className="col-md-2 mt-2">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={this.state.seguimiento.otros}
                        onChange={(e) =>
                          this.handleSeguimientoChange(
                            "otros",
                            e.target.checked,
                          )
                        }
                        id="otros"
                      />
                      <label className="form-check-label" htmlFor="otros">
                        Otros
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card p-15 mb-3">
                <div className="form-group m-3">
                  <label>Observaciones</label>
                  <textarea
                    className="form-control"
                    rows="4"
                    value={this.state.observaciones}
                    onChange={(e) =>
                      this.setState({ observaciones: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="d-flex justify-content-end">
                <Button
                  color="primary"
                  className="c-btn c-success"
                  onClick={this.guardarFormato}
                >
                  Guardar
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }
}

export default ConciliacionMedicamentos;
