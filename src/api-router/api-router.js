import { API_URL } from '../configuration/commons';

export const LOGIN_API = `${API_URL}/api/auth/login`;
export const DATASOURCE = `${API_URL}/supplier/list`;
export const VITAL_CARD_SEARCH_API = `${API_URL}/consultaServiM/prcTarjetas`;
export const VITAL_CARD_STATEMENT_API = `${API_URL}/consultaServiM/prcEstadosCuenta`;
export const VITAL_CARD_TRANSACTIONS_API = `${API_URL}/consultaServiM/prcTransacciones`;
export const VITAL_CARD_DEFERRED_API = `${API_URL}/consultaServiM/prcDiferidas`;
export const VITAL_CARD_INFO_CLIENT_API = `${API_URL}/consultaServiM/prcInfoCliente`;
export const VITAL_CARD_REPORT_STATEMENT_API = `${API_URL}/consultaServiM/prcGenerarReporte`;
export const VITAL_CARD_COST_CENTER = `${API_URL}/centroCostos/prcCentrosCostos`;
export const VITAL_CARD_DEBIT_AUTOMATIC = `${API_URL}/debitoAutomatico/prcDebitos`;
export const VITAL_CARD_BANK = `${API_URL}/bancos/prcBancos`;
export const VITAL_CARD_DATE_RANGE = `${API_URL}/debitoAutomatico/prcFechas`;
export const VITAL_CARD_VALIDATE_CARD_NUMBER = `${API_URL}/debitoAutomatico/prcValidaNumeroTarjeta`;
export const VITAL_CARD_REPORT_DEBITS_PDF = `${API_URL}/debitoAutomatico/prcGenerarReporte`;
export const VITAL_CARD_VALIDATE_DEBITS = `${API_URL}/debitoAutomatico/prcValidaDebitos`;
export const VITAL_CARD_GENERATE_DEBITS = `${API_URL}/debitoAutomatico/prcGeneraDebitos`;
export const VITAL_CARD_BANK_DETAIL = `${API_URL}/debitoAutomatico/prcBancosDetalle`;
export const VITAL_CARD_REPORT_DEBITS_TXT = `${API_URL}/debitoAutomatico/prcGeneraArchivos`;
export const VITAL_CARD_PRC_CLIENTE_GENERICO = `${API_URL}/consultaModifNu/prcClienteGenerico`;
export const VITAL_CARD_PRC_DETALLE_TARJETA = `${API_URL}/consultaModifNu/prcDetalleTarjeta`;
export const VITAL_CARD_SUCURSALES = `${API_URL}/sucursales/prcSucursales`;
export const VITAL_CARD_PRC_MODIFICACIONES = `${API_URL}/consultaModifNu/prcModificaciones`;
export const VITAL_CARD_REPORT_PAGOS = `${API_URL}/incxccd/prcReportePagosExcel`;
export const VITAL_CARD_SELECT_PAGOS = `${API_URL}/incxccd/prcPagos`;
export const VITAL_CARD_PAYMENTS_DUE = `${API_URL}/incxccd/prcVencimientosPago`;
export const VITAL_CARD_PAYMENTS_INVOICE = `${API_URL}/incxccd/prcVencimientosFactura`;
export const VITAL_CARD_SEAT_DETAILS = `${API_URL}/incxccd/prcDetAsiento`;
export const VITAL_CARD_INVOICE_SRI = `${API_URL}/incxccd/prcFacturasNroSri`;
export const VITAL_CARD_INVOICE_DOCUMENT = `${API_URL}/incxccd/prcFacturasDocumento`; // vcPkg;
export const VITAL_CARD_FARMACYS = `${API_URL}/indcc/prcFarmacias`;
export const VITAL_CARD_PRC_TIPO_IMPRESORA = `${API_URL}/impresoras/prcTipoImpresoras`;
export const VITAL_CARD_PRC_IMPRESORAS = `${API_URL}/impresoras/prcImpresoras`;
export const VITAL_CARD_PRC_IMPRIMIR_SUELTA = `${API_URL}/inImprime/prcImpresionSuelta`;
export const VITAL_CARD_PRC_CUENTAS = `${API_URL}/addc/prcCuentas`;
export const VITAL_CARD_PRC_MONEDAS = `${API_URL}/monedas/prcMonedas`;
export const VITAL_CARD_PRC_BANCOS = `${API_URL}/bancos/prcBancos`;
export const VITAL_CARD_PRC_TIPOS_CUENTA = `${API_URL}/addc/prcTiposCuenta`;
export const VITAL_CARD_GUARDAR_CUENTA = `${API_URL}/addc/prcGuardarCuenta`;
export const VITAL_CARD_PRC_TIPOS_VALES = `${API_URL}/vales/prcTiposVales`;
export const VITAL_CARD_PRC_GUARDAR_TIPOS_VALES = `${API_URL}/vales/prcGuardarTipoVale`;
export const VITAL_CARD_PRC_INVDC_TIPOS_VALES = `${API_URL}/invdc/prcTiposVales`;
export const VITAL_CARD_PRC_INVDC_FARMACIAS = `${API_URL}/invdc/prcFarmacias`;
export const VITAL_CARD_PRC_INVDC_EMPLEADOS = `${API_URL}/invdc/prcEmpleados`;
export const VITAL_CARD_PRC_INVDC_VALES = `${API_URL}/invdc/prcVales`;
export const VITAL_CARD_PRC_INVDC_VALES_DIFERENCIAS = `${API_URL}/invdc/prcDiferencias`;
export const VITAL_CARD_PRC_INVDC_ARCHIVO_DIFERENCIAS = `${API_URL}/invdc/prcArchivoDif`;
export const VITAL_CARD_PRC_INVDC_RESUMEN_VALES = `${API_URL}/invdc/prcResumenVales`;
export const VITAL_CARD_PRC_INVDC_IMPRIME_VALES = `${API_URL}/invdc/prcImprimeVales`;
export const VITAL_CARD_PRC_INVDC_GUARDAR_VALES = `${API_URL}/invdc/prcGuardarVale`;
export const VITAL_CARD_PRC_INVDC_VALES_RELACIONADOS = `${API_URL}/invdc/prcValesRelacionados`;
export const VITAL_CARD_SELECT_BUSINEES = `${API_URL}/empresas/prcEsquemas`;
export const VITAL_CARD_RAZON_SOCIAL = `${API_URL}/empresas/prcRazonEmpresa`;
export const VITAL_CARD_PRC_EMPLIQUIDADOS = `${API_URL}/indcl/prcEmpLiquidados`;
export const VITAL_CARD_PRC_GUARDAR_EMPLIQUIDADO = `${API_URL}/indcl/prcGuardaEmpLiquidado`;
export const VITAL_CARD_PRC_PROVEEDOR_TELEFONIA = `${API_URL}/inParamTelefonia/prcGetProveedorTelefonia`;
export const VITAL_CARD_PRC_AD_FARMACIAS = `${API_URL}/inParamTelefonia/prcAdFarmacias`;
export const VITAL_CARD_PRC_IN_PARAMETROS_TELEFONIA = `${API_URL}/inParamTelefonia/prcInParametrosTelefonia`;
export const VITAL_CARD_PRC_REPORTE_TELEFONIA = `${API_URL}/inParamTelefonia/reporte`;
export const VITAL_CARD_PRC_REPORTE_FARMACIAS = `${API_URL}/inParamTelefonia/prcReportePorFmc`;
export const VITAL_CARD_EMPLOYEES = `${API_URL}/indcc/prcEmpleados`;
export const VITAL_CARD_GENERATE_DIFFERENT = `${API_URL}/indcc/prcGeneraDiferencias`;
export const VITAL_CARD_SHOW_DIFFERENT = `${API_URL}/indcc/prcDiferencias`;
// funcionalidad vales automaticos
export const VITAL_CARD_PRC_TIPOSVALES = `${API_URL}/indcv/prcTiposVales`;
export const VITAL_CARD_PRC_FARMACIAS = `${API_URL}/indcv/prcFarmacias`;
export const VITAL_CARD_PRC_DIFEMPLEADOS = `${API_URL}/indcv/prcDifEmpleados`;
export const VITAL_CARD_PRC_DIFERENCIAS = `${API_URL}/indcv/prcDiferencias`;
export const VITAL_CARD_PRC_REGISTRA_DIF_CADA = `${API_URL}/indcv/prcRegistraDifCaja`;
export const VITAL_CARD_PRC_EMPLEADOS = `${API_URL}/indcv/prcEmpleados`;
export const VITAL_CARD_PRC_DAR_DE_BAJA = `${API_URL}/indcv/prcDarBaja`;
export const VITAL_CARD_PRC_REGISTRAR_VALES = `${API_URL}/indcv/prcRegistrarVales`;
// Funcionalidad cuentas por cobrar / Pagos
export const VITAL_CARD_PRC_INCXCP_TIPO_FACTURA = `${API_URL}/incxcp/prcTiposFactura`;
export const VITAL_CARD_PRC_INCXCP_GRUPO_CLIENTES = `${API_URL}/incxcp/prcGruposClientes`;
export const VITAL_CARD_PRC_INCXCP_CLIENTES = `${API_URL}/incxcp/prcClientes`;
export const VITAL_CARD_PRC_INCXCP_REGISTRAR_PAGOS = `${API_URL}/incxcp/prcRegistrarPagos`;
export const VITAL_CARD_PRC_INCXCP_VAL_MARCA_DOC = `${API_URL}/incxcp/prcValMarcaDoc`;
export const VITAL_CARD_PRC_INCXCP_VAL_APAGAR_DOC = `${API_URL}/incxcp/prcValAPagar`;
export const VITAL_CARD_PRC_INCXCP_CALCULO_PAGO = `${API_URL}/incxcp/prcCalculoPago`;
export const VITAL_CARD_PRC_VALIDAR_FECHA_PAGO = `${API_URL}/incxcp/prcValFechaPago`;
export const VITAL_CARD_PRC_INCXCP_GUARDAR_PAGO = `${API_URL}/incxcp/prcGuardarPago`;
export const VITAL_CARD_PRC_INCXCP_MATCH = `${API_URL}/incxcp/prcMatch`;
export const VITAL_CARD_PRC_EXPORT_REPORT = `${API_URL}/incxcp/prcReports`;
export const VITAL_CARD_PRC_INCXCP_EXPORTAR_PENDIENTES = `${API_URL}/incxcp/prcPendientes`;
export const VITAL_CARD_PRC_INCXCP_PLANES_PAGO = `${API_URL}/incxcp/prcPlanesCredito`;
export const VITAL_CARD_PRC_INCXCP_CONSULTA = `${API_URL}/incxcp/prcPagos`;
export const VITAL_CARD_PRC_INCXCP_FACTURAS = `${API_URL}/incxcp/prcFacturas`;
export const VITAL_CARD_PRC_INCXCP_RECIBO_PAGO = `${API_URL}/incxcp/prcReciboPago`;
export const VITAL_CARD_PRC_INCXCP_GET_ASIENTO = `${API_URL}/incxcp/prcGetAsiento`;
export const VITAL_CARD_PRC_INCXCP_UPDATE_ASIENTO = `${API_URL}/incxcp/prcUpdateAsiento`;
export const VITAL_CARD_PRC_INCXCP_NEW_RECORD = `${API_URL}/incxcp/prcNewRecord`;
export const VITAL_CARD_PRC_INCXCP_ASIENTO_X_NUMERO = `${API_URL}/incxcp/prcReimprimirAsiento`;

