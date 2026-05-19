import React, { useEffect, useState } from 'react';
import {
    ReferenceInput, required, SelectInput, useNotify, useTranslate,
} from 'react-admin';
import {
    Checkbox, FilledInput, FormControl, FormControlLabel, Grid, InputLabel, MenuItem, Select,
} from '@material-ui/core';
import InputAdornment from '@material-ui/core/InputAdornment';
import SearchIcon from '@material-ui/icons/Search';
import { makeStyles } from '@material-ui/core/styles';
import { states } from './states';
import DateComponent from '../../shared/DateComponent/DateComponent';
import SelectAccountDialog from './SelectAccountDialog';
import {
    VITAL_CARD_PRC_IN_DC1_CLAS_MOVIMIENTO,
    VITAL_CARD_PRC_IN_DC1_TIPO_MOVIMIENTO,
    VITAL_CARD_PRC_IN_RDP_DEPOSITOS,
} from '../../../api-router/api-router';
import { notifyLevel } from '../../../configuration/commons';

const useStyles = makeStyles((theme) => ({
    circularProgress: {
        marginLeft: '5px',
    },
    Button: {
        marginTop: '5px',
    },
    textField: {
        marginLeft: theme.spacing(1),
        marginRight: theme.spacing(1),
    },
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
        width: '100%',
    },
    list: {
        height: '400px',
        overflow: 'auto',
    },
    resize: {
        fontSize: '0.5rem',
    },
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
}));
const SelectArea = (props) => {
    const { seleccion } = props;
    const { componentCallback } = props;
    const translate = useTranslate();
    const [cuenta, setCuenta] = useState('');
    const [tipoDespotio, setTipoDespotio] = useState(-1);
    const [cuentaId, setCuentaId] = useState(-1);
    const [cuentaNro, setCuentaNro] = useState('');
    const [startAt, setStartAt] = useState('');
    const [endAt, setEndAt] = useState('');
    const [fechaVenta, setFechaVenta] = useState(true);
    const [accountDialogState, setAccountDialogState] = useState(states.hideDialog);

    const [tipoDepositoList, setTipoDepositoList] = useState([]);
    const user = JSON.parse(localStorage.getItem('user'));
    const classes = useStyles();
    const notify = useNotify();

    useEffect(() => {
        if (startAt === '') {
            return;
        }
        if (endAt === '') {
            return;
        }
        if (!tipoDespotio) {
            return;
        }
        componentCallback(
            {
                startAt,
                endAt,
                tipoDespotio,
                cuentaId,
                cuentaNro,
                fechaVenta,
            },
        );
    }, [startAt, endAt, tipoDespotio, fechaVenta]);

    useEffect(() => {
        const filterString = JSON.stringify({
            sucursal: seleccion.sucursal,
        });
        const params = new URLSearchParams(
            {
                filter: filterString,
                page: 0,
                size: 10000,
            },
        );
        fetch(`${VITAL_CARD_PRC_IN_RDP_DEPOSITOS}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) {
                    throw Error(response.statusText);
                }
                return response.json();
            })
            .then((json) => {
                setTipoDepositoList(json.tipoDepositos);
            })
            .catch((error) => {
                notify('Error inesperado en el servidor', notifyLevel.ERROR);
            })
            .finally(() => {

            });
    }, [seleccion.sucursal]);

    function renderTipoDeposito() {
        return tipoDepositoList.map((dt, i) => (
            <MenuItem value={dt.id} key={i} name={dt.descripcion}>{dt.descripcion}</MenuItem>
        ));
    }

    const childComponentCallback = (callback) => {
        const { name } = callback;
        const { date } = callback;
        const { dateError } = callback;
        switch (name) {
        case 'startAt':
            setStartAt(date);
            break;
        case 'endAt':
            setEndAt(date);
            break;
        default:
            break;
        }
    };

    const callbackSelection = (callback) => {
        const { record } = callback;
        const { id } = callback;
        if (id === 'select') {
            setCuenta(`${record.mensaje} - ${record.codigo} - ${record.cuenta}`);
            setCuentaId(record.id);
            setCuentaNro(record.cuenta);
        }
        setAccountDialogState(states.hideDialog);
    };

    const dateElements = [{
        name: 'startAt',
        daysLess: 1,
    },
    {
        name: 'endAt',
        daysLess: 0,
    }];
    return <>
        {
            accountDialogState === states.showDialog ? <SelectAccountDialog
                dialogState={accountDialogState}
                selection={{
                    empresa: seleccion.empresa,
                    sucursal: seleccion.sucursal,
                }}
                callbackSelection={callbackSelection}
            /> : null
        }

        <Grid container spacing={2}>
            <Grid item={true} md={6} sm={12} xs={12}>
                <FormControl className={classes.formControl} size="small">
                    <InputLabel htmlFor="sc">{translate('in_rdp.selectDeposito')}</InputLabel>
                    <Select
                        variant="filled"
                        value={tipoDespotio}
                        onChange={(event) => setTipoDespotio(event.target.value)}>
                        <MenuItem value={null}>{translate('in_rdp.selectDeposito')}</MenuItem>
                        {renderTipoDeposito()}
                    </Select>
                </FormControl>
            </Grid>
            <Grid item={true} md={6} sm={12} xs={12}
                style={{ marginTop: 8 }}
            >
                <FilledInput
                    fullWidth
                    value={cuenta}
                    id="reference-many-search"
                    endAdornment={!cuenta
                        ? <InputAdornment position="end">
                            <SearchIcon color="disabled"/>
                        </InputAdornment> : null}
                    placeholder={translate('in_rdp.searchCuenta')}
                    margin="dense"
                    onClick={
                        () => {
                            setAccountDialogState(states.showDialog);
                        }
                    }
                />
            </Grid>
            {dateElements.map((element, index) => <Grid key={index} item={true} md={4} sm={12} xs={12}>
                <DateComponent
                    label={translate(`in_rdp.${element.name}`)}
                    isRequired={true}
                    defaultValue={true}
                    disabled={false}
                    daysLess={element.daysLess}
                    onDateChance={childComponentCallback}
                    propertyName={element.name}
                />
            </Grid>)}
            <Grid item={true} md={4} sm={12} xs={12}>
                <FormControlLabel
                    value="top"
                    control={<Checkbox
                        color="primary"
                        value={fechaVenta}
                        defaultChecked={true}
                        onChange={ (e) => {
                            setFechaVenta(e.target.checked);
                        }}
                    />}
                    label={translate('in_rdp.dateType')}
                    labelPlacement="end"
                />
            </Grid>

        </Grid>
    </>;
};
export default SelectArea;
