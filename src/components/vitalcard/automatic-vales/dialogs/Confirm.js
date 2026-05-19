import React, { useEffect, useState } from 'react';
import {
    Dialog, DialogActions, DialogContent, Grid,
} from '@material-ui/core';
import TextField from '@material-ui/core/TextField';
import Button from '@material-ui/core/Button';
import SaveIcon from '@material-ui/icons/Save';
import IconCancel from '@material-ui/icons/Cancel';
import { useTranslate } from 'react-admin';
import CircularProgress from '@material-ui/core/CircularProgress';
import SpellcheckIcon from '@material-ui/icons/Spellcheck';
import { PagesStates } from '../states';
import HelperTextField from './HleperTextItenput';

const Confirm = (props) => {
    const { statePatge } = props;
    const { callbackConfirmDialog } = props;
    const { isLoading } = props;
    const [value, setValusValue] = useState(1);
    const [observation, setObservation] = useState(null);
    const translate = useTranslate();

    useEffect(() => () => {
        setValusValue(1);
        // setObservation(null);
    }, []);

    const onDateChance = (callback) => {
        const { name } = callback;
        const { id } = callback;
        switch (name) {
        case 'vale':
            setValusValue(id);
            break;
        case 'observaciones':
            setObservation(id);
            break;
        case 'confirmar':
            callbackConfirmDialog({
                name: 'confirm',
                values: {
                    observation,
                },
            });
            break;
        case 'cancel':
            callbackConfirmDialog({
                name: 'cancel',
            });
            break;
        default: break;
        }
    };

    const actions = <DialogActions>
        <Grid
            justify="space-between"
            container
            spacing={2}>
            <Grid item={true}>
                <Button
                    variant="contained"
                    color="default"
                    size="large"
                    startIcon={isLoading ? <CircularProgress size={'20px'}/> : <SpellcheckIcon />}
                    // startIcon={<SaveIcon/>}
                    onClick={() => {
                        onDateChance({
                            name: 'confirmar',
                            id: 'confirmar',
                        });
                    }}
                >Confirmar
                </Button>
            </Grid>
            <Grid item={true}>
                <Button
                    label={translate('debitautomatic.ccdialog.cancel')}
                    onClick={() => {
                        onDateChance({
                            name: 'cancel',
                            id: 'cancel',
                        });
                    }}
                    variant="contained"
                    size="large"
                >Salir<IconCancel/>
                </Button>
            </Grid>
        </Grid>
    </DialogActions>;
    return (
        <Dialog open={statePatge === PagesStates.show} maxWidth={'sm'} fullWidth={true} >
            <DialogContent>
                <Grid container={true} spacing={2}>
                    {/* <Grid item={true} sm={3}> */}
                    {/*    <HelperTextField isRequired={true} propertyName={'vale'} label={'N° Cuotas'} typeT={'number'} */}
                    {/*        callback={onDateChance} value={value} variant={'outline'} /> */}
                    {/* </Grid> */}
                    <Grid item={true} md={12}>
                        <TextField
                            fullWidth
                            multiline
                            label={'Observación'}
                            value={observation}
                            defaultValue={'VALE AUTOMATICO'}
                            variant={'outlined'}
                            onChange={(event) => onDateChance({
                                name: 'observaciones',
                                id: event.target.value,
                            })}
                            // inputProps={{ readOnly: true }}
                            type={'text'}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                </Grid>
            </DialogContent>
            {actions}
        </Dialog>
    );
};
export default Confirm;
