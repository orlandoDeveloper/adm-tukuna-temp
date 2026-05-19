import React, { useEffect, useState } from 'react';
import {
    Dialog, DialogActions, DialogContent, DialogTitle, Fab, Grid, Tooltip,
} from '@material-ui/core';
import {
    ReferenceInput, required, SelectInput, SimpleForm, useRedirect, useTranslate,
} from 'react-admin';
import Button from '@material-ui/core/Button';
import IconCancel from '@material-ui/icons/Cancel';
import SelectAllIcon from '@material-ui/icons/SelectAll';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import { useDispatch, useSelector } from 'react-redux';
import CircularProgress from '@material-ui/core/CircularProgress';
import { VITAL_CARD_SELECT_BUSINEES, VITAL_CARD_SUCURSALES } from '../../../api-router/api-router';
import OutlinedDiv from '../outlinediv/OutlinedDiv';
import {
    setEmpresaId, setSucursalId, setShowModalEmpreSucur, setIsLoadingButton, setNombreEmresa,
} from './DialogBranchCompanySlice';
import CustomAppBar from '../../../layout/AppBar';

const DialogBranchCompany = ({ actionModal, onLoadFarmacys }) => {
    const translate = useTranslate();
    const redirect = useRedirect();
    const dispatch = useDispatch();
    const [idEmpresa, setIdEmpresa] = useState(0);
    const [idSucursal, setIdSucursal] = useState(0);

    const openDialog = useSelector((state) => state.dialogBranchCompany.showModalEmpreSucur);
    const isLoadingButton = useSelector((state) => state.dialogBranchCompany.isLoadingButton);

    const [isDisableButton, setIsDisableButton] = useState(true);

    const [selectEmpresaSucursal, setSelectEmpresaSucursal] = useState(true);

    const [sucursales, setSucursales] = useState();
    const [esquemas, setEsquemas] = useState();

    useEffect(() => {
        dispatch(setShowModalEmpreSucur(true));
        loadEsquemas();
        return () => {
            dispatch(setEmpresaId(0));
            dispatch(setSucursalId(0));
            dispatch(setIsLoadingButton(false));
        };
    }, []);

    const handleCloseClick = (e) => {
        dispatch(setShowModalEmpreSucur(false));
        e.stopPropagation();
        redirect('/');
    };

    const getPosistions = async () => {
    // const response = await fetch(VITAL_CARD_SUCURSALES);
    };

    const loadEsquemas = async (event) => {
        const user = JSON.parse(localStorage.getItem('user'));
        await fetch(`${VITAL_CARD_SELECT_BUSINEES}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        }).then((response) => {
            if (!response.ok) throw Error(response.status);
            return response.json();
        }).then((json) => {
            setEsquemas(json.esquemas);
        }).catch((error) => {
            throw (error);
        });
    };
    const loadSucursales = async (esquema) => {
        const user = JSON.parse(localStorage.getItem('user'));
        await fetch(`${VITAL_CARD_SUCURSALES}?empresa=${esquema.empresa}&noSucursal=${esquema.noSucursal} `, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        })
            .then((response) => {
                if (!response.ok) throw Error(response.status);
                return response.json();
            })
            .then((json) => {
                setSucursales(json.sucursales);
            })
            .catch((error) => {
                throw (error);
            });
    };

    const handleSaveEmpresa = (event) => {
        if (!idEmpresa) {
            // redirect('/');
        } else {
            dispatch();
            dispatch(setEmpresaId(idEmpresa));
            dispatch(setSucursalId(idSucursal));
            // setOpenDialog(false);
        }
    };

    function renderFloatButtonDialogCompany() {
        const fabStyles = {
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            zIndex: 5,
        };

        return <Tooltip title="Seleccionar empresa y sucursal">
            <Fab color="primary" style={fabStyles} onClick={() => {
                dispatch(setShowModalEmpreSucur(true));
                dispatch(setEmpresaId(0));
                dispatch(setSucursalId(0));
                setIsDisableButton(true);
            }}>
                <MoreVertIcon />
            </Fab>
        </Tooltip>;
    }

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            dispatch(setShowModalEmpreSucur(false));
            e.stopPropagation();
            redirect('/');
        }
    };

    const saveLocalStorage = () => {
        const esquema = esquemas.find((element) => element.empresa === idEmpresa);
        const sucursal = sucursales.find((element) => element.id === idSucursal);

        localStorage.setItem('esquema', esquema.descripcion);
        localStorage.setItem('sucursal', sucursal.descripcion);
    };

    // onClose={() => setOpenDialog(true)}
    return <>
        {renderFloatButtonDialogCompany()}
        <Dialog open={openDialog} fullWidth onKeyUp={onKeyUp} >
            <DialogTitle>Esquema y Sucursal</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Seleccione'>
                    <SimpleForm toolbar={null} variant="standard" >
                        <ReferenceInput label={translate('accountsreceivable.ccdialog.business')} source="id" reference="selectbusinees" fullWidth >
                            <SelectInput optionText="descripcion" validate={required()} optionValue="id" source="id" fullWidth allowEmpty
                                inputProps={{
                                    onChange: (event, element) => {
                                        const esquema = esquemas.find((element) => element.id === event.target.value);
                                        setSelectEmpresaSucursal(true);
                                        setIdEmpresa(esquema.empresa);
                                        dispatch(setEmpresaId(esquema.empresa));
                                        dispatch(setNombreEmresa(esquema.descripcion));
                                        loadSucursales(esquema);
                                        // Don't forget to push value to Redux Form
                                        // dispatch(change(REDUX_FORM_NAME, 'XXX_FIELD_SOURCE', e.target.value));
                                    },
                                }}
                            />
                        </ReferenceInput>
                        <SelectInput
                            source="sucursal_id"
                            choices={sucursales}
                            optionText="descripcion"
                            optionValue="id"
                            allowEmpty
                            inputProps={{
                                onChange: (e) => {
                                    setIdSucursal(e.target.value);
                                    dispatch(setSucursalId(e.target.value));
                                    setSelectEmpresaSucursal(false);
                                    setIsDisableButton(false);
                                    // dispatch(setIsLoadingButton(true));
                                },
                            }}
                            fullWidth
                        />
                    </SimpleForm>
                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
                <Button
                    type="button"
                    disabled={isDisableButton || isLoadingButton}
                    onClick={() => {
                        onLoadFarmacys();
                        saveLocalStorage();
                    }}
                    startIcon={isLoadingButton ? <CircularProgress size={'24px'}/> : <SelectAllIcon/>}
                    color='primary'
                    variant="contained"
                    style={{ width: 'auto', textTransform: 'none' }}
                >{translate('pos.select')}</Button>
                <Button
                    label={translate('debitautomatic.ccdialog.cancel')}
                    onClick={handleCloseClick}
                    variant="contained"
                    style={{ width: 'auto', textTransform: 'none' }}
                    startIcon={<IconCancel />}
                >{translate('pos.exit')}
                </Button>
            </DialogActions>
        </Dialog>
    </>;
};
export default DialogBranchCompany;