// barrido recaps
export const VITAL_CARD_BARRIDO_RECAPS_DOWNLOAD = `${API_URL}/inBarridoRecaps/prcReporteBarridoRecaps`;
export const VITAL_CARD_BARRIDO_RECAPS = `${API_URL}/inBarridoRecaps/prcRegistrosBarridoRecaps`;
export const VITAL_CARD_BARRIDO_RECAPS_FORMAS_PAGO = `${API_URL}/inBarridoRecaps/prcObtenerFormasPago`;
// consulta de asientos
export const VITAL_CARD_PRC_ASIENTOS = `${API_URL}/inCxciRep/prcAsientos`;
export const VITAL_CARD_PRC_ASIENTO_ANULADO = `${API_URL}/inCxciRep/prcAsientoAnulado`;
export const VITAL_CARD_PRC_DETALLE_ASIENTO = `${API_URL}/inCxciRep/prcDetalleAsiento`;
export const VITAL_CARD_PRC_REPORTE_ASIENTOS = `${API_URL}/inCxciRep/prcGenerarReporte`;
export const VITAL_CARD_PRC_DESCARGA_ASIENTO = `${API_URL}/inCxciRep/prcDescargarAsiento`;
// Boletines
export const VITAL_CARD_LAOD_BULLETINS = `${API_URL}/inb/prcCargarBoletines`;
// Consulta recaps
export const VITAL_CARD_BANCOS_RECAPS = `${API_URL}/inRc/prcBancosRecaps`;
export const VITAL_CARD_BANCOS_DOCUMENTOS = `${API_URL}/inRc/prcDocumentosBanco`;
export const VITAL_CARD_DOCUMENTO_DETALLE = `${API_URL}/inRc/prcDetallesRecaps`;
export const VITAL_CARD_REPORTE_DOCUMENTO_DETALLE = `${API_URL}/inRc/prcReportDetallesRecaps`;
// Reportes Balances
export const VITAL_CARD_REPORTS_BALANCE = `${API_URL}/inCxcrs/prcInTiposFacturaSucursal`;
export const VITAL_CARD_REPORTS_SALDOS = `${API_URL}/inCxcrs/prcReportSaldosNacional`;
export const VITAL_CARD_RE_PRINT_SALDOS = `${API_URL}/inCxcrs/prcReimpReportSaldosNac`;

