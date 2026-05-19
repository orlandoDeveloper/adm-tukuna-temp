import React, { useEffect, useState, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    createPDF, rotatePDF, pdfArrayToBlob, mergePDF,
} from 'pdf-actions';
import { saveAs } from 'file-saver';
import {
    Datagrid, ListContextProvider, Loading, SimpleForm, TextField, Title, useNotify, useTranslate,
} from 'react-admin';
import {
    Button,
    Card, CardContent, Divider, FilledInput, FormControl, Grid, InputAdornment, TextField as TextFieldUi, Tooltip,
} from '@material-ui/core';
import keyBy from 'lodash/keyBy';
import { makeStyles } from '@material-ui/core/styles';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import moment from 'moment';
import uuid from 'react-uuid';
import CircularProgress from '@material-ui/core/CircularProgress';
import SpellcheckIcon from '@material-ui/icons/Spellcheck';
import SearchIcon from '@material-ui/icons/Search';
import { setShowModalEmpreSucur } from '../../../commons/branchcompany/DialogBranchCompanySlice';
import OutlinedDiv from '../../accountsreceivable/OutlinedDiv';
import DialogEmployesList from '../dialogs/DialogEmployesList';
import HelperTextField from '../../automatic-vales/dialogs/HleperTextItenput';
import DialogBranchCompany from '../../../commons/branchcompany/DialogBranchCompany';
import {
    VITAL_CARD_IN_RD_PHARMACYLIST,
    VITAL_CARD_IN_RD_REIMPRIME,
} from '../../../../api-router/api-router';
import { levelErrors, notifyLevel } from '../../../../configuration/commons';
import PDFViewerBASE64 from '../../../shared/PDFViewer/PDFViewerBASE64';
import {
    setFiles,
    setJsonResponse,
} from '../../../websocket-client/WebSocketClientSlice';

const useStyles = makeStyles((theme) => ({
    tableHeader: {
        fontWeight: 'bold',
        textTransform: 'capitalize',
    },
    bitacora: {
        backgroundColor: '#313131',
        width: '100%',
        paddingTop: '14px',
        paddingBottom: '14px',
        marginTop: '15px',
        borderRadius: '5px',
    },
}));

