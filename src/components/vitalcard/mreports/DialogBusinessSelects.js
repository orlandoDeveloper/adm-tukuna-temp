import React, { useEffect, useState } from 'react';
import {
    Dialog, DialogActions, DialogContent, DialogTitle, Grid,
} from '@material-ui/core';
import {
    FormDataConsumer, ReferenceInput, required, SelectInput, SimpleForm, useNotify, useRedirect, useTranslate,
} from 'react-admin';
import Button from '@material-ui/core/Button';
import IconCancel from '@material-ui/icons/Cancel';
import SelectAllIcon from '@material-ui/icons/SelectAll';
import { useDispatch } from 'react-redux';
import CircularProgress from '@material-ui/core/CircularProgress';
import { setEmpresaId, setEmpresaNombre, setRazonSocialEmpresa } from './DialogBusinessSlice';
import OutlinedDiv from '../../commons/outlinediv/OutlinedDiv';
import { notifyLevel } from '../../../configuration/commons';
import {
    setIsLoadingButton,
    setShowModalEmpreSucur,
} from '../../commons/branchcompany/DialogBranchCompanySlice';
import { VITAL_CARD_RAZON_SOCIAL, VITAL_CARD_SELECT_BUSINEES } from '../../../api-router/api-router';

const DialogBusinessSelects = ({ actionModal, isOpen, onLoadFarmacys }) => {
    const user = JSON.parse(localStorage.getItem('user'));
    const [idEmpresa, setIdEmpresa] = useState();
    const [esquemas, setEsquemas] = useState();
    const [open, setOpen] = useState(true);
    const translate = useTranslate();
    const redirect = useRedirect();
    const dispatch = useDispatch();
    const notify = useNotify();
    const empresaOKI = '11';
    useEffect(() => {
        loadEsquemas();
        return () => {
            dispatch(setEmpresaId(0));
        };
    }, []);

    const handleCloseClick = (e) => {
        setOpen(false);
        e.stopPropagation();
        redirect('/');
    };

    const handleSaveEmpresa = (event) => {
        if (!idEmpresa) {
            notify('Debe seleccionar un esquema.....!!!', notifyLevel.ERROR);
        } else {
            const esquema = esquemas.find((element) => element.id === idEmpresa);
            searchRazonSocial(esquema.empresa === 1 ? esquema.empresa.toString().concat(',', empresaOKI) : esquema.empresa);
            dispatch(setEmpresaId(esquema.empresa));
            setOpen(false);
        }
    };

    const searchRazonSocial = (empresaI) => {
        const params = new URLSearchParams({
            empresa: empresaI === 1 ? empresaI.toString().concat(',', empresaOKI) : empresaI,
        });
        fetch(`${VITAL_CARD_RAZON_SOCIAL}?${params.toString()}`, {
            headers: { authorization: `Bearer ${user.token}` },
            method: 'GET',
        }).then((response) => {
            if (!response.ok) throw Error(response.status);
            return response.json();
        }).then((json) => {
            dispatch(setRazonSocialEmpresa(json.razonSocial));
        }).catch((error) => {
            throw (error);
        });
    };

    const onKeyUp = (e) => {
        if (e.keyCode === 27) {
            dispatch(setShowModalEmpreSucur(false));
            e.stopPropagation();
            redirect('/');
        }
    };

    const loadEsquemas = async (event) => {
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

    return (
        <Dialog open={isOpen} onClose={() => setOpen(true)} fullWidth onKeyUp={onKeyUp}>
            <DialogTitle>{translate('accountsreceivable.ccdialog.business')}</DialogTitle>
            <DialogContent dividers>
                <OutlinedDiv label='Seleccione'>
                    <SimpleForm toolbar={null} >
                        <FormDataConsumer >
                            {({ formData, ...rest }) => {
                                setIdEmpresa(formData.id);
                                return (
                                    <ReferenceInput label={translate('accountsreceivable.ccdialog.business')} source="id" reference="selectbusinees" allowEmpty >
                                        <SelectInput optionText="descripcion" validate={required()} fullWidth
                                            inputProps={{
                                                onChange: (event) => {
                                                    const esquema = esquemas.find((element) => element.id === event.target.value);
                                                    dispatch(setEmpresaId(esquema.empresa));
                                                    dispatch(setEmpresaNombre(esquema.descripcion));
                                                    setIdEmpresa(esquema.empresa);
                                                },
                                            }}/>
                                    </ReferenceInput>
                                );
                            }}
                        </FormDataConsumer>
                    </SimpleForm>
                </OutlinedDiv>
            </DialogContent>
            <DialogActions>
                <Button
                    type="button"
                    onClick={() => {
                        onLoadFarmacys();
                    }}
                    startIcon={<SelectAllIcon/>}
                    color='primary'
                    variant="contained"
                    style={{ textTransform: 'none' }}
                >{translate('pos.select')}</Button>
                <Button
                    label={translate('debitautomatic.ccdialog.cancel')}
                    onClick={handleCloseClick}
                    variant="contained"
                    style={{ textTransform: 'none' }}
                    startIcon={<IconCancel />}
                >
                    {translate('pos.exit')}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DialogBusinessSelects;