// Archivos para Emisores
export const VITAL_CARD_RECAPS_FILE_ISSUERS = `${API_URL}/inRe/prcTarjetasPlanCredito`;
export const VITAL_CARD_RECAPS_DETAIL_PLAN = `${API_URL}/inRe/prcDetallePlanes`;
export const VITAL_CARD_RECAPS_PROCCES_RE = `${API_URL}/inRe/prcProcesar`;
export const VITAL_CARD_RECAPS_PROCCES_DUPLICATE = `${API_URL}/inRe/prcDuplicar`;
export const VITAL_CARD_RECAPS_EXCEL = `${API_URL}/inRe/prcGeneraExcel`;
export const VITAL_CARD_RECAPS_FORMAS_PAGO = `${API_URL}/inRe/prcObtenerFormasPago`;
export const VITAL_CARD_RECAPS_EXCEL_TARJETAS = `${API_URL}/inRe/prcGeneraExcelTarjeta`;

export const VITAL_CARD_RECAPS_BASE_CREDIT_CARD = `${API_URL}/inRa/prcObtenerTarjetasCredito`;
export const VITAL_CARD_RECAPS_PLANE_CAR = `${API_URL}/inRa/prcObtenerPlanesCredito`;
export const VITAL_CARD_RECAPS_FORM_PAYMENT = `${API_URL}/inRa/prcObtenerFormasPago`;
export const VITAL_CARD_RECAPS_PROCESAR = `${API_URL}/inRa/prcProcesaRecaps`;
// INECL
export const VITAL_CARD_IN_ECL_CLIENT_GROUP = `${API_URL}/inEcl/prcGruposClientes`;
export const VITAL_CARD_IN_ECL_STATUS_ACCOUNT = `${API_URL}/inEcl/prcEstadosCuenta`;
export const VITAL_CARD_IN_ECL_FACTURAS = `${API_URL}/inEcl/prcFacturasXCobrar`;
export const VITAL_CARD_IN_ECL_GENERAR_EXCEL = `${API_URL}/inEcl/prcGenerarExcel`;
export const VITAL_CARD_IN_ECL_GENERAR_EXCEL_ODA = `${API_URL}/inEcl/prcExcelOda`;
export const VITAL_CARD_IN_ECL_GENERAR_ODA = `${API_URL}/inEcl/prcReporteOda`;
export const VITAL_CARD_IN_ECL_INICIAR_PROCESO = `${API_URL}/inEcl/prcProcesaRepDefinitivo`;
// Carga de archivo
export const VITAL_CARD_PRC_IN_ARCH_VALIDATE = `${API_URL}/inVtcArchEmisores/prcValidarArchivo`;
export const VITAL_CARD_PRC_IN_ARCH_PROCESS = `${API_URL}/inVtcArchEmisores/prcProcesarArchivo`;
// IN_DC1
export const VITAL_CARD_PRC_IN_DC1_FARMACIAS = `${API_URL}/inDc1/prcFarmacias`;
export const VITAL_CARD_PRC_IN_DC1_TIPO_MOVIMIENTO = `${API_URL}/inDc1/prcTipoMovimiento`;
export const VITAL_CARD_PRC_IN_DC1_CLAS_MOVIMIENTO = `${API_URL}/inDc1/prcClasificacionMovimiento`;
export const VITAL_CARD_PRC_IN_DC1_EMPLEADOS = `${API_URL}/inDc1/prcEmpleados`;
export const VITAL_CARD_PRC_IN_DC1_EMPLEADOS_CC = `${API_URL}/inDc1/prcEmpleadosCallCenter`;
export const VITAL_CARD_PRC_IN_DC1_FACTURAS = `${API_URL}/inDc1/prcFacturas`;
export const VITAL_CARD_PRC_IN_DC1_DETALLE_FORMA_PAGO = `${API_URL}/inDc1/prcDetalleFormasPagos`;
export const VITAL_CARD_PRC_IN_DC1_DETALLE_PRODUCTO = `${API_URL}/inDc1/prcDetalleProducto`;
export const VITAL_CARD_PRC_IN_DC1_DETALLE_SERVICIO = `${API_URL}/inDc1/prcDetalleServicio`;
//
export const VITAL_CARD_PRC_IN_RDP_CUENTA = `${API_URL}/inRdp/prcCuenta`;
export const VITAL_CARD_PRC_IN_RDP_FARMACIAS = `${API_URL}/inRdp/prcFarmacias`;
export const VITAL_CARD_PRC_IN_RDP_DEPOSITOS = `${API_URL}/inRdp/prcTipoDeposito`;
export const VITAL_CARD_PRC_IN_RDP_REMISIONES_X_FARMACIA = `${API_URL}/inRdp/prcRemisionesXFarmacia`;
export const VITAL_CARD_PRC_IN_RDP_REMISIONES_SUCURSAL = `${API_URL}/inRdp/prcRemisionesSucursal`;
export const VITAL_CARD_PRC_IN_RDP_REMISIONES_NACIONAL = `${API_URL}/inRdp/prcRemisionesNacional`;
export const VITAL_CARD_PRC_IN_RDP_REMISIONES_FARMACIAS = `${API_URL}/inRdp/prcRemisionesFarmacias`;
export const VITAL_CARD_PRC_IN_RDP_REMISIONES_FARMACIAS_REPORT = `${API_URL}/inRdp/prcDepositosXFarmaciaReport`;

export const VITAL_CARD_PRC_IN_RDP_DEPOSITO_X_FARMACIA = `${API_URL}/inRdp/prcDepositosXFarmacia`;
export const VITAL_CARD_PRC_IN_RDP_DEPOSITOS_SUCURSAL = `${API_URL}/inRdp/prcDepositosSucursal`;
export const VITAL_CARD_PRC_IN_RDP_DEPOSITOS_NACIONAL = `${API_URL}/inRdp/prcDepositoNacional`;
export const VITAL_CARD_PRC_IN_RDP_ACUMULADO_FARMACIAS = `${API_URL}/inRdp/prcAcumuladoFarmacias`;

// REPORTE_FONDO
export const VITAL_CARD_CXC_FARMACYS = `${API_URL}/reporteFondo/prcFarmacias`;
export const VITAL_CARD_CXC_ACOUNT = `${API_URL}/reporteFondo/prcCuentas`;
export const VITAL_CARD_CXC_REPORT_FOND = `${API_URL}/reporteFondo/prcArchivoRepFondo`;

