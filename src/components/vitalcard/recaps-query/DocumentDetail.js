import React, { useState } from 'react';
import {
    Button, Dialog, DialogActions, DialogContent, DialogTitle, FilledInput, FormControl, Grid, InputAdornment, Tooltip,
} from '@material-ui/core';
import IconCancel from '@material-ui/icons/Cancel';
import {
    Datagrid,
    DateField,
    ListContextProvider,
    Loading,
    Pagination,
    TextField,
    useQuery,
    useTranslate,
} from 'react-admin';
import PropTypes from 'prop-types';
import keyBy from 'lodash/keyBy';
import { makeStyles } from '@material-ui/core/styles';
import { Alert } from '@material-ui/lab';
import SearchIcon from '@material-ui/icons/Search';

import VisibilityIcon from '@material-ui/icons/Visibility';
import { PageShow } from './PagesStates';
import HelperTextField from '../../shared/HleperTextItenput';
import StringOrNumberToCheckboxField from '../../shared/StringOrNumberToCheckboxField';

const useStyles = makeStyles((theme) => ({
    root: {
        marginTop: theme.spacing(2),
        marginBottom: theme.spacing(),
        '&:first-child': {
            marginTop: 0,
        },
    },
    toolbar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        paddingTop: theme.spacing(),
        paddingBottom: theme.spacing(),
    },
    button: {
        color: theme.palette.text.secondary,
    },
    title: {
        maxWidth: '50px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    },
}));
const DocumentDetail = (props) => {
    const { showDialogState } = props;
    const { callbackComponent } = props;
    const { record } = props;
    const translate = useTranslate();
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(5);
    const {
        data, total, loading, error, loaded,
    } = useQuery({
        type: 'getList',
        resource: 'detalleDocumento',
        payload: {
            pagination: { page, perPage },
            sort: { },
            filter: { documento: record.documento },
        },
    });

    const actions = <DialogActions>
        <Button
            variant="contained"
            size="large"
            style={{ textTransform: 'none' }}
            onClick={() => {
                callbackComponent(PageShow.hideDetail);
            }}
            startIcon={<IconCancel/>}
        >
            {translate('recapsQuery.cerrar')}
        </Button>

    </DialogActions>;

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            callbackComponent(PageShow.hideDetail);
        }
    };

    const TextFieldnNumeroTarjeta = (source) => {
        const { numeroTarjeta } = source.record;
        if (numeroTarjeta) {
            return <Tooltip title={translate(`${numeroTarjeta}`)} aria-label="add"><label>{translate(`${numeroTarjeta}`).substring(0, 10)}<VisibilityIcon></VisibilityIcon></label></Tooltip>;
        }
        return null;
    };

    const TextFieldnNombreFarmacia = (source) => {
        const { nombreFarmacia } = source.record;
        if (nombreFarmacia) {
            return <Tooltip title={translate(`${nombreFarmacia}`)} aria-label="add"><label>{translate(`${nombreFarmacia}`).substring(0, 5)}</label></Tooltip>;
        }
        return null;
    };

    function buscarTarjetas(event) {
        console.log(event.target.value);
    }

    const list = !error ? <div>
        <FormControl variant="filled" hiddenLabel>
            <FilledInput
                onChange={buscarTarjetas}
                // inputProps={{ style: { textTransform: 'uppercase' } }}
                // style={{ textTransform: 'none' }}
                value={undefined}
                id="reference-many-search"
                style={{ width: '100%', marginBottom: '5px' }}
                endAdornment={
                    <InputAdornment position="end">
                        <SearchIcon color="disabled" />
                    </InputAdornment>}
                placeholder={translate('ra.action.search')}
                margin="dense"
            />
        </FormControl>
        <ListContextProvider value={{
            data: keyBy(data, 'id'), // KeyBy generate a dictionary as {<id>: {id: <id>, ...}}
            ids: data?.map((documento) => documento.id),
            currentSort: {},
            basePath: '/',
            selectedIds: [],
            total,
            loading,
            page,
            perPage,
            setPage,
            setPerPage,
            loaded,
        }}>
            <Datagrid optimized >
                <StringOrNumberToCheckboxField canBeClicked={false} source={'activo'} canBeSent={false} label={translate('recapsQuery.activo')}/>
                <TextField source="documentoVenta" label={translate('recapsQuery.documentoVenta')} />
                <TextField source="nombreFarmacia" label={translate('recapsQuery.nombreFarmacia')} />
                <DateField source="fecha" label={translate('recapsQuery.fecha')} options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }}/>
                <TextField source="numeroTarjeta" label={translate('recapsQuery.numeroTarjeta')}/>
                <TextField source="numeroAutorizacion" label={translate('recapsQuery.numeroAutorizacion')}/>
                <TextField source="numeroAutorizacionBoletin" label={translate('recapsQuery.numeroAutorizacionBoletin')}/>
                <TextField source="ventaFactura" label={translate('recapsQuery.ventaFactura')}/>
                <TextField source="valorIva" label={translate('recapsQuery.valorIva')}/>
                <TextField source="tarjetahabiente" label={translate('recapsQuery.tarjetahabiente')}/>
                <TextField source="telefono" label={translate('recapsQuery.telefono')}/>
                <DateField source="fechaCaducidad" label={translate('recapsQuery.fechaCaducidad')} options={{ timeZone: 'UTC', format: 'dd-MM-yyyy' }}/>
            </Datagrid>
            <Pagination rowsPerPageOptions={[5, 10, 25]}/>
        </ListContextProvider>
    </div>
        : <div style={{
            textAlign: 'center',
        }}>
            <Alert severity="error" >
                {translate('errorFetchingData')}
            </Alert>
        </div>;

    return (
        <Dialog open={showDialogState === PageShow.showDetail} maxWidth={'lg'} onKeyUp={onKeyUp}>
            <DialogTitle>
            </DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={1}>
                    <Grid item sm={3}>
                        <HelperTextField fullWidth={true} value={record.sucNombre} label={translate('recapsQuery.sucNombre')}/>
                    </Grid>
                    <Grid item sm={2}>
                        <HelperTextField value={record.cpChar3} label={translate('recapsQuery.cpChar3')}/>
                    </Grid>
                    <Grid item sm={2}>
                        <HelperTextField value={record.documento} label={translate('recapsQuery.documento')}/>
                    </Grid>
                    <Grid item sm={2}>
                        <HelperTextField value={record.tdoDescripcion} label={translate('recapsQuery.tdoDescripcion')}/>
                    </Grid>
                    <Grid item sm={1}>
                        <HelperTextField value={record.venta} label={translate('recapsQuery.venta')}/>
                    </Grid>
                    <Grid item sm={1}>
                        <HelperTextField value={record.descuento} label={translate('recapsQuery.descuento')}/>
                    </Grid>
                    <Grid item sm={1}>
                        <HelperTextField value={record.iva} label={translate('recapsQuery.iva')}/>
                    </Grid>
                </Grid>
                <br/>
                {
                    loading ? <Loading/> : list
                }
            </DialogContent>
            {actions}
        </Dialog>
    );
};
DocumentDetail.propTypes = {
    record: PropTypes.object.isRequired,
    showDialogState: PropTypes.string.isRequired,
    callbackComponent: PropTypes.func.isRequired,
};
export default DocumentDetail;