const MainCloseBox = (props) => {
    const translate = useTranslate();
    const classes = useStyles();
    const dispatch = useDispatch();
    const notify = useNotify();
    const uuidUser = localStorage.getItem('uuid');
    const user = JSON.parse(localStorage.getItem('user'));

    const [dataPharmacyList, setDataPharmacyList] = useState([]);
    const [selectedFarmacysId, setSelectedFarmacysId] = useState([]);
    const [loading, setLoading] = useState(undefined);

    const [isLoadDataWhere, setIsLoadDataWhere] = useState(false);
    const [modalPDFImprimir, setModalPDFImprimir] = useState(false);
    const [PDFImprimir, setPDFImprimir] = useState(
        ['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bmRzdHJlYW0NCmVuZG9iag0KMTUgMCBvYmoNClsyMjYgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDU3OSA1NDQgNTMzIDYxNSA0ODggMCA2MzEgMCAwIDAgMCAwIDAgMCA2NjIgNTE3IDAgNTQzIDQ1OSA0ODcgNjQyXQ0KZW5kb2JqDQoyOSAwIG9iag0KPDwvVHlwZSAvT3V0bGluZXMNCi9Db3VudCAwDQo+Pg0KZW5kb2JqDQozMSAwIG9iag0KPDwvVHlwZSAvTWV0YWRhdGENCi9TdWJ0eXBlIC9YTUwNCi9MZW5ndGggNjczDQo+Pg0Kc3RyZWFtDQo8P3hwYWNrZXQgYmVnaW49IiIgaWQ9Ilc1TTBNcENlaGlIenJlU3pOVGN6a2M5ZCI/Pjx4OnhtcG1ldGEgeDp4bXB0az0iTml0cm9Qcm8gOS41IiB4bWxuczp4PSJhZG9iZTpuczptZXRhLyI+PHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj48cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOnBkZj0iaHR0cDovL25zLmFkb2JlLmNvbS9wZGYvMS4zLyIgeG1sbnM6cGRmYUV4dGVuc2lvbj0iaHR0cDovL3d3dy5haWltLm9yZy9wZGZhL25zL2V4dGVuc2lvbi8iIHhtbG5zOnBkZmFQcm9wZXJ0eT0iaHR0cDovL3d3dy5haWltLm9yZy9wZGZhL25zL3Byb3BlcnR5IyIgeG1sbnM6cGRmYVNjaGVtYT0iaHR0cDovL3d3dy5haWltLm9yZy9wZGZhL25zL3NjaGVtYSMiIHhtbG5zOnBkZmFpZD0iaHR0cDovL3d3dy5haWltLm9yZy9wZGZhL25zL2lkLyIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIj48eG1wOk1vZGlmeURhdGU+MjAyMS0wNi0yM1QyMToxODo1Ni0wNTowMDwveG1wOk1vZGlmeURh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MiA2NjcgNjExIDcyMiA2NjcgMCA2NjcgNjY3XT4+CmVuZG9iagoxMCAwIG9iago8PC9EZXNjZW50IC0yMDgvQ2FwSGVpZ2h0IDU5MS9TdGVtViA4MC9UeXBlL0ZvbnREZXNjcmlwdG9yL0ZsYWdzIDI2MjE3Ny9Gb250QkJveFstMTkxIC03MTAgNzAxIDEyMjFdL0ZvbnROYW1lL0NvdXJpZXJOZXdQUy1Cb2xkTVQvSXRhbGljQW5nbGUgMC9Bc2NlbnQgNjMzPj4KZW5kb2JqCjMgMCBvYmoKPDwvU3VidHlwZS9UcnVlVHlwZS9GaXJzdENoYXIgMzIvVHlwZS9Gb250L0Jhc2VGb250L0NvdXJpZXJOZXdQUy1Cb2xkTVQvRm9udERlc2NyaXB0b3IgMTAgMCBSL0VuY29kaW5nL1dpbkFuc2lFbmNvZGluZy9MYXN0Q2hhciAxMTgvV2lkdGhzWzYwMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCA2MDAgNjAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCA2MDAgMCAwIDAgMCAwIDAgNjAwIDAgNjAwIDYwMCA2MDAgNjAwIDYwMCAwIDYwMCA2MDAgMCA2MDAgNjAwIDYwMCA2MDAgNjAwIDAgNjAwIDYwMCA2MDAgMCA2MDAgMCAwIDYwMCAwIDAgMCAwIDAgMCAwIDYwMCA2MDAgNjAwIDYwMCA2MDAgNjAwIDYwMCAwIDYwMCA2MDAgMCA2MDAgNjAwIDYwMCA2MDAgNjAwIDYwMCA2MDAgNjAwIDYwMCA2MDAgNjAwXT4+CmVuZG9iagoxMSAwIG9iago8PC9EZXNjZW50IC0xODgvQ2FwSGVpZ2h0IDU3MS9TdGVtViA4MC9UeXBlL0ZvbnREZXNjcmlwdG9yL0ZsYWdzIDMzL0ZvbnRCQm94Wy0xMjEgLTY3OSA2MjIgMTAyMF0vRm9udE5hbWUvQ291cmllck5ld1BTTVQvSXRhbGljQW5nbGUgMC9Bc2NlbnQgNjEyPj4KZW5kb2JqCjQgMCBvYmoKPDwvU3VidHlwZS9UcnVlVHlwZS9GaXJzdENoYXIgMzIvVHlwZS9Gb250L0Jhc2VGb250L0NvdXJpZXJOZXdQU01UL0ZvbnREZXNjcmlwdG9yIDExIDAgUi9FbmNvZGluZy9XaW5BbnNpRW5jb2RpbmcvTGFzdENoYXIgMTAzL1dpZHRoc1s2MDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCA2MDAgMCAwIDAgMCAwIDAgMCAwIDYwMCAwIDAgMCAwIDAgMCA2MDAgMCA2MDAgNjAwIDYwMCA2MDAgMCAwIDYwMCAwIDAgNjAwIDYwMCA2MDAgNjAwIDYwMCAwIDAgMCA2MDAgNjAwIDAgMCAwIDAgMCAwIDAgMCAwIDAgMCA2MDAgMCAwIDAgMCAwIDYwMF0+PgplbmRvYmoKMTIgMCBvYmoKPDwvRGVzY2VudCAtMjIwL0NhcEhlaWdodCA3MDAvU3RlbVYgODAvVHlwZS9Gb250RGVzY3JpcHRvci9GbGFncyAyNjIxNDgvRm9udEJCb3hbLTIyIC0yMjAgMTAwNSA5NDFdL0ZvbnROYW1lL1NhbnNTZXJpZkJvbGQvSXRhbGljQW5nbGUgMC9Bc2NlbnQgOTQxPj4KZW5kb2JqCjUgMCBvYmoKPDwvU3VidHlwZS9UcnVlVHlwZS9GaXJzdENoYXIgMzIvVHlwZS9Gb250L0Jhc2VGb250L1NhbnNTZXJpZkJvbGQvRm9udERlc2NyaXB0b3IgMTIgMCBSL0xhc3RDaGFyIDExNy9XaWR0aHNbMjc4IDAgMCAwIDAgMCAwIDAgMCAwIDAgMCAyNzggMzMzIDI3OCAwIDU1NiA1NTYgNTU2IDU1NiA1NTYgNTU2IDU1NiA1NTYgNTU2IDU1NiAwIDAgMCAwIDAgMCAwIDcyMiAwIDcyMiA3MjIgNjY3IDYxMSAwIDcyMiAyNzggNTU2IDAgNjExIDgzMyA3MjIgNzc4IDAgMCA3MjIgNjY3IDYxMSAwIDAgMCAwIDY2NyA2MTEgMCAwIDAgMCAwIDAgMCAwIDAgNjExIDU1NiAwIDAgMCAwIDAgMCAwIDAgNjExIDAgMCAwIDAgNTU2IDAgNjExXT4+CmVuZG9iago3IDAgb2JqCjw8L0tpZHNbMSAwIFJdL1R5cGUvUGFnZXMvQ291bnQgMS9JVFhUKDIuMS43KT4+CmVuZG9iagoxMyAwIG9iago8PC9OYW1lc1soSlJfUEFHRV9BTkNIT1JfMF8xKSA4IDAgUl0+PgplbmRvYmoKMTQgMCBvYmoKPDwvRGVzdHMgMTMgMCBSPj4KZW5kb2JqCjE1IDAgb2JqCjw8L05hbWVzIDE0IDAgUi9UeXBlL0NhdGFsb2cvUGFnZXMgNyAwIFIvVmlld2VyUHJlZmVyZW5jZXM8PC9QcmludFNjYWxpbmcvQXBwRGVmYXVsdD4+Pj4KZW5kb2JqCjE2IDAgb2JqCjw8L01vZERhdGUoRDoyMDIyMDgyOTIxNTMwOS0wNScwMCcpL0NyZWF0b3IoSmFzcGVyUmVwb3J0cyBMaWJyYXJ5IHZlcnNpb24gNi4xNy4wLTZkOTMxOTMyNDFkZDhjYzQyNjI5ZTE4OGI5NGY5ZTBiYzU3MjJlZmQpL0NyZWF0aW9uRGF0ZShEOjIwMjIwODI5MjE1MzA5LTA1JzAwJykvUHJvZHVjZXIoaVRleHQgMi4xLjcgYnkgMVQzWFQpPj4KZW5kb2JqCnhyZWYKMCAxNwowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDE5NjkgMDAwMDAgbiAKMDAwMDAwMjQyOCAwMDAwMCBuIAowMDAwMDAyOTExIDAwMDAwIG4gCjAwMDAwMDM0OTAgMDAwMDAgbiAKMDAwMDAwMzk4OCAwMDAwMCBuIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDQzNTggMDAwMDAgbiAKMDAwMDAwMjIzNyAwMDAwMCBuIAowMDAwMDAyMjcyIDAwMDAwIG4gCjAwMDAwMDI3MzggMDAwMDAgbiAKMDAwMDAwMzMyNiAwMDAwMCBuIAowMDAwMDAzODIyIDAwMDAwIG4gCjAwMDAwMDQ0MjEgMDAwMDAgbiAKMDAwMDAwNDQ3NiAwMDAwMCBuIAowMDAwMDA0NTEwIDAwMDAwIG4gCjAwMDAwMDQ2MTUgMDAwMDAgbiAKdHJhaWxlcgo8PC9JbmZvIDE2IDAgUi9JRCBbPDM3ZDY2NGZiMzQ5ZjliZGU1NTZmYjlkMTMxNTVjZmYxPjxhY2VlNTE2OGYyMmJhNzBiZmIzOWUyZDA1OTg3OTA0ZT5dL1Jvb3QgMTUgMCBSL1NpemUgMTc+PgpzdGFydHhyZWYKNDgyNQolJUVPRgo='],
    );

    const [isAllPharmacy, setIsAllPharmacy] = useState(false);
    const [isAllEmployees, setIsAllEmployees] = useState(true);
    const [selectedPharmacy, setSelectedPharmacy] = useState([]);
    const [selectedPLanesId, setSelectedPLanesId] = useState([]);
    const [selectedPlanes, setSelectedPlanes] = useState([]);

    const [textPharmacy, setTextPharmacy] = useState('');
    const [isNationalLevel, setIsNationalLevel] = useState(false);
    const [isSummarySale, setIsSummarySale] = useState(false);
    const [isCloseBox, setIsCloseBox] = useState(false);

    const [selectedEmployed, setSelectedEmployed] = useState({
        descripcion: '',
        id: 0,
    });

    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(1000);
    const [total, setTotal] = useState(0);

    const [fechaInicio, setFechaInicio] = useState(moment().format('YYYY-MM-DD'));
    const [fechaFin, setFechaFin] = useState(moment().format('YYYY-MM-DD'));

    const idEmpresa = useSelector((state) => state.dialogBranchCompany.empresaId);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);
    const dataEmployees = useSelector((state) => state.closebox.dataDateEmployes);

    const [isLoadingStatus, setIsLoadingStatus] = useState(false);
    /**
     * @desc Constante de validacion de fechas True , False */
    const [isValidateDate, setIsValidateDate] = useState(false);
    /**
     /**
     * @desc Mensaje de validacion fecha inicio
     * */
    const [stateI, setStateI] = useState({
        name: null,
        dateError: null,
    });

    /**
     * @desc Mensaje de validacion fecha fin
     * */
    const [stateF, setStateF] = useState({
        name: null,
        dateError: null,
    });

    const selectedEmployee = useSelector((state) => state.reportDifferenceCash.selectedEmployee);

    const [name, setName] = useState('');
    const [file, setFile] = useState('');
    const [modalPdf, setModalPdf] = useState(false);

    const onSelectBusinessAndSucursal = () => {
        setIsLoadDataWhere(true);
        dispatch(setShowModalEmpreSucur(false));
        cargarFarmacias();
    };

    const onToggleAllItemTable = (event) => {
        // window.console.log('S:->', event);
        setSelectedFarmacysId(event);
    };
    const onToggleItemTable = (id, event) => {
        // console.log('id', id);
        const isSelectedFarmacy = selectedFarmacysId.findIndex((farmacy) => farmacy === id) !== -1;
        if (isSelectedFarmacy) {
            const newFarmacys = selectedFarmacysId.filter((farmacy) => farmacy !== id);
            setSelectedFarmacysId(newFarmacys);
        } else {
            setSelectedFarmacysId([...selectedFarmacysId, id]);
        }
    };

    function cargarFarmacias() {
        setLoading(true);
        const filter = {
            empresa: idEmpresa, sucursal: idSucursal, nombre: '',
        };

        if (textPharmacy !== '') {
            // eslint-disable-next-line no-restricted-globals
            const isNumber = !isNaN(textPharmacy);

            if (isNumber) {
                filter.unidadNegocio = textPharmacy;
            } else {
                filter.nombre = textPharmacy;
            }
        }

        const params = new URLSearchParams({
            filter: JSON.stringify(filter),
            page: page - 1,
            size: perPage,
        });

        fetch(`${VITAL_CARD_IN_RD_PHARMACYLIST}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.statusText);
                // setTotal(response.headers.get('size'));
                setLoading(false);
                return response.json();
            })
            .then((json) => {
                // setTotal(json.length);
                setDataPharmacyList(json.farmacias);
                // dataPharmacyList.forEach((elemento, indice) => setSelectedFarmacys([indice])); // window.console.log('R->', elemento, indice));
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setLoading(false);
            });
    }

    const procesarCierreCajas = () => {
        setIsLoadingStatus(true);
        const fileId = uuid();
        const body = {
            empresa: idEmpresa,
            sucursal: idSucursal,
            farmacias: dataPharmacyList.filter((item) => selectedFarmacysId.map((e) => e).includes(item.id)),
            todasSucursales: isAllPharmacy ? 'S' : 'N',
            nivelNacional: isNationalLevel ? 'S' : 'N',
            cierreCaja: isCloseBox ? 'S' : 'N',
            resumenVenta: isSummarySale ? 'S' : 'N',
            fechaDesde: fechaInicio,
            fechaHasta: fechaFin,
            empleado: 6969,
            procesoClave: 'R', // Revisar
            procesoCaja: 'R', // Revisar
            procesoLinea: 'R', // Revisar
            procesoAntiguo: 'R', // Revisar
            procesoRimp: 'R', // Revisar

        };
        window.console.log('body', body);
    };

    useEffect(() => {
        if (idEmpresa !== 0 && idSucursal !== 0) {
            cargarFarmacias();
        }
    }, [page, perPage, textPharmacy]);

    const generarImprimirDiferencias = () => {
        let path;
        if (!isNationalLevel && selectedFarmacysId.length === 0) {
            notify('Debe seleccionar al menos una farmacia', notifyLevel.WARN);
            return;
        }
        console.log('C', isCloseBox, isSummarySale);
        if (!isCloseBox && !isSummarySale) {
            notify('Debe seleccionar cierre de caja o resumen de venta.....', notifyLevel.INFO);
            return;
        }
        /* if (!isAllPharmacy && !isNationalLevel && !isOnlyMissing && selectedPharmacy.length === 0) {
            notify('No ha seleccionado farmacias.....', notifyLevel.INFO);
            return;
        } */
        /*
        if (Object.keys(selectedEmployee).length === 0 && !isAllEmployees) {
            notify('Seleccione un empleado o todos', notifyLevel.WARN);
            return;
        } */

        if (fechaInicio === '' && fechaFin === '') {
            notify('Seleccione el rango de fechas', notifyLevel.WARN);
            return;
        }
        /* if (typeId === 0) {
            notify('Seleccione el tipo de reporte', notifyLevel.WARN);
            return;
        } */
        // setIsLoadingStatus(true);
        const field = uuid();
        const body = {
            empresa: idEmpresa,
            isResumen: isSummarySale ? 'S' : 'N',
            isCierre: isCloseBox ? 'S' : 'N',
            empleados: selectedEmployed.id === 0 ? [] : [selectedEmployed],
            // todasSucursales: isAllPharmacy ? 'S' : 'N',
            nivelNacional: isNationalLevel ? 'S' : 'N',
            fechaDesde: fechaInicio,
            uuid: uuidUser,
            field,
            fechaHasta: fechaFin,
            farmacias: dataPharmacyList.filter((item) => selectedFarmacysId.map((e) => e).includes(item.id)), // TODO: corregir al enviar por GET
        };
        setIsLoadingStatus(true);
        fetch(`${VITAL_CARD_IN_RD_REIMPRIME}`, {
            headers: {
                authorization: `Bearer ${user.token}`,
                menuOption: 'closebox',
                Accept: 'application/json, text/plain',
                'Content-Type': 'application/json;charset=UTF-8',
            },
            method: 'POST',
            body: JSON.stringify(body),
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                if (json.alert.level === levelErrors.INFO) {
                    let pdfFiles;
                    if (json.file.extension === 'pdf') {
                        if (json.file.contentList !== null) {
                            setName('Reporte Cierre de Caja');
                            // eslint-disable-next-line prefer-const
                            pdfFiles = json.file.contentList;
                            setFile(pdfFiles[0]);
                        }
                        if (json.file.content !== null) {
                            setName('Reporte Resumen de Caja');
                            // eslint-disable-next-line prefer-const
                            pdfFiles = json.file.content;
                            setFile(pdfFiles);
                        }
                        setModalPdf(true);
                    }
                    if (json.file.extension === 'zip') {
                        dispatch(setJsonResponse(json));
                    }
                } else {
                    notify('Error al generar reporte', notifyLevel.ERROR);
                }
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {
                setIsLoadingStatus(false);
            });
    };
    function base64ToArrayBuffer(base64) {
        const binaryString = window.atob(base64);
        const binaryLength = binaryString.length;
        const bytes = new Uint8Array(binaryLength);

        // eslint-disable-next-line no-plusplus
        for (let i = 0; i < binaryLength; i++) {
            const ascii = binaryString.charCodeAt(i);
            bytes[i] = ascii;
        }
        return bytes;
    }

    function arrayBufferToBase64(Arraybuffer, Filetype, fileName) {
        let binary = '';
        const bytes = new Uint8Array(Arraybuffer);
        const len = bytes.byteLength;
        // eslint-disable-next-line no-plusplus
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        const file = window.btoa(binary);
        // eslint-disable-next-line no-nested-ternary
        const mimType = Filetype === 'pdf' ? 'application/pdf' : Filetype === 'xlsx' ? 'application/xlsx'
            // eslint-disable-next-line no-nested-ternary
            : Filetype === 'pptx' ? 'application/pptx' : Filetype === 'csv' ? 'application/csv' : Filetype === 'docx' ? 'application/docx'
                // eslint-disable-next-line no-nested-ternary
                : Filetype === 'jpg' ? 'application/jpg' : Filetype === 'png' ? 'application/png' : '';
        const url = `data:${mimType};base64,${file}`;

        // url for the file
        // this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);

        // download the file
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }
    const [dataFiles, setDataFiles] = useState([]);
    const loadDataBulletins = async () => {
        const sendData = [];
        // eslint-disable-next-line no-restricted-syntax
        for (const file of dataFiles) {
            // eslint-disable-next-line no-loop-func,no-await-in-loop
            await getBase64(file)
                .then((dt) => {
                    sendData.push({
                        name: file.name.split('.')[0],
                        file: dt.split(',')[1],
                        extension: file.name.split('.')[1],
                    });
                })
                .catch((error) => console.log('error 64', error));
        }
        console.log('sendData', sendData);
    };
    const BASE64_MARKER = ';base64,';
    const convertDataURIToBinary = (dataURI) => {
        const base64Index = dataURI.indexOf(BASE64_MARKER) + BASE64_MARKER.length;
        const base64 = dataURI.substring(base64Index);
        const raw = window.atob(base64);
        const rawLength = raw.length;
        const array = new Uint8Array(new ArrayBuffer(rawLength));

        // eslint-disable-next-line no-plusplus
        for (let i = 0; i < rawLength; i++) {
            array[i] = raw.charCodeAt(i);
        }
        return array;
    };

    const mergePDFHandler = async (files) => {
        // eslint-disable-next-line no-plusplus
        /* for (let i = 0; i < files.length; i++) {
            // eslint-disable-next-line no-await-in-loop
            await createPDF.PDFDocumentFromFile(file);
        } */
        const mergedPDFDocument = await mergePDF(files);
        const mergedPdfFile = await mergedPDFDocument.save();
        const pdfBlob = pdfArrayToBlob(mergedPdfFile);
        console.log('pdfBlob', pdfBlob);
    };

    function b64toBlob(b64Data, contentType, sliceSize) {
        contentType = contentType || '';
        sliceSize = sliceSize || 512;
        const byteCharacters = atob(b64Data);
        const byteArrays = [];
        for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
            const slice = byteCharacters.slice(offset, offset + sliceSize);

            const byteNumbers = new Array(slice.length);
            // eslint-disable-next-line no-plusplus
            for (let i = 0; i < slice.length; i++) {
                byteNumbers[i] = slice.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            byteArrays.push(byteArray);
        }
        const blob = new Blob(byteArrays, { type: contentType });
        return blob;
    }
    function downloadPDF(pdf) {
        const linkSource = `data:application/pdf;base64,${pdf}`;
        const downloadLink = document.createElement('a');
        const fileName = 'vct_illustration.pdf';

        downloadLink.href = linkSource;
        downloadLink.download = fileName;
        downloadLink.click();
    }

    const onCallback = (props) => {
        // refresh();
        setSelectedEmployed({
            descripcion: props.descripcion,
            id: props.id,
        });
        console.log(selectedEmployed);
    };

    /* let pdfDoc; const pageNum = 1; let pageNumPending = null; let pageRendering = false;

    const pdf = [];
    pdf.push(pdf_base1, pdf_base2);
    // eslint-disable-next-line array-callback-return
    pdf.map((each) => {
        callPdfLib(each);
    });

    const callPdfLib = (data) => {
        const self = this;
        // var files = self.state.files;
        const { pageCount } = this;
        const arrrBuffer = self.base64ToArrayBuffer(data);
        pdfjsLib.getDocument({ data: arrrBuffer }).promise.then((page) => {
            pdfDoc = page;
            pageCount.textContent = page.numPages;
            self.renderPage(pageNum);
        });
    };

    const renderPage = (num) => {
        const { canvas } = this;
        pageRendering = true;
        pdfDoc.getPage(num).then((page) => {
            const scale = 1.5;
            const viewport = page.getViewport({ scale });
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport,
            };
            const renderTask = page.render(renderContext);
            renderTask.promise.then(function () {
                pageRendering = false;
                if (pageNumPending !== null) {
                    this.renderPage(pageNumPending);
                    pageNumPending = null;
                }
            });
        });
    };
*/
    return <>
        <Title title={translate('mreports.name')}/>
        <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal}/>
        <Grid container spacing={2}>
            <Grid item md={5} xs={5}>
                <Card>
                    <CardContent>
                        <OutlinedDiv label='Listado de farmacias'>
                            <Grid container spacing={2}>
                                <Grid item md={4} sm={6}>
                                    <FormControl variant="filled" hiddenLabel>
                                        <FilledInput
                                            onChange={(event) => {
                                                const { value } = event.target;
                                                setTextPharmacy(value);
                                            }}
                                            inputProps={{ style: { textTransform: 'uppercase' } }}
                                            value={textPharmacy}
                                            id="reference-many-id"
                                            endAdornment={
                                                <InputAdornment position="end">
                                                    <SearchIcon color="disabled"/>
                                                </InputAdornment>}
                                            placeholder={translate('ra.action.search')}
                                            margin="dense"
                                        />
                                    </FormControl>
                                </Grid>
                            </Grid>
                            <br/>
                            <div style={dataPharmacyList.length > 0
                                ? {
                                    flex: '1 1 auto',
                                    overflowY: 'scroll',
                                    overflowX: 'hidden',
                                    height: '350px',
                                } : null}>
                                {
                                    loading ? <Loading/> : <ListContextProvider value={{
                                        data: keyBy(dataPharmacyList, 'id'),
                                        ids: dataPharmacyList.map(({ id }) => id),
                                        currentSort: { field: 'id', order: 'DESC' },
                                        basePath: '/',
                                        selectedIds: selectedFarmacysId,
                                        resource: 'cashdifferences',
                                    }}>
                                        <Datagrid
                                            hasBulkActions={true}
                                            onSelect={onToggleAllItemTable}
                                            onToggleItem={onToggleItemTable}
                                        >
                                            <TextField source="centroCosto"
                                                label={translate('mreports.fields.farmacia')}
                                                headerClassName={classes.tableHeader}/>
                                            <TextField source="nombre" label={translate('mreports.fields.nombre')}
                                                headerClassName={classes.tableHeader}/>
                                        </Datagrid>
                                    </ListContextProvider>}
                            </div>
                        </OutlinedDiv>
                    </CardContent>
                </Card>
            </Grid>
            <Grid item md={7} xs={7}>
                <Card>
                    <CardContent>

                        <Grid container spacing={3}>
                            <Grid item xs={6}>
                                <Tooltip title="Se marcarán todas las farmacias" placement="top">
                                    <FormControlLabel
                                        style={{ padding: '5px' }}
                                        control={
                                            <Checkbox
                                                name="cbPharmacys"
                                                value={isAllPharmacy}
                                                checked={isAllPharmacy}
                                                onChange={(e) => {
                                                    setIsAllPharmacy(e.target.checked);
                                                    if (e.target.checked) {
                                                        setSelectedFarmacysId(dataPharmacyList.map(({ id }) => id));
                                                        setSelectedPharmacy([...dataPharmacyList]);
                                                    } else {
                                                        setSelectedFarmacysId([]);
                                                        setSelectedPharmacy([]);
                                                    }
                                                    setIsAllPharmacy(e.target.checked);
                                                }}
                                            />
                                        }
                                        label="Marcar/Desmarcar"
                                    />
                                </Tooltip>
                            </Grid>
                            <Grid item xs={6}>
                                <Tooltip title="Marcar nivel a nacional" placement="top">
                                    <FormControlLabel
                                        style={{ padding: '5px' }}
                                        control={
                                            <Checkbox
                                                name="cbNationalLevel"
                                                value={isNationalLevel}
                                                checked={isNationalLevel}
                                                onChange={(e) => {
                                                    setIsNationalLevel(e.target.checked);
                                                    /* setIsNationalLevel(e.target.checked);
                                                    if (e.target.checked) {
                                                        setIsAllPharmacy(false);
                                                        setSelectedPharmacy([]);
                                                        setSelectedPharmacyIds([]);
                                                    } */
                                                }}
                                            />
                                        }
                                        label={translate('cashdifferences.labels.nacionalLevel')}
                                    />
                                </Tooltip>
                            </Grid>
                        </Grid>
                        <Grid container spacing={3}>
                            <Grid item xs={6}>
                                <Tooltip title="Cierres de caja" placement="top">
                                    <FormControlLabel
                                        style={{ padding: '5px' }}
                                        control={
                                            <Checkbox
                                                name="cbNationalLevel"
                                                value={isCloseBox}
                                                checked={isCloseBox}
                                                onChange={(e) => {
                                                    setIsCloseBox(e.target.checked);
                                                    if (e.target.checked) {
                                                        setIsSummarySale(false);
                                                        //  setIsAllPharmacy(false);
                                                        //  setSelectedPharmacy([]);
                                                        //  setSelectedPharmacyIds([]);
                                                    }
                                                }}
                                            />
                                        }
                                        // label={translate('cashdifferences.labels.nacionalLevel')}
                                        label={'Cierres de Caja'}
                                    />
                                </Tooltip>
                            </Grid>
                            <Grid item xs={6}>
                                <Tooltip title="Resumen de Venta" placement="top">
                                    <FormControlLabel
                                        style={{ padding: '5px' }}
                                        control={
                                            <Checkbox
                                                name="cbResumenVenta"
                                                value={isSummarySale}
                                                checked={isSummarySale}
                                                onChange={(e) => {
                                                    setIsSummarySale(e.target.checked);
                                                    if (e.target.checked) {
                                                        // setIsAllPharmacy(false);
                                                        // setSelectedPharmacy([]);
                                                        // setSelectedPharmacyIds([]);
                                                        setIsCloseBox(false);
                                                    }
                                                }}
                                            />
                                        }
                                        // label={translate('cashdifferences.labels.nacionalLevel')}
                                        label={'Resumen de Venta'}
                                    />
                                </Tooltip>
                            </Grid>
                        </Grid>
                        <Grid container spacing={3}>
                            <Grid item xs={6}>
                                <TextFieldUi
                                    label={translate('cashdifferences.labels.employee')}
                                    fullWidth={true}
                                    defaultValue={selectedEmployed.descripcion}
                                    value={selectedEmployed.descripcion}
                                    InputProps={{
                                        readOnly: true,
                                    }}
                                    variant="filled"
                                    InputLabelProps={{ shrink: true }}
                                />
                            </Grid>
                            <Grid item xs={2}>
                                <DialogEmployesList isLoadData={isLoadDataWhere} callback={onCallback}/>
                            </Grid>
                        </Grid>
                        <br/>

                        <OutlinedDiv label='Selección rango de fechas'>
                            <Grid container spacing={3}>
                                <Grid item xs={2} >
                                    <TextFieldUi
                                        label="Desde"
                                        type="date"
                                        defaultValue={moment().format('YYYY-MM-DD')}
                                        inputProps={{
                                            max: moment().format('YYYY-MM-DD'),
                                        }}
                                        placeholder="dd/mm/aaaa"
                                        InputLabelProps={{
                                            shrink: true,
                                        }}
                                        value={fechaInicio}
                                        onChange={(e) => {
                                            if (moment(e.target.value).isValid()) {
                                                setFechaInicio(e.target.value);
                                                setStateI({ dateError: null });
                                                setIsValidateDate(false);
                                            } else {
                                                setIsValidateDate(true);
                                                setStateI({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                            }
                                        }}
                                        {...{ ...(stateI.dateError ? stateI.dateError : {}) }}
                                    />
                                </Grid>
                                <Grid item xs={2} >
                                    <TextFieldUi
                                        label="Hasta"
                                        type="date"
                                        defaultValue={moment().format('YYYY-MM-DD')}
                                        inputProps={{
                                            max: moment().format('YYYY-MM-DD'),
                                            min: fechaInicio,
                                        }}

                                        InputLabelProps={{
                                            shrink: true,
                                        }}
                                        disabled={isValidateDate}
                                        value={fechaFin}
                                        onChange={(e) => {
                                            if (moment(e.target.value).isValid()) {
                                                setFechaFin(e.target.value);
                                                setStateF({ dateError: null });
                                                // setIsValidateDate(false);
                                            } else {
                                                // setIsValidateDate(true);
                                                setStateF({ dateError: { helperText: 'Fecha Invalida', error: true } });
                                            }
                                        }}
                                        {...{ ...(stateF.dateError ? stateF.dateError : {}) }}
                                    />
                                </Grid>
                            </Grid>
                        </OutlinedDiv>

                        <br/>
                        <Divider variant="middle"/>
                        <br/>
                        <Grid container spacing={3}>
                            {/* <Grid item md={3}> */}
                            {/*    <Button */}
                            {/*        id='btnProcesar' */}
                            {/*        variant="contained" */}
                            {/*        color="primary" */}
                            {/*        fullWidth={true} */}
                            {/*        style={{ textTransform: 'none' }} */}
                            {/*        disabled={isLoadingStatus || isValidateDate} */}
                            {/*        startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon/>} */}
                            {/*        onClick={procesarCierreCajas} */}
                            {/*    > */}
                            {/*        Procesar */}
                            {/*        /!* {translate('mreports.buttons.reportCoa')} *!/ */}
                            {/*    </Button> */}
                            {/* </Grid> */}
                            <Grid item md={3}>
                                <Button
                                    id='btnReimprimir'
                                    variant="contained"
                                    color="primary"
                                    fullWidth={true}
                                    style={{ textTransform: 'none' }}
                                    disabled={isLoadingStatus || isValidateDate}
                                    // startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon/>}
                                    // onClick={() => setModalPDFImprimir(true)}
                                    startIcon={isLoadingStatus ? <CircularProgress size={'20px'}/> : <SpellcheckIcon />}
                                    onClick={generarImprimirDiferencias}
                                >
                                    Reimprimir
                                    {/* {translate('mreports.buttons.reportCoa')} */}
                                </Button>
                            </Grid>

                        </Grid>
                    </CardContent>
                </Card>
            </Grid>
        </Grid>
        <PDFViewerBASE64 title={name} openModal={modalPdf} filePdfs={file} handleClose={() => setModalPdf(false)}/>
        {/* <PDFViewerBASE64 openModal={modalPDFImprimir} handleClose={() => setModalPDFImprimir(false)} */}
        {/*    filePdfs={PDFImprimir} title={translate('invdc.fields.reporte')}/> */}
    </>;
};

export default MainCloseBox;