// PRESUPUESTOS
export const VITAL_CARD_PRC_PROMO_PUNTOS = `${API_URL}/faPromofarmPuntosf/prcPuntos`;
export const VITAL_CARD_PRC_PROMO_FARMACIAS = `${API_URL}/faPromofarmPuntosf/prcFarmacias`;
export const VITAL_CARD_PRC_PROMO_CAPAS = `${API_URL}/faPromofarmPuntosf/prcCapas`;
export const VITAL_CARD_PRC_PROMO_CANALES = `${API_URL}/faPromofarmPuntosf/prcCanalVenta`;
export const VITAL_CARD_PRC_CARGAR_ARCHIVO = `${API_URL}/faPromofarmPuntosf/prcCargarArchivo`;
export const VITAL_CARD_PRC_CAMBIAR_ESTADO = `${API_URL}/faPromofarmPuntosf/prcCambiarEstado`;

// DIFERENCIAS CAJA
export const VITAL_CARD_IN_DC_TYPE_REPORTS = `${API_URL}/inDc/prcTipoReportes`;
export const VITAL_CARD_IN_DC_FARMACYS = `${API_URL}/inDc/prcFarmacias`;
export const VITAL_CARD_IN_DC_EMPLOYES = `${API_URL}/inDc/prcEmpleados`;
export const VITAL_CARD_IN_DC_DEPOSITS_BANK = `${API_URL}/inDc/prcDepositoBanco`;
export const VITAL_CARD_IN_DC_DEPOSITS_BANK_FR = `${API_URL}/inDc/prcDepositoBancoFr`;
export const VITAL_CARD_IN_DC_DIFFERENCES = `${API_URL}/inDc/prcImprimirDiferencias`;
export const VITAL_CARD_IN_DC_DIFFERENCES_FR = `${API_URL}/inDc/prcImprimirDiferenciasFr`;
// IN_RDF
export const VITAL_CARD_PRC_IN_RDF_FARMACIAS = `${API_URL}/inRdf/prcObtenerFarmacias`;
export const VITAL_CARD_PRC_IN_RDF_VOUCHERS = `${API_URL}/inRdf/prcLogicaVoucher`;
export const VITAL_CARD_PRC_IN_RDF_FACTURAS = `${API_URL}/inRdf/prcImprimirFacturas`;
export const VITAL_CARD_PRC_IN_RDF_PRINT_VOUCHERS = `${API_URL}/inRdf/prcImprimirVoucher`;
// ADMIN
export const VITAL_CARD_ADMIN_USER = `${API_URL}/user/users`;
export const VITAL_CARD_ADMIN_USERS = `${API_URL}/user/users`;
export const VITAL_CARD_ADMIN_ROLES = `${API_URL}/role/roles`;
export const VITAL_CARD_ADMIN_PAGES = `${API_URL}/menuOption/menuOptions`;
export const VITAL_CARD_USERS_LDAP = `${API_URL}/externalUser`;
export const VITAL_CARD_ADMIN_REPORT_USERS = `${API_URL}/reports/users`;
export const VITAL_CARD_ADMIN_REPORT_ROLES = `${API_URL}/reports/roles`;
export const VITAL_CARD_ADMIN_REPORT_ROLES_USERS = `${API_URL}/reports/rolesUsers`;
export const VITAL_CARD_ADMIN_REPORT_ROLE_MENUOPTIONS = `${API_URL}/role/rolesreportes`;
export const VITAL_CARD_ADMIN_MENUOPTION_ROLE = `${API_URL}/menuOption/menuOptions/byRole`;
export const VITAL_CARD_ADMIN_MENUOPTION_NIVEL = `${API_URL}/menuOption/menuOptions/byNivel`;

export const VITAL_CARD_ADMIN_REPORT_AUDIT_JASPERS = `${API_URL}/reports/auditReports`;
// Async-Process
// Async-Process
export const TUKUNA_ASYNC_PROCESS_BY_USER = `${API_URL}/asyncProcess/getByUser`;
export const TUKUNA_ASYNC_PROCESS_BY_GLOBAL = `${API_URL}/asyncProcess/getByGlobalProcess`;

// IN_BN
export const VITAL_CARD_PRC_IN_BN_PHARMACYLIST = `${API_URL}/inBn/prcFarmacias`;
export const VITAL_CARD_PRC_IN_BN_POVIDERLIST = `${API_URL}/inBn/prcProveedoresTelefonia`;
export const VITAL_CARD_PRC_IN_BN_CONSULTAR = `${API_URL}/inBn/prcConsultar`;
export const VITAL_CARD_PRC_IN_BN_IMPRIMIR = `${API_URL}/inBn/prcImprimirArchivos`;

// IN_DEPOSITOS_JDE
export const VITAL_CARD_PRC_IN_DEPOSITOS_PHARMACYLIST = `${API_URL}/tkPkgInDepositosJde/prcFarmacias`;
export const VITAL_CARD_PRC_IN_DEPOSITOS_GENERAR = `${API_URL}/tkPkgInDepositosJde/prcGenerar`;

// IN_TF
export const VITAL_CARD_PRC_IN_TF_TIPO_FACTURA = `${API_URL}/inTf/prcTiposFactura`;
export const VITAL_CARD_PRC_IN_TF_DETALLE_TIPO_FACTURA = `${API_URL}/inTf/prcDetalleTipoFactura`;
export const VITAL_CARD_PRC_IN_TF_PUNTOS_VENTA = `${API_URL}/inTf/prcPuntosVenta`;
export const VITAL_CARD_PRC_IN_TF_TIPO_PAGO = `${API_URL}/inTf/prcTiposPago`;
export const VITAL_CARD_PRC_IN_TF_TIPO_FACTURA_UPDATE = `${API_URL}/inTf/prcUpdateTipoFactura`;
export const VITAL_CARD_PRC_IN_TF_FACTURA_GRUPO = `${API_URL}/inTf/prcFacturaGrupo`;
export const VITAL_CARD_PRC_IN_TF_USUARIOS_FACTURA = `${API_URL}/inTf/prcUsuariosFacturas`;
export const VITAL_CARD_PRC_IN_TF_USUARIOS_FACTURA_UPDATE = `${API_URL}/inTf/prcUpdateActivoUsuario`;
export const VITAL_CARD_PRC_IN_TF_PERMITE_EDITAR = `${API_URL}/inTf/prcPermiteEditar`;
export const VITAL_CARD_PRC_IN_TF_PLAN_CUENTAS = `${API_URL}/inTf/prcPlanCuentas`;
export const VITAL_CARD_PRC_IN_TF_DESCRIPCION_CUENTA = `${API_URL}/inTf/prcDescripcionCuenta`;
export const VITAL_CARD_PRC_IN_TF_EMPLEADOS = `${API_URL}/inTf/prcEmpleados`;
export const VITAL_CARD_PRC_IN_TF_NUEVO_DUENIO = `${API_URL}/inTf/prcInsertDuenio`;
export const VITAL_CARD_PRC_IN_TF_UPDATE_FACTURA_GRUPO = `${API_URL}/inTf/prcUpdateFacturaGrupo`;

