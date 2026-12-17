import React from "react";
import { Table } from "reactstrap";
import { Scrollbars } from "react-custom-scrollbars";
import { gsUrlApi } from "config/configServer"
import ExcelJS from "exceljs/dist/exceljs.min.js";
import { saveAs } from "file-saver";
import Button from "components/button/Button";
import { Ring } from "react-awesome-spinners";
import { Modal } from "reactstrap";
import Select from "react-select";
import DatePicker from "react-datepicker";
import DatepickerWrapper from "components/forms/alldatepickers/datepicker.style";

class Userlists extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            selected: [],
            ArrayDispensaciones: [],
            preload: false,
            pagina: 0,
            tamanoPagina: 500,
            hayMas: false,
            cargandoMas: false,
            totalRegistros: 0,
            exportando: false,
            progresoExportacion: { consultados: 0, total: 0 },
            errorExportacion: "",
            exportacionCompletada: false,
            arraySedes: [],
            Sede: null,
            dueDate: null,
            startDate: new Date(),
            Aprovechamiento: true
        };
        this.solicitudInforme = 0;
        this.cargandoSiguiente = false;
    }

    componentDidMount = () => {
        this.ListarSedes()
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
                let lstDatos = data.datos;
                for (let i = 0; i < lstDatos.length; i++) {
                    let objAcciones = {};
                    objAcciones.value = lstDatos[i].Codigo;
                    objAcciones.label = lstDatos[i].Codigo + " - " + lstDatos[i].Nombre;
                    items.push(objAcciones);
                }
                this.setState(state => ({
                    ...state, arraySedes: items
                }))

            })
            .catch(err => {
                console.log("error--->", err);
                this.setState(state => ({
                    ...state, preload: false
                }))
            });
    }

    CambiarSelect = (data) => {
        this.setState(state => ({
            ...state, Sede: data
        }))
    }

    Filtrar = () => {
        const solicitud = ++this.solicitudInforme;
        this.cargandoSiguiente = false;
        this.setState({
            ArrayDispensaciones: [],
            pagina: 0,
            hayMas: false,
            cargandoMas: false,
            totalRegistros: 0,
            preload: true
        });
        this.ConsultarPagina(1, solicitud, false);
    }

    ConsultarPagina = (pagina, solicitud, agregar) => {
        fetch(gsUrlApi + '/dispensaciones/informeDescuentos', {
            method: 'POST',
            body: JSON.stringify({
                FechaInicio: this.state.fechaDay,
                FechaFin: this.state.fechaDay2,
                Sede: this.state.Sede ? this.state.Sede.value : null,
                pagina,
                tamanoPagina: this.state.tamanoPagina
            }),
            headers: {
                'Content-Type': 'application/json; charset=UTF-8',
                'Accept': 'application/json',
            }
        }).then(res => res.json())
            .then(data => {
                if (solicitud !== this.solicitudInforme) {
                    return;
                }

                const lstDatos = Array.isArray(data.datos) ? data.datos : [];
                this.setState(state => ({
                    ArrayDispensaciones: agregar
                        ? state.ArrayDispensaciones.concat(lstDatos)
                        : lstDatos,
                    pagina: data.paginacion ? data.paginacion.pagina : pagina,
                    hayMas: data.paginacion ? data.paginacion.hayMas : false,
                    totalRegistros: data.paginacion ? data.paginacion.total : lstDatos.length,
                    preload: false,
                    cargandoMas: false
                }));
                this.cargandoSiguiente = false;
            })
            .catch(err => {
                if (solicitud === this.solicitudInforme) {
                    this.setState({ preload: false, cargandoMas: false });
                    this.cargandoSiguiente = false;
                }
            });
    }

    CargarMas = () => {
        if (!this.state.hayMas || this.cargandoSiguiente) {
            return;
        }

        this.cargandoSiguiente = true;
        this.setState({ cargandoMas: true });
        this.ConsultarPagina(this.state.pagina + 1, this.solicitudInforme, true);
    }

    ExportarExcel = async () => {
        if (this.state.exportando) {
            return;
        }

        const filtros = {
            FechaInicio: this.state.fechaDay,
            FechaFin: this.state.fechaDay2,
            Sede: this.state.Sede ? this.state.Sede.value : null
        };
        const tamanoPagina = 500;
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Dispensaciones");
        const columnas = [
            "FechaRegistro", "Movimiento", "Paciente", "Edad", "Unidad Funcional",
            "Erp", "Centro Atencion", "Caso", "Plan", "Código Producto", "Producto",
            "Cantidad Solicitada", "Cantidad Devuelta", "Cantidad Devuelta Aprovechamiento",
            "Total Dispensado", "Usuario Farmacia", "Codigo Bodega Usuario", "Nombre Bodega Usuario"
        ];
        worksheet.columns = columnas.map(nombre => ({ header: nombre, width: 22 }));
        worksheet.getRow(1).font = { bold: true };

        this.setState({
            exportando: true,
            progresoExportacion: { consultados: 0, total: 0 },
            errorExportacion: "",
            exportacionCompletada: false
        });

        try {
            let pagina = 1;
            let hayMas = true;
            let total = 0;
            let consultados = 0;

            while (hayMas) {
                const respuesta = await fetch(gsUrlApi + '/dispensaciones/informeDescuentos', {
                    method: 'POST',
                    body: JSON.stringify({ ...filtros, pagina, tamanoPagina }),
                    headers: {
                        'Content-Type': 'application/json; charset=UTF-8',
                        'Accept': 'application/json',
                    }
                });
                const data = await respuesta.json();
                if (!respuesta.ok || data.Error) {
                    throw new Error(data.Mensaje || "No se pudo consultar el informe.");
                }

                const registros = Array.isArray(data.datos) ? data.datos : [];
                const paginacion = data.paginacion;
                if (pagina === 1) {
                    total = paginacion ? paginacion.total : registros.length;
                }

                registros.forEach(registro => {
                    const fecha = registro.FechaRegistro || "";
                    worksheet.addRow([
                        fecha ? String(fecha).substr(0, 10) + " " + String(fecha).substr(11, 15) : "",
                        registro.CodigoEntrega,
                        (registro.TipoDocumento || "") + " - " + (registro.IdentificacionPaciente || "") + " - " + (registro.Paciente || ""),
                        registro.Edad,
                        registro.NombreUnidadFuncional || registro.UnidadFuncional,
                        registro.Erp,
                        registro.CentroAtencion,
                        registro.Caso,
                        registro.Plan,
                        registro.Codigo,
                        registro.Producto,
                        registro.CantidadProducto,
                        registro.CantidadDevolver,
                        registro.CantidadDevolverA,
                        registro.CantidadRestante,
                        registro.UsuarioFarmacia,
                        registro.CodigoBodegaUsuario,
                        registro.NombreBodegaUsuario
                    ]);
                });

                consultados += registros.length;
                this.setState({ progresoExportacion: { consultados, total } });
                hayMas = paginacion ? paginacion.hayMas : false;
                if (hayMas && registros.length === 0) {
                    throw new Error("La consulta no avanzó a la siguiente página.");
                }
                pagina += 1;
            }

            const buffer = await workbook.xlsx.writeBuffer();
            const fechaArchivo = new Date().toISOString().replace(/[:.]/g, "-");
            saveAs(new Blob([buffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            }), "Informe_Dispensaciones_" + fechaArchivo + ".xlsx");
            this.setState({
                exportando: false,
                exportacionCompletada: true,
                progresoExportacion: { consultados, total: total || consultados }
            });
        } catch (error) {
            this.setState({
                exportando: false,
                errorExportacion: error?.message || "No se pudo generar el archivo Excel."
            });
        }
    }

    CambiarFecha = data => {
        let valor = data.target.value
        if (valor) {
            this.setState(state => ({
                ...state, fechaDay: valor
            }))
        }

    }
    CambiarHora = data => {
        if (data) {
            this.setState(state => ({
                ...state, HoraDay: data
            }))
        }
    }

    CambiarHora2 = data => {
        if (data) {
            this.setState(state => ({
                ...state, HoraDay: data
            }))
        }
    }

    CambiarFecha2 = data => {
        let valor = data.target.value
        if (valor) {
            this.setState(state => ({
                ...state, fechaDay2: valor
            }))
        }
    }

    handleChangeDueDate = data => {

    }

    Aprovechamiento = (event) => {
        if (event.target) { 
            if (event.target.checked === true) {
                this.setState(state => ({
                    ...state, Aprovechamiento: true
                }))
            }else{
                this.setState(state => ({
                    ...state, Aprovechamiento: false
                }))
            }
        }
    }

    render() {
        const registrosConsultados = this.state.ArrayDispensaciones.length;
        const registrosPendientes = Math.max(0, this.state.totalRegistros - registrosConsultados);
        const progresoConsulta = this.state.totalRegistros > 0
            ? Math.round((registrosConsultados / this.state.totalRegistros) * 100)
            : 0;

        return (
            <>
                <Modal
                    centered
                    isOpen={this.state.preload}
                    fade={false}
                    className={this.props.className}
                    style={{ maxWidth: "300px" }}
                >
                    <div style={{ position: "absolute", top: "50%", left: "50%" }}> <Ring className="bm-2" size="124" />
                        <h3 className="mt-5 pt-3 text-white">Cargando...</h3></div>
                </Modal>
                <div className="row pb-3">
                    <div className="col-md-2">
                        <label>Fecha Inicio</label>
                        <input
                            type="datetime-local"
                            value={this.state.fechaDay}
                            onChange={this.CambiarFecha}
                            disabled={this.state.exportando}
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
                            disabled={this.state.exportando}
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
                            isDisabled={this.state.exportando}
                        />
                    </div> 
                    <div className=" col-md-2">
                        <Button type="button" style={{ marginTop: "32px" }} onClick={() => this.Filtrar()} disabled={this.state.exportando} className="c-btn c-success">
                            Aplicar Filtros
                        </Button>
                    </div>
                </div>
                <div className="right-panel roe-box-shadow">
                    <div className="contact-list-header row">
                        <div className="ml-4">
                            <h4> Informe Dispensaciones - Devoluciones</h4>
                        </div>
                        <>
                            <div style={{ marginLeft: "auto", marginRight: "16px" }}>
                                <button
                                    type="button"
                                    className="c-btn c-secundary"
                                    onClick={this.ExportarExcel}
                                    disabled={this.state.exportando}
                                >
                                    {this.state.exportando ? "Consultando y generando..." : "Exportar Excel"}
                                </button>
                                {this.state.exportando && (
                                    <div className="text-center mt-2">
                                        Consultados {this.state.progresoExportacion.consultados}
                                        {this.state.progresoExportacion.total > 0 && " de " + this.state.progresoExportacion.total}
                                        {this.state.progresoExportacion.total > 0 && (
                                            <div
                                                className="progress mt-2"
                                                role="progressbar"
                                                aria-valuenow={Math.round((this.state.progresoExportacion.consultados / this.state.progresoExportacion.total) * 100)}
                                                aria-valuemin="0"
                                                aria-valuemax="100"
                                            >
                                                <div
                                                    className="progress-bar"
                                                    style={{ width: Math.min(100, Math.round((this.state.progresoExportacion.consultados / this.state.progresoExportacion.total) * 100)) + "%" }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}
                                {this.state.errorExportacion && (
                                    <div className="text-danger mt-2" role="alert">{this.state.errorExportacion}</div>
                                )}
                                {this.state.exportacionCompletada && !this.state.exportando && (
                                    <div className="text-success mt-2" role="status">
                                        Archivo descargado con {this.state.progresoExportacion.consultados} registros.
                                    </div>
                                )}
                            </div>
                        </>
                    </div>
                    <div className="contact-table">
                        <Scrollbars
                            autoHide
                            className="contact-scroll-height"
                            style={{
                                minHeight: "420px",
                            }}
                        >
                            {this.state.ArrayDispensaciones && this.state.ArrayDispensaciones.length ? (
                                <Table striped bordered hover className="mb-0" id={["Identificacion"]}>
                                    <thead className="">
                                        <tr className="border-bottom">
                                            <th>FechaRegistro</th>
                                            <th>Movimiento</th>
                                            <th>Paciente</th>
                                            <th>Edad</th>
                                            <th>Unidad Funcional</th>
                                            <th>Erp</th>
                                            <th>Centro Atencion</th>
                                            <th>Caso</th>
                                            <th>Plan</th>
                                            <th>Código Producto</th>
                                            <th>Producto</th>
                                            <th>Cantidad Solicitada</th>
                                            <th>Cantidad Devuelta</th>
                                            <th>Cantidad Devuelta Aprovecha..</th>
                                            <th>Total Dispensado</th>
                                            <th>Usuario Farmacia</th>
                                            <th>Codigo Bodega Usuario</th>
                                            <th>Nombre Bodega Usuario</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {this.state.ArrayDispensaciones.map((e, i) => {
                                            return (
                                                <tr key={i} className="border-bottom">
                                                    <td>{e.FechaRegistro ? e.FechaRegistro.substr(0, 10) + " " + e.FechaRegistro.substr(11, 15) : ""}</td>
                                                    <td>{e.CodigoEntrega}</td>
                                                    <td>{e.TipoDocumento + " - "}{e.IdentificacionPaciente}{" - "}{e.Paciente}</td>
                                                    <td>{e.Edad}</td>
                                                    <td>{e.NombreUnidadFuncional ? e.NombreUnidadFuncional : e.UnidadFuncional}</td>
                                                    <td>{e.Erp}</td>
                                                    <td>{e.CentroAtencion}</td>
                                                    <td>{e.Caso}</td>
                                                    <td>{e.Plan}</td>
                                                    <td>{e.Codigo}</td>
                                                    <td>{e.Producto}</td>
                                                    <td>{e.CantidadProducto}</td>
                                                    <td>{e.CantidadDevolver }</td>
                                                    <td>{e.CantidadDevolverA }</td>
                                                    <td>{e.CantidadRestante}</td>
                                                    <td>{e.UsuarioFarmacia}</td> 
                                                    <td>{e.CodigoBodegaUsuario}</td> 
                                                    <td>{e.NombreBodegaUsuario}</td> 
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
                        {this.state.totalRegistros > 0 && (
                            <div className="text-center py-2">
                                <div>
                                    Consultados {registrosConsultados} de {this.state.totalRegistros}; faltan {registrosPendientes} por consultar
                                </div>
                                <div
                                    className="progress mt-2"
                                    role="progressbar"
                                    aria-valuenow={progresoConsulta}
                                    aria-valuemin="0"
                                    aria-valuemax="100"
                                >
                                    <div className="progress-bar" style={{ width: progresoConsulta + "%" }} />
                                </div>
                            </div>
                        )}
                        {this.state.hayMas && (
                            <div className="text-center py-2">
                                <button
                                    type="button"
                                    className="c-btn c-success"
                                    onClick={this.CargarMas}
                                    disabled={this.state.cargandoMas}
                                >
                                    {this.state.cargandoMas ? "Cargando..." : "Cargar más"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </>
        );
    }
}

export default Userlists;