// IN_RG
export const VITAL_CARD_PRC_IN_RG_PHARMACYLIST = `${API_URL}/inRg/prcFarmaciasIngresos`;
export const VITAL_CARD_PRC_IN_RG_MANAGMENTREPORT = `${API_URL}/inRg/prcGenerarCoa`;

// CONCILIACIONES
export const VITAL_CARD_CONCILIACIONES_INSTITUCIONES = `${API_URL}/concilFactGob/prcInstituciones`;
export const VITAL_CARD_CONCILIACIONES_ZONAS_NO_CONCILIADAS = `${API_URL}/concilFactGob/prcZonasNoConciliadas`;
export const VITAL_CARD_CONCILIACIONES_RECETAS_ERROR = `${API_URL}/concilFactGob/prcRecetasError`;
export const VITAL_CARD_CONCILIACIONES_TIEMPO_CONSULTA = `${API_URL}/concilFactGob/prcTiempoRetrasoConsulta`;
export const VITAL_CARD_CONCILIACIONES_REPROCESAR = `${API_URL}/concilFactGob/prcReprocesar`;
export const VITAL_CARD_CONCILIACIONES_TIEMPO_CONSULTA_2 = `${API_URL}/concilFactGob/prcTiempoRetrasoConsulta2`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS = `${API_URL}/concilFactGob/prcConvenios`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS_ACTIVOS = `${API_URL}/concilFactGob/prcConveniosActivos`;
export const VITAL_CARD_CONCILIACIONES_MOTIVOS = `${API_URL}/concilFactGob/prcMotivos`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS_VALORES = `${API_URL}/concilFactGob/prcValoresCupoConvenio`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS_UPDATE = `${API_URL}/concilFactGob/prcUpdateBloqueoConvenio`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS_ESTADO = `${API_URL}/concilFactGob/prcEstadoConvenio`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS_BLOQUEO_REPORT = `${API_URL}/concilFactGob/prcRepBloqueoConvenios`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_UPDATE = `${API_URL}/concilFactGob/prcUpdateCupoConvenio`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_REPORT = `${API_URL}/concilFactGob/prcRepLogsCupos`;
export const VITAL_CARD_CONCILIACIONES_CONVENIOS_CUOTA_REPORT_VISUAL = `${API_URL}/concilFactGob/prcLogsCupos`;

// IN_CI
export const VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS = `${API_URL}/inCi/prcClienteIngresos`;
export const VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_MAS = `${API_URL}/inCi/prcClienteIngresosMas`;
export const VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_INSERT = `${API_URL}/inCi/prcInsertClienteIngreso`;
export const VITAL_CARD_PRC_IN_CI_CLIENTE_INGRESOS_UPDATE = `${API_URL}/inCi/prcUpdateClienteIngreso`;
export const VITAL_CARD_PRC_IN_CI_ACTIVO_RAZON = `${API_URL}/inCi/prcActivoRazon`;
export const VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS = `${API_URL}/inCi/prcClientesFarmacias`;
export const VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_UPDATE_IND = `${API_URL}/inCi/prcUpdateClienteFarmaciaInd`;
export const VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_INSERT_IND = `${API_URL}/inCi/prcInsertClienteFarmaciaInd`;
export const VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_FARMACIAS = `${API_URL}/inCi/prcFarmaciasCliente`;
export const VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_GRUPO_CLIENTES = `${API_URL}/inCi/prcGruposClientes`;
export const VITAL_CARD_PRC_IN_CI_CLIENTES_FARMACIAS_ACTIVAR_MASIVO = `${API_URL}/inCi/prcRegistrarFarmaciasLote`;
export const VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO = `${API_URL}/inCi/prcTarjetaCredito`;
export const VITAL_CARD_PRC_IN_CI_TARJETAS_CREDITO_EMISOR = `${API_URL}/inCi/prcEmisoresTarjCred`;
export const VITAL_CARD_PRC_IN_CI_PLANES_CREDITO = `${API_URL}/inCi/prcPlanesCredito`;
export const VITAL_CARD_PRC_IN_CI_DESCUENTOS_PLAN = `${API_URL}/inCi/prcDescuentosPlan`;
export const VITAL_CARD_PRC_IN_CI_DESCUENTOS_PLAN_INSERT = `${API_URL}/inCi/prcInsertDescuentoPlan`;
export const VITAL_CARD_PRC_IN_CI_DESCUENTOS_PLAN_UPDATE = `${API_URL}/inCi/prcUpdateDescuentoPlan`;
export const VITAL_CARD_PRC_IN_CI_PREFIJOS = `${API_URL}/inCi/prcPrefijos`;
export const VITAL_CARD_PRC_IN_CI_PREFIJOS_INSERT = `${API_URL}/inCi/prcInsertPrefijo`;
export const VITAL_CARD_PRC_IN_CI_PREFIJOS_UPDATE = `${API_URL}/inCi/prcUpdatePrefijo`;
export const VITAL_CARD_PRC_IN_CI_ARCHIVO_BINES = `${API_URL}/inCi/prcCargarArchivoBines`;
export const VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_INSERT = `${API_URL}/inCi/prcInsertPlanCredito`;
export const VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_UPDATE = `${API_URL}/inCi/prcUpdatePlanCredito`;
export const VITAL_CARD_PRC_IN_CI_PLAN_CREDITO_ADI = `${API_URL}/inCi/prcPlanesCreditoAdi`;
export const VITAL_CARD_PRC_IN_CI_TARJETA_CREDITO_UPDATE = `${API_URL}/inCi/prcUpdateTarjetaCredito`;
export const VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS = `${API_URL}/inCi/prcClientesGrupos`;
export const VITAL_CARD_PRC_IN_CI_CLIENTES_GRUPOS_INSERT = `${API_URL}/inCi/prcInsertClientesGrupos`;
export const VITAL_CARD_PRC_IN_CI_PARAM_PAGOS = `${API_URL}/inCi/prcParamPlazos`;
export const VITAL_CARD_PRC_IN_CI_PARAM_PAGOS_INSERT = `${API_URL}/inCi/prcInsertParamPlazos`;
export const VITAL_CARD_PRC_IN_CI_PARAM_PAGOS_UPDATE = `${API_URL}/inCi/prcUpdateParamPlazos`;
export const VITAL_CARD_PRC_IN_CI_DESCUENTO_CLIENTE = `${API_URL}/inCi/prcDescuentos`;
export const VITAL_CARD_PRC_IN_CI_DESCUENTO_CLIENTE_INSERT = `${API_URL}/inCi/prcInsertDescuento`;
export const VITAL_CARD_PRC_IN_CI_DESCUENTO_CLIENTE_UPDATE = `${API_URL}/inCi/prcUpdateDescuento`;
export const VITAL_CARD_PRC_IN_CI_COPAGO = `${API_URL}/inCi/prcCopagos`;
export const VITAL_CARD_PRC_IN_CI_COPAGO_INSERT = `${API_URL}/inCi/prcInsertCopagos`;
export const VITAL_CARD_PRC_IN_CI_COPAGO_UPDATE = `${API_URL}/inCi/prcUpdateCopagos`;
export const VITAL_CARD_PRC_IN_CI_FORMATO_REPORT = `${API_URL}/inCi/prcGenerarReporteFormato`;
export const VITAL_CARD_PRC_IN_CI_VALIDA_PLAN_PAGO = `${API_URL}/inCi/prcValidaPermisoPlanPago`;
export const VITAL_CARD_PRC_IN_CI_ESTADOS_CUENTA = `${API_URL}/inCi/prcEstadosCuenta`;
export const VITAL_CARD_PRC_IN_CI_CLASIFICACION_ABF_LIST = `${API_URL}/inCi/prcClasificacionAbf`;

// IN_RD
export const VITAL_CARD_IN_RD_PHARMACYLIST = `${API_URL}/inRd/prcFarmaciasIngresos`;
export const VITAL_CARD_IN_RD_EMPLOYES = `${API_URL}/inRd/prcEmpleados`;
export const VITAL_CARD_IN_RD_PROCESAR = `${API_URL}/inRd/prcEmpleados`;
export const VITAL_CARD_IN_RD_REIMPRIME = `${API_URL}/inRd/prcReImprimirInRD`;

// MODFIFY_TANU
export const VITAL_CARD_MODIFY_TANU_TARJETA = `${API_URL}/VcModificacionTanu/prcClienteSearchGeneric`;

export const VITAL_CARD_MODIFY_TANU_ANUL_CARD_UNIC = `${API_URL}/VcModificacionTanu/prcAnulacion`;
export const VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_ANULATION = `${API_URL}/VcModificacionTanu/prcUpdateTarjeta`;

export const VITAL_CARD_MODIFY_TANU_CANCEL_CARD_UNIC = `${API_URL}/VcModificacionTanu/prcCancelacion`;
export const VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_CANCEL = `${API_URL}/VcModificacionTanu/prcCancelarTarjeta`;

export const VITAL_CARD_MODIFY_TANU_PERDIDA_CARD_UNIC = `${API_URL}/VcModificacionTanu/prcPerdida`;
export const VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_PERDIDA = `${API_URL}/VcModificacionTanu/prcPerdidaTarjeta`;

export const VITAL_CARD_MODIFY_TANU_UPDATE_TARGET_MODIFICACION = `${API_URL}/VcModificacionTanu/prcModificacion`;

export const VITAL_CARD_MODIFY_TANU_DETAIL_CLIENT_TARGET = `${API_URL}/VcModificacionTanu/prcDetalleClienteNumeroTarjeta`;
export const VITAL_CARD_MODIFY_TANU_CAUSALES_ANULACION = `${API_URL}/VcModificacionTanu/prcGetCausalesAnulacion`;
export const VITAL_CARD_MODIFY_TANU_CAUSALES_CANCELACION = `${API_URL}/VcModificacionTanu/prcGetCausalesCancelacion`;
export const VITAL_CARD_MODIFY_TANU_LUGAR_ENTREGA = `${API_URL}/VcModificacionTanu/prcGetLugaresEntrega`;

// FA_PARAMETRIZACION_ITEMS_FYB
export const VITAL_CARD_FA_PARAMETRIZACION_CAPAS = `${API_URL}/faParamItemsFyb/prcCapas`;
export const VITAL_CARD_FA_PARAMETRIZACION_PARAMETRIZACIONES = `${API_URL}/faParamItemsFyb/prcParametrizaciones`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA = `${API_URL}/faParamItemsFyb/prcItemsCategoria`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS = `${API_URL}/faParamItemsFyb/prcItems`;
export const VITAL_CARD_FA_PARAMETRIZACION_PRODUCTOS_ITEMS = `${API_URL}/faParamItemsFyb/prcRgProductos`;
export const VITAL_CARD_FA_PARAMETRIZACION_SECCION_ITEMS = `${API_URL}/faParamItemsFyb/prcRgSecciones`;
export const VITAL_CARD_FA_PARAMETRIZACION_CASA_ITEMS = `${API_URL}/faParamItemsFyb/prcRgCasas`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_X_PRODUCTO = `${API_URL}/faParamItemsFyb/prcItemsXProducto`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_X_CASA = `${API_URL}/faParamItemsFyb/prcItemsXCasa`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_X_SECCION = `${API_URL}/faParamItemsFyb/prcItemsXSecciones`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CATEGORIA_UPDATE_ESTADO = `${API_URL}/faParamItemsFyb/prcUpdateItems`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_INSERT_FROM_PROD = `${API_URL}/faParamItemsFyb/prcInsertProdFromProd`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_INSERT_FROM_SECCION = `${API_URL}/faParamItemsFyb/prcInsertProdFromSeccion`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_INSERT_FROM_CASA = `${API_URL}/faParamItemsFyb/prcInsertProdFromCasa`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_CARGAR_ARCHIVO = `${API_URL}/faParamItemsFyb/prcCargarArchivoItems`;
export const VITAL_CARD_FA_PARAMETRIZACION_ITEMS_DELETE_ITEMS = `${API_URL}/faParamItemsFyb/prcDeleteItem`;

export const VITAL_CARD_MODIFY_TANU_CAUSALES_MODIFICACION = `${API_URL}/VcModificacionTanu/prcGetCausalesModificacion`;

// IN_CF
export const VITAL_CARD_FUNDATIONS_BUSINESS = `${API_URL}/InCf/prcGetFundacionesEmpresa`;
export const VITAL_CARD_FUNDATIONS_FARMACYS = `${API_URL}/InCf/prcPostQueyFundaciones`;
export const VITAL_CARD_FUNDATIONS_ACTIVE_INACTIVE_ALL = `${API_URL}/InCf/prcEnaDisFarmFun`;
export const VITAL_CARD_FUNDATIONS_ACTIVE_INACTIVE_ONE = `${API_URL}/InCf/prcEnableDisableFarm`;

export const VITAL_CARD_FUNDATIONS_CARGA_FARMACIA_SUCURSAL = `${API_URL}/InCf/prcCargaFarmSuc`;
export const VITAL_CARD_FUNDATIONS_CARGA_FARMACIA_NACIONAL = `${API_URL}/InCf/prcCargaFarmNac`;
export const VITAL_CARD_FUNDATIONS_REPORTES = `${API_URL}/InCf/prcImprFundaciones`;

// IN_PARAM_SERV_TELF
export const VITAL_CARD_PARAMETRIZACION_SERV_TLF = `${API_URL}/ParamServTlf/prcObtenerParametrizaciones`;
export const VITAL_CARD_PARAMETRIZACION_TIPO_PROD = `${API_URL}/ParamServTlf/prcObtenetTiposProductos`;
export const VITAL_CARD_PARAMETRIZACION_PROVEEDORES = `${API_URL}/ParamServTlf/prcProveedoresTelefonia`;
export const VITAL_CARD_PARAMETRIZACION_PRODUCTOS = `${API_URL}/ParamServTlf/prcObtenetProductos`;
export const VITAL_CARD_PARAMETRIZACION_INSERT = `${API_URL}/ParamServTlf/prcInsertParam`;
export const VITAL_CARD_PARAMETRIZACION_UPDATE = `${API_URL}/ParamServTlf/prcUpdateParam`;
// empfr
export const VITAL_CARD_PRC_EMPFR_EMPRESAS = `${API_URL}/empFr/prcEmpresas`;
export const VITAL_CARD_PRC_EMPFR_CENTROS_COSTOS = `${API_URL}/empFr/prcCentrosCostos`;
export const VITAL_CARD_PRC_EMPFR_CARGOS = `${API_URL}/empFr/prcCargos`;
export const VITAL_CARD_PRC_EMPFR_SUBCARGOS = `${API_URL}/empFr/prcSubCargos`;
export const VITAL_CARD_PRC_EMPFR_CLASES = `${API_URL}/empFr/prcClases`;
export const VITAL_CARD_PRC_EMPFR_UBICACIONES = `${API_URL}/empFr/prcUbicaciones`;
export const VITAL_CARD_PRC_EMPFR_PERSONAS_CONTRATOS = `${API_URL}/empFr/prcPersonas`;
export const VITAL_CARD_PRC_EMPFR_PERSONAS_AB = `${API_URL}/empFr/prcAbPersonas`;
export const VITAL_CARD_PRC_EMPFR_PERSONAS_INS_UPD = `${API_URL}/empFr/prcInsertUpdate`;
export const VITAL_CARD_PRC_EMPFR_REPORT = `${API_URL}/empFr/prcReport`;
export const VITAL_CARD_PRC_EMPFR_PERSONAS_ACTIVAR = `${API_URL}/empFr/prcActivarUsuario`;

export const VITAL_CARD_PRC_EMPPR_EMPRESAS_AD = `${API_URL}/inAd/prcConsultar`;
export const VITAL_CARD_PRC_INFO_EMPRESA_AD = `${API_URL}/inAd/prcInfoEmpresa`;
export const VITAL_CARD_PRC_ESTABLECIMIENTOS_AD = `${API_URL}/inAd/prcEstablecimientos`;
export const VITAL_CARD_PRC_PUNTOS_ESTABLECIMIENTOS_AD = `${API_URL}/inAd/prcPuntosEstablecimiento`;
export const VITAL_CARD_PRC_DOCU_PUNTOS_ESTAB = `${API_URL}/inAd/prcDocuEstabPunto`;
export const VITAL_CARD_PRC_TIPOS_DOCUMENTOS_SRI = `${API_URL}/inAd/prcTiposDocumentoSri`;
export const VITAL_CARD_PRC_UP_DOCUMENTOS_ESTAB_SRI = `${API_URL}/inAd/prcAdUpdDocumentoPunto`;
export const VITAL_CARD_PRC_UP_ESTABLECIMIENTOS_AD = `${API_URL}/inAd/prcAdUpdEstablecimiento`;
export const VITAL_CARD_PRC_AD_ESTAB_FARMACIAS = `${API_URL}/inAd/prcAdFarmacias`;
export const VITAL_CARD_PRC_INS_ESTABLECIMIENTOS_AD = `${API_URL}/inAd/prcAdInsEstablecimientos`;
export const VITAL_CARD_PRC_UP_PUNTOS_ESTABLECIMIENTOS_AD = `${API_URL}/inAd/prcAbUpPEstabPuntosSri`;
export const VITAL_CARD_PRC_INS_PUNTOS_ESTABLECIMIENTOS_AD = `${API_URL}/inAd/prcAdInsEstabPuntosSri`;
export const VITAL_CARD_PRC_INS_LISTA_PUNTOS_ESTABLECIMIENTOS_AD = `${API_URL}/inAd/prcAdOttEstabPuntosSri`;
export const VITAL_CARD_PRC_INS_DOCUMENTOS_ESTAB_SRI = `${API_URL}/inAd/prcAdInsDocumentoPunto`;

// PAGOS DIGITALES
export const VITAL_CARD_GET_PAGOS_DIGITALES = `${API_URL}/adPd/prcGetBilleterasDigitales`;
export const VITAL_CARD_INS_UPD_BILLETERA_DIGITAL = `${API_URL}/inAdPd/prcAdPagoDigital`;
export const VITAL_CARD_UPDATE_BILLETERA_DIGITAL = `${API_URL}/adPd/prcUpdateBilleteraDigital`;
export const VITAL_CARD_GET_TIPOS_PAGOS = `${API_URL}/adPd/prcGetTiposPagos`;
export const VITAL_CARD_INS_UDP_TIPO_PAGO = `${API_URL}/inAdPd/prcAdTipoPago`;
export const VITAL_CARD_UPDATE_TIPO_PAGO = `${API_URL}/adPd/prcUpdateTipoPago`;
export const VITAL_CARD_LOTES_PROCESAR = `${API_URL}/adPd/prcProcesaLote`;

// CANALES
export const VITAL_CARD_PRC_CANALES = `${API_URL}/inAdPd/prcAdCanalListar`;
export const VITAL_CARD_INS_UPD_CANALES = `${API_URL}/inAdPd/prcAdCanalMant`;
export const VITAL_CARD_GET_COMISIONES = `${API_URL}/inAdPd/prcAdComisionesListar`;

// COMISION
export const VITAL_CARD_INS_UDP_COMISIONES = `${API_URL}/inAdPd/prcAdComisionMant`;

const resourcesToApi = {
    clients: VITAL_CARD_SEARCH_API,
    transactions: VITAL_CARD_TRANSACTIONS_API,
    deferred: VITAL_CARD_DEFERRED_API,
    statements: VITAL_CARD_STATEMENT_API,
    centercoste: VITAL_CARD_COST_CENTER,
    debits: VITAL_CARD_DEBIT_AUTOMATIC,
    banks: VITAL_CARD_BANK,
    daterange: VITAL_CARD_DATE_RANGE,
    configurations: DATASOURCE,
    filepdfdebit: VITAL_CARD_REPORT_DEBITS_PDF,
    filetxtdebit: VITAL_CARD_REPORT_DEBITS_TXT,
    selectbranch: VITAL_CARD_SUCURSALES,
    farmacys: VITAL_CARD_FARMACYS,
    paymentsven: VITAL_CARD_PAYMENTS_DUE,
    process: VITAL_CARD_PRC_CLIENTE_GENERICO,
    barridoRecaps: VITAL_CARD_BARRIDO_RECAPS,
    modificaciones: VITAL_CARD_PRC_MODIFICACIONES,
    accounts: VITAL_CARD_PRC_CUENTAS,
    money: VITAL_CARD_PRC_MONEDAS,
    vales: VITAL_CARD_PRC_TIPOS_VALES,
    selectbusinees: VITAL_CARD_SELECT_BUSINEES,
    vouchersmanual: VITAL_CARD_PRC_INVDC_EMPLEADOS,
    empLiquidados: VITAL_CARD_PRC_EMPLIQUIDADOS,
    proveedorTelefonia: VITAL_CARD_PRC_PROVEEDOR_TELEFONIA,
    adFarmacias: VITAL_CARD_PRC_AD_FARMACIAS,
    parametrosTelefonia: VITAL_CARD_PRC_IN_PARAMETROS_TELEFONIA,
    reporteTelefonia: VITAL_CARD_PRC_REPORTE_TELEFONIA,
    employees: VITAL_CARD_EMPLOYEES,
    differents: VITAL_CARD_SHOW_DIFFERENT,
    // funcionalidad vales automaticso
    valAutUiposVales: VITAL_CARD_PRC_TIPOSVALES,
    valAutFarmacias: VITAL_CARD_PRC_FARMACIAS,
    difEmpleados: VITAL_CARD_PRC_DIFEMPLEADOS,
    difCaja: VITAL_CARD_PRC_REGISTRA_DIF_CADA,
    empleados: VITAL_CARD_PRC_EMPLEADOS,
    darDeBaja: VITAL_CARD_PRC_DAR_DE_BAJA,
    // consulta de asientos
    asientos: VITAL_CARD_PRC_ASIENTOS,
    anulado: VITAL_CARD_PRC_ASIENTO_ANULADO,
    detalles: VITAL_CARD_PRC_DETALLE_ASIENTO,
    // consulta recaps
    bancosRecaps: VITAL_CARD_BANCOS_RECAPS,
    detalleDocumentos: VITAL_CARD_BANCOS_DOCUMENTOS,
    detalleDocumento: VITAL_CARD_DOCUMENTO_DETALLE,
    // balances
    balances: VITAL_CARD_REPORTS_BALANCE,
    // recaps
    recapsrabase: VITAL_CARD_RECAPS_PLANE_CAR,
    recapsre: VITAL_CARD_RECAPS_FILE_ISSUERS,
    // InEcl
    inecl: VITAL_CARD_IN_ECL_STATUS_ACCOUNT,
    //
    backreport: VITAL_CARD_CXC_FARMACYS,
    //
    cashdifferences: VITAL_CARD_IN_DC_FARMACYS,
    //
    inrdpcuentas: VITAL_CARD_PRC_IN_RDP_CUENTA,
    inrdpfarmacias: VITAL_CARD_PRC_IN_RDP_FARMACIAS,
    inrdptipodeposito: VITAL_CARD_PRC_IN_RDP_DEPOSITOS,
    // presupuestos
    promopuntos: VITAL_CARD_PRC_PROMO_PUNTOS,
    promofarmacias: VITAL_CARD_PRC_PROMO_FARMACIAS,
    promocapas: VITAL_CARD_PRC_PROMO_CAPAS,
    promocanales: VITAL_CARD_PRC_PROMO_CANALES,
    // users
    userstate: VITAL_CARD_ADMIN_USER,
    users: VITAL_CARD_ADMIN_USERS,
    pages: VITAL_CARD_ADMIN_PAGES,
    roles: VITAL_CARD_ADMIN_ROLES,
    asyncProcess: TUKUNA_ASYNC_PROCESS_BY_USER,
    usersldap: VITAL_CARD_USERS_LDAP,
    reportusers: VITAL_CARD_ADMIN_REPORT_USERS,
    reportroles: VITAL_CARD_ADMIN_REPORT_ROLES,
    reportrolesusers: VITAL_CARD_ADMIN_REPORT_ROLES_USERS,
    rolesreport: VITAL_CARD_ADMIN_REPORT_ROLE_MENUOPTIONS,
    pagexrole: VITAL_CARD_ADMIN_MENUOPTION_ROLE,
    // inrd
    maincards: VITAL_CARD_MODIFY_TANU_TARJETA,

};

const resourcesResponse = {
    clients: 'tarjeta',
    transactions: 'transacciones',
    deferred: 'diferidas',
    statements: 'estados',
    configurations: 'suppliers',
    debits: 'data',
    banks: 'bancos',
    centercoste: 'centrosCostos',
    farmacys: 'farmacias',
    selectbranch: 'sucursales',
    paymentsven: 'vencimientos',
    process: 'tarjetas',
    barridoRecaps: 'ventas',
    modificaciones: 'modificaciones',
    accounts: 'cuenta',
    money: 'monedas',
    vales: 'tiposVales',
    selectbusinees: 'esquemas',
    vouchersmanual: 'empleados',
    empLiquidados: 'empLiquidados',
    proveedorTelefonia: 'proveedorTelefonia',
    adFarmacias: 'farmacias',
    parametrosTelefonia: 'parametrosTelefonia',
    reporteTelefonia: 'reporteTelefonia',
    employees: 'empleados',
    differents: 'diferencias',
    // vales automaticos
    valAutUiposVales: 'tiposVales',
    valAutFarmacias: 'farmacias',
    difEmpleados: 'difEmpleados',
    empleados: 'empleados',
    difCaja: 'diferencia',
    darDeBaja: 'diferencia',
    // consulta de asientos
    asientos: 'asientos',
    anulado: 'anulado',
    detalles: 'detalles',
    // Consulta recaps
    bancosRecaps: 'bancosRecaps',
    detalleDocumentos: 'detalleDocumentos',
    detalleDocumento: 'detalleDocumentos',
    balances: 'tipoFacturas',
    recapsre: 'planes',
    recapsrabase: 'adTarjetasCredito',
    inecl: 'estadosCuenta',
    //
    cashdifferences: 'farmacias',
    //
    inrdpcuentas: 'cuentas',
    inrdpfarmacias: 'farmacias',
    inrdptipodeposito: 'tipoDepositos',
    // presupuesto
    promopuntos: 'puntos',
    promofarmacias: 'farmacias',
    promocapas: 'capas',
    promocanales: 'canales',
    // Admin
    userstate: 'users',
    users: 'users',
    pages: 'menuOptions',
    roles: 'roles',
    usersldap: 'usersldap',
    reportusers: 'reportUsers',
    reportroles: 'reportRoles',
    reportrolesusers: 'reportRolesUsers',
    rolesreport: 'rolesReport',
    pagexrole: 'data',

    maincards: 'tarjetas',
};

const apiRouter = () => {
    const getRoute = (resource) => resourcesToApi[resource];
    const getResponse = (resource) => resourcesResponse[resource];

    return {
        getRoute,
        getResponse,
    };
};

export default apiRouter();